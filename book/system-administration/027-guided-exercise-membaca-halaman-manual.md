# Guided Exercise: Membaca Halaman Manual

Pada latihan ini Anda mencari opsi perintah dan format file konfigurasi dari dokumentasi yang terpasang di RHEL 9. Fokusnya bukan menghafal jawaban, melainkan melatih tiga kebiasaan: memilih seksi yang benar, mencari dengan kata kunci, dan menerapkan opsi yang baru ditemukan. Semua langkah dijalankan sebagai user biasa.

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

Di dalam `man`, ketik `/OPTIONS`, tekan `Enter`, lalu `n` untuk hasil berikutnya. Setelah selesai buka format file `/etc/passwd`:

```bash
man 5 passwd
```

Halaman seksi 1 menjelaskan perintah untuk mengubah password, sedangkan seksi 5 menjelaskan tujuh kolom file `/etc/passwd`. Nomor seksi ditulis di dalam tanda kurung ketika orang merujuk halaman ini, misalnya `passwd (5)`.

## Langkah 2: Menerapkan opsi yang ditemukan di man

Baca halaman `gedit (1)` dan perhatikan bentuk `gedit [OPTION...] [FILE...] [+LINE[:COLUMN]]`. Opsi `+LINE` membuka file pada nomor baris tertentu, dan penulisannya harus tanpa spasi antara tanda `+` dan angka. Jika nomor baris tidak disebut, kursor ditempatkan di baris terakhir.

```bash
man gedit
gedit +
```

Buat file kecil bernama `manual` berisi dua baris, lalu buka dengan `gedit + manual` untuk melihat kursor berada di akhir baris terakhir. Tutup aplikasi setelah selesai. Inti dari langkah ini adalah membaca man page, menemukan opsi, lalu mencobanya, bukan menebak syntaks.

## Langkah 3: Memperoleh pengertian dari halaman su

Buka `su (1)` dan cari arti tanda hubung tunggal:

```bash
man 1 su
```

Jika argumen user tidak disebut, `su` mengasumsikan user `root` dan menjalankan shell interaktif. Tanda `-` membuat shell child menjadi login shell dengan lingkungan seperti login sebenarnya. Tanpa tanda itu, `su` membuat child shell non-login yang memakai lingkungan user saat ini. Opsi yang ditulis berdampingan seperti `-`, `-l`, dan `--login` berarti sama. Tekan `q` untuk keluar.

Buka juga halaman manual perintah `man` itu sendiri dengan `man man`. Halaman ini menjelaskan bahwa argumen yang diberikan pada `man` biasanya adalah nama program, utilitas, atau fungsi, dan nomor seksi membatasi pencarian ke seksi tertentu.

## Langkah 4: Mencari halaman dengan kata kunci

```bash
man -f cp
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

`man -f` dan `whatis` memberi ringkasan satu baris dari judul halaman, sedangkan `man -k` dan `apropos` mencari judul sekaligus deskripsi. Coba kata kunci lain untuk melihat keluaran yang lebih beragam:

```bash
man -k zip | head
man -k boot | head
man -k ext4 | head
```

Dengan kata kunci `zip`, muncul halaman seperti `zipinfo (1)` untuk informasi detail arsip ZIP. Kata kunci `boot` menghasilkan halaman seperti `bootparam (7)` tentang parameter kernel saat boot, dan `ext4` menghasilkan `resize2fs (8)` serta `tune2fs (8)` untuk pengaturan filesystem.

Jika `apropos` tidak menemukan hasil, jalankan `sudo mandb` lalu ulangi. Saring hasil `man -k` yang panjang dengan `grep`, misalnya `man -k copy | grep "(1)"`.

## Langkah 5: Membaca opsi di man dan --help

Buka `man cp`, lalu cari opsi arsip dengan `/--archive`. Tekan `n` bila perlu, catat penjelasan singkat opsi `-a`, lalu keluar dengan `q`. Bandingkan dengan ringkasan bantuan:

```bash
cp --help | head -n 25
```

Halaman manual lebih lengkap daripada `--help`. Bila topiknya terlalu singkat, periksa pula halaman `info` yang bersangkutan.

## Langkah 6: Dokumentasi paket

```bash
rpm -qd openssh-server
ls /usr/share/doc/openssh-server
```

Buka salah satu berkas kecil di direktori tersebut dengan `less`, lalu catat satu informasi yang tidak ada di `--help`.

## Langkah 7: Menulis catatan temuan

Buat berkas `temuan.txt` berisi minimal empat temuan. Setiap baris memuat nama perintah atau berkas, opsi atau topik, sumber dokumentasi, dan ringkasan. Contoh format:

```text
cp -a | man 1 cp bagian OPTIONS | menyalin rekursif dengan atribut terjaga
passwd (5) | man 5 passwd | format tujuh kolom file /etc/passwd
su - | man 1 su | memulai child shell sebagai login shell
gedit + | man 1 gedit | membuka file dengan kursor di baris terakhir
```

Tulis berkas tersebut, lalu tampilkan isinya dengan `cat temuan.txt`.

## Kriteria verifikasi

- `cat ~/latihan-man/temuan.txt` memuat minimal empat temuan dari `man`, `--help`, dan `/usr/share/doc`.
- Anda dapat menjelaskan perbedaan `man 1 passwd` dan `man 5 passwd`.
- `man -w cp` menampilkan path halaman manual.
- Anda dapat menyebutkan beda `su` dengan dan tanpa tanda `-` berdasarkan `man 1 su`.

## Pembersihan dan pemulihan

Latihan ini tidak mengubah konfigurasi sistem atau layanan. Setelah catatan dinilai, hapus direktori kerja:

```bash
cd ~
ls -la ~/latihan-man
rm -r ~/latihan-man
```

Pelajaran terkait: [Membaca Halaman Manual](/system-administration/026-membaca-halaman-manual), [Lab: Mendapatkan Bantuan di RHEL](/system-administration/028-lab-mendapatkan-bantuan-di-rhel), dan [Menjalankan Perintah dengan Shell Bash](/system-administration/010-menjalankan-perintah-dengan-shell-bash).
