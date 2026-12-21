# Mengelola Arsip tar Terkompresi

Arsip adalah satu file biasa atau file perangkat yang menampung banyak file. File perangkat itu bisa berupa tape drive, flash drive, atau media lepas-pasang lain; bila yang dipakai file biasa, hasilnya mirip berkas zip yang akrab di banyak sistem operasi. Arsip dipakai untuk backup pribadi maupun untuk mengirim sekumpulan file lewat jaringan ketika cara lain seperti `rsync` tidak tersedia atau terlalu rumit. Arsip boleh dibuat dengan kompresi atau tanpa kompresi.

Utilitas `zip` yang mengilhami perbandingan itu memakai algoritma PKZIP dari alat ZIP karya Phil Katz untuk DOS. Algoritma ini terus berkembang dan di RHEL didukung oleh perintah `zip` dan `unzip`. Sejak `zip` diperkenalkan, banyak algoritma kompresi lain muncul dengan kelebihan masing-masing, tetapi untuk membuat arsip terkompresi bagi penggunaan umum, algoritma kompresi apa pun yang didukung `tar` dapat diterima.

## Aksi dan opsi tar

Di Linux, `tar` adalah perintah umum untuk membuat, mengelola, dan mengekstrak arsip. Arsip tar berupa urutan metadata dan data file yang disusun dengan indeks, sehingga file perorangan bisa dikeluarkan tanpa membongkar semuanya.

Salah satu aksi berikut wajib ada dalam setiap operasi `tar`:

- `-c` atau `--create`: membuat arsip.
- `-t` atau `--list`: menampilkan isi arsip.
- `-x` atau `--extract`: mengekstrak arsip.

Opsi lain yang sering menyertai aksi itu:

- `-v` atau `--verbose`: menampilkan file yang sedang diproses.
- `-f` atau `--file`: diikuti nama file arsip yang dibuat atau dibaca.
- `-p` atau `--preserve-permissions`: mempertahankan izin asli saat ekstraksi.
- `--xattrs`: menyimpan atribut extended.
- `--selinux`: menyimpan konteks SELinux.

Untuk memilih kompresi tersedia `-a` atau `--auto-compress` yang menentukan algoritma dari akhiran nama file, `-z` atau `--gzip` untuk `.tar.gz`, `-j` atau `--bzip2` untuk `.tar.bz2`, dan `-J` atau `--xz` untuk `.tar.xz`. Gaya opsi lama tanpa tanda dash masih didukung dan sering muncul di skrip lama, tetapi panduan ini memakai gaya opsi pendek atau panjang agar konsisten.

## Membuat arsip

Saat membuat arsip, nama file arsip menjadi argumen pertama setelah opsi, diikuti daftar file dan direktori yang disertakan. Jika sudah ada file dengan nama yang sama, `tar` menimpa arsip itu.

```bash
tar -cf mybackup.tar myapp1.log myapp2.log myapp3.log
ls mybackup.tar
```

User yang membuat arsip harus memiliki izin baca atas file yang disertakan. Membuat arsip `/etc` memerlukan hak root karena hanya administrator yang dapat membaca seluruh isinya. User biasa tetap bisa membuat arsip `/etc`, tetapi file yang tidak dapat dibacanya dan direktori yang tidak memiliki izin baca serta execute akan terlewat.

