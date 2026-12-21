# Lab 17: Skrip Laporan Kesehatan

Lab ini meminta Anda membangun skrip laporan kesehatan yang aman dijalankan berulang dan bisa dijadwalkan nanti. Fokusnya bukan tampilan cantik, melainkan perilaku yang bisa diprediksi: argumen jelas, keluaran tercatat, exit code tepat, dan hasil identik bila dijalankan dua kali pada kondisi yang sama.

## Tujuan dan skenario

Sebuah server laboratorium perlu laporan berkala berisi waktu pembuatan, nama host, pemakaian disk untuk `/` dan `/var` bila ada, status layanan `sshd` dan `crond`, serta jumlah user dengan shell valid. Laporan ditulis ke satu file sehingga bisa diperiksa operator lain. Skrip harus idempoten: menjalankan dua kali boleh menimpa laporan dengan isi segar, tetapi tidak menggandakan baris atau meninggalkan file sementara.

## Prasyarat dan ketentuan

- VM RHEL 9 dengan akses `sudo` untuk memasang file di `/usr/local/bin`.
- Buat snapshot VM bernama `sebelum-lab-17` sebelum memasang skrip dan direktori baru.
- Buat direktori keluaran `/var/log/laporan-lab17` dan pastikan bisa ditulis skrip.
- Skrip harus menerima `-o PATH` untuk file laporan dan `-n` untuk mode uji yang hanya mencetak ke stdout.
- Tanpa `-o` di mode normal, skrip harus keluar dengan usage dan exit code 2.
- Semua langkah harus memakai path absolut untuk perintah penting dan menangani perintah yang boleh gagal tanpa menghentikan seluruh laporan.
- Log aktivitas tambahan ditulis ke `/var/log/laporan-lab17/aktivitas.log` dengan stempel waktu.
- Jangan mengubah konfigurasi sistem, hanya membaca status.

## Tugas

1. Tulis `/usr/local/bin/laporan-kesehatan.sh` dengan shebang, `set -euo pipefail`, fungsi usage, parsing `getopts`, dan validasi direktori tujuan. Pastikan `bash -n` bersih.
2. Buat laporan dengan bagian yang mudah diperiksa: baris `WAKTU`, `HOST`, `DISK /`, `DISK /var` (tampilkan `tidak ada` jika `/var` bukan mount terpisah), `LAYANAN sshd`, `LAYANAN crond`, dan `USER SHELL`. Nilai layanan harus `aktif` atau `tidak aktif`.
3. Tulis laporan secara atomik: tulis ke file sementara di direktori tujuan yang sama, lalu `mv` ke lokasi akhir. Gunakan `trap` agar file sementara dihapus jika skrip gagal di tengah jalan.
4. Catat awal dan akhir eksekusi di log aktivitas, termasuk mode yang dipakai.
5. Tetapkan exit code: 0 jika laporan berhasil dibuat, 1 jika ada layanan inti tidak aktif atau direktori tujuan tidak dapat ditulis, 2 untuk argumen salah. Jangan campur kegagalan layanan dengan kegagalan menulis laporan.
6. Uji dengan `bash -n`, tanpa argumen, `-n`, `-o` ke direktori valid, dan `-o` ke direktori yang tidak ada. Uji dua kali berturut-turut dan bandingkan jumlah baris laporan.

## Kriteria verifikasi

- Tanpa argumen: usage dan `exit=2`.
- Mode `-n` tidak membuat atau mengubah file dan `exit=0` bila layanan aktif.
- Mode normal menghasilkan `/var/log/laporan-lab17/laporan.txt` dengan semua bagian yang diminta.
- Menjalankan dua kali tidak menambah baris laporan; jumlah baris sama dan waktu pada baris `WAKTU` berubah.
- Tidak ada file sementara tersisa di direktori tujuan setelah skrip selesai, baik saat sukses maupun saat Anda menguji kegagalan.
- Log aktivitas memuat minimal dua entri per eksekusi sukses.
- Menghentikan `sshd` di VM lab membuat exit code 1 tanpa merusak format laporan. Lakukan hanya di VM dengan konsol cadangan, dan nyalakan kembali sesudahnya.

> [!WARNING]
> Menghentikan `sshd` dapat memutus sesi SSH yang sedang dipakai. Lakukan hanya di VM lab dengan konsol cadangan atau sesi kedua, lalu nyalakan kembali layanan setelah pengujian.

## Cleanup

Nonaktifkan atau nyalakan kembali layanan yang Anda hentikan untuk uji. Hapus `/usr/local/bin/laporan-kesehatan.sh`, direktori `/var/log/laporan-lab17`, dan file uji sementara setelah penilaian, atau biarkan bila akan dipakai di Lab 18.

## Tugas tantangan

Tambahkan opsi `-w PERSEN` untuk ambang peringatan disk. Jika pemakaian `/` melewati ambang, tulis baris `PERINGATAN` di laporan dan tetap kembalikan exit code 1, tetapi jangan menulis peringatan di mode `-n`. Dokumentasikan opsi baru di usage dan uji dengan ambang `1` agar pasti terpicu.

## Contoh output

Isi laporan yang dihasilkan pada VM lab:

Contoh output (nilai dapat berbeda):

```text
$ cat /var/log/laporan-lab17/laporan.txt
WAKTU: 2026-12-20 10:30:01
HOST: lab01
DISK /: 21%
DISK /var: tidak ada
LAYANAN sshd: aktif
LAYANAN crond: aktif
USER SHELL: 3
```

Pelajaran terkait: [Scripting Bash untuk Admin](/system-administration/080-scripting-bash-untuk-admin), [Membuat Skrip Admin yang Aman](/system-administration/082-skrip-admin-yang-aman), dan [Guided Exercise 17: Menulis Skrip Pemeriksaan](/system-administration/083-guided-exercise-17-bash).
