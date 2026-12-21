# Mengelola Storage Berlapis

Storage di RHEL bukan satu benda tunggal, melainkan tumpukan lapisan yang saling memberi layanan. Susunannya memengaruhi proses boot, performa aplikasi, dan fitur yang bisa dipakai. Kebutuhan juga berbeda: data mungkin perlu dienkripsi, ruang perlu disediakan secara tipis dengan snapshot, atau kapasitas perlu dihemat lewat deduplikasi. Pelajaran ini memetakan lapisan itu lalu membahas LUKS, Stratis, dan VDO beserta batasannya. Setiap contoh mengasumsikan perangkat kosong; jangan menjalankan semuanya berurutan pada `/dev/vdb` yang sama.

## Peta storage stack

Dari bawah ke atas, lapisannya adalah perangkat blok, multipath, partisi, RAID, LVM, lalu filesystem atau ruang mentah.

Urutan lapisan yang lazim dari perangkat blok sampai konsumen ruang dapat dipetakan sebagai berikut:

```mermaid
flowchart LR
  Dev["Perangkat blok - SCSI, virtio, SAS, FC, iSCSI, NVMe"]
  MP["Multipath"]
  Part["Partisi"]
  RAID["RAID"]
  LVM["LVM"]
  LUKS["LUKS pada LVM"]
  VDO["VDO pada LVM"]
  Keduanya["LUKS lalu VDO"]
  FS["Filesystem atau ruang mentah"]
  DB["Database"]
  Ceph["Ceph OSD"]
  Dev --> MP
  MP --> Part
  Part --> RAID
  RAID --> LVM
  LVM --> FS
  LVM --> LUKS
  LVM --> VDO
  VDO --> FS
  LUKS --> Keduanya
  Keduanya --> FS
  FS --> DB
  FS --> Ceph
```

### Perangkat blok

Perangkat blok berada di dasar tumpukan dan menyajikan protokol perangkat yang stabil, sehingga hampir semua perangkat blok bisa dimasukkan ke konfigurasi RHEL. Kebanyakan perangkat masa kini diakses lewat driver SCSI RHEL dan tampil sebagai perangkat SCSI, termasuk hard disk ATA lama, solid state device, dan host bus adapter (HBA) enterprise. RHEL juga mendukung iSCSI, Fibre Channel over Ethernet (FCoE), driver virtual machine (`virtio`), serial-attached SCSI (SAS), Non-Volatile Memory Express (NVMe), dan perangkat blok lain.

Target iSCSI adalah titik akhir komunikasi bus SCSI yang menyajikan storage sebagai Logical Unit Number (LUN). Target bisa berupa perangkat fisik khusus di jaringan, maupun perangkat logis yang dikonfigurasi perangkat lunak di server storage. FCoE mengirim frame Fibre Channel lewat jaringan Ethernet. Data center umumnya memisahkan kabel LAN dan Storage Area Network (SAN); dengan FCoE kedua jenis trafik bisa digabung ke satu arsitektur Ethernet yang lebih kecil dan konvergen, sehingga menghemat perangkat keras dan energi.

### Multipath

Path adalah koneksi antara server dan storage di belakangnya. Device Mapper multipath (`dm-multipath`) adalah alat bawaan RHEL yang menggabungkan beberapa jalur I/O berlebih menjadi satu perangkat logis. Setiap LUN yang terhubung muncul sebagai perangkat blok tersendiri di direktori `/dev/mapper/`. Untuk storage berbasis jaringan seperti iSCSI dan FCoE, redundansi juga bisa diperoleh lewat network bonding.

### Partisi, RAID, dan LVM

Perangkat blok bisa dipakai utuh atau dibagi menjadi partisi. Partisi dipakai untuk filesystem, perangkat LVM, atau langsung sebagai struktur database dan storage mentah lainnya.

RAID (Redundant Array of Inexpensive Disks) membangun volume logis besar dari beberapa perangkat blok fisik atau virtual. Skema mirroring dan striping memberi redundansi, peningkatan performa, atau keduanya. LVM mendukung level RAID 0, 1, 4, 5, 6, dan 10 dengan driver kernel Multiple Devices (`mdadm`). Tanpa LVM, Device Mapper RAID (`dm-raid`) menyediakan antarmuka device mapper ke driver `mdadm` itu.

LVM bisa menerima hampir semua bentuk perangkat blok fisik maupun virtual, lalu menyembunyikan konfigurasi fisik dari aplikasi. Volume LVM juga boleh ditumpuk untuk fitur lanjutan seperti enkripsi dan kompresi pada bagian tumpukan tertentu. Aturan dan praktik yang disarankan untuk penumpukan ini tercantum dalam panduan *Configuring and Managing Logical Volumes*. Dua kemampuan yang relevan di sini:

