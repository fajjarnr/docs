# Mount dan Unmount Filesystem

Mengetahui nama perangkat belum membuat isinya bisa dibaca. Filesystem harus dipasang ke sebuah direktori dulu, dan setelah selesai dipakai harus dilepas dengan benar agar data di cache tersimpan. Pelajaran ini membahas `mount`, `umount`, rujukan UUID, hambatan berupa proses yang masih membuka direktori, serta jejak yang ditinggalkan setelah reboot.

## Memasang filesystem secara manual

`mount` memerlukan hak root. Argumen pertama menentukan filesystem yang dipasang, argumen kedua menentukan direktori mount point. Rujukan filesystem boleh berupa nama berkas perangkat di `/dev` atau UUID-nya:

```bash
sudo mkdir -p /mnt/data
sudo mount /dev/vdb1 /mnt/data
findmnt /mnt/data
df -hT /mnt/data
```

Direktori `/mnt` memang disediakan untuk mount point sementara. Direktori mount point harus sudah ada sebelum perintah dijalankan. Jika direktori itu tidak kosong, berkas lama menjadi tertutup selama filesystem terpasang dan muncul kembali setelah unmount. Itulah sebabnya mount point sebaiknya dibuat kosong.

Contoh keluaran verifikasi (nilai dapat berbeda):

```text
$ findmnt /mnt/data
TARGET    SOURCE    FSTYPE OPTIONS
/mnt/data /dev/vdb1 xfs    rw,relatime,seclabel,attr2,inode64,logbufs=8
```

Nama perangkat bergantung pada jenis bus dan urutan deteksi. Perangkat yang hot-plug, seperti SSD atau flashdisk USB, bisa masuk lewat port berbeda di setiap sesi. Karena itu UUID lebih aman dipakai untuk rujukan jangka panjang. UUID disimpan di superblock filesystem dan tetap sama sampai filesystem dibuat ulang.

```bash
lsblk -fp
sudo mount UUID="efd314d0-b56e-45db-bbb3-3f32ae98f652" /mnt/data
```

Perintah `lsblk -fp` menampilkan jalur perangkat lengkap, tipe filesystem, UUID, dan mount point. Kolom mount point kosong bagi filesystem yang belum dipasang. Partition size juga membantu: jika yang dicari berukuran 9,3 GB, maka perangkat berukuran itu yang dipilih, bukan sekadar nama yang terlihat mirip.

Mount yang dilakukan dengan `mount` tidak otomatis terulang setelah reboot. Pemasangan persisten memakai `/etc/fstab`, yang dibahas lebih lanjut di [Menambahkan Partisi, Filesystem, dan Mount Persisten](/system-administration/179-menambahkan-partisi-filesystem-dan-mount-persisten).

Di lingkungan grafis, media lepas pasang dipasang otomatis saat terdeteksi. Titik mount-nya berada di `/run/media/USERNAME/LABEL`, dengan `USERNAME` adalah pengguna yang sedang login dan `LABEL` adalah label media. Sebelum mencabut perangkat, tetap lepas semua filesystem-nya lebih dulu.

## Melepas filesystem dengan aman

Data filesystem lewat cache memori saat sistem berjalan. Proses unmount menyiram data itu ke disk sebelum membebaskan perangkat. Shutdown dan reboot melakukan hal yang sama untuk seluruh filesystem, tetapi untuk media lepas pasang Anda tidak boleh menunggu sampai saat itu:

```bash
sudo umount /mnt/data
```

`umount` menolak melepas mount point yang masih dipakai proses. Contoh paling umum adalah shell yang berada tepat di dalam direktori tersebut:

```text
$ cd /mnt/data
$ umount /mnt/data
umount: /mnt/data: target is busy.
```

Gunakan `lsof` atau `fuser` untuk melihat siapa yang masih membuka berkas di bawah mount point:

```bash
lsof /mnt/data
sudo fuser -vm /mnt/data
```

```text
COMMAND  PID USER   FD   TYPE DEVICE SIZE/OFF NODE NAME
bash    1593 root  cwd    DIR 253,17        6  128 /mnt/data
lsof    2532 root  cwd    DIR 253,17       19  128 /mnt/data
```

Baris dengan `cwd` menunjukkan direktori kerja proses. Tunggu proses selesai, kirim `SIGTERM` atau `SIGKILL` bila memang perlu, atau cukup pindah keluar dari direktori itu:

```bash
cd
sudo umount /mnt/data
```

> [!CAUTION]
> `umount -l` memutus akses segera, tetapi proses yang masih membuka berkas bisa terus menulis. Pakai lazy unmount hanya sebagai jalan darurat. Jangan pernah mencabut kabel atau menghapus perangkat selama filesystem masih terpasang.

## Entri permanen di /etc/fstab

Agar filesystem terpasang saat boot, tambahkan satu baris ke `/etc/fstab` yang berisi UUID, mount point, tipe filesystem, opsi, dan dua kolom cadangan untuk dump serta pass. Untuk XFS, kolom pass biasanya `0`; untuk ext4 non-root, nilai `2` lazim dipakai:

```text
UUID=1b2c3d4e-5f60-4718-9a0b-1c2d3e4f5a6b /data xfs defaults,nodev,nosuid 0 0
```

Salin UUID dari `blkid`, jangan mengetiknya dari ingatan. Simpan cadangan file sebelum mengubahnya, lalu validasi dua lapis:

```bash
sudo cp /etc/fstab /etc/fstab.bak
sudo vi /etc/fstab
sudo findmnt --verify
sudo mount -a
sudo systemctl daemon-reload
findmnt /data
```

`findmnt --verify` memeriksa sintaks dan rujukan tanpa benar-benar memasang. `mount -a` mencoba memasang semua entri yang belum aktif, sedangkan `systemctl daemon-reload` membuat systemd membaca ulang unit mount turunan fstab.

> [!CAUTION]
> Kesalahan UUID, tipe filesystem, atau opsi di `/etc/fstab` dapat membuat boot berhenti di mode darurat. Selalu backup fstab, uji dengan `findmnt --verify` dan `mount -a`, dan pastikan akses konsol tersedia sebelum reboot.

## Opsi mount yang membatasi

Opsi dipisahkan koma tanpa spasi. Beberapa opsi mengurangi risiko dari filesystem yang berisi data tidak dipercaya:

- `nodev` mengabaikan berkas perangkat di dalam filesystem.
- `nosuid` mengabaikan bit setuid dan setgid.
- `noexec` melarang eksekusi biner maupun skrip dari filesystem.
- `ro` memasang filesystem secara read-only untuk arsip atau investigasi.

Untuk direktori yang hanya menyimpan data, kombinasi `defaults,nodev,nosuid,noexec` masuk akal. Jangan memakai `noexec` pada `/home` atau direktori tempat pengguna menjalankan skrip sebelum dampaknya diuji.

> [!TIP]
> Uji opsi secara sementara sebelum menulisnya ke fstab: `sudo mount -o defaults,nodev,nosuid,noexec /dev/vdb1 /data`, lalu periksa dengan `findmnt /data`.

## Swap dan filesystem khusus

Swap bukan filesystem yang dipasang ke direktori. Ia adalah ruang memori virtual yang diaktifkan dengan `swapon` dan dilepas dengan `swapoff`. Di `/etc/fstab`, entri swap memakai tipe `swap` dan mount point `none`. Pembahasannya ada di pelajaran terpisah.

Rujukan lanjutan: halaman manual `lsblk(8)`, `mount(8)`, `umount(8)`, dan `lsof(8)`.

## Checklist

- [ ] Mount point dibuat sebelum `sudo mount` dan dibuktikan dengan `findmnt`.
- [ ] Rujukan UUID dipertimbangkan karena nama perangkat bisa berganti.
- [ ] Perangkat yang sibuk ditelusuri dengan `lsof` atau `fuser` sebelum `umount`.
- [ ] Entri `/etc/fstab` memakai UUID dan sudah diuji dengan `mount -a`.
- [ ] Opsi `nodev,nosuid,noexec` dipilih sesuai fungsi direktori.
- [ ] Backup fstab dan akses konsol tersedia sebelum reboot.

Pelajaran terkait: [Mengidentifikasi Filesystem dan Perangkat](/system-administration/104-mengidentifikasi-filesystem-dan-perangkat), [Guided Exercise: Mount dan Unmount](/system-administration/107-guided-exercise-mount-dan-unmount), dan [Lab: Mengakses Filesystem Linux](/system-administration/110-lab-mengakses-filesystem-linux).
