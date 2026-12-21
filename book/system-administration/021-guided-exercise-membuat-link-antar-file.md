# Guided Exercise: Membuat Link Antar File

Pada latihan ini Anda membuat hard link dan symbolic link, membuktikan bahwa keduanya berbagi atau tidak berbagi inode, lalu mengamati apa yang terjadi saat target diubah dan dihapus. Semua langkah dijalankan sebagai user biasa di lab RHEL 9.

## Tujuan dan persiapan

Anda akan memverifikasi perbedaan hard link dan symlink melalui nomor inode, link count, dan perilaku setelah penghapusan.

Siapkan direktori kerja:

```bash
mkdir -p ~/latihan-link
cd ~/latihan-link
echo "konfigurasi versi satu" > app.conf
ls -l
```

## Langkah 1: Membuat hard link

```bash
ln app.conf app.conf.hard
ls -li app.conf app.conf.hard
stat -c '%i %h %n' app.conf app.conf.hard
```

Kedua nama harus memiliki nomor inode yang sama dan link count 2. Perubahan isi lewat salah satu nama akan terlihat lewat nama lainnya:

```bash
echo "baris tambahan" >> app.conf.hard
cat app.conf
```

Keluaran `cat app.conf` harus memuat kedua baris.

## Langkah 2: Membuat symbolic link

```bash
ln -s app.conf app.conf.sym
ls -li app.conf app.conf.hard app.conf.sym
readlink app.conf.sym
```

Symlink memiliki inode sendiri, tipe `l`, dan target `app.conf`. Uji bahwa isi yang sama dapat dibaca lewat symlink:

```bash
cat app.conf.sym
```

Untuk menguji symlink relatif, buat direktori lain dan symlink yang menunjuk ke sana:

```bash
mkdir -p cadangan
ln -s ../app.conf cadangan/app.conf.sym
cat cadangan/app.conf.sym
ls -l cadangan
```

Target `../app.conf` dihitung dari direktori `cadangan`, sehingga tetap mengarah ke `app.conf` di direktori induk.

## Langkah 3: Menguji penghapusan

Hapus nama asli, lalu amati kedua link:

```bash
rm app.conf
cat app.conf.hard
cat app.conf.sym
ls -l
```

`cat app.conf.hard` masih berhasil karena inode yang sama masih memiliki satu nama. Sebaliknya, `cat app.conf.sym` gagal dengan pesan seperti `No such file or directory` karena targetnya sudah tidak ada. Ini menunjukkan symlink hanya menyimpan path, bukan data.

## Langkah 4: Mengganti symlink

Buat dua file rilis dan arahkan symlink aktif ke rilis pertama, lalu ganti ke rilis kedua:

```bash
echo "rilis satu" > rilis-v1.conf
echo "rilis dua" > rilis-v2.conf
ln -s rilis-v1.conf aktif.conf
cat aktif.conf
ln -sfn rilis-v2.conf aktif.conf
ls -l aktif.conf
cat aktif.conf
```

`cat aktif.conf` harus menampilkan `rilis dua` setelah symlink diganti.

## Kriteria verifikasi

- `ls -li app.conf.hard` menunjukkan inode yang sama dengan inode yang sebelumnya dimiliki `app.conf`.
- `ls -l app.conf.sym` menampilkan tanda `->` ke `app.conf`, dan symlink tersebut rusak setelah `app.conf` dihapus.
- `stat -c '%h %n' app.conf.hard` menunjukkan link count 1 setelah `app.conf` dihapus.
- `readlink aktif.conf` menampilkan `rilis-v2.conf`.

## Pembersihan dan pemulihan

Hapus direktori kerja setelah memeriksa path:

```bash
cd ~
ls -la ~/latihan-link
rm -r ~/latihan-link
```

Latihan ini tidak mengubah konfigurasi sistem.

Pelajaran terkait: [Membuat Link Antar File](/system-administration/020-membuat-link-antar-file), [Mengelola File dengan Alat Command Line](/system-administration/018-mengelola-file-dengan-alat-command-line), dan [Mencocokkan Nama File dengan Ekspansi Shell](/system-administration/022-mencocokkan-nama-file-dengan-ekspansi-shell).
