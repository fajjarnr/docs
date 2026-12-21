# Mengelola Storage Berlapis

Kebutuhan storage tidak selalu cukup dengan satu partisi dan filesystem. Data mungkin perlu dienkripsi, ruang perlu dialokasikan secara tipis dengan snapshot, atau kapasitas perlu dihemat melalui deduplikasi. Pelajaran ini membahas LUKS, Stratis, dan VDO di RHEL 9 beserta batasannya. Setiap contoh mengasumsikan perangkat kosong; jangan menjalankan semuanya berurutan pada `/dev/vdb` yang sama.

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

Contoh output (nilai dapat berbeda):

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

## Stratis untuk pool dan snapshot

Stratis membungkus LVM dan XFS menjadi antarmuka pool, filesystem tipis, dan snapshot:

```bash
sudo dnf install -y stratisd stratis-cli
sudo systemctl enable --now stratisd
sudo stratis pool create pool1 /dev/vdb
sudo stratis filesystem create --size 5GiB pool1 fs1
sudo mkdir -p /srv/share
sudo mount /dev/stratis/pool1/fs1 /srv/share
sudo stratis filesystem list pool1
```

Contoh output (nilai dapat berbeda):

```text
Pool  Filesystem Total/Used/Free/Limit               Device                       UUID
pool1 fs1        5 GiB / 546 MiB / 4.47 GiB / None   /dev/stratis/pool1/fs1       a1b2c3d4-...
```

Untuk mount permanen di fstab, gunakan pool UUID dari `sudo stratis pool list`:

```text
/dev/stratis/pool1/fs1 /srv/share xfs defaults,x-systemd.requires=stratis-fstab-setup@<pool-uuid>.service,x-systemd.after=stratis-fstab-setup@<pool-uuid>.service 0 0
```

Buat snapshot dengan `sudo stratis filesystem snapshot pool1 fs1 fs1-snap`, lalu mount `/dev/stratis/pool1/fs1-snap` untuk mengaksesnya. Snapshot adalah filesystem terpisah, bukan backup: jika pool atau disk rusak, snapshot ikut hilang. Setiap snapshot memakai ruang backing untuk XFS log; pantau `stratis pool list` dan hapus snapshot dengan `sudo stratis filesystem destroy pool1 fs1-snap` setelah selesai.

> [!CAUTION]
> `stratis pool create` memakai perangkat yang diberikan dan dapat menimpa isi lama. Pastikan perangkat kosong dan tidak ter-mount. `stratis pool destroy` menghapus pool beserta datanya setelah semua filesystem di dalamnya dihancurkan.

## VDO untuk deduplikasi dan kompresi

Di RHEL 9, VDO dikelola sebagai logical volume LVM bertipe `vdo`. Ukuran `--size` adalah kapasitas fisik pool, sedangkan `--virtualsize` adalah ukuran logis yang dilihat filesystem:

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

Contoh output (nilai dapat berbeda):

```text
  LV   LSize    Data%
  vdo1 100.00g  12.34
Device                   Size    Used   Available Use% Space saving%
/dev/mapper/vg_vdo-vdo1  20.00G  2.40G  17.60G    12%  45%
```

Opsi `-K` pada `mkfs.xfs` mencegah discard awal ke blok VDO. VDO memerlukan CPU dan memori untuk deduplikasi dan kompresi; penghematan baru terlihat setelah data ditulis. Jika data tidak berulang, `--virtualsize` yang terlalu besar dapat membuat volume kehabisan ruang fisik.

## Memilih dan mencatat lapisan

Pilih lapisan sesuai kebutuhan: LUKS untuk enkripsi saat disk berpindah tangan, LVM untuk kontrol manual, Stratis untuk pool tipis dan snapshot, dan VDO untuk penghematan kapasitas data berulang. Jika enkripsi dan VDO dipakai bersama, tempatkan enkripsi di bawah VDO agar VDO masih melihat data asli untuk dideduplikasi. Jangan menumpuk lapisan tanpa alasan dan tanpa mencatat urutannya.

> [!WARNING]
> Semua perintah pembuatan perangkat (`luksFormat`, `pvcreate`, `stratis pool create`, `lvcreate --type vdo`) menulis ke disk. Verifikasi perangkat, siapkan backup, dan uji pemulihan di VM lab sebelum memakainya di server produksi.

## Checklist

- [ ] Lapisan dipilih berdasarkan kebutuhan enkripsi, snapshot, atau penghematan ruang.
- [ ] Passphrase atau file kunci LUKS disimpan aman dan header dicadangkan.
- [ ] Mount LUKS, Stratis, dan VDO diuji sebelum reboot.
- [ ] Snapshot Stratis bukan satu-satunya backup.
- [ ] Kapasitas fisik dan ruang backing dipantau untuk pool tipis dan VDO.

Pelajaran terkait: [Membuat dan Memperluas Logical Volume](/system-administration/185-membuat-dan-memperluas-logical-volume), [Guided Exercise: Storage Berlapis](/system-administration/188-guided-exercise-storage-berlapis), dan [Lab: Mengelola Storage Stack](/system-administration/189-lab-mengelola-storage-stack).