- LVM mendukung enkripsi LUKS, yaitu perangkat blok atau partisi bawah dienkripsi lalu disajikan sebagai volume aman untuk diletakkan filesystem. Keunggulannya dibanding enkripsi filesystem atau berkas adalah struktur filesystem tidak terlihat publik, dan perangkat tetap aman walaupun dicabut dari komputer.
- VDO kini menjadi fitur LV biasa, sehingga enkripsi LUKS dan VDO bisa dipakai bersama. Urutannya: enkripsi LVM LUKS berada di bawah volume VDO.

### Lapisan teratas: filesystem atau ruang mentah

Lapisan teratas biasanya filesystem, tetapi bisa juga ruang mentah untuk database atau kebutuhan aplikasi khusus. RHEL mendukung beberapa jenis filesystem dan menyarankan XFS untuk sebagian besar kasus modern. XFS diwajibkan bila alat yang mengelola LVM adalah Red Hat Ceph Storage maupun Stratis.

Cara database memakai storage bergantung pada arsitektur dan ukurannya. Database kecil menyimpan strukturnya sebagai berkas biasa di dalam filesystem; cara ini punya batas scalability karena adanya overhead dan pembatasan akses filesystem. Database besar yang melewati cache filesystem dan memakai mekanisme cache sendiri membuat strukturnya langsung di storage mentah. LV cocok untuk kebutuhan database dan storage mentah semacam ini. Red Hat Ceph Storage membuat struktur metadata pengelolaannya sendiri di perangkat mentah untuk membentuk Object Storage Device (OSD); versi terbarunya memakai LVM untuk menyiapkan disk sebagai OSD. Pembahasan lebih lanjut ada di kursus CL260.

## Stratis sebagai pengelola storage lokal

Stratis dikembangkan oleh Red Hat bersama komunitas Fedora. Ia menjalankan layanan yang mengelola pool perangkat fisik dan secara transparan membuat serta mengelola volume untuk filesystem baru. Prosesnya bisa lewat baris perintah maupun RHEL web console.

Stratis memakai konsep **thin provisioning**: filesystem tidak langsung mengambil ruang fisik saat dibuat. Ruang dialokasikan dari pool hanya ketika data benar-benar ditulis. Sebuah filesystem bisa tampil sebagai 1 TiB, padahal baru 100 GiB yang benar-benar tersedia di pool. Beberapa pool bisa dibuat dari perangkat berbeda, dan tiap pool bisa menampung hingga 2^24 filesystem. Di dalamnya Stratis memakai infrastruktur Device Mapper yang sama dengan LVM, lalu memformat filesystem dengan XFS.

Pemisahan pool Stratis dan filesystem yang dihasilkan memperlihatkan hubungan perangkat ke tiap filesystem:

```mermaid
flowchart LR
  D1["Perangkat blok 1"]
  D2["Perangkat blok 2"]
  D3["Perangkat blok 3"]
  D4["Perangkat blok 4"]
  P1["pool1"]
  P2["pool2"]
  F1["fs1"]
  F2["fs2"]
  F3["fs3"]
  F4["fs4"]
  D1 --> P1
  D2 --> P1
  D3 --> P2
  D4 --> P2
  P1 --> F1
  P1 --> F2
  P2 --> F3
  P2 --> F4
```

> [!TIP]
> Stratis saat ini berstatus Technology Preview dan diharapkan mendapat dukungan penuh pada versi RHEL 9 berikutnya. Red Hat mengundang pengguna memberi masukan saat memakainya.

Pasang `stratis-cli` dan `stratisd`, lalu aktifkan layanannya. Paket `stratis-cli` menyediakan perintah `stratis` yang mengirim permintaan ke daemon `stratisd`; paket `stratisd` menyediakan layanan yang memproses permintaan sekaligus memantau perangkat blok, pool, dan filesystem.

```bash
sudo dnf install -y stratisd stratis-cli
systemctl enable --now stratisd
systemctl is-active stratisd
```

Buat pool dari satu atau beberapa perangkat, lalu periksa daftarnya:

```bash
sudo stratis pool create pool1 /dev/vdb
sudo stratis pool list
```

Contoh keluaran (nilai dapat berbeda):

```text
Name                  Total Physical   Properties            UUID
pool1   5 GiB / 37.63 MiB / 4.96 GiB      ~Ca,~Cr   11f6f3c5-5...
```

