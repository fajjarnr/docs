# Mentransfer File Antar Sistem Secara Aman

Memindahkan file antar server adalah pekerjaan rutin administrator, misalnya untuk backup, migrasi, atau mengirim laporan. RHEL 9 menyediakan `scp` dan `sftp` yang berjalan di atas SSH sehingga data terenkripsi selama perjalanan. Pelajaran ini membahas keduanya, autentikasi, verifikasi integritas, dan kebiasaan aman saat menyalin file.

## scp untuk penyalinan cepat

`scp` menyalin file antara host lokal dan remote melalui SSH:

```bash
scp ~/backup/db.sql.gz admin@serverb.lab.example.com:/home/admin/
scp admin@serverb.lab.example.com:/etc/os-release ~/os-release
scp -r ~/laporan admin@serverb.lab.example.com:/home/admin/
```

`-r` menyalin direktori secara rekursif, sedangkan `-p` mempertahankan waktu modifikasi dan mode file. Pada RHEL 9, `scp` memakai protokol SFTP secara default. Jika server tujuan hanya mendukung protokol scp lama, opsi `-O` dapat dipakai, tetapi hindari untuk sistem baru.

Contoh output (nilai dapat berbeda):

```text
$ scp ~/backup/db.sql.gz admin@serverb.lab.example.com:/home/admin/
db.sql.gz                                 100%   24MB  12.0MB/s   00:02
```

`scp` menimpa file tujuan dengan nama yang sama tanpa konfirmasi interaktif pada mode non-interaktif. Periksa nama file tujuan sebelum menyalin, terutama untuk file konfigurasi atau arsip backup.

## sftp untuk transfer interaktif

`sftp` menyediakan sesi interaktif untuk menjelajah direktori dan memindahkan file:

```text
$ sftp admin@serverb.lab.example.com
Connected to serverb.lab.example.com.
sftp> cd /home/admin
sftp> ls
backup  laporan
sftp> put /home/admin/laporan.txt
Uploading /home/admin/laporan.txt to /home/admin/laporan.txt
laporan.txt                               100%  512     1.2MB/s   00:00
sftp> ls -l laporan.txt
-rw-r--r--    1 admin    admin         512 Dec 21 09:30 laporan.txt
sftp> get /home/admin/laporan.txt /home/admin/laporan-dari-server.txt
Fetching /home/admin/laporan.txt to /home/admin/laporan-dari-server.txt
sftp> bye
```

Perintah penting: `ls` melihat isi direktori remote, `cd` berpindah direktori remote, `lcd` berpindah direktori lokal, `put` mengunggah file, dan `get` mengunduh file. Untuk otomasi, gunakan mode batch dengan `sftp -b <file-batch> admin@serverb.lab.example.com`; mode ini memerlukan autentikasi kunci karena password tidak dapat dimasukkan secara interaktif.

## Host key dan autentikasi

Pada koneksi pertama ke host baru, SSH menampilkan fingerprint host key dan meminta konfirmasi. Cocokkan fingerprint dengan nilai dari administrator atau konsol server sebelum menerima. Setelah diterima, kunci disimpan di `~/.ssh/known_hosts`. Jika fingerprint berubah, jangan langsung menghapus entri lama; selidiki kemungkinan reinstalasi host atau serangan man-in-the-middle.

Gunakan autentikasi kunci SSH dan akun khusus transfer dengan izin minimal. Jangan menaruh private key di host yang tidak memerlukannya, dan jangan menulis password di skrip. Verifikasi bahwa server tujuan memiliki `sshd` aktif dan port terbuka di firewall sebelum menghubungi.

> [!CAUTION]
> Jangan mematikan pemeriksaan host key secara permanen dengan `StrictHostKeyChecking=no` di konfigurasi SSH. Opsi itu membuka peluang intersepsi data.

## Verifikasi transfer

Setelah menyalin file penting, cocokkan checksum di kedua host:

```bash
sha256sum ~/backup/data.tar.gz > ~/backup/data.tar.gz.sha256
scp ~/backup/data.tar.gz ~/backup/data.tar.gz.sha256 admin@serverb.lab.example.com:/home/admin/
ssh admin@serverb.lab.example.com 'cd /home/admin && sha256sum -c data.tar.gz.sha256'
```

Hasil `data.tar.gz: OK` memastikan file sampai utuh. Jika checksum tidak cocok, jangan menimpa salinan lama; salin ulang dan periksa ruang disk tujuan dengan `df -h` serta koneksi jaringan.

> [!TIP]
> Untuk file besar yang koneksinya sering putus, gunakan `rsync` dengan opsi `--partial` agar transfer dapat dilanjutkan. `scp` dan `sftp` lebih cocok untuk file tunggal berukuran kecil atau sedang.

## Checklist

- [ ] Salin file dan direktori dengan `scp` serta opsi `-r` dan `-p`.
- [ ] Gunakan `sftp` untuk menjelajah direktori dan memindahkan file interaktif.
- [ ] Periksa fingerprint host key pada koneksi pertama.
- [ ] Gunakan autentikasi kunci SSH dan akun dengan izin minimal.
- [ ] Verifikasi integritas file tujuan dengan `sha256sum -c`.

Pelajaran terkait: [Mengakses Command Line Jarak Jauh dengan SSH](/system-administration/074-mengakses-command-line-jarak-jauh-dengan-ssh), [Mengonfigurasi Autentikasi SSH Berbasis Key](/system-administration/076-mengonfigurasi-autentikasi-ssh-berbasis-key), dan [Menyinkronkan File Antar Sistem Secara Aman](/system-administration/159-menyinkronkan-file-antar-sistem-secara-aman).
