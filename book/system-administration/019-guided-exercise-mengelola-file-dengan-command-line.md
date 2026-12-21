# Guided Exercise: Mengelola File dengan Command Line

Pada latihan ini Anda membuat struktur direktori proyek kecil, menyalin dan memindahkan file, mengganti nama, lalu menghapusnya dengan aman. Semua perintah dijalankan sebagai user biasa di lab RHEL 9, sehingga tidak ada file sistem yang tersentuh.

## Tujuan dan persiapan

Setelah latihan ini, Anda dapat membuat direktori bertingkat, menyalin dengan atribut terjaga, memindahkan file, dan menghapus target yang sudah diverifikasi.

Login sebagai user biasa, lalu siapkan direktori kerja:

```bash
mkdir -p ~/latihan-file
cd ~/latihan-file
pwd
```

Jika direktori tersebut sudah ada dari percobaan sebelumnya, periksa isinya dengan `ls -la ~/latihan-file` sebelum menghapus apa pun.

## Langkah 1: Membuat struktur dan file

Buat dua subdirektori dan beberapa file contoh:

```bash
mkdir -p proyek/konfigurasi proyek/catatan
echo "server=lab01" > proyek/konfigurasi/app.conf
echo "catatan awal" > proyek/catatan/readme.txt
ls -lR proyek
```

Pastikan `app.conf` berada di `proyek/konfigurasi` dan `readme.txt` berada di `proyek/catatan`.

## Langkah 2: Menyalin, memindahkan, dan mengganti nama

```bash
cp proyek/konfigurasi/app.conf proyek/catatan/app.conf.salinan
cp -a proyek/konfigurasi proyek/konfigurasi-backup
mv proyek/catatan/app.conf.salinan proyek/catatan/app.conf.backup
mv proyek/catatan/readme.txt proyek/catatan/catatan-lama.txt
ls -l proyek/konfigurasi proyek/konfigurasi-backup proyek/catatan
```

Hasil yang diharapkan: `proyek/konfigurasi-backup/app.conf` ada, `app.conf.backup` ada di `proyek/catatan`, dan `readme.txt` sudah berganti nama menjadi `catatan-lama.txt`.

## Langkah 3: Menghapus dengan aman

Sebelum menghapus, periksa target dan tampilkan daftar yang akan terkena glob:

```bash
ls -la proyek/catatan
echo rm proyek/catatan/catatan-lama.txt
rm proyek/catatan/catatan-lama.txt
rm -r proyek/konfigurasi-backup
ls -lR proyek
```

Setelah langkah ini, `proyek` hanya berisi `konfigurasi/app.conf` dan `catatan/app.conf.backup`.

## Kriteria verifikasi

Jalankan perintah berikut dan cocokkan hasilnya:

```bash
test -f proyek/konfigurasi/app.conf && echo "app.conf ada"
test -f proyek/catatan/app.conf.backup && echo "backup ada"
test ! -e proyek/catatan/catatan-lama.txt && echo "file lama terhapus"
test ! -e proyek/konfigurasi-backup && echo "salinan direktori terhapus"
```

Keempat baris harus tercetak. Periksa juga bahwa isi konfigurasi masih benar:

```bash
cat proyek/konfigurasi/app.conf
```

Keluarannya harus `server=lab01`.

## Pembersihan dan pemulihan

Latihan ini hanya membuat file di direktori home. Setelah selesai, hapus direktori kerja setelah memastikan path-nya:

```bash
cd ~
ls -la ~/latihan-file
rm -r ~/latihan-file
```

> [!CAUTION]
> Pastikan Anda berada di direktori home dan path yang dihapus benar `~/latihan-file`. Perintah `rm -r` tidak memiliki tempat sampah.

Pelajaran terkait: [Mengelola File dengan Alat Command Line](/system-administration/018-mengelola-file-dengan-alat-command-line), [Menentukan File Berdasarkan Nama](/system-administration/016-menentukan-file-berdasarkan-nama), dan [Membuat Link Antar File](/system-administration/020-membuat-link-antar-file).