Kolom `Total Physical` menunjukkan total, ruang terpakai, dan ruang tersedia. Tanda `~Ca,~Cr` memberi informasi properti pool. Perlu diingat: bila pool penuh, data berikutnya yang ditulis ke filesystem di dalamnya dibuang tanpa pemberitahuan, jadi pantau ruang pool dengan `stratis pool list`.

Perangkat tambahan bisa dimasukkan ke pool yang sudah ada:

```bash
sudo stratis pool add-data pool1 /dev/vdc
sudo stratis blockdev list pool1
```

Contoh keluaran (nilai dapat berbeda):

```text
Pool Name   Device Node   Physical Size   Tier
pool1       /dev/vdb              5 GiB   Data
pool1       /dev/vdc              5 GiB   Data
```

Buat filesystem dari pool. Tautannya muncul di direktori `/dev/stratis/pool1`:

```bash
sudo stratis filesystem create --size 5GiB pool1 fs1
sudo stratis filesystem list pool1
```

Contoh keluaran (nilai dapat berbeda):

```text
Pool  Filesystem Total/Used/Free/Limit               Device                       UUID
pool1 fs1        5 GiB / 546 MiB / 4.47 GiB / None   /dev/stratis/pool1/fs1       a1b2c3d4-...
```

Untuk mount permanen, ambil UUID filesystem dengan `lsblk --output=UUID /dev/stratis/pool1/fs1` atau `stratis filesystem list`. Opsi `x-systemd.requires=stratisd.service` menunda mounting sampai layanan `stratisd` aktif saat boot:

```text
UUID=c7b57190-8fba-463e-8ec8-29c80703d45e /srv/share xfs defaults,x-systemd.requires=stratisd.service 0 0
```

Tanpa opsi itu, boot berikutnya gagal dan masuk ke `emergency.target`. Di beberapa lingkungan digunakan bentuk yang lebih spesifik per pool, misalnya `x-systemd.requires=stratis-fstab-setup@<pool-uuid>.service,x-systemd.after=stratis-fstab-setup@<pool-uuid>.service`.

Snapshot dibuat dengan perintah berikut. Snapshot bersifat mandiri dari filesystem sumber, ruangnya dialokasikan secara dinamis, dan sekitar 560 MB dipakai awal untuk journal filesystem:

```bash
sudo stratis filesystem snapshot pool1 fs1 fs1-snap
sudo mkdir -p /mnt/fs1-snap
sudo mount -o ro /dev/stratis/pool1/fs1-snap /mnt/fs1-snap
sudo stratis filesystem destroy pool1 fs1-snap
```

> [!WARNING]
> Jangan memakai `df` untuk mengukur filesystem Stratis. Perintah itu melaporkan 1 TiB terlepas dari alokasi sebenarnya, karena filesystem disediakan secara tipis. Pool bisa kehabisan ruang fisik meski `df` masih menunjukkan ruang kosong, dan penulisan bisa gagal. Gunakan `stratis pool list` untuk memantau kapasitas.

Konfigurasi filesystem Stratis hanya boleh diubah dengan alat Stratis. Perintah luar bisa menimpa metadata yang dipakai Stratis untuk mengenali pool, volume, dan filesystem yang sudah dibuat.

## Enkripsi lapisan blok dengan LUKS

LUKS mengenkripsi seluruh blok perangkat. Passphrase membuka kunci utama, lalu mapper hasil dekripsi dapat diberi filesystem. Perangkat yang sudah ada harus dipartisi lebih dulu; `luksFormat` menulis header baru dan menghapus isi lama:

```bash
sudo cryptsetup luksFormat /dev/vdb1
sudo cryptsetup luksOpen /dev/vdb1 cryptdata
sudo mkfs.xfs /dev/mapper/cryptdata
sudo mkdir -p /srv/secure
sudo mount /dev/mapper/cryptdata /srv/secure
sudo cryptsetup luksUUID /dev/vdb1
```

Contoh keluaran (nilai dapat berbeda):

```text
$ lsblk -f /dev/vdb1
NAME      FSTYPE      FSVER LABEL UUID                                 MOUNTPOINTS
vdb1      crypto_LUKS 2           0f1e2d3c-4b5a-6978-8796-a5b4c3d2e1f0
└─cryptdata xfs                 6f1c2a9e-1b2c-4d5e-8f90-123456789abc /srv/secure
```

Agar mapper dibuka saat boot, daftarkan di `/etc/crypttab` dengan UUID LUKS, lalu daftarkan mount di `/etc/fstab`:

