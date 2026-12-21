# Membuat dan Memperluas Logical Volume

Disk fisik itu kaku: ukurannya tetap, partisi sulit dipindah, dan memperbesar ruang sering berarti mematikan layanan. Logical Volume Manager (LVM) menyisipkan lapisan antara perangkat keras dan filesystem supaya ruang bisa diatur ulang tanpa membongkar yang sudah terpasang. LVM menyembunyikan susunan fisik dari aplikasi dan memungkinkan volume diperbesar tanpa menghentikan program atau melepas mount.

## Kenapa LVM dipakai

Ketika filesystem ditaruh langsung di partisi, menambah kapasitas berarti membuat partisi baru dan memindahkan data. Dengan LVM, ruang dari beberapa disk bisa dikumpulkan, lalu dibagi lagi sesuai kebutuhan.

Beberapa kemampuan yang jadi alasan orang memilih LVM:

- Ukuran volume bisa diubah saat sistem tetap berjalan, jadi aplikasi tidak perlu dihentikan.
- Beberapa disk bisa digabung menjadi satu kolam ruang, lalu dipotong-potong menjadi volume.
- Konfigurasi perangkat keras tersembunyi di balik nama volume, sehingga aplikasi tidak peduli disk mana yang dipakai.
- Semua pengelolaan bisa dilakukan lewat perintah, sehingga langkahnya bisa ditulis dan diotomatisasi.

> [!TIP]
> Nama perangkat di contoh ini memakai `/dev/vdb`, tetapi nama di mesin Anda bisa berbeda. Gunakan `lsblk`, `blkid`, atau `cat /proc/partitions` untuk mencari perangkat yang tepat sebelum menulis apa pun.

## Tiga lapisan dan alur pembangunannya

LVM menyusun storage dalam tiga tingkat:

- Physical volume (PV): disk atau partisi yang sudah diberi label LVM.
- Volume group (VG): wadah yang mengumpulkan satu atau beberapa PV menjadi satu kolam ruang.
- Logical volume (LV): potongan ruang dari VG yang nantinya diformat atau dipakai langsung.

Alurnya berurutan: tentukan perangkat fisik, inisialisasi sebagai PV, gabungkan PV menjadi VG, lalu ambil ruang dari VG untuk membuat LV. Setelah LV ada, ada tiga pilihan: format dengan filesystem lalu di-mount, aktifkan sebagai swap, atau serahkan volume mentah ke database maupun server storage yang membangun strukturnya sendiri.

Rantai yang biasa terlihat adalah `disk -> PV -> VG -> LV -> filesystem -> mount point`. Ruang dari disk tambahan masuk ke VG, lalu dari VG dialokasikan ke LV yang sudah ada.

Rantai pembangunan LVM dari perangkat fisik sampai volume yang dipakai aplikasi terlihat seperti ini:

```mermaid
flowchart LR
  Disk["Perangkat blok /dev/vdb1 dan /dev/vdb2"]
  PV["PV dengan metadata LVM"]
  VG["VG vgdata sebagai kolam ruang"]
  Biasa["LV biasa"]
  Cermin["LV cermin"]
  Dev["/dev/vgdata/lvdata"]
  DevCermin["/dev/vgdata/lvdata-cermin"]
  FS["Filesystem dan mount point"]
  Swap["Swap"]
  Mentah["Database atau storage mentah"]
  Disk --> PV
  PV --> VG
  VG --> Biasa
  VG --> Cermin
  Biasa --> Dev
  Cermin --> DevCermin
  Biasa --> FS
  Biasa --> Swap
  Biasa --> Mentah
```

## Menyiapkan perangkat fisik

Kalau disk belum memiliki partisi, buat dulu dengan `parted` dan tandai sebagai tipe Linux LVM. Pemartisian bisa dilewati bila perangkat sudah memiliki partisi yang siap dipakai.

