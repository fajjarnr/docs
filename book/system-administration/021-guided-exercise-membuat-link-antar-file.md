# Guided Exercise: Membuat Link Antar File

Latihan ini menyelidiki link dari dua sisi: apa yang terjadi pada inode dan apa yang terjadi pada isi ketika nama asli dihapus. Anda akan membuat hard link dan symbolic link, lalu membandingkan keduanya lewat link count, nomor inode, dan perilaku setelah penghapusan. Semua langkah dijalankan sebagai user biasa di lab RHEL 9.

## Tujuan dan persiapan

Pada akhir latihan Anda dapat menunjukkan bahwa hard link berbagi inode, bahwa symlink hanya menyimpan path, dan bahwa symlink yang aktif bisa dialihkan ke target baru tanpa menyalin data.

Siapkan direktori kerja:

```bash
mkdir -p ~/latihan-link
cd ~/latihan-link
echo "konfigurasi versi satu" > app.conf
ls -l
```

Perhatikan kolom link count pada hasil `ls -l`: nilai awalnya 1 karena baru ada satu nama untuk data itu.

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

Keluaran `cat app.conf` harus memuat kedua baris. Ini membuktikan bahwa keduanya bukan dua salinan, melainkan dua pintu masuk ke data yang sama.

## Langkah 2: Membuat symbolic link

```bash
ln -s app.conf app.conf.sym
ls -li app.conf app.conf.hard app.conf.sym
readlink app.conf.sym
```

Symlink memiliki inode sendiri, bertipe `l`, dan menyimpan teks `app.conf` sebagai target. Uji bahwa isi yang sama terbaca lewat symlink:

```bash
ln -s /etc system-conf
cd ~/latihan-link/system-conf
pwd
cd -P ~/latihan-link/system-conf
pwd
cd ~/latihan-link
```

Untuk menguji symlink relatif, buat direktori lain dan symlink yang menunjuk ke file di direktori induk:

```bash
mkdir -p cadangan
ln -s ../app.conf cadangan/app.conf.sym
cat cadangan/app.conf.sym
ls -l cadangan
```

Target `../app.conf` dihitung dari direktori `cadangan`, sehingga tetap mengarah ke `app.conf` di direktori induk, bukan ke direktori kerja Anda saat perintah dijalankan.

Tambahkan satu symlink yang menunjuk ke direktori, lalu bandingkan hasil `pwd` sebelum dan sesudah opsi `-P`:

```bash
ln -s /etc system-conf
cd system-conf
pwd
cd -P system-conf
pwd
cd ~/latihan-link
```

Tanpa `-P`, `pwd` memakai nama `system-conf`; dengan `-P`, hasilnya adalah `/etc`.

## Langkah 3: Menguji penghapusan

Hapus nama asli, lalu amati kedua link:

```bash
rm app.conf
cat app.conf.hard
cat app.conf.sym
ls -l
```

`cat app.conf.hard` masih berhasil karena inode yang sama masih memiliki satu nama. Sebaliknya, `cat app.conf.sym` gagal dengan pesan seperti `No such file or directory` karena symlink hanya menyimpan path yang kini tidak lagi menunjuk ke file. Symlink seperti ini disebut dangling.

Buat ulang file dengan nama yang sama untuk melihat perbedaan perilakunya:

```bash
echo "file baru" > app.conf
cat app.conf.sym
cat app.conf.hard
```

Symlink kembali terbaca karena path-nya valid lagi. Hard link tetap menunjuk ke data lama, jadi isinya tidak berubah menjadi `file baru`. Bedakan dua mekanisme ini dengan membandingkan hasil keduanya.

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

`cat aktif.conf` harus menampilkan `rilis dua` setelah symlink diganti. Opsi `-n` mencegah symlink baru dibuat di dalam direktori target lama, dan `-f` menimpa symlink yang sudah ada.

## Kriteria verifikasi

- `ls -li app.conf.hard` menunjukkan inode yang sama dengan inode yang sebelumnya dimiliki `app.conf`.
- `ls -l app.conf.sym` menampilkan tanda `->` ke `app.conf`, dan symlink tersebut rusak setelah `app.conf` dihapus.
- `stat -c '%h %n' app.conf.hard` menunjukkan link count 1 setelah `app.conf` dihapus.
- `readlink aktif.conf` menampilkan `rilis-v2.conf`.
- Symlink yang dibuat ulang kembali terbaca sementara hard link tetap menunjukkan isi lama.

## Pembersihan dan pemulihan

Hapus direktori kerja setelah memeriksa path:

```bash
cd ~
ls -la ~/latihan-link
rm -r ~/latihan-link
```

Latihan ini tidak mengubah konfigurasi sistem.

Pelajaran terkait: [Membuat Link Antar File](/system-administration/020-membuat-link-antar-file), [Mengelola File dengan Alat Command Line](/system-administration/018-mengelola-file-dengan-alat-command-line), dan [Mencocokkan Nama File dengan Ekspansi Shell](/system-administration/022-mencocokkan-nama-file-dengan-ekspansi-shell).
