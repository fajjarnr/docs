# Mentransfer File Antar Sistem Secara Aman

Memindahkan file antarserver adalah pekerjaan rutin administrator, misalnya untuk backup, migrasi, atau mengirim laporan. Paket OpenSSH menyediakan dua alat untuk itu: `sftp` untuk sesi interaktif dan `scp` untuk penyalinan sekali jalan. Keduanya memakai autentikasi SSH dan mengenkripsi data selama perjalanan.

## SFTP dan bentuk alamat remote

`Secure File Transfer Program` adalah bagian dari paket OpenSSH. Sesi `sftp` memakai mekanisme autentikasi SSH yang sama dengan `ssh`, lalu memberi prompt `sftp>`. Lokasi remote ditulis `[user@]host:/path`. Bagian `user@` boleh dihilangkan; saat itu nama user lokal yang dipakai.

```text
$ sftp admin@serverb.lab.example.com
admin@serverb.lab.example.com's password:
Connected to serverb.lab.example.com.
sftp>
```

Di dalam sesi, perintah `ls`, `cd`, `mkdir`, `rmdir`, dan `pwd` bekerja pada filesystem remote. `put` mengunggah file, `get` mengunduhnya, dan `exit` atau `bye` mengakhiri sesi. Ketik `help` untuk melihat seluruh perintah; daftar itu mencakup `chgrp`, `chmod`, dan `chown` untuk mengubah grup, izin, dan pemilik file di remote.

Perintah untuk mesin lokal umumnya sama, tetapi diberi huruf `l` di depan. Jadi `pwd` menampilkan direktori kerja remote, sedangkan `lpwd` menampilkan direktori lokal; `cd` berpindah di remote, `lcd` di lokal.

```text
sftp> pwd
Remote working directory: /home/admin
sftp> lpwd
Local working directory: /home/user
sftp> mkdir hostbackup
sftp> cd hostbackup
sftp> put /etc/hosts
Uploading /etc/hosts to /home/admin/hostbackup/hosts
/etc/hosts                                 100%  227     0.2KB/s   00:00
```

Gunakan `put -r` untuk menyalin seluruh pohon direktori secara rekursif. Untuk mengunduh satu file tanpa membuka sesi interaktif, nama file remote dapat langsung diberikan pada baris perintah; perhatikan bahwa cara sekali jalan ini hanya berlaku untuk `get`, bukan untuk `put`.

```text
sftp> put -r directory
Uploading directory/ to /home/admin/directory
file1                                      100%    0     0.0KB/s   00:00
file2                                      100%    0     0.0KB/s   00:00
sftp> get /etc/yum.conf
Fetching /etc/yum.conf to yum.conf
/etc/yum.conf                              100%  813     0.8KB/s   00:00
sftp> exit
$ sftp admin@serverb.lab.example.com:/home/admin/remotefile
Fetching /home/admin/remotefile to remotefile
remotefile                                 100%    7    15.7KB/s   00:00
```

## SCP untuk penyalinan cepat

`scp` juga bagian dari OpenSSH dan menyalin file antara host lokal dan remote dengan format alamat yang sama seperti `sftp`. Nama user lokal dipakai bila `user@` tidak ditulis. Sejak RHEL 9, `scp` memakai protokol SFTP untuk transfer, bukan protokol `scp` lama.

```bash
scp ~/backup/db.sql.gz admin@serverb.lab.example.com:/home/admin/
scp admin@serverb.lab.example.com:/etc/os-release ~/os-release
scp -r ~/laporan admin@serverb.lab.example.com:/home/admin/
```

Opsi `-r` menyalin direktori secara rekursif, sedangkan `-p` mempertahankan waktu modifikasi dan mode file. Protokol `scp` lama didasarkan pada `rcp` dan memiliki masalah injeksi kode yang memungkinkan perintah dijalankan di server remote; rinciannya ada di CVE-2020-15778. Untuk mengembalikan protokol lama tersedia opsi `-O`, tetapi Red Hat menyarankan tidak memakainya dalam aplikasi atau skrip baru.

Contoh output (nilai dapat berbeda):

```text
$ scp ~/backup/db.sql.gz admin@serverb.lab.example.com:/home/admin/
db.sql.gz                                 100%   24MB  12.0MB/s   00:02
```

`scp` menimpa file tujuan dengan nama yang sama tanpa konfirmasi interaktif pada mode non-interaktif. Periksa nama file tujuan sebelum menyalin, terutama untuk file konfigurasi atau arsip backup.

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

Masalah protokol `scp` lama didokumentasikan di https://access.redhat.com/security/cve/cve-2020-15778. Halaman manual `sftp(1)` merangkum perintah dalam sesi interaktif.

## Checklist

- [ ] Salin file dan direktori dengan `scp` serta opsi `-r` dan `-p`.
- [ ] Gunakan `sftp` untuk menjelajah direktori dan memindahkan file interaktif.
- [ ] Bedakan perintah remote dan lokal dengan awalan `l` seperti `lpwd` dan `lcd`.
- [ ] Periksa fingerprint host key pada koneksi pertama.
- [ ] Gunakan autentikasi kunci SSH dan akun dengan izin minimal.
- [ ] Verifikasi integritas file tujuan dengan `sha256sum -c`.

Pelajaran terkait: [Mengakses Command Line Jarak Jauh dengan SSH](/system-administration/074-mengakses-command-line-jarak-jauh-dengan-ssh), [Mengonfigurasi Autentikasi SSH Berbasis Key](/system-administration/076-mengonfigurasi-autentikasi-ssh-berbasis-key), dan [Menyinkronkan File Antar Sistem Secara Aman](/system-administration/159-menyinkronkan-file-antar-sistem-secara-aman).