```bash
sudo parted /dev/vdb mklabel gpt mkpart primary 1MiB 769MiB
sudo parted /dev/vdb mkpart primary 770MiB 1026MiB
sudo parted /dev/vdb set 1 lvm on
sudo parted /dev/vdb set 2 lvm on
sudo udevadm settle
```

`udevadm settle` memberi waktu kernel untuk mendaftarkan partisi baru sebelum perintah LVM dijalankan.

## Membuat PV, VG, dan LV

`pvcreate` memberi label LVM pada perangkat atau partisi. Beberapa perangkat bisa dilabeli sekaligus dengan memisahkan nama dengan spasi. `vgcreate` menerima nama VG diikuti PV yang akan dimasukkan, sementara `lvcreate` mengambil ruang dari VG tersebut.
Saat `pvcreate` pertama kali dijalankan, LVM juga membuat `/etc/lvm/devices/system.devices` untuk mendaftarkan perangkat yang dikenal sistem.

```bash
sudo pvcreate /dev/vdb1 /dev/vdb2
sudo vgcreate vgdata /dev/vdb1 /dev/vdb2
sudo lvcreate -n lvdata -L 300M vgdata
sudo pvs
sudo vgs vgdata
sudo lvs vgdata
```

Contoh keluaran (nilai dapat berbeda):

```text
$ sudo pvs
  PV         VG     Fmt  Attr PSize   PFree
  /dev/vdb1  vgdata lvm2 a--  252.00m 108.00m
  /dev/vdb2  vgdata lvm2 a--  252.00m 108.00m
$ sudo lvs vgdata
  LV     VG     Attr       LSize
  lvdata vgdata -wi-a----- 300.00m
```

Ukuran LV dibulatkan ke atas ke nilai physical extent (PE) berikutnya bila tidak pas. Perintah gagal bila VG kehabisan extent bebas. Opsi `-L` menerima ukuran dalam byte, mebibyte, atau gibibyte, sedangkan `-l` menerima jumlah PE. Dua perintah berikut menghasilkan LV berukuran sama dengan PE 4 MiB:

```bash
sudo lvcreate -n lvdata -L 128M vgdata
sudo lvcreate -n lvdata -l 32 vgdata
```

`32` PE dikali `4 MiB` sama dengan `128 MiB`.

## Volume VDO untuk deduplikasi dan kompresi

RHEL 9 mengelola VDO sebagai bagian dari LVM. Alat lama berbasis Python masih tersedia, tetapi tidak lagi diperlukan. VDO bekerja pada level blok secara inline: data yang sama disimpan sekali (deduplikasi), blok dikompresi, dan ruang bisa disediakan secara tipis (thin provisioning). Satu volume VDO bisa memakai hingga 256 TB storage fisik.

Sebuah LVM VDO terdiri dari dua LV:

- VDO pool LV menyimpan data yang sudah deduplikasi dan terkompresi.
- VDO LV menyajikan ruang itu sebagai volume biasa.

Karena tampil seperti LV normal, volume VDO bisa diformat dengan filesystem standar, dibagikan sebagai perangkat blok, atau dipakai sebagai dasar lapisan storage lain. Paket yang dibutuhkan adalah `vdo` dan `kmod-kvdo`:

```bash
sudo dnf install vdo kmod-kvdo
sudo lvcreate --type vdo --name vdo-lv01 --size 5G vgdata
```

Contoh keluaran (nilai dapat berbeda):

```text
  Logical blocks defaulted to 523108 blocks.
  The VDO volume can address 2 GB in 1 data slab.
  It can grow to address at most 16 TB of physical storage in 8192 slabs.
  If a larger maximum size might be needed, use bigger slabs.
  Logical volume "vdo-lv01" created.
```

Pastikan VG punya ruang bebas cukup sebelum membuat volume ini.

## Membuat filesystem dan mount permanen

