# Mengedit File dengan Vim

Vim tersedia di hampir semua instalasi RHEL 9 dan sering menjadi editor default. Bagi pemula, vim terasa membingungkan karena memiliki mode. Setelah memahami mode, navigasi, dan cara menyimpan, vim menjadi alat yang cepat untuk mengedit file konfigurasi, termasuk file di bawah `/etc` yang membutuhkan `sudo`.

## Mode, navigasi, dan pencarian

Vim memiliki mode Normal untuk navigasi dan perintah, mode Insert untuk mengetik teks, serta mode Command-line untuk menyimpan, keluar, dan perintah lain. Saat file dibuka, Anda berada di Normal. Tekan `i` untuk masuk Insert, ketik teks, lalu tekan `Esc` untuk kembali ke Normal. Jika ragu sedang di mode apa, tekan `Esc` beberapa kali.

```bash
vim ~/latihan/pesan.txt
```

Contoh output (nilai dapat berbeda):

```text
$ vim --version | head -n 1
VIM - Vi IMproved 8.2 (2019 Dec 12, compiled Jan 10 2024 10:00:00)
$ sudo sshd -t
$ echo $?
0
```

Di mode Normal, tombol `h`, `j`, `k`, dan `l` bergerak ke kiri, bawah, atas, dan kanan. Tekan `w` untuk maju ke kata berikutnya dan `b` untuk mundur. `gg` menuju awal file, `G` menuju akhir, dan `:42` menuju baris 42. Untuk mencari, ketik `/kata` lalu `Enter`. Tekan `n` untuk hasil berikutnya dan `N` untuk hasil sebelumnya.

## Mengedit, menyimpan, dan keluar

Perintah penting di mode Normal di antaranya `dd` untuk menghapus satu baris, `yy` untuk menyalin baris, `p` untuk menempel, `u` untuk membatalkan perubahan, dan `Ctrl+R` untuk mengulang. Menyimpan dan keluar dilakukan lewat mode Command-line:

```text
:w
:q
:wq
:q!
```

`:w` menyimpan, `:q` keluar, `:wq` menyimpan lalu keluar, dan `:q!` keluar tanpa menyimpan. Tanda `!` memaksa, jadi `:q!` membuang semua perubahan. Jika file belum disimpan, `:q` akan menolak keluar. Biasakan menekan `Esc` lalu `:wq` ketika selesai.

## Mengedit file di /etc dengan aman

File konfigurasi sistem umumnya hanya bisa ditulis root, sehingga gunakan `sudo vim /etc/...`. Sebelum mengubah, buat salinan dengan penanda waktu agar mudah dikembalikan. Setelah mengedit, uji sintaks konfigurasi sebelum memuat ulang layanan; jika uji gagal, kembalikan file dari salinan. Dasar melihat isi file ada di [Melihat dan Membuat File Teks](/system-administration/025-melihat-dan-membuat-file-teks), sedangkan perbandingan hasil edit dibahas di [Membandingkan dan Merapikan File Teks](/system-administration/027-membandingkan-dan-merapikan-teks).

> [!TIP]
> Buat salinan bertanggal dengan `cp -a` sebelum mengedit file `/etc` agar perubahan mudah dikembalikan.

> [!WARNING]
> Mengubah `/etc/ssh/sshd_config` tanpa menguji sintaks dapat membuat layanan gagal start. Uji dengan `sshd -t` sebelum reload.

```bash
sudo cp /etc/ssh/sshd_config /etc/ssh/sshd_config.bak
sudo vim /etc/ssh/sshd_config
sudo sshd -t
sudo systemctl reload sshd
```

Untuk file yang memiliki alat khusus, jangan edit langsung. Gunakan `sudo visudo` untuk `/etc/sudoers`, dan `sudo systemctl edit <unit>` untuk menambahkan drop-in alih-alih mengubah unit bawaan paket. Dengan cara ini pembaruan paket tidak menimpa perubahan Anda.

## Catatan nano

Jika vim terasa terlalu rumit untuk pengeditan singkat, `nano` sering tersedia dan lebih sederhana. Di nano, `Ctrl+O` menyimpan, `Ctrl+X` keluar, dan `Ctrl+K` memotong baris. Vim tetap penting dikuasai karena hampir selalu ada di server minimal dan dipakai banyak panduan administrasi.

## Ringkasan

- Tekan `Esc` untuk kembali ke mode Normal sebelum memberi perintah.
- Gunakan `i` untuk mengetik, `/` untuk mencari, dan `:wq` untuk menyimpan lalu keluar.
- Selalu buat cadangan file `/etc` dan uji sintaks sebelum reload layanan.
- Pakailah `visudo` atau `systemctl edit` untuk file yang punya perintah khusus.

Pelajaran terkait: [Melihat dan Membuat File Teks](/system-administration/025-melihat-dan-membuat-file-teks), [Membandingkan dan Merapikan File Teks](/system-administration/027-membandingkan-dan-merapikan-teks), dan [Lab 06: Membuat dan Membandingkan File Konfigurasi](/system-administration/029-lab-06-konfigurasi-teks).
