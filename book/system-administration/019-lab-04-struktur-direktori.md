# Lab 04: Membangun Struktur Direktori Proyek

Anda ditugaskan menyiapkan kerangka direktori untuk aplikasi internal di server lab. Rekan tim akan menaruh konfigurasi, log, dan dokumentasi di tempat yang benar, serta memakai symlink untuk menunjuk versi konfigurasi yang aktif. Setelah selesai, Anda harus bisa menunjukkan bahwa struktur dapat ditelusuri dan file yang salah tempat ditemukan.

## Tujuan

- Membangun pohon direktori proyek yang konsisten.
- Menautkan file konfigurasi aktif memakai symbolic link dan hard link sesuai kebutuhan.
- Menemukan file yang salah tempat atau terlalu lama.
- Menghasilkan catatan pembersihan berdasarkan bukti dari `find` dan `stat`.

### Sumber Daya

- Lab VM atau akun user biasa di RHEL 9 dengan sudo.
- Buat snapshot VM bernama `sebelum-lab-04` sebelum mulai.
- Ruang kerja di `~/lab-04`.
- Tidak ada layanan produksi yang terdampak.

## Tugas

1. Di `~/lab-04`, buat struktur berikut: `aplikasi/{bin,etc,logs,data}`, `rilis/v1`, `rilis/v2`, dan `arsip`. Buat minimal satu file konfigurasi di `rilis/v1` dan `rilis/v2`, satu file log di `aplikasi/logs`, dan satu file data di `aplikasi/data`.
2. Buat symlink `aplikasi/etc/app.conf` yang menunjuk ke konfigurasi `rilis/v1`. Siapkan cara mengganti symlink ke `rilis/v2` tanpa menyalin isi file.
3. Buat hard link untuk file data di `arsip` agar file yang sama punya nama arsip. Buktikan keduanya menunjuk inode yang sama.
4. Buat beberapa file salah tempat: file `.conf` di dalam `logs`, file `.log` di dalam `data`, dan file yang belum diubah lebih dari 30 hari di `aplikasi/bin`. Letakkan minimal tiga file semacam itu.
5. Gunakan `find` untuk menemukan ketiga file salah tempat tersebut berdasarkan tipe dan nama, lalu catat path dan alasannya.
6. Buat file `~/lab-04/catatan-pembersihan.txt` berisi daftar file yang akan dipindahkan atau dihapus, alasan, dan perintah yang direncanakan. Jangan menghapus file yang masih ditautkan hard link tanpa mencatat dampaknya.

## Kriteria verifikasi

- `find ~/lab-04 -maxdepth 3` menunjukkan pohon direktori sesuai tugas.
- `ls -l aplikasi/etc/app.conf` menampilkan symlink ke salah satu rilis, dan mengganti target symlink tidak mengubah isi file rilis.
- `stat` menunjukkan inode yang sama untuk file data dan hard link di `arsip`.
- `catatan-pembersihan.txt` memuat minimal tiga temuan dengan path nyata dan perintah yang aman.
- Tidak ada file di luar `~/lab-04` yang berubah.

Contoh output (nilai dapat berbeda):

```text
lrwxrwxrwx. 1 andi andi 25 Dec 21 10:00 aplikasi/etc/app.conf -> ../../rilis/v1/app.conf
131072 -rw-r--r--. 2 andi andi 14 Dec 21 10:00 aplikasi/data/data.csv
131072 -rw-r--r--. 2 andi andi 14 Dec 21 10:00 arsip/data.csv
```

Dua nama terakhir menunjuk inode yang sama, sedangkan symlink menunjuk konfigurasi rilis. Teknik link dan pencarian dijelaskan di [Link, Pencarian, dan Metadata File](/system-administration/016-link-pencarian-dan-metadata), dan pola kerja aman di [Manajemen Path dan Operasi File yang Aman](/system-administration/017-manajemen-path-dan-file-aman).

## Pembersihan

> [!CAUTION]
> `rm -r ~/lab-04` menghapus seluruh struktur proyek tanpa tempat sampah. Pastikan path dengan `pwd` dan `ls ~/lab-04` sebelum menjalankannya, dan hapus hanya setelah pekerjaan dinilai.

Setelah dinilai, hapus pekerjaan dengan `rm -r ~/lab-04` setelah memastikan path. Symlink di dalamnya hanya menghapus link, bukan target di luar struktur.

## Tugas tambahan

Tambahkan symlink rusak di `arsip` yang menunjuk file yang sudah dihapus, temukan dengan `find -xtype l`, dan jelaskan di catatan mengapa symlink itu tidak memakan ruang data target.

Pelajaran terkait: [Manipulasi File Dasar](/system-administration/015-manipulasi-file-dasar), [Manajemen Path dan Operasi File yang Aman](/system-administration/017-manajemen-path-dan-file-aman), dan [Guided Exercise 04: Mengelola File](/system-administration/018-guided-exercise-04-file).
