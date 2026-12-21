# Membuat Link Antar File

Link memungkinkan satu data diakses melalui lebih dari satu nama. Linux menyediakan dua jenis link: hard link dan symbolic link. Keduanya terlihat mirip di `ls -l`, tetapi cara kerjanya berbeda, dan memilih jenis yang tepat mencegah penghapusan data yang tidak disengaja.

## Inode dan hard link

Setiap file di filesystem memiliki inode. Inode menyimpan metadata file seperti izin, pemilik, ukuran, timestamp, dan penunjuk ke blok data. Nama file sebenarnya adalah entri di direktori yang menunjuk nomor inode.

Hard link adalah nama tambahan yang menunjuk inode yang sama. Buat dengan `ln`:

```bash
mkdir -p ~/latihan/link
cd ~/latihan/link
echo "data penting" > laporan.txt
ln laporan.txt laporan-hardlink.txt
ls -li
stat -c '%i %h %n' laporan.txt laporan-hardlink.txt
```

Contoh output (nilai dapat berbeda):

```text
262146 -rw-r--r--. 2 andi andi 13 Dec 21 09:10 laporan-hardlink.txt
262146 -rw-r--r--. 2 andi andi 13 Dec 21 09:10 laporan.txt
262146 2 laporan.txt
262146 2 laporan-hardlink.txt
```

Nomor inode kedua nama sama, dan kolom link count bernilai 2. Hard link hanya dapat dibuat di dalam filesystem yang sama. Menghapus salah satu nama hanya mengurangi link count, sedangkan data tetap ada selama masih ada nama lain. Hard link untuk direktori tidak diizinkan bagi user biasa.

## Symbolic link

Symbolic link adalah file khusus yang isinya berupa path menuju target. Buat dengan `ln -s`:

```bash
ln -s laporan.txt laporan-symlink.txt
ln -s /var/log/messages ~/latihan/link/messages.log
ls -l
readlink laporan-symlink.txt
```

Contoh output (nilai dapat berbeda):

```text
262147 lrwxrwxrwx. 1 andi andi 11 Dec 21 09:10 laporan-symlink.txt -> laporan.txt
```

Symlink memiliki inode sendiri dan diberi tipe `l`. Targetnya boleh berupa direktori, boleh berada di filesystem lain, dan boleh belum ada. Jika target dihapus, symlink menjadi rusak dan perintah seperti `cat` gagal dengan pesan `No such file or directory`.

Target relatif pada symlink dihitung dari direktori tempat symlink berada, bukan dari direktori kerja Anda saat membuatnya. Karena itu, `ln -s laporan.txt laporan-symlink.txt` benar selama symlink dan target berada di direktori yang sama.

## Mengganti symlink yang aktif

Pola umum di server adalah symlink yang menunjuk versi konfigurasi atau rilis yang aktif. Untuk mengganti target dengan aman, gunakan satu perintah:

```bash
ln -sfn rilis-v2 app.conf
ls -l app.conf
```

Opsi `-n` mencegah `ln` menaruh symlink baru di dalam direktori target lama, sedangkan `-f` menimpa symlink yang sudah ada. Setelah berubah, akses lewat `app.conf` langsung menunjuk rilis baru tanpa menyalin file.

## Menghapus link

Menghapus symlink dengan `rm` hanya menghapus file link, bukan targetnya. Hindari `rm -r` pada symlink direktori agar tidak ada risiko target ikut tersentuh. Menghapus hard link hanya mengurangi link count.

```bash
rm laporan-symlink.txt
ls -l
```

## Memilih jenis link

Gunakan hard link untuk nama arsip dalam filesystem yang sama, misalnya agar satu data punya nama cadangan tanpa memakan ruang tambahan. Gunakan symbolic link untuk penunjuk konfigurasi, nama versi aplikasi, atau path yang melewati batas filesystem. Symlink lebih fleksibel, tetapi bisa rusak bila target dipindahkan atau dihapus.

## Checklist

- [ ] Memahami bahwa hard link adalah nama tambahan untuk inode yang sama.
- [ ] Membuat hard link dengan `ln` dan memverifikasi inode dengan `ls -li` atau `stat`.
- [ ] Membuat symlink dengan `ln -s` dan membaca targetnya dengan `readlink`.
- [ ] Memakai `ln -sfn` untuk mengganti symlink yang sudah ada.
- [ ] Menghapus symlink dengan `rm`, bukan `rm -r`.

Pelajaran terkait: [Mengelola File dengan Alat Command Line](/system-administration/018-mengelola-file-dengan-alat-command-line), [Guided Exercise: Membuat Link Antar File](/system-administration/021-guided-exercise-membuat-link-antar-file), dan [Menentukan File Berdasarkan Nama](/system-administration/016-menentukan-file-berdasarkan-nama).
