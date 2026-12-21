# Ringkasan

Bab ini membahas pengelolaan arsip dan perpindahan file di RHEL 9. Perintah `tar` membuat satu arsip dari sekumpulan file dan direktori, menampilkan isinya, serta mengekstraknya kembali. Berbagai metode kompresi yang disediakannya memperkecil ukuran arsip. Buat arsip dari path relatif memakai `-C`, kecualikan data yang tidak perlu dengan `--exclude`, periksa daftar isi dengan `tar -tvf`, dan verifikasi arsip memakai `sha256sum -c`. Ekstrak arsip tepercaya ke direktori kosong dengan `-C`, dan jangan mengekstrak arsip asing sebagai root.

Selain menyediakan shell jarak jauh yang aman, layanan SSH menyediakan `sftp` untuk memindahkan file ke dan dari server yang menjalankan SSH. `scp` berguna untuk penyalinan sekali jalan, sedangkan `sftp` menyediakan perintah interaktif seperti `put`, `get`, `ls`, dan `cd`. Periksa fingerprint host key pada koneksi pertama, gunakan autentikasi kunci, dan verifikasi integritas dengan `sha256sum -c` setelah transfer.

`rsync` menyinkronkan file secara aman dan efisien antara dua direktori, dan salah satu direktori boleh berada di sistem remote. Opsi `-av` mempertahankan sebagian besar karakteristik file, garis miring di akhir path sumber menentukan apakah isi direktori atau direktori itu sendiri yang disalin, dan `--delete` membuat tujuan menjadi cermin sumber. Selalu uji dengan `-n` dan periksa baris `deleting` sebelum menjalankan perintah sebenarnya.

## Checklist

- [ ] Buat arsip terkompresi relatif dengan `-C` dan `--exclude`.
- [ ] Verifikasi arsip dengan `tar -tvf` dan `sha256sum -c`.
- [ ] Transfer file dengan `scp` atau `sftp` melalui SSH berbasis kunci.
- [ ] Jalankan `rsync -avn --delete` sebelum mirror direktori.
- [ ] Uji restore arsip ke direktori terpisah dan bandingkan hasilnya.

Pelajaran terkait: [Mengelola Arsip tar Terkompresi](/system-administration/155-mengelola-arsip-tar-terkompresi), [Mentransfer File Antar Sistem Secara Aman](/system-administration/157-mentransfer-file-antar-sistem-secara-aman), dan [Menyinkronkan File Antar Sistem Secara Aman](/system-administration/159-menyinkronkan-file-antar-sistem-secara-aman).