LV bisa dirujuk lewat nama tradisional `/dev/vgdata/lvdata` maupun nama device mapper `/dev/mapper/vgdata-lvdata`. Keduanya menunjuk ke perangkat yang sama.

```bash
sudo mkfs -t xfs /dev/vgdata/lvdata
sudo mkdir -p /data
sudo mount /dev/vgdata/lvdata /data
sudo blkid /dev/vgdata/lvdata
findmnt /data
```

Contoh keluaran (nilai dapat berbeda):

```text
/dev/mapper/vgdata-lvdata: UUID="6f1c2a9e-1b2c-4d5e-8f90-123456789abc" BLOCK_SIZE="4096" TYPE="xfs"
TARGET SOURCE                   FSTYPE OPTIONS
/data  /dev/mapper/vgdata-lvdata xfs   rw,relatime,seclabel,attr2,inode64
```

Untuk mount permanen, cadangkan `/etc/fstab`, tambahkan baris dengan UUID, lalu uji sebelum reboot:

```text
UUID=6f1c2a9e-1b2c-4d5e-8f90-123456789abc /data xfs defaults 0 0
```

```bash
sudo findmnt --verify
sudo systemctl daemon-reload
sudo umount /data
sudo mount -a
findmnt /data
```

Sebuah LV boleh di-mount memakai nama atau UUID. LVM mencari PV lewat UUID yang tertanam di dalamnya, jadi mount tetap berhasil walaupun VG awalnya dibuat dengan nama.

> [!CAUTION]
> Jangan reboot sebelum `mount -a` berhasil. Baris fstab yang salah membuat sistem gagal mounting saat boot.

## Memeriksa status komponen

LVM menyediakan dua kelompok perintah. `pvdisplay`, `vgdisplay`, dan `lvdisplay` menampilkan informasi lengkap per komponen. `pvs`, `vgs`, dan `lvs` menampilkan ringkasan satu baris per entitas, yang lebih nyaman untuk pemeriksaan cepat.

```text
$ sudo pvdisplay /dev/vdb1
  --- Physical volume ---
  PV Name               /dev/vdb1
  VG Name               vgdata
  PV Size               731.98 MiB / not usable 3.98 MiB
  Allocatable           yes
  PE Size               4.00 MiB
  Total PE              182
  Free PE               107
  Allocated PE          75
  PV UUID               zP0gD9-NxTV-Qtoi-yfQD-TGpL-0Yj0-wExh2N
```

`PV Name` adalah nama perangkat, `VG Name` menunjukkan VG tempat PV bergabung, `PV Size` mencakup ruang yang tidak terpakai, dan `Free PE` adalah extent yang masih tersedia untuk LV baru atau perluasan.

```text
$ sudo vgdisplay vgdata
  --- Volume group ---
  VG Name               vgdata
  Format                lvm2
  Metadata Areas        2
  VG Access             read/write
  VG Status             resizable
  MAX LV                0
  Cur LV                1
  Open LV               1
  Cur PV                2
  Act PV                2
  VG Size               1012.00 MiB
  PE Size               4.00 MiB
  Total PE              253
  Alloc PE / Size       75 / 300.00 MiB
  Free  PE / Size       178 / 712.00 MiB
  VG UUID               jK5M1M-Yvlk-kxU2-bxmS-dNjQ-Bs3L-DRlJNc
```

`VG Size` adalah total kolam yang bisa dipakai LV, `Total PE` jumlah unit extent, dan `Free PE / Size` ruang yang masih bisa dipakai untuk membuat atau memperbesar LV.

```text
$ sudo lvdisplay /dev/vgdata/lvdata
  --- Logical volume ---
  LV Path                /dev/vgdata/lvdata
  LV Name                lvdata
  VG Name                vgdata
  LV Write Access        read/write
  LV Status              available
  # open                 1
  LV Size                300.00 MiB
  Current LE             75
  Segments               1
  Block device           253:0
```

