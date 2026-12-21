# Mengidentifikasi Filesystem dan Perangkat

Sebelum memformat atau memasang penyimpanan, Anda perlu menjawab tiga pertanyaan: perangkat apa yang sedang terhubung, filesystem apa yang ada di atasnya, dan ke mana filesystem itu dipasang. Salah menjawab salah satunya bisa berujung pada data yang tertimpa. Pelajaran ini memetakan lapisan penyimpanan RHEL 9 dan perintah untuk membacanya.

## Jenis filesystem yang dikenal RHEL 9

XFS adalah filesystem lokal bawaan RHEL 9. Ia cocok untuk filesystem besar dan bisa diperluas selagi terpasang dengan `xfs_growfs`. Ext4 tetap didukung untuk file lokal dan menjadi pilihan jika Anda perlu menyusutkan filesystem setelah unmount. Mulai RHEL 9, exFAT didukung untuk media lepas pasang seperti kartu dan flashdisk. Pada klaster perusahaan yang memakai disk bersama, GFS2 mengatur akses konkuren dari beberapa node sekaligus.

Apapun filesystem-nya, isinya hanya tampil di hierarki direktori setelah dipasang ke sebuah mount point. Mount point adalah direktori kosong yang dipakai sebagai pintu masuk filesystem. Berbeda dengan huruf drive di Windows yang menjadikan tiap filesystem sebagai pohon tersendiri, mount point menyatukan banyak perangkat dalam satu pohon direktori. Pola ini mirip folder mount NTFS di Windows.

Perintah `ls` menampilkan isi filesystem yang sudah dipasang pada sebuah mount point. Di RHEL banyak filesystem dipasang otomatis saat boot, sehingga hierarki direktori yang terlihat sudah menyatukan berkas dari beberapa perangkat.

## Dari disk menjadi berkas perangkat blok

Perangkat blok adalah berkas yang memberi akses tingkat rendah ke media penyimpanan. Disk fisik atau virtual biasanya dibagi menjadi partisi, dan tiap partisi harus diformat dengan filesystem sebelum bisa dipasang. Partisi juga berupa perangkat blok tersendiri.

Partisi membagi satu disk menjadi beberapa ruang terpisah, sehingga filesystem dan tujuan pemakaian yang berbeda bisa hidup berdampingan pada disk yang sama. Misalnya, direktori home dipisahkan dari data sistem dan log. Bila partisi home penuh, ruang di partisi sistem tetap utuh sehingga sistem masih dapat berjalan dan menulis log.

RHEL membuat berkas perangkat di `/dev` secara otomatis. Pola namanya bergantung pada jenis bus dan urutan deteksi saat boot:

| Jenis perangkat | Pola nama |
| --- | --- |
| Storage SATA, SAS, atau USB lewat driver SCSI | `/dev/sda`, `/dev/sdb`, `/dev/sdc`, ... |
| Storage paravirtual `virtio-blk` pada VM | `/dev/vda`, `/dev/vdb`, `/dev/vdc`, ... |
| Storage paravirtual `virtio-scsi` pada VM | `/dev/sda`, `/dev/sdb`, `/dev/sdc`, ... |
| SSD NVMe | `/dev/nvme0`, `/dev/nvme1`, ... |
| Kartu SD/MMC/eMMC | `/dev/mmcblk0`, `/dev/mmcblk1`, ... |

Partisi diberi nomor di akhir nama. Partisi pertama disk SATA pertama adalah `/dev/sda1`, partisi ketiga disk SATA ketiga adalah `/dev/sdc3`, dan partisi kedua disk virtio kedua adalah `/dev/vdb2`. NVMe memakai tiga bagian: `nvmeX` untuk disk, `nY` untuk namespace, dan `pZ` untuk partisi. Jadi `/dev/nvme0n1p1` adalah partisi pertama pada namespace pertama disk pertama, sedangkan `/dev/nvme1n1p3` adalah partisi ketiga pada namespace pertama disk kedua. Kartu SD kadang memakai `/dev/sdN`, tetapi bentuk `/dev/mmcblk0p1` juga umum.

