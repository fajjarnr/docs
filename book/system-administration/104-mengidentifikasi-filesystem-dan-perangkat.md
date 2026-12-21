# Mengidentifikasi Filesystem dan Perangkat

Sebelum memasang atau memperbaiki filesystem, Anda perlu tahu perangkat apa yang ada, filesystem apa yang sudah terpasang, dan bagaimana perangkat tersebut dirujuk. Pelajaran ini membahas identifikasi disk, partisi, UUID, serta pemakaian ruang dan inode di RHEL 9.

## Disk, partisi, dan filesystem

Linux membagi penyimpanan menjadi beberapa lapis. Disk fisik atau virtual seperti `/dev/vda` atau `/dev/sda` dapat berisi tabel partisi dengan partisi seperti `/dev/vda1`. Di atas partisi atau logical volume LVM seperti `/dev/mapper/rhel-root`, filesystem diformat, misalnya XFS atau ext4, lalu dipasang ke sebuah direktori (mount point). Tanpa dipasang, isi filesystem tidak terlihat di hierarki direktori.

XFS adalah filesystem default RHEL 9 dan cocok untuk filesystem besar yang dapat diperluas saat terpasang dengan `xfs_growfs`. Ext4 menjadi alternatif yang bisa diperkecil setelah unmount. Pilihan ini memengaruhi operasi lanjutan, tetapi keduanya diperiksa dengan perintah dasar yang sama.

## Melihat perangkat blok

`lsblk` membaca informasi perangkat dari kernel dan menampilkan pohon disk beserta partisinya. Opsi `-f` menambahkan informasi filesystem, label, UUID, dan titik mount:

```bash
lsblk
lsblk -f
lsblk -o NAME,SIZE,FSTYPE,UUID,MOUNTPOINTS
```

Contoh output (nilai dapat berbeda):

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

Untuk membaca signature filesystem dan UUID, gunakan `blkid`. Untuk melihat apa yang sedang terpasang beserta opsinya, gunakan `findmnt`. `df -hT` merangkum ruang tiap filesystem dan tipenya.

```bash
lsblk -f /dev/vdb
sudo blkid /dev/vdb1
ls -l /dev/disk/by-uuid/
findmnt /data
df -hT
df -i
```

Contoh output (nilai dapat berbeda):

```text
$ sudo blkid /dev/vdb1
/dev/vdb1: LABEL="data" UUID="1b2c3d4e-5f60-4718-9a0b-1c2d3e4f5a6b" TYPE="xfs"
$ findmnt /data
TARGET SOURCE    FSTYPE OPTIONS
/data  /dev/vdb1 xfs    rw,relatime,seclabel,attr2,inode64,logbufs=8
```

## UUID, label, dan nama perangkat

Nama `/dev/vdb` atau `/dev/sdb` dapat berubah ketika disk ditambah, dilepas, atau urutan inisialisasi berubah. Sebaliknya, UUID filesystem dibuat saat `mkfs` dan tetap melekat pada filesystem tersebut. Karena itu, entri `/etc/fstab` dan konfigurasi boot sebaiknya memakai `UUID=...`, bukan nama perangkat.

Symlink di `/dev/disk/by-uuid/` mengarah ke perangkat yang sesuai. Label seperti `data` juga bisa dipakai lewat `/dev/disk/by-label/`, tetapi label lebih mudah bentrok jika tidak dikelola. Melihat label tidak mengubah apa pun:

```bash
sudo xfs_admin -l /dev/vdb1
sudo tune2fs -l /dev/vdb2 | grep 'Filesystem volume name'
```

> [!CAUTION]
> Jangan mengubah UUID filesystem yang masih dirujuk `/etc/fstab` atau konfigurasi boot. Unmount lebih dulu, catat nilai lama, perbarui semua rujukan, dan uji dengan `mount -a` sebelum reboot.

## Ruang byte dan inode

`df -hT` menunjukkan ruang berdasarkan byte, sedangkan `df -i` menunjukkan pemakaian inode. Filesystem dapat menolak file baru karena inode habis meskipun ruang byte masih banyak, biasanya akibat banyak file kecil. `du` membantu menemukan direktori pemakai ruang:

```bash
df -hT /var
df -i /var
sudo du -xh --max-depth=1 /var 2>/dev/null | sort -h | tail
```

Opsi `-x` pada `du` membatasi pencarian pada filesystem yang sama sehingga mount lain tidak ikut terhitung. Periksa `df -hT` dan `df -i` bersamaan sebelum menyimpulkan filesystem penuh.

## Checklist

- [ ] `lsblk -f` dan `blkid` menunjukkan perangkat, tipe, dan UUID dengan benar.
- [ ] `findmnt` dan `df -hT` dipakai untuk memeriksa mount yang sedang aktif.
- [ ] UUID dipahami sebagai rujukan stabil di `/etc/fstab`.
- [ ] Ruang byte (`df -hT`) dan inode (`df -i`) sama-sama diperiksa.
- [ ] Target perangkat diverifikasi sebelum operasi yang mengubah filesystem.

Pelajaran terkait: [Mount dan Unmount Filesystem](/system-administration/106-mount-dan-unmount-filesystem), [Menemukan File di Sistem](/system-administration/108-menemukan-file-di-sistem), dan [Menambahkan Partisi, Filesystem, dan Mount Persisten](/system-administration/179-menambahkan-partisi-filesystem-dan-mount-persisten).
