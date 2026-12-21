# Swap dan Opsi Mount yang Aman

Filesystem yang terpasang belum tentu aman dipakai. Lesson ini membahas swap, opsi mount untuk membatasi eksekusi dan izin, cara memvalidasi `/etc/fstab`, serta dua masalah ruang disk yang sering terlewat: inode habis dan perubahan ukuran yang berisiko.

## Swap sebagai cadangan memori

Swap dipakai ketika tekanan memori melebihi RAM. Tanpa swap, kernel bisa menghentikan proses penting. Swap bisa berupa partisi atau berkas. Swap file praktis untuk menambah ruang tanpa mengubah partisi.

```bash
swapon --show
free -h
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
```

`fallocate` bekerja cepat, tetapi pada beberapa filesystem lama ruang yang dialokasikan bisa berlubang. Jika ragu, gunakan `dd if=/dev/zero of=/swapfile bs=1M count=2048 status=progress`. Setelah aktif, tambahkan ke `/etc/fstab`:

```
/swapfile none swap defaults 0 0
```

Nilai `vm.swappiness` di `/etc/sysctl.d/` mengatur kecenderungan kernel memakai swap. Default biasanya 60; nilai lebih rendah membuat kernel menahan data di RAM lebih lama. Jangan menyetelnya ekstrem tanpa mengukur. Swap juga bukan pengganti RAM yang kurang; jika `si` dan `so` di `vmstat` terus tinggi, tambahkan memori atau kurangi beban.

## Opsi mount yang membatasi

Opsi mount dapat mengurangi risiko dari filesystem atau data yang tidak dipercaya. Untuk direktori data yang hanya berisi berkas, pasang tanpa izin eksekusi:

```
UUID=xxxx-xxxx /data xfs defaults,nodev,nosuid,noexec 0 0
```

- `nodev` mengabaikan berkas perangkat di dalam filesystem.
- `nosuid` mengabaikan bit setuid dan setgid.
- `noexec` melarang eksekusi biner atau skrip dari filesystem.
- `ro` memasang read-only untuk arsip atau data yang tidak boleh berubah.

Jangan memasang `/home` atau direktori yang memuat biner dengan `noexec` tanpa menguji; pengguna bisa gagal menjalankan skrip atau aplikasi. Opsi dipisahkan koma tanpa spasi. Untuk XFS, opsi default sudah mencakup perilaku yang wajar; tambahkan hanya yang memang dibutuhkan.

## Memvalidasi fstab

Kesalahan kecil di `/etc/fstab` bisa membuat boot berhenti di mode darurat. Setelah mengedit, backup dulu berkasnya, lalu uji:

```bash
sudo cp /etc/fstab /etc/fstab.bak
sudo findmnt --verify
sudo mount -a
sudo systemctl daemon-reload
```

`findmnt --verify` memeriksa sintaks dan rujukan perangkat tanpa memasang. `mount -a` mencoba semua entri yang belum terpasang. Jika muncul error, perbaiki sebelum reboot dan jangan menganggap reboot akan menyelesaikannya. Selalu siapkan akses konsol atau snapshot VM saat mengubah fstab.

## Inode dan peringatan sebelum operasi disk

`df -hT` bisa menunjukkan ruang masih lega padahal filesystem penuh, karena inode habis. Ini sering terjadi pada direktori dengan banyak berkas kecil, seperti cache, antrean surat, atau sesi.

```bash
df -i
df -hT
du -xhd1 /var 2>/dev/null | sort -h | tail
```

Jika `IUse%` mendekati 100%, cari direktori dengan jumlah berkas besar, bukan hanya ukuran besar. Untuk XFS, jumlah inode dinamis tetapi tetap bisa habis pada kondisi tertentu.

Sebelum memformat, memperkecil, memperbesar, atau melepas filesystem, pastikan target perangkat benar dengan `lsblk`, `blkid`, dan `findmnt`. Operasi `mkfs`, `parted`, `lvreduce`, dan penghapusan partisi menghapus data; lakukan hanya di VM lab dengan snapshot atau akses konsol. XFS tidak bisa diperkecil, dan ext4 hanya bisa diperkecil setelah unmount dengan prosedur yang benar.

## Checklist

- Swap aktif terlihat di `swapon --show` dan tercatat di fstab bila permanen.
- Opsi `nodev,nosuid,noexec` dipilih sesuai fungsi direktori.
- fstab divalidasi dengan `findmnt --verify` dan `mount -a`.
- Inode diperiksa dengan `df -i` sebelum menyimpulkan disk aman.