Berkas perangkat blok ditandai huruf `b` pada kolom pertama `ls -l`:

```text
$ ls -l /dev/sda1
brw-rw----. 1 root disk 8, 1 Feb 22 08:00 /dev/sda1
```

Ukuran partisi sering membantu mengenali perangkat yang belum diketahui namanya. Sebelum menjalankan perintah yang merusak, cocokkan ukuran, tipe, dan mount point, bukan hanya nama.

## Volume logis LVM

Logical Volume Management (LVM) menawarkan cara lain menyusun disk. Beberapa perangkat blok digabung menjadi volume group, lalu ruang di dalamnya dibagi menjadi logical volume yang secara fungsional setara dengan partisi. LVM membuat direktori di `/dev` sesuai nama group dan symlink di dalamnya sesuai nama volume. Jika group `myvg` berisi volume `mylv`, jalannya adalah `/dev/myvg/mylv`, dan berkas itu yang dipasang.

Nama itu sebenarnya symlink ke berkas perangkat yang lokasinya bisa berubah antar-boot. Bentuk lain yang juga sering dipakai adalah symlink di `/dev/mapper`, misalnya `/dev/mapper/rhel-root`. Keduanya memetakan ke perangkat yang sama, jadi pilih satu rujukan yang konsisten dalam konfigurasi Anda.

## Melihat perangkat dan filesystem yang terpasang

`lsblk` membaca informasi dari kernel dan menampilkan pohon disk beserta partisinya. Opsi `-f` menambahkan tipe filesystem, label, UUID, dan titik mount, sedangkan `-fp` mencetak jalur lengkap tiap perangkat:

```bash
lsblk
lsblk -f
lsblk -fp
lsblk -o NAME,SIZE,FSTYPE,UUID,MOUNTPOINTS
```

Contoh keluaran (nilai dapat berbeda):

```text
NAME        MAJ:MIN RM  SIZE RO TYPE MOUNTPOINTS
vda         252:0    0   20G  0 disk
├─vda1      252:1    0    1G  0 part /boot
└─vda2      252:2    0   19G  0 part
  ├─rhel-root 253:0  0   17G  0 lvm  /
  └─rhel-swap 253:1  0    2G  0 lvm  [SWAP]
vdb         252:16   0   10G  0 disk
└─vdb1      252:17   0   10G  0 part /data
```

Kolom `MOUNTPOINTS` kosong berarti filesystem belum dipasang. `blkid` membaca signature filesystem dan UUID langsung dari perangkat, `findmnt` menunjukkan mount yang aktif beserta opsinya, dan `df -hT` merangkum ruang serta tipenya:

```bash
lsblk -f /dev/vdb
sudo blkid /dev/vdb1
ls -l /dev/disk/by-uuid/
findmnt /data
df -hT
df -i
```

Contoh keluaran (nilai dapat berbeda):

```text
$ sudo blkid /dev/vdb1
/dev/vdb1: LABEL="data" UUID="1b2c3d4e-5f60-4718-9a0b-1c2d3e4f5a6b" TYPE="xfs"
$ findmnt /data
TARGET SOURCE    FSTYPE OPTIONS
/data  /dev/vdb1 xfs    rw,relatime,seclabel,attr2,inode64,logbufs=8
```

## UUID dan label sebagai rujukan stabil

Nama seperti `/dev/vdb` berubah ketika disk ditambah, dilepas, atau urutan deteksi berganti. UUID filesystem dibuat saat `mkfs` dan disimpan di superblock sehingga tetap sama sampai filesystem dibuat ulang. Karena itu entri `/etc/fstab` dan konfigurasi boot sebaiknya memakai `UUID=...`.

Symlink di `/dev/disk/by-uuid/` mengarah ke perangkat yang bersangkutan. Label juga bisa dipakai lewat `/dev/disk/by-label/`, tetapi lebih mudah bentrok bila tidak dikelola dengan disiplin. Membaca label tidak mengubah apa pun:

