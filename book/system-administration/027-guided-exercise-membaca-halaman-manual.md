# Guided Exercise: Membaca Halaman Manual

Pada latihan ini Anda menemukan opsi perintah dan format file konfigurasi dari dokumentasi yang terpasang di RHEL 9. Semua langkah dijalankan sebagai user biasa.

## Tujuan dan persiapan

Anda akan membuka halaman manual pada seksi yang tepat, mencari kata kunci di dalamnya, membandingkan halaman tersebut dengan `--help`, lalu mengambil informasi dari dokumentasi paket.

Siapkan direktori catatan:

```bash
mkdir -p ~/latihan-man
cd ~/latihan-man
```

## Langkah 1: Membandingkan seksi manual

Buka halaman perintah `passwd`, cari kata `OPTIONS`, lalu keluar dengan `q`:

```bash
man 1 passwd
```

Di dalam `man`, ketik `/OPTIONS`, tekan `Enter`, lalu `n` untuk hasil berikutnya. Selanjutnya buka format file `/etc/passwd`:

```bash
man 5 passwd
```

Halaman seksi 1 menjelaskan perintah untuk mengubah password, sedangkan seksi 5 menjelaskan tujuh kolom file `/etc/passwd`.

## Langkah 2: Mencari halaman dengan kata kunci

```bash
whatis cp
man -w cp
man -k copy | head
apropos "sort lines"
```

Contoh output (nilai dapat berbeda):

```text
$ whatis cp
cp (1)               - copy files and directories
$ man -w cp
/usr/share/man/man1/cp.1.gz
$ apropos "sort lines"
sort (1)             - sort lines of text files
```

Jika `apropos` tidak menemukan hasil, jalankan `sudo mandb` lalu ulangi. Saring hasil `man -k` yang panjang dengan `grep`, misalnya `man -k copy | grep "(1)"`.

## Langkah 3: Membaca opsi di man dan --help

Buka `man cp`, lalu cari opsi arsip dengan `/--archive`. Tekan `n` bila perlu, catat penjelasan singkat opsi `-a`, lalu keluar dengan `q`. Bandingkan dengan ringkasan bantuan:

```bash
cp --help | head -n 25
```

Halaman manual lebih lengkap daripada `--help`.

## Langkah 4: Dokumentasi paket

```bash
rpm -qd openssh-server
ls /usr/share/doc/openssh-server
```

Buka salah satu file kecil di direktori tersebut dengan `less`, lalu catat satu informasi yang tidak ada di `--help`.

## Langkah 5: Menulis catatan temuan

Buat file `temuan.txt` berisi minimal empat temuan. Setiap baris memuat nama perintah atau file, opsi atau topik, sumber dokumentasi, dan ringkasan. Contoh format:

```text
cp -a | man 1 cp bagian OPTIONS | menyalin rekursif dengan atribut terjaga
passwd (5) | man 5 passwd | format tujuh kolom file /etc/passwd
```

Tulis file tersebut, lalu tampilkan isinya dengan `cat temuan.txt`.

## Kriteria verifikasi

- `cat ~/latihan-man/temuan.txt` memuat minimal empat temuan dari `man`, `--help`, dan `/usr/share/doc`.
- Anda dapat menjelaskan perbedaan `man 1 passwd` dan `man 5 passwd`.
- `man -w cp` menampilkan path halaman manual.

## Pembersihan dan pemulihan

Latihan ini tidak mengubah konfigurasi sistem atau layanan. Setelah catatan dinilai, hapus direktori kerja:

```bash
cd ~
ls -la ~/latihan-man
rm -r ~/latihan-man
```

Pelajaran terkait: [Membaca Halaman Manual](/system-administration/026-membaca-halaman-manual), [Lab: Mendapatkan Bantuan di RHEL](/system-administration/028-lab-mendapatkan-bantuan-di-rhel), dan [Menjalankan Perintah dengan Shell Bash](/system-administration/010-menjalankan-perintah-dengan-shell-bash).
