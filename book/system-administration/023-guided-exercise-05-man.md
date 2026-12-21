# Guided Exercise 05: Menelusuri Man Page

Anda akan berlatih menemukan opsi perintah dan format file konfigurasi hanya dari dokumentasi yang terpasang di RHEL 9. Latihan ini melengkapi [Menggunakan man dan Dokumentasi Lokal](/system-administration/020-man-dan-dokumentasi). Semua langkah dijalankan sebagai user biasa di lab.

## Tujuan

- Membuka halaman manual pada seksi yang tepat.
- Mencari kata kunci di dalam `man` dan memakai `apropos` atau `man -k`.
- Membaca `--help` dan dokumentasi di `/usr/share/doc`.
- Mencatat opsi yang ditemukan beserta sumbernya.

## Persiapan

Siapkan direktori catatan:

```bash
mkdir -p ~/latihan-05
cd ~/latihan-05
```

## Langkah

### Langkah 1: Seksi dan navigasi

```bash
man 1 passwd
man 5 passwd
```

Di `man 1 passwd`, ketik `/OPTIONS`, tekan `Enter`, lalu `n` untuk hasil berikutnya. Tekan `q` untuk keluar. Bandingkan dengan `man 5 passwd` yang membahas format file `/etc/passwd`. Catat perbedaan isinya.

### Langkah 2: Mencari manual

```bash
man -k copy
apropos "sort lines"
whatis cp
```

Contoh output (nilai dapat berbeda):

```text
$ man -w cp
/usr/share/man/man1/cp.1.gz
$ apropos "sort lines"
sort (1)             - sort lines of text files
```

Saring hasil yang panjang dengan `grep`, misalnya `man -k copy | grep "(1)"`. Jika hasilnya kosong padahal halaman ada, coba `sudo mandb` di lab.

### Langkah 3: Membaca opsi dan bantuan singkat

```bash
man cp
```

Di dalam `man cp`, cari `--archive` dengan `/--archive`. Catat penjelasan opsi `-a` dan tekan `n` untuk melihat opsi terkait. Keluar dengan `q`, lalu bandingkan dengan:

```bash
cp --help | head -n 20
```

### Langkah 4: Dokumentasi paket

```bash
ls /usr/share/doc | head
rpm -qd openssh-server
ls /usr/share/doc/openssh-server
```

Buka salah satu file kecil dengan `less`, lalu catat satu informasi yang tidak ada di `--help`. Jika paket contoh tidak terpasang, pilih paket lain yang ada dengan `rpm -qa | head -n 5`.

### Langkah 5: Catat temuan

Buat `~/latihan-05/temuan.txt` berisi nama perintah, opsi atau topik, sumber (seksi man atau file), dan satu kalimat ringkasan. Contoh baris: `cp -a, man 1 cp bagian OPTIONS, menyalin rekursif dengan metadata terjaga.`

## Verifikasi

- `cat ~/latihan-05/temuan.txt` memuat minimal empat temuan dari `man`, `--help`, dan `/usr/share/doc`.
- Anda bisa menjelaskan perbedaan `passwd` seksi 1 dan seksi 5.
- `man -w cp` menampilkan path halaman manual.

> [!TIP]
> Catat sumber setiap opsi yang ditemukan, misalnya `man 1 cp`, agar mudah diverifikasi ulang nanti.

## Troubleshooting

Jika `man` membuka halaman yang salah, sebutkan nomor seksi secara eksplisit. Jika `apropos` tidak menemukan apa pun, database manual mungkin perlu diperbarui dengan `sudo mandb`. Jika `rpm -qd` gagal karena paket belum terpasang, pilih paket lain yang ada.

## Pembersihan dan pemulihan

Setelah temuan dicatat dan dinilai, hapus direktori kerja bila tidak lagi diperlukan:

```bash
rm -r ~/latihan-05
```

Pastikan path yang dihapus hanya direktori lab sendiri. Latihan ini tidak mengubah konfigurasi sistem atau layanan; tidak ada rollback lain yang diperlukan.

Pelajaran terkait: [Menggunakan man dan Dokumentasi Lokal](/system-administration/020-man-dan-dokumentasi), [Membaca Pesan Error dan Mencari Solusi](/system-administration/022-membaca-error-dan-mencari-solusi), dan [Lab 05: Mendiagnosis Perintah yang Gagal](/system-administration/024-lab-05-diagnosis-bantuan).