```bash
sudo xfs_admin -l /dev/vdb1
sudo tune2fs -l /dev/vdb2 | grep 'Filesystem volume name'
```

> [!CAUTION]
> Jangan mengubah UUID filesystem yang masih dirujuk `/etc/fstab` atau konfigurasi boot. Unmount lebih dulu, catat nilai lama, perbarui semua rujukan, dan uji dengan `mount -a` sebelum reboot.

## Membaca pemakaian ruang

Tanpa opsi, `df` mencetak total ruang, ruang terpakai, ruang bebas, dan persentase pemakaian dalam blok 1 KiB. Perangkat `tmpfs` dan `devtmpfs` adalah filesystem di memori; semua berkas yang ditulis ke sana hilang setelah reboot:

```text
$ df
Filesystem     1K-blocks    Used Available Use% Mounted on
devtmpfs          912584       0    912584   0% /dev
tmpfs             936516       0    936516   0% /dev/shm
tmpfs             936516   16812    919704   2% /run
tmpfs             936516       0    936516   0% /sys/fs/cgroup
/dev/vda3        8377344 1411332   6966012  17% /
/dev/vda1        1038336  169896    868440  17% /boot
tmpfs             187300       0    187300   0% /run/user/1000
```

Opsi `-h` memakai satuan biner KiB, MiB, dan GiB, sedangkan `-H` memakai satuan SI KB, MB, dan GB. Produsen hard disk biasanya memakai satuan SI saat mengiklankan kapasitas, sehingga angkanya bisa sedikit berbeda dengan tampilan `df -h`.

```bash
df -h
df -H
df -hT /var
df -i /var
```

`du` merunut satu pohon direktori dan menjumlahkan ukuran tiap berkas serta subdirektori. Secara default satuan yang dipakai adalah blok 1024 byte; `-h` dan `-H` membuat keluarannya mudah dibaca. Opsi `-s` hanya mencetak ringkasan total, dan beberapa direktori boleh disebut sekaligus:

```bash
du -h /usr/share | tail
du -sh /etc /boot /var
sudo du -xh --max-depth=1 /var 2>/dev/null | sort -h | tail
```

Contoh keluaran (nilai dapat berbeda):

```text
$ du -sh /etc /boot /var
23M     /etc
170M    /boot
133M    /var
```

Opsi `-x` membatasi penelusuran pada filesystem yang sama agar mount lain tidak ikut dihitung. Perlu diingat bahwa ruang byte dan inode adalah dua sumber daya terpisah. Filesystem bisa menolak berkas baru karena inode habis meskipun ruang byte masih besar, biasanya akibat sangat banyak berkas kecil. Periksa `df -hT` dan `df -i` berdampingan sebelum menyimpulkan bahwa disk penuh.

Rujukan lanjutan: halaman manual `df(1)` dan `du(1)`.

## Checklist

- [ ] `lsblk -f` dan `blkid` menunjukkan perangkat, tipe, dan UUID dengan benar.
- [ ] Pola nama SATA, virtio, NVMe, dan MMC dikenal sebelum menebak target perintah.
- [ ] `findmnt` dan `df -hT` dipakai untuk memeriksa mount yang sedang aktif.
- [ ] UUID dipahami sebagai rujukan stabil di `/etc/fstab`.
- [ ] Ruang byte (`df -hT`) dan inode (`df -i`) sama-sama diperiksa.
- [ ] Target perangkat diverifikasi sebelum operasi yang mengubah filesystem.

Pelajaran terkait: [Mount dan Unmount Filesystem](/system-administration/106-mount-dan-unmount-filesystem), [Menemukan File di Sistem](/system-administration/108-menemukan-file-di-sistem), dan [Menambahkan Partisi, Filesystem, dan Mount Persisten](/system-administration/179-menambahkan-partisi-filesystem-dan-mount-persisten).
