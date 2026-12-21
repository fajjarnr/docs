# Lab 06: Membuat dan Membandingkan File Konfigurasi

Anda akan membuat dua versi file konfigurasi contoh, menemukan perbedaan format di antara keduanya, merapikannya, dan mendokumentasikan perubahan. Latihan ini mensimulasikan pekerjaan nyata saat menerima konfigurasi dari rekan tim atau dari lingkungan pengembangan. Konsep perapian teks dibahas di [Membandingkan dan Merapikan File Teks](/system-administration/027-membandingkan-dan-merapikan-teks).

## Tujuan

- Membuat versi lama dan baru dari konfigurasi lalu membandingkan dengan `diff`.
- Mendeteksi spasi akhir, baris ganda, CRLF, dan urutan data yang tidak konsisten.
- Merapikan file dengan backup dan mencatat setiap perubahan.

### Prasyarat

- Lab VM atau akun user biasa RHEL 9.
- Buat snapshot VM bernama `sebelum-lab-06` sebelum mulai.
- Direktori kerja `~/lab-06`.
- Opsi `dos2unix` terpasang jika tersedia; jika tidak, gunakan `sed`.

## Tugas

1. Buat `~/lab-06/versi-lama.conf` berisi konfigurasi sederhana untuk layanan contoh: minimal lima pasangan `kunci = nilai`, satu komentar dengan awalan `#`, dan satu baris kosong di antara bagian.
2. Buat `~/lab-06/versi-baru.conf` sebagai salinan versi lama, lalu ubah setidaknya dua nilai, tambahkan satu kunci baru, dan masukkan masalah format: spasi di akhir beberapa baris, satu baris duplikat, dan urutan kunci yang berbeda.
3. Buat versi dengan akhir baris CRLF memakai `sed 's/$/\r/'` dari salah satu file, lalu buat juga versi alternatif dengan `dos2unix` atau `sed` untuk membersihkannya.
4. Bandingkan versi lama dan baru memakai `diff -u`, lalu identifikasi mana perbedaan yang disengaja dan mana yang hanya masalah format. Simpan hasil ke `~/lab-06/perbedaan.txt`.
5. Rapikan `versi-baru.conf` menjadi `versi-baru.rapi.conf` tanpa mengubah isi yang disengaja: hapus spasi akhir, hilangkan duplikat, seragamkan akhir baris, dan urutkan kunci bila diinginkan. Simpan backup `versi-baru.conf.bak` sebelum menulis perubahan.
6. Tulis `~/lab-06/catatan-perubahan.md` berisi ringkasan perubahan yang disengaja dan perbaikan format, serta perintah yang dipakai.

Contoh output (nilai dapat berbeda):

```text
$ file versi-baru.conf
versi-baru.conf: ASCII text, with CRLF line terminators
$ cat -A versi-baru.conf | head -n 2
# konfigurasi layanan^M$
listen = 8080 ^M$
```

## Kriteria verifikasi

- `diff -u versi-lama.conf versi-baru.rapi.conf` hanya menunjukkan perubahan nilai dan kunci yang memang disengaja.
- `grep -n '[[:blank:]]$' versi-baru.rapi.conf` tidak menghasilkan baris.
- `file versi-baru.rapi.conf` tidak menyebut CRLF.
- `wc -l` pada file bersih sama dengan jumlah baris unik yang diharapkan.
- Backup `versi-baru.conf.bak` masih ada dan berbeda dari versi bersih.

> [!TIP]
> Simpan `versi-baru.conf.bak` dan periksa hasil rapian dengan `diff -u` sebelum menghapus direktori latihan.

## Pembersihan

Hapus direktori latihan dengan `rm -r ~/lab-06` setelah catatan selesai. Pastikan Anda berada di `~` dan tidak memakai wildcard yang tidak perlu.

> [!CAUTION]
> Pastikan direktori kerja adalah `~/lab-06` sebelum menjalankan `rm -r`; jangan memakai wildcard yang tidak perlu.

## Tugas tambahan

Buat skrip kecil yang memeriksa spasi akhir dan CRLF pada file konfigurasi lalu keluar dengan kode bukan nol jika ditemukan. Uji skrip pada kedua versi file dan catat hasilnya. Jangan menerapkan skrip itu ke file sistem di luar lab sebelum diuji.

Pelajaran terkait: [Melihat dan Membuat File Teks](/system-administration/025-melihat-dan-membuat-file-teks), [Membandingkan dan Merapikan File Teks](/system-administration/027-membandingkan-dan-merapikan-teks), dan [Guided Exercise 06: Mengedit Konfigurasi dengan Vim](/system-administration/028-guided-exercise-06-vim).
