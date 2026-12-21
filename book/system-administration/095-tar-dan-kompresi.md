# Arsip tar dan Kompresi

Backup, migrasi server, dan pengiriman data sering membutuhkan banyak berkas dalam satu paket. `tar` menggabungkan berkas menjadi satu arsip, lalu kompresor seperti gzip, bzip2, atau xz memperkecil ukurannya. Memahami cara membuat, membaca isi, mengekstrak, dan mengecualikan path penting agar arsip tidak salah tempat atau membawa data yang tidak perlu.

## Membuat, membaca, dan mengekstrak

Tiga operasi dasar `tar`:

```bash
tar -cf backup.tar /etc/nginx
tar -tf backup.tar
tar -xf backup.tar -C /restore
```

`-c` membuat arsip, `-t` menampilkan isi, dan `-x` mengekstrak. Opsi `-C` menentukan direktori tujuan ekstraksi. Sebaiknya buat arsip relatif terhadap direktori agar path di dalamnya tidak absolut:

```bash
cd /etc && tar -cf /backup/nginx.tar nginx
```

Mengarsipkan path absolut bisa membuat ekstraksi menulis ke lokasi aslinya dan menimpa berkas sistem. Selalu ekstrak ke direktori kosong kecuali Anda benar-benar tahu isinya. Sebelum mengekstrak arsip asing, periksa daftar isinya dengan `tar -tvf`.

## Kompresi

`tar` bisa langsung memakai kompresor lewat opsi `-z` untuk gzip, `-j` untuk bzip2, dan `-J` untuk xz:

```bash
tar -czf backup.tar.gz /etc/nginx
tar -cjf backup.tar.bz2 /var/www
tar -cJf backup.tar.xz /var/lib/postgresql
```

Tradeoff-nya: gzip cepat dan kompatibel, bzip2 lebih kecil tetapi lebih lambat, xz paling kecil tetapi paling lambat dan memakan memori. Untuk backup harian yang berubah, gzip sering cukup. Untuk arsip lama yang jarang diakses, xz menghemat ruang. Uji kecepatan dan rasio pada data Anda sendiri sebelum memilih.

Sebut opsi dekompresi yang sama saat mengekstrak agar tidak bergantung pada deteksi ekstensi:

```bash
tar -xzf backup.tar.gz -C /restore
tar -xJf backup.tar.xz -C /restore
```

## Mengecualikan path

Arsip konfigurasi sering tidak perlu menyertakan cache, log sementara, atau direktori data besar. Gunakan `--exclude`:

```bash
tar -czf www.tar.gz --exclude='*.log' --exclude='var/www/cache' /var/www
```

Uji dulu daftar isi hasilnya dengan `tar -tzf www.tar.gz | head` dan `grep` untuk memastikan pola pengecualian tepat. Pola `--exclude` mengikuti path yang tersimpan dalam arsip, jadi tulis relatif terhadap titik awal arsip atau gunakan wildcard yang sesuai.

## Izin dan keamanan ekstrak

Tar menyimpan kepemilikan, izin, dan timestamp. Saat diekstrak sebagai root, berkas kembali ke pemilik aslinya. Jika tujuan berbeda dan kepemilikan tidak diinginkan, ekstrak sebagai pengguna biasa atau gunakan `--no-same-owner`.

Jangan mengekstrak arsip dari sumber tidak terpercaya sebagai root. Arsip bisa berisi symlink yang mengarah ke luar direktori tujuan atau berkas setuid yang berbahaya. Periksa dengan `tar -tvf` sebelum mengekstrak, dan batasi ekstraksi ke direktori kosong yang terisolasi. Untuk arsip yang datang dari luar, pertimbangkan memeriksa checksum dan tanda tangannya terlebih dahulu.

Saat membuat arsip untuk dipindahkan ke sistem lain, ingat bahwa angka UID dan GID bisa menunjuk ke pengguna berbeda di tujuan. Jika isinya hanya konfigurasi, `--no-same-owner` saat ekstrak lebih aman dan menghindari pemilik yang salah.

## Ringkasan

Gunakan `tar -czf` untuk arsip gzip yang cepat, `-cjf` untuk bzip2, dan `-cJf` untuk xz yang paling hemat tetapi lambat. Buat arsip dari path relatif, batasi isi dengan `--exclude`, dan selalu periksa `tar -tvf` sebelum ekstrak. Jangan mengekstrak arsip tidak terpercaya sebagai root, dan pilih opsi kepemilikan yang sesuai dengan sistem tujuan.
