# Mengelola Arsip tar Terkompresi

`tar` menggabungkan banyak file menjadi satu arsip, lalu kompresor seperti gzip, bzip2, atau xz memperkecil ukurannya. Arsip terkompresi dipakai untuk backup, migrasi server, dan pengiriman data dalam satu file. Pelajaran ini membahas membuat arsip, memilih kompresi, mengecualikan path, memeriksa isi, dan mengekstrak dengan aman.

## Membuat arsip dari path relatif

Operasi dasar `tar`: `-c` membuat arsip, `-t` menampilkan isi, dan `-x` mengekstrak. Buat arsip relatif terhadap direktori sumber agar path di dalamnya jelas:

```bash
sudo tar -czf /backup/nginx.tar.gz -C /etc nginx
tar -tzf /backup/nginx.tar.gz | head -n 5
```

Contoh output (nilai dapat berbeda):

```text
nginx/
nginx/nginx.conf
nginx/conf.d/
nginx/conf.d/default.conf
nginx/mime.types
```

Opsi `-C /etc` membuat `tar` berpindah ke `/etc` sebelum mengambil `nginx`, sehingga arsip menyimpan `nginx/...`. Jika Anda menjalankan `tar -czf /backup/nginx.tar.gz /etc/nginx`, GNU tar menghapus garis miring awal dan menyimpan `etc/nginx/...` dengan peringatan. Jangan memakai opsi `-P` atau `--absolute-names` untuk arsip yang akan diekstrak di sistem lain karena path absolut dapat menimpa file sistem.

## Kompresi gzip, bzip2, dan xz

Tambahkan opsi kompresi saat membuat arsip:

```bash
sudo tar -czf /backup/www.tar.gz -C /var www
sudo tar -cjf /backup/www.tar.bz2 -C /var www
sudo tar -cJf /backup/www.tar.xz -C /var www
```

`-z` memakai gzip, `-j` memakai bzip2, dan `-J` memakai xz. gzip cepat dan kompatibel, bzip2 lebih lambat, sedangkan xz menghasilkan arsip paling kecil tetapi paling lambat. Untuk backup harian, gzip cukup; untuk arsip lama, xz menghemat ruang.

## Melihat isi dan mengekstrak

Periksa isi arsip sebelum mengekstrak:

```bash
tar -tvzf /backup/www.tar.gz | head -n 10
sudo mkdir -p /restore/www
sudo tar -xzf /backup/www.tar.gz -C /restore/www
```

Opsi `-t` menampilkan daftar, sedangkan `-v` menampilkan izin, kepemilikan, ukuran, dan waktu. Saat mengekstrak, sebutkan opsi kompresi yang sesuai (`-xzf`, `-xjf`, atau `-xJf`) dan tujuan dengan `-C`. Ekstrak ke direktori kosong agar hasilnya dapat diperiksa sebelum disalin ke lokasi sebenarnya.

> [!CAUTION]
> Jangan mengekstrak arsip dari sumber tidak tepercaya sebagai root. Arsip dapat berisi path absolut, `..`, symlink ke luar direktori tujuan, atau file setuid. Periksa dengan `tar -tvf`, verifikasi checksum, dan ekstrak ke direktori terisolasi.

Saat diekstrak sebagai root, `tar` mempertahankan pemilik dan izin asli. Jika arsip dipindahkan ke sistem dengan UID berbeda, gunakan `--no-same-owner` agar kepemilikan mengikuti user yang mengekstrak:

```bash
tar -xzf /backup/www.tar.gz -C /restore/www --no-same-owner
```

## Mengecualikan path

Arsip konfigurasi atau aplikasi sering tidak perlu menyertakan cache, log sementara, atau data besar:

```bash
sudo tar -czf /backup/www.tar.gz -C /var --exclude='*.log' --exclude='www/cache' www
tar -tzf /backup/www.tar.gz | grep -E "\.log|cache" || echo "tidak ada file yang dikecualikan di arsip"
```

Pola `--exclude` dicocokkan dengan path yang tersimpan di arsip. Pola tanpa garis miring seperti `cache` cocok dengan komponen bernama `cache` di level mana pun, sedangkan `www/cache` lebih spesifik. Periksa daftar isi untuk memastikan pengecualian bekerja.

## Verifikasi integritas

Pastikan arsip dapat dibaca dan tidak berubah setelah dipindahkan. Catat checksum di file terpisah:

```bash
sha256sum /backup/www.tar.gz | sudo tee /backup/www.tar.gz.sha256 >/dev/null
sudo sha256sum -c /backup/www.tar.gz.sha256
tar -tzf /backup/www.tar.gz >/dev/null && echo "arsip dapat dibaca"
```

`sha256sum -c` melaporkan `OK` jika isi arsip cocok, sedangkan pemeriksaan daftar isi memastikan arsip tidak terpotong.

> [!TIP]
> Beri nama arsip dengan tanggal, misalnya `www-2026-12-21.tar.gz`, dan simpan file checksum di direktori yang sama.

## Checklist

- [ ] Buat arsip relatif dengan `-C` agar path di dalamnya rapi.
- [ ] Pilih kompresi `-z`, `-j`, atau `-J` sesuai kebutuhan.
- [ ] Periksa isi arsip dengan `tar -tvf` sebelum mengekstrak.
- [ ] Gunakan `--exclude` dan verifikasi hasilnya dengan `tar -tzf`.
- [ ] Verifikasi integritas arsip memakai `sha256sum -c`.

Pelajaran terkait: [Guided Exercise: Arsip tar](/system-administration/156-guided-exercise-arsip-tar), [Mentransfer File Antar Sistem Secara Aman](/system-administration/157-mentransfer-file-antar-sistem-secara-aman), dan [Menyinkronkan File Antar Sistem Secara Aman](/system-administration/159-menyinkronkan-file-antar-sistem-secara-aman).
