# Menyinkronkan File Antar Sistem Secara Aman

`rsync` menyalin file antarsistem dengan aman dan efisien. Alih-alih mengirim ulang seluruh isi, algoritmanya membandingkan kedua sisi dan mengirim hanya bagian yang berubah. Sinkronisasi awal memang memakan waktu hampir sama dengan penyalinan biasa, tetapi sinkronisasi berikutnya jauh lebih cepat karena yang lewat jaringan hanya selisihnya. Pelajaran ini membahas sintaks dasar, arti garis miring di akhir path, opsi arsip, `--delete`, pengecualian, dan verifikasi hasil.

## Dasar rsync dan garis miring

Perintah dasar untuk menyinkronkan direktori lokal ke host remote:

```bash
rsync -av ~/www/ admin@serverb.lab.example.com:/home/admin/www/
rsync -avh --progress ~/www/ admin@serverb.lab.example.com:/home/admin/www/
```

Lokasi remote ditulis `[user@]host:/path`, sama seperti `sftp`. Sumber maupun tujuan boleh yang remote, asalkan salah satu mesin adalah mesin lokal. Dua direktori di mesin yang sama juga bisa disinkronkan.

Garis miring di akhir path sumber sangat menentukan hasil. `~/www/` berarti isi direktori `www` yang disalin ke dalam tujuan. `~/www` berarti direktori `www` itu sendiri yang disalin, sehingga hasilnya `/home/admin/www/www`. Perlu diingat bahwa pelengkap Tab di Bash otomatis menambahkan garis miring pada nama direktori, jadi periksa kembali sebelum menekan Enter.

Jika koneksi putus, tambahkan `--partial` agar bagian file yang sudah terkirim tidak dibuang. Opsi `-z` mengaktifkan kompresi saat transfer; berguna pada koneksi lambat, tetapi menambah beban CPU untuk file yang sudah terkompresi seperti `.tar.gz`.

## Opsi archive mode

Opsi `-v` atau `--verbose` memberi keluaran lebih rinci untuk memantau jalannya transfer dan membantu troubleshooting. Opsi `-a` atau `--archive` mengaktifkan archive mode, yaitu gabungan dari beberapa opsi sekaligus:

| Opsi | Fungsi |
| --- | --- |
| `-r`, `--recursive` | Menyinkronkan seluruh pohon direktori secara rekursif |
| `-l`, `--links` | Menyinkronkan symbolic link |
| `-p`, `--perms` | Mempertahankan izin |
| `-t`, `--times` | Mempertahankan stempel waktu |
| `-g`, `--group` | Mempertahankan grup pemilik |
| `-o`, `--owner` | Mempertahankan pemilik file |
| `-D`, `--devices` | Mempertahankan file perangkat |

Hard link tidak ikut dipertahankan karena dapat menambah waktu sinkronisasi secara signifikan; gunakan `-H` bila memang diperlukan. Untuk menyertakan ACL dan konteks SELinux, tambahkan `-A` dan `-X`.

Agar kepemilikan file dipertahankan di tujuan, Anda harus menjadi root di sana. Jika tujuan remote, autentikasilah sebagai root; jika tujuan lokal, jalankan `rsync` dengan hak root. Tanpa itu, pemilik berubah menjadi user yang menjalankan perintah.

Contoh sinkronisasi `/var/log` dari mesin lokal ke direktori home di host lain:

```bash
sudo rsync -av /var/log admin@serverb.lab.example.com:/home/admin
sending incremental file list
log/
log/README
log/boot.log
...output omitted...
sent 9,783 bytes  received 290,576 bytes  85,816.86 bytes/sec
total size is 11,585,690  speedup is 38.57
```

Arahnya dapat dibalik, dan untuk dua direktori di mesin yang sama cukup menuliskan keduanya sebagai path lokal:

```bash
sudo rsync -av admin@serverb.lab.example.com:/var/log /tmp
sudo rsync -av /var/log/ /tmp
```
Pada sinkronisasi yang menarik data dari remote ke lokal, keluaran diawali `receiving incremental file list`.

