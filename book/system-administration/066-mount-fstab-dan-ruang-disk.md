# Mount, fstab, dan Ruang Disk

Filesystem yang sudah dibuat belum bisa dipakai sebelum dipasang ke sebuah direktori. Lesson ini membahas `mount` dan `umount`, entri permanen di `/etc/fstab`, pemantauan ruang disk, swap, dan memperbesar XFS.

## Mount dan umount

Buat mount point, lalu pasang filesystem:

```bash
sudo mkdir -p /data
sudo mount /dev/sdb1 /data
mount | grep /data
df -hT /data
```

Untuk uji sementara, pasang lewat perangkat atau UUID. Semua filesystem yang sedang terpasang bisa dilihat dengan `findmnt` atau `mount`. Untuk melepas, gunakan `umount /data`. Jika target sibuk, cari proses yang memakai direktori dengan `lsof +D /data` atau `fuser -vm /data`, lalu hentikan prosesnya dengan benar. Jangan memakai `umount -l` kecuali dalam keadaan darurat; lazy unmount memutus akses tetapi proses yang terbuka tetap menulis data.

## Entri permanen di /etc/fstab

Agar filesystem terpasang otomatis saat boot, tambahkan baris ke `/etc/fstab`:

```
UUID=xxxx-xxxx /data xfs defaults 0 0
```

Jangan memakai nama perangkat di fstab. Jika salah menulis UUID atau tipe filesystem, boot bisa masuk mode darurat dan meminta root untuk memperbaiki. Selalu verifikasi fstab sebelum reboot:

```bash
sudo mount -a
systemctl daemon-reload
```

`mount -a` akan mencoba memasang semua entri yang belum terpasang. Jika tidak ada error, konfigurasi fstab valid. Jika ada error, perbaiki segera sebelum reboot. `systemctl daemon-reload` memastikan systemd membaca ulang unit mount turunan fstab. Setelah reboot, periksa hasilnya dengan `findmnt /data` dan `df -hT /data`.

## Memantau ruang disk

`df` melaporkan ruang per filesystem, `du` melaporkan pemakaian per direktori.

```bash
df -hT
df -i
du -sh /var/log/*
du -xh --max-depth=1 / 2>/dev/null | sort -h
```

`df -hT` menunjukkan tipe filesystem. `df -i` memeriksa inode; filesystem bisa penuh karena inode habis meskipun ruang byte masih ada. `du -x` melewati mount point lain, sehingga tidak menjumlah data di disk lain.

## Swap dasar

Swap adalah ruang disk yang dipakai ketika RAM tidak cukup. Lihat swap aktif dengan `swapon --show` dan `free -h`. Menambahkan swap file dilakukan dengan membuat berkas, mengatur izinnya, lalu memformat dan mengaktifkannya:

```bash
sudo dd if=/dev/zero of=/swapfile bs=1M count=2048 status=progress
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap defaults 0 0' | sudo tee -a /etc/fstab
```

## Memperbesar XFS

Jika partisi LVM diperbesar dan filesystem-nya XFS, perluas filesystem saat mounted. Contoh untuk `/dev/mapper/rhel-data` di `/data`:

```bash
sudo lvextend -L +5G /dev/mapper/rhel-data
sudo xfs_growfs /data
```

Agar XFS bisa diperbesar, perangkat di bawahnya harus lebih besar dulu, misalnya partisi atau logical volume. `xfs_growfs` hanya memperluas filesystem sampai batas perangkat. Selalu backup data penting sebelum mengubah ukuran perangkat atau filesystem, lalu verifikasi dengan `df -hT /data`.
