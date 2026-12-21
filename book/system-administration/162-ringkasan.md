# Ringkasan

Bab ini membahas pengelolaan arsip dan transfer file di RHEL 9. `tar` menggabungkan file menjadi satu arsip, dengan `-z` untuk gzip, `-j` untuk bzip2, dan `-J` untuk xz. Buat arsip dari path relatif memakai `-C`, kecualikan data yang tidak perlu dengan `--exclude`, periksa daftar isi dengan `tar -tvf`, dan verifikasi arsip memakai `sha256sum -c`. Ekstrak arsip tepercaya ke direktori kosong dengan `-C`, dan jangan mengekstrak arsip asing sebagai root.

`scp` dan `sftp` memindahkan file melalui SSH yang terenkripsi. `scp -r` menyalin direktori, sedangkan `sftp` menyediakan perintah interaktif seperti `put`, `get`, `ls`, dan `cd`. Periksa fingerprint host key pada koneksi pertama, gunakan autentikasi kunci, dan verifikasi integritas dengan `sha256sum -c` setelah transfer.

`rsync -av` menyalin hanya perubahan dan mempertahankan atribut. Garis miring di akhir path sumber menentukan apakah isi direktori atau direktori itu sendiri yang disalin. `--delete` membuat tujuan menjadi cermin sumber, jadi selalu uji dengan `-n` dan periksa baris `deleting`.

## Checklist

- [ ] Buat arsip terkompresi relatif dengan `-C` dan `--exclude`.
- [ ] Verifikasi arsip dengan `tar -tvf` dan `sha256sum -c`.
- [ ] Transfer file dengan `scp` atau `sftp` melalui SSH berbasis kunci.
- [ ] Jalankan `rsync -avn --delete` sebelum mirror direktori.
- [ ] Uji restore arsip ke direktori terpisah dan bandingkan hasilnya.

Pelajaran terkait: [Mengelola Arsip tar Terkompresi](/system-administration/155-mengelola-arsip-tar-terkompresi), [Mentransfer File Antar Sistem Secara Aman](/system-administration/157-mentransfer-file-antar-sistem-secara-aman), dan [Menyinkronkan File Antar Sistem Secara Aman](/system-administration/159-menyinkronkan-file-antar-sistem-secara-aman).