```bash
sudo tar -cf /root/etc-backup.tar /etc
tar: Removing leading `/' from member names
```

Secara default `tar` membuang garis miring awal dari path absolut agar isi arsip menjadi relatif. Ini lebih aman karena path absolut saat diekstrak selalu menimpa file yang sudah ada. Anda juga bisa menentukan path relatif sejak awal dengan `-C`, supaya struktur di dalam arsip sesuai keinginan:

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

Atribut extended seperti ACL dan konteks SELinux tidak ikut tersimpan secara default. Sertakan `--acls`, `--selinux`, dan `--xattrs` bila arsip dipakai untuk memindahkan sistem yang mengandalkan pengaturan tersebut. Hindari `-P` atau `--absolute-names` untuk arsip yang akan diekstrak di sistem lain.

## Melihat isi arsip

Gunakan `-t` bersama `-f` untuk mencantumkan isi arsip tanpa mengekstraknya:

```bash
tar -tf /root/etc-backup.tar
tar -tvzf /backup/www.tar.gz | head -n 10
```

Nama muncul dalam bentuk relatif karena garis miring awal sudah dibuang saat pembuatan. Untuk arsip terkompresi, opsi kompresi tidak wajib dicantumkan ketika hanya melihat daftar isi, karena jenis kompresi dibaca dari header arsip. Opsi `-v` menambahkan izin, kepemilikan, ukuran, dan waktu.

## Ekstraksi yang aman

Ekstraklah ke direktori kosong agar file lama tidak tertimpa:

```bash
sudo mkdir -p /restore/www
sudo tar -xzf /backup/www.tar.gz -C /restore/www
```

Saat root melakukan ekstraksi, pemilik dan grup asli dipertahankan. Saat user biasa melakukan ekstraksi, user itulah yang menjadi pemilik file hasil. Umask yang berlaku ikut mengubah izin file; gunakan `-p` atau `--preserve-permissions` untuk mempertahankan izin arsip. Pada ekstraksi oleh superuser, opsi ini sudah aktif secara default. Jika arsip dipindahkan ke sistem dengan UID yang berbeda, `--no-same-owner` membuat kepemilikan mengikuti user yang mengekstrak:

```bash
tar -xzf /backup/www.tar.gz -C /restore/www --no-same-owner
```

> [!CAUTION]
> Jangan mengekstrak arsip dari sumber tidak tepercaya sebagai root. Arsip dapat berisi path absolut, `..`, symlink ke luar direktori tujuan, atau file setuid. Periksa dengan `tar -tvf`, verifikasi checksum, dan ekstrak ke direktori terisolasi.

## Memilih kompresi

Tiga kompresi yang didukung `tar` memiliki kekuatan berbeda:

```bash
sudo tar -czf /backup/www.tar.gz -C /var www
sudo tar -cjf /backup/www.tar.bz2 -C /var www
sudo tar -cJf /backup/www.tar.xz -C /var www
```

gzip adalah metode lebih awal, paling cepat, dan paling luas tersedia. bzip2 menghasilkan arsip lebih kecil tetapi tidak seumum gzip. xz lebih baru dan memberi rasio kompresi terbaik. Efektivitas kompresi tergantung jenis data: file yang sudah terkompresi seperti gambar atau paket RPM biasanya tidak menyusut banyak.

Jika opsi kompresi yang salah dicantumkan, `tar` mengeluh karena jenis kompresi tidak cocok dengan isi file:

```text
$ tar -xzf /root/etcbackup.tar.xz
gzip: stdin: not in gzip format
tar: Child returned status 1
tar: Error is not recoverable: exiting now
```

`tar` juga dapat menekan kompresi dari nama arsip dengan `-a`, sehingga akhiran `.gz`, `.bz2`, atau `.xz` yang menentukan.

Ketika mengekstrak, `tar` mengenali sendiri kompresi yang dipakai, jadi opsi kompresi boleh dihilangkan. Kebalikannya berlaku untuk perintah `gzip`, `bzip2`, dan `xz` yang berdiri sendiri: ketiganya mengompres satu file tanpa membuat arsip, sehingga tidak bisa menyatukan banyak file atau satu direktori menjadi satu berkas. Untuk membuka kompresi tanpa mengekstrak isi arsip, pakai `gunzip`, `bunzip2`, atau `unxz`. Opsi `-l` pada `gzip` dan `xz` menunjukkan perkiraan ukuran setelah dikompresi, berguna untuk memastikan ruang cukup:

```text
$ gzip -l file.tar.gz
         compressed        uncompressed  ratio uncompressed_name
          221603125           303841280  27.1% file.tar
$ xz -l file.xz
Strms  Blocks   Compressed Uncompressed  Ratio  Check   Filename
    1       1    195.7 MiB    289.8 MiB  0.675  CRC64   file.xz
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

Rincian opsi ada di halaman manual `tar(1)`, `gzip(1)`, `gunzip(1)`, `bzip2(1)`, `bunzip2(1)`, `xz(1)`, dan `unxz(1)`.

## Checklist

- [ ] Buat arsip relatif dengan `-C` agar path di dalamnya rapi.
- [ ] Pilih kompresi `-z`, `-j`, atau `-J` sesuai kebutuhan.
- [ ] Periksa isi arsip dengan `tar -tvf` sebelum mengekstrak.
- [ ] Gunakan `--exclude` dan verifikasi hasilnya dengan `tar -tzf`.
- [ ] Verifikasi integritas arsip memakai `sha256sum -c`.

Pelajaran terkait: [Guided Exercise: Arsip tar](/system-administration/156-guided-exercise-arsip-tar), [Mentransfer File Antar Sistem Secara Aman](/system-administration/157-mentransfer-file-antar-sistem-secara-aman), dan [Menyinkronkan File Antar Sistem Secara Aman](/system-administration/159-menyinkronkan-file-antar-sistem-secara-aman).