Perhatikan perbedaan `/var/log` dan `/var/log/` pada dua perintah terakhir: yang pertama membuat subdirektori `log` di dalam `/tmp`, yang kedua menaruh isinya langsung ke `/tmp`.

## Mode uji dan opsi --delete

Tanpa `--delete`, rsync menambah dan memperbarui file di tujuan tetapi tidak menghapus file yang hanya ada di tujuan. Mode uji `-n` atau `--dry-run` menunjukkan apa yang akan dilakukan tanpa mengubah apa pun; jalankan lebih dulu untuk memastikan tidak ada file penting yang ditimpa atau dihapus.

```bash
rsync -avn --delete ~/www/ admin@serverb.lab.example.com:/home/admin/www/
rsync -av --delete ~/www/ admin@serverb.lab.example.com:/home/admin/www/
```

Output baris `deleting ...` menunjukkan file yang akan dihapus di tujuan. Periksa setiap baris itu sebelum menjalankan perintah tanpa `-n`.

Contoh output (nilai dapat berbeda):

```text
$ rsync -avn --delete ~/www/ admin@serverb.lab.example.com:/home/admin/www/
deleting public/old.html
sending incremental file list
./
index.html
assets/style.css
```

> [!CAUTION]
> `rsync --delete` menghapus file di tujuan yang tidak ada di sumber. Path sumber yang salah, misalnya direktori kosong, dapat menghapus seluruh isi tujuan. Pastikan arah, path, dan isi direktori tujuan sebelum menjalankan tanpa `-n`.

## Pengecualian dan rsync melalui SSH

Kecualikan cache dan log agar tidak ikut tersinkron:

```bash
rsync -avz --exclude='cache/' --exclude='*.log' \
  ~/www/ admin@serverb.lab.example.com:/home/admin/www/
```

Untuk daftar pengecualian panjang, simpan pola di file dan gunakan `--exclude-from=<file>`. Saat tujuan ditulis dalam bentuk `host:path`, rsync memakai SSH sebagai remote shell secara default. Anda dapat menyebutnya eksplisit dengan `-e ssh`. Autentikasi memakai kunci SSH atau password; untuk otomasi, gunakan kunci dengan passphrase yang dikelola `ssh-agent`.

## Verifikasi hasil

Setelah sinkronisasi, bandingkan sumber dan tujuan:

```bash
rsync -avn --delete ~/www/ admin@serverb.lab.example.com:/home/admin/www/
ssh admin@serverb.lab.example.com 'cd /home/admin/www && sha256sum index.html'
sha256sum ~/www/index.html
```

Jika sinkronisasi sudah lengkap, mode uji tidak menampilkan transfer file baru dan tidak ada baris `deleting`. Checksum yang sama memastikan isi file identik. Untuk direktori lokal, gunakan `diff -r` atau `rsync -avn` antara sumber dan tujuan.

> [!TIP]
> Sebelum transfer besar, periksa ruang disk tujuan dengan `ssh admin@serverb.lab.example.com 'df -h /home'`. Sinkronisasi yang gagal di tengah karena disk penuh dapat meninggalkan tujuan dalam keadaan tidak lengkap.

Rincian semua opsi ada di halaman manual `rsync(1)`.

## Checklist

- [ ] Pahami perbedaan path sumber dengan dan tanpa garis miring di akhir.
- [ ] Gunakan `-a`, `-v`, `-h`, `--progress`, dan `--partial` sesuai kebutuhan.
- [ ] Kenali isi archive mode serta opsi tambahan `-H`, `-A`, dan `-X`.
- [ ] Jalankan `rsync -avn --delete` sebelum sinkronisasi mirror.
- [ ] Kecualikan file dengan `--exclude` atau `--exclude-from`.
- [ ] Verifikasi hasil sinkronisasi dengan mode uji dan checksum.

Pelajaran terkait: [Mengelola Arsip tar Terkompresi](/system-administration/155-mengelola-arsip-tar-terkompresi), [Mentransfer File Antar Sistem Secara Aman](/system-administration/157-mentransfer-file-antar-sistem-secara-aman), dan [Guided Exercise: Sinkronisasi File](/system-administration/160-guided-exercise-sinkronisasi-file).
