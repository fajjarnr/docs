# Transfer File Aman

Memindahkan file antar server adalah pekerjaan rutin admin, baik untuk backup, migrasi, maupun mengirim log ke tim lain. RHEL 9 menyediakan `scp`, `sftp`, dan `rsync` yang semuanya berjalan di atas SSH. Tujuannya bukan hanya berhasil menyalin, tetapi juga tidak menimpa data yang salah, bisa dilanjutkan bila koneksi putus, dan bisa diverifikasi utuh.

## scp dan sftp

`scp` menyalin file lewat SSH secara cepat:

```bash
scp /backup/db.sql.gz admin@192.0.2.10:/backup/
scp admin@192.0.2.10:/var/log/messages ./messages
```

`scp` modern memakai protokol SFTP di baliknya. Untuk kebutuhan interaktif seperti menjelajah direktori, `sftp` lebih nyaman:

```bash
sftp admin@192.0.2.10
# ls, cd, put file, get file, bye
```

Keduanya bergantung pada kunci SSH atau password. Gunakan kunci dan batasi akses akun tujuan. Untuk file besar yang koneksinya sering putus, `scp` tidak melanjutkan transfer dengan mudah; `rsync` lebih cocok.

## rsync untuk sinkronisasi

`rsync` menyalin hanya perubahan dan mempertahankan atribut:

```bash
rsync -av /var/www/ admin@192.0.2.10:/srv/www/
```

Tanda garis miring di akhir penting: `/var/www/` berarti isi direktori, sedangkan `/var/www` berarti direktori itu sendiri. `-a` mempertahankan izin, kepemilikan, timestamp, dan symlink; `-v` menampilkan detail. Jika koneksi putus, ulangi perintah atau tambahkan `--partial` agar bagian yang sudah terkirim tidak dibuang.

## Hati-hati dengan --delete

Opsi `--delete` menghapus file di tujuan yang tidak ada di sumber, sehingga tujuan menjadi cermin sumber. Ini berguna untuk sinkronisasi, tetapi berbahaya jika arah atau path salah:

```bash
rsync -av --delete /var/www/ admin@192.0.2.10:/srv/www/
```

Jalankan dulu dalam mode uji untuk melihat apa yang akan dihapus:

```bash
rsync -avn --delete /var/www/ admin@192.0.2.10:/srv/www/
```

Opsi `-n` membuat rsync hanya melaporkan tanpa mengubah apa pun. Jangan pernah menggabungkan `--delete` dengan path sumber yang salah seperti direktori kosong atau tujuan yang masih dipakai layanan lain. Periksa output dry-run baris demi baris sebelum menjalankan versi nyata.

> [!CAUTION]
> `rsync --delete` menghapus file di tujuan yang tidak ada di sumber. Salah arah path atau garis miring dapat menghapus data yang salah. Selalu uji dengan `-n` dan pastikan baris `deleting ...` sesuai harapan sebelum menjalankan tanpa `-n`.

> [!TIP]
> Setelah transfer, verifikasi dengan `sha256sum -c` di host tujuan. Untuk menyiapkan arsip sebelum dikirim, lihat [Arsip tar dan Kompresi](/system-administration/095-tar-dan-kompresi).

## Verifikasi dengan checksum

Setelah transfer, pastikan data sampai utuh dengan SHA-256:

```bash
sha256sum backup.tar.gz > backup.tar.gz.sha256
sha256sum -c backup.tar.gz.sha256
```

Buat checksum di sumber, kirim file beserta `.sha256`-nya, lalu verifikasi di tujuan. Jika checksum tidak cocok, jangan menimpa data lama sebelum menyelidiki penyebabnya. Untuk backup, simpan salinan di host atau disk lain agar kegagalan satu host tidak menghilangkan semuanya.

Aturan keamanan transfer:

- Gunakan SSH, bukan FTP atau HTTP tanpa enkripsi, untuk data sensitif.
- Batasi akun transfer dengan izin minimal dan direktori khusus.
- Jangan menaruh private key di host yang tidak memerlukannya.
- Periksa ruang disk tujuan dengan `df -h` sebelum menyalin file besar.

## Contoh output

Menyalin file dengan `scp` lalu melihat rencana `rsync` dry-run:

Contoh output (nilai dapat berbeda):

```text
$ scp /backup/db.sql.gz admin@192.0.2.10:/backup/
db.sql.gz                      100%   24MB  12.0MB/s   00:02
$ rsync -avn --delete /var/www/ admin@192.0.2.10:/srv/www/
deleting public/old.html
sending incremental file list
./
index.html
```

## Ringkasan

`scp` dan `sftp` cocok untuk transfer sederhana, sedangkan `rsync -av` untuk sinkronisasi inkremental dan transfer yang bisa dilanjutkan. Perlakukan `--delete` sebagai perintah berisiko dan selalu uji dengan `-n` terlebih dahulu. Verifikasi hasil dengan `sha256sum` sebelum menimpa atau menghapus data lama, dan selalu pakai jalur SSH yang terenkripsi.

Pelajaran terkait: [Arsip tar dan Kompresi](/system-administration/095-tar-dan-kompresi), [Backup, Verifikasi, dan Uji Restore](/system-administration/097-backup-verifikasi-dan-restore), dan [Guided Exercise 20: Mengarsipkan dan Menyalin Data](/system-administration/098-guided-exercise-20-arsip).