`LV Path` adalah nama perangkat LV, `LV Size` ukuran totalnya, dan `Current LE` jumlah logical extent yang dipakai. Untuk mengetahui ruang terpakai dan kosong di dalamnya, gunakan alat filesystem seperti `df`.

## Memperbesar VG dan LV

Bila VG kehabisan ruang, tambahkan PV baru. Siapkan partisi dengan `parted`, tandai tipenya sebagai LVM, jalankan `udevadm settle`, lalu beri label dan gabungkan:

```bash
sudo parted /dev/vdb mkpart primary 1072MiB 1648MiB
sudo parted /dev/vdb set 3 lvm on
sudo udevadm settle
sudo pvcreate /dev/vdb3
sudo vgextend vgdata /dev/vdb3
```

Cek dulu `vgdisplay` untuk memastikan ruang bebas cukup. Perbesar LV dengan `lvextend`:

```bash
sudo lvextend -L +500M /dev/vgdata/lvdata
```

Contoh keluaran (nilai dapat berbeda):

```text
  Size of logical volume vgdata/lvdata changed from 300.00 MiB (75 extents) to 800.00 MiB (200 extents).
  Logical volume vgdata/lvdata successfully resized.
```

Tanda `+` berarti menambah ukuran yang sudah ada; tanpa tanda itu, angka yang diberikan adalah ukuran akhir LV. Opsi `-l` menerima jumlah PE, sedangkan `-L` menerima ukuran dalam byte, mebibyte, gibibyte, dan sejenisnya.

LV bisa diperbesar tanpa downtime. Setelah itu filesystem harus ikut membesar supaya ruang baru bisa dipakai. Untuk XFS, jalankan `xfs_growfs` dengan mount point sebagai argumen, dan filesystem boleh tetap dipakai selama proses:

```bash
sudo xfs_growfs /data
```

Contoh keluaran (nilai dapat berbeda):

```text
data blocks changed from 76800 to 204800
```

Urutannya penting: `xfs_growfs` dijalankan setelah `lvextend`. Opsi `-r` pada `lvextend` menggabungkan kedua langkah itu dengan memanggil `fsadm`, sehingga beberapa jenis filesystem didukung sekaligus.

## EXT4 dan swap

Langkah memperbesar LV dengan ext4 sama seperti XFS, bedanya hanya pada alat yang dipakai untuk mengubah ukuran filesystem. `resize2fs` menerima nama perangkat, bisa berjalan saat filesystem ter-mount maupun saat dilepas, dan mendukung ext2, ext3, serta ext4.

```bash
sudo resize2fs /dev/vgdata/lvdata
```

Contoh keluaran (nilai dapat berbeda):

```text
resize2fs 1.46.5 (30-Dec-2021)
Resizing the filesystem on /dev/vgdata/lvdata to 256000 (4k) blocks.
The filesystem on /dev/vgdata/lvdata is now 256000 (4k) blocks long.
```

Perbedaan yang perlu diingat: `xfs_growfs` memakai mount point, hanya bisa online, dan hanya memperbesar. `resize2fs` memakai nama perangkat, bisa online maupun offline, serta bisa memperbesar atau mengecilkan.

LV yang dipakai sebagai swap mengikuti jalur berbeda karena harus dinonaktifkan dulu:

```bash
sudo swapoff -v /dev/vgdata/swap
sudo lvextend -L +300M /dev/vgdata/swap
sudo mkswap /dev/vgdata/swap
sudo swapon /dev/vgdata/swap
```

Contoh keluaran `mkswap` (nilai dapat berbeda):

```text
mkswap: /dev/vgdata/swap: warning: wiping old swap signature.
Setting up swapspace version 1, size = 800 MiB (838856704 bytes)
no label, UUID=25b4d602-6180-4b1c-974e-7f40634ad660
```

## Mengecilkan VG

