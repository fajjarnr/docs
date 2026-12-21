# Menyinkronkan File Antar Sistem Secara Aman

`rsync` menyalin hanya file yang baru atau berubah, mempertahankan atribut, dan dapat berjalan melalui SSH. Untuk backup, mirror direktori, atau transfer file besar yang koneksinya tidak stabil, `rsync` lebih efisien daripada menyalin ulang seluruh data. Pelajaran ini membahas sintaks dasar, arti garis miring di akhir path, opsi `--delete`, pengecualian, dan verifikasi hasil.

## Dasar rsync dan garis miring

Perintah dasar untuk menyinkronkan direktori ke host remote:

```bash
rsync -av ~/www/ admin@serverb.lab.example.com:/home/admin/www/
rsync -avh --progress ~/www/ admin@serverb.lab.example.com:/home/admin/www/
```

Opsi `-a` menggabungkan `-rlptgoD`: rekursif, mempertahankan symlink, izin, waktu, grup, pemilik, dan perangkat. Opsi `-v` menampilkan detail, `-h` memakai satuan ukuran yang mudah dibaca, dan `--progress` menampilkan kemajuan per file.

Garis miring di akhir path sumber menentukan cara rsync menyalin. `~/www/` berarti isi direktori `www` disalin ke dalam tujuan. `~/www` berarti direktori `www` itu sendiri yang disalin ke tujuan, sehingga hasilnya `/home/admin/www/www`. Salah menulis garis miring sering membuat struktur direktori ganda.

Jika koneksi putus, tambahkan `--partial` agar bagian file yang sudah terkirim tidak dibuang. Opsi `-z` mengaktifkan kompresi saat transfer; berguna pada koneksi lambat, tetapi menambah beban CPU untuk file yang sudah terkompresi seperti `.tar.gz`.

## Mode uji dan opsi --delete

Tanpa `--delete`, rsync menambah dan memperbarui file di tujuan tetapi tidak menghapus file yang hanya ada di tujuan. Dengan `--delete`, tujuan menjadi cermin sumber:

```bash
rsync -avn --delete ~/www/ admin@serverb.lab.example.com:/home/admin/www/
rsync -av --delete ~/www/ admin@serverb.lab.example.com:/home/admin/www/
```

Opsi `-n` atau `--dry-run` hanya menampilkan rencana transfer tanpa mengubah file. Output baris `deleting ...` menunjukkan file yang akan dihapus di tujuan. Selalu jalankan versi `-n` lebih dulu dan periksa setiap baris `deleting`.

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

## Checklist

- [ ] Pahami perbedaan path sumber dengan dan tanpa garis miring di akhir.
- [ ] Gunakan `-a`, `-v`, `-h`, `--progress`, dan `--partial` sesuai kebutuhan.
- [ ] Jalankan `rsync -avn --delete` sebelum sinkronisasi mirror.
- [ ] Kecualikan file dengan `--exclude` atau `--exclude-from`.
- [ ] Verifikasi hasil sinkronisasi dengan mode uji dan checksum.

Pelajaran terkait: [Mengelola Arsip tar Terkompresi](/system-administration/155-mengelola-arsip-tar-terkompresi), [Mentransfer File Antar Sistem Secara Aman](/system-administration/157-mentransfer-file-antar-sistem-secara-aman), dan [Guided Exercise: Sinkronisasi File](/system-administration/160-guided-exercise-sinkronisasi-file).