```text
cryptdata UUID=0f1e2d3c-4b5a-6978-8796-a5b4c3d2e1f0 none luks
```

```text
/dev/mapper/cryptdata /srv/secure xfs defaults 0 0
```

Nilai `none` berarti passphrase diminta saat boot. Uji dengan melepas mount, menutup mapper dengan `sudo cryptsetup close cryptdata`, membukanya kembali, lalu `sudo mount -a`. Kehilangan passphrase berarti data tidak dapat dipulihkan. Cadangkan header dengan `sudo cryptsetup luksHeaderBackup /dev/vdb1 --header-backup-file /root/luks-vdb1.header` dan simpan di media terpisah dengan izin ketat.

## VDO untuk deduplikasi dan kompresi

Di RHEL 9, VDO dikelola sebagai logical volume LVM bertipe `vdo` dan bisa memakai storage fisik hingga 256 TB. Ukuran `--size` adalah kapasitas fisik pool, sedangkan `--virtualsize` adalah ukuran logis yang dilihat filesystem:

```bash
sudo dnf install -y lvm2 kmod-kvdo vdo
sudo pvcreate /dev/vdb
sudo vgcreate vg_vdo /dev/vdb
sudo lvcreate --type vdo --name vdo1 --size 20G --virtualsize 100G vg_vdo
sudo mkfs.xfs -K /dev/vg_vdo/vdo1
sudo mkdir -p /srv/vdo
sudo mount /dev/vg_vdo/vdo1 /srv/vdo
sudo lvs -o name,lv_size,data_percent vg_vdo
sudo lvs -o+vdo_compression,vdo_compression_state,vdo_deduplication,vdo_index_state vg_vdo/vdo1
sudo vdostats --human-readable
```

Contoh keluaran (nilai dapat berbeda):

```text
  LV   LSize    Data%
  vdo1 100.00g  12.34
Device                   Size    Used   Available Use% Space saving%
/dev/mapper/vg_vdo-vdo1  20.00G  2.40G  17.60G    12%  45%
```

Opsi `-K` pada `mkfs.xfs` mencegah discard awal ke blok VDO. VDO memerlukan CPU dan memori untuk deduplikasi serta kompresi, dan penghematan baru terlihat setelah data ditulis. Bila data tidak berulang, `--virtualsize` yang terlalu besar bisa membuat volume kehabisan ruang fisik.

## Memilih dan mencatat lapisan

Pilih lapisan sesuai kebutuhan: LUKS untuk enkripsi saat disk berpindah tangan, LVM untuk kontrol manual, Stratis untuk pool tipis dan snapshot, VDO untuk penghematan kapasitas data berulang. Bila enkripsi dan VDO dipakai bersama, tempatkan enkripsi di bawah VDO agar VDO tetap melihat data asli untuk dideduplikasi. Jangan menumpuk lapisan tanpa alasan dan tanpa mencatat urutannya, karena urutan menentukan cara memulihkan sistem.

> [!CAUTION]
> Semua perintah pembuatan perangkat (`luksFormat`, `pvcreate`, `stratis pool create`, `lvcreate --type vdo`) menulis ke disk. Verifikasi perangkat, siapkan backup, dan uji pemulihan di VM lab sebelum memakainya di server produksi.

Rujukan tambahan: panduan *Deduplicating and Compressing Logical Volumes on RHEL 9*, panduan *Managing File Systems* untuk RHEL 9, dan situs proyek [Stratis Storage](https://stratis-storage.github.io/).

## Checklist

- [ ] Peta storage stack dipahami dari perangkat blok hingga filesystem atau ruang mentah.
- [ ] Lapisan dipilih berdasarkan kebutuhan enkripsi, snapshot, atau penghematan ruang.
- [ ] Passphrase atau file kunci LUKS disimpan aman dan header dicadangkan.
- [ ] Pool, filesystem, dan snapshot Stratis dikelola hanya dengan perintah `stratis`.
- [ ] Mount LUKS dan Stratis diuji sebelum reboot; opsi `x-systemd.requires=stratisd.service` tidak ada yang terlewat.
- [ ] Snapshot Stratis bukan satu-satunya backup.
- [ ] Kapasitas pool tipis dan VDO dipantau dengan `stratis pool list` dan `vdostats`, bukan `df`.

Pelajaran terkait: [Membuat dan Memperluas Logical Volume](/system-administration/185-membuat-dan-memperluas-logical-volume), [Guided Exercise: Storage Berlapis](/system-administration/188-guided-exercise-storage-berlapis), dan [Lab: Mengelola Storage Stack](/system-administration/189-lab-mengelola-storage-stack).