Mengecilkan VG berarti mengeluarkan PV yang sudah tidak dipakai. Sebelum itu, data harus dipindah ke extent di PV lain yang masih punya ruang dalam VG yang sama. `pvmove` melakukan pemindahan ini, dan opsi `-A y` mengaktifkan pencadangan otomatis metadata VG lewat `vgcfgbackup`.

```bash
sudo pvmove -A y /dev/vdb3
sudo vgreduce vgdata /dev/vdb3
```

LV dalam VG boleh tetap dipakai saat pemindahan berjalan. Namun, mati listrik mendadak saat `pvmove` bisa meninggalkan VG dalam keadaan tidak konsisten dan membahayakan data, jadi cadangkan semua data sebelum memulai.

> [!CAUTION]
> Filesystem GFS2 dan XFS tidak mendukung pengecilan, sehingga LV yang memakai keduanya tidak bisa diperkecil. `lvreduce` pada filesystem seperti itu merusak data.

## Menghapus storage LVM

Pekerjaan dirapikan dari atas ke bawah. Pindahkan dulu data yang ingin disimpan, lepas mount, lalu hapus entri terkait dari `/etc/fstab`. Setelah itu baru hapus LV, VG, dan PV:

```bash
sudo umount /data
sudo lvremove /dev/vgdata/lvdata
sudo vgremove vgdata
sudo pvremove /dev/vdb
```

`lvremove` meminta konfirmasi sebelum menghapus. Extent yang tadinya dipakai LV kembali bebas untuk LV lain dalam VG, dan PV yang dikeluarkan bisa dipakai untuk VG lain. Menghapus LV berarti menghapus seluruh data di dalamnya, jadi pindahkan atau cadangkan data lebih dulu.

Untuk rujukan lebih lengkap, lihat dokumentasi Red Hat mengenai *Configuring and Managing Logical Volumes* untuk RHEL 9.

## Checklist

- [ ] Perangkat target diverifikasi dengan `lsblk`, `blkid`, atau `/proc/partitions` sebelum `pvcreate`.
- [ ] Partisi diberi tipe Linux LVM dan `udevadm settle` dijalankan bila partisi baru dibuat.
- [ ] `pvs`, `vgs`, dan `lvs` menunjukkan PV, VG, dan LV yang benar; `pvdisplay`, `vgdisplay`, dan `lvdisplay` dipakai saat rincian diperlukan.
- [ ] LV diformat XFS dan mount permanen memakai UUID lolos `mount -a`.
- [ ] Ruang VG dicek dengan `vgdisplay` sebelum `lvextend`; tanda `+` dipahami dengan benar.
- [ ] `xfs_growfs`, `resize2fs`, atau opsi `-r` dipakai sesuai jenis filesystem.
- [ ] LV swap dinonaktifkan dengan `swapoff` sebelum diperbesar.
- [ ] Tidak ada `lvreduce` pada filesystem XFS atau GFS2 yang berisi data.

## Referensi

Man page `xfs_growfs`(8), `vgcreate`(8), `pvdisplay`(8), `lvm`(8), `vgreduce`(8), `fdisk`(8), `lvcreate`(8), `gdisk`(8), `lvdisplay`(8), `vgcfgbackup`(8), `vgdisplay`(8), `lvremove`(8), `swapoff`(8), `vgextend`(8), `partprobe`(8), `pvremove`(8), `swapon`(8), `resize2fs`(8), `pvcreate`(8), `mkfs`(8), `parted`(8), `lvextend`(8), `pvmove`(8), `vgremove`(8), dan `mkswap`(8).

Pelajaran terkait: [Guided Exercise: Logical Volume](/system-administration/186-guided-exercise-logical-volume), [Mengelola Storage Berlapis](/system-administration/187-mengelola-storage-berlapis), dan [Menambahkan Partisi, Filesystem, dan Mount Persisten](/system-administration/179-menambahkan-partisi-filesystem-dan-mount-persisten).
