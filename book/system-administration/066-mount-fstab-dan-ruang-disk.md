# Mount, fstab, dan Ruang Disk

Filesystem yang sudah dibuat belum bisa dipakai sebelum dipasang ke sebuah direktori. Pelajaran ini membahas `mount` dan `umount`, entri permanen di `/etc/fstab`, pemantauan ruang disk, serta pemeriksaan inode. Swap file dibahas di [Swap dan Opsi Mount yang Aman](/system-administration/067-swap-dan-opsi-mount-aman), swap pada partisi di [Partisi Disk dan Swap](/system-administration/110-partisi-disk-dan-swap), dan pertumbuhan XFS di [LVM dan XFS](/system-administration/111-lvm-dan-xfs).

## Mount dan umount

Buat mount point, lalu pasang filesystem:

```bash
sudo mkdir -p /data
sudo mount /dev/sdb1 /data
mount | grep /data
df -hT /data
```

Contoh output (nilai dapat berbeda):

```text
$ df -hT /data
Filesystem     Type  Size  Used Avail Use% Mounted on
/dev/sdb1      xfs    10G  1.2G  8.8G  12% /data
$ findmnt /data
TARGET SOURCE    FSTYPE OPTIONS
/data  /dev/sdb1 xfs    rw,relatime,seclabel,attr2,inode64,logbufs=8
```

Untuk uji sementara, pasang lewat perangkat atau UUID. Semua filesystem yang sedang terpasang bisa dilihat dengan `findmnt` atau `mount`. Untuk melepas, gunakan `umount /data`. Jika target sibuk, cari proses yang memakai direktori dengan `lsof +D /data` atau `fuser -vm /data`, lalu hentikan prosesnya dengan benar. Jangan memakai `umount -l` kecuali dalam keadaan darurat; lazy unmount memutus akses tetapi proses yang terbuka tetap menulis data.

## Entri permanen di /etc/fstab

Agar filesystem terpasang otomatis saat boot, tambahkan baris ke `/etc/fstab`:

```text
UUID=xxxx-xxxx /data xfs defaults 0 0
```

Jangan memakai nama perangkat di fstab. Jika salah menulis UUID atau tipe filesystem, boot bisa masuk mode darurat dan meminta root untuk memperbaiki. Selalu verifikasi fstab sebelum reboot:

```bash
sudo mount -a
systemctl daemon-reload
```

`mount -a` akan mencoba memasang semua entri yang belum terpasang. Jika tidak ada error, konfigurasi fstab valid. Jika ada error, perbaiki segera sebelum reboot. `systemctl daemon-reload` memastikan systemd membaca ulang unit mount turunan fstab. Setelah reboot, periksa hasilnya dengan `findmnt /data` dan `df -hT /data`.

> [!CAUTION]
> Kesalahan UUID, tipe filesystem, atau opsi di `/etc/fstab` dapat membuat boot gagal ke mode darurat. Selalu backup fstab, validasi dengan `findmnt --verify` dan `mount -a`, dan siapkan akses konsol sebelum reboot.

## Memantau ruang disk

`df` melaporkan ruang per filesystem, `du` melaporkan pemakaian per direktori.

```bash
df -hT
df -i
du -sh /var/log/*
du -xh --max-depth=1 / 2>/dev/null | sort -h
```

`df -hT` menunjukkan tipe filesystem. `df -i` memeriksa inode; filesystem bisa penuh karena inode habis meskipun ruang byte masih ada. `du -x` melewati mount point lain, sehingga tidak menjumlah data di disk lain.

Contoh output (nilai dapat berbeda):

```text
$ df -i / /var
Filesystem     Inodes IUsed  IFree IUse% Mounted on
/dev/sda2      10485760 84210 10401550    1% /
/dev/mapper/rhel-var 5242880 4194304 1048576 80% /var
```

## Inode dan peringatan sebelum operasi disk

`df -hT` bisa menunjukkan ruang masih lega padahal filesystem penuh, karena inode habis. Ini sering terjadi pada direktori dengan banyak file kecil, seperti cache, antrean surat, atau sesi.

```bash
df -i
df -hT
du -xhd1 /var 2>/dev/null | sort -h | tail
```

Jika `IUse%` mendekati 100%, cari direktori dengan jumlah file besar, bukan hanya ukuran besar. Untuk XFS, jumlah inode dinamis tetapi tetap bisa habis pada kondisi tertentu.

Sebelum memformat, memperkecil, memperbesar, atau melepas filesystem, pastikan target perangkat benar dengan `lsblk`, `blkid`, dan `findmnt`. Operasi `mkfs`, `parted`, `lvreduce`, dan penghapusan partisi menghapus data; lakukan hanya di VM lab dengan snapshot atau akses konsol. XFS tidak bisa diperkecil, dan ext4 hanya bisa diperkecil setelah unmount dengan prosedur yang benar.

## Memperbesar XFS

`xfs_growfs` memperluas filesystem yang sedang mounted sampai batas perangkat di bawahnya. Jika filesystem berada di partisi atau logical volume LVM, perangkat itu harus diperbesar lebih dulu; `xfs_growfs` saja tidak menambah ruang bila perangkat belum diperluas. Langkah `lvextend` dan pemeriksaan ukuran dibahas di [LVM dan XFS](/system-administration/111-lvm-dan-xfs).

```bash
sudo xfs_growfs /data
df -hT /data
```

Selalu backup data penting sebelum mengubah ukuran perangkat atau filesystem, lalu verifikasi dengan `df -hT /data`.

## Checklist

- [ ] Filesystem terpasang dan terlihat di `findmnt`.
- [ ] Entri `/etc/fstab` memakai UUID dan sudah diuji dengan `mount -a`.
- [ ] Ruang dan inode diperiksa dengan `df -hT` dan `df -i`.
- [ ] Perluasan XFS dilakukan setelah perangkat di bawahnya cukup besar.

Pelajaran terkait: [Partisi dan Filesystem](/system-administration/065-partisi-dan-filesystem), [Swap dan Opsi Mount yang Aman](/system-administration/067-swap-dan-opsi-mount-aman), dan [LVM dan XFS](/system-administration/111-lvm-dan-xfs).
