# Guided Exercise: Mengelola File dengan Command Line

Latihan ini membangun struktur direktori proyek kecil, menyalin dan memindahkan file, mengganti nama, lalu menghapusnya dengan aman. Semua perintah dijalankan sebagai user biasa, baik di workstation maupun di `servera`, sehingga tidak ada file sistem yang tersentuh.

## Tujuan dan persiapan

Setelah latihan ini, Anda dapat membuat direktori bertingkat, menyalin dengan atribut terjaga, memindahkan file, mengganti nama, mengorganisasi file hasil salinan, dan menghapus target yang sudah diverifikasi.

Login sebagai user biasa, lalu siapkan direktori kerja di workstation:

```bash
mkdir -p ~/latihan-file
cd ~/latihan-file
pwd
```

Bila direktori itu sudah ada dari percobaan sebelumnya, periksa isinya dengan `ls -la ~/latihan-file` sebelum menghapus apa pun. Dari home `student` di workstation, jalankan:

```bash
lab start files-manage
```

## Langkah 1: Membuat struktur dan file

Buat dua subdirektori dan beberapa file contoh:

```bash
mkdir -p proyek/konfigurasi proyek/catatan
echo "server=lab01" > proyek/konfigurasi/app.conf
echo "catatan awal" > proyek/catatan/readme.txt
ls -lR proyek
```

Pastikan `app.conf` berada di `proyek/konfigurasi` dan `readme.txt` di `proyek/catatan`.

## Langkah 2: Menyalin, memindahkan, dan mengganti nama

```bash
cp proyek/konfigurasi/app.conf proyek/catatan/app.conf.salinan
cp -a proyek/konfigurasi proyek/konfigurasi-backup
mv proyek/catatan/app.conf.salinan proyek/catatan/app.conf.backup
mv proyek/catatan/readme.txt proyek/catatan/catatan-lama.txt
ls -l proyek/konfigurasi proyek/konfigurasi-backup proyek/catatan
```

Hasil yang diharapkan: `proyek/konfigurasi-backup/app.conf` ada, `app.conf.backup` ada di `proyek/catatan`, dan `readme.txt` sudah berganti menjadi `catatan-lama.txt`.

## Langkah 3: Menghapus dengan aman

Sebelum menghapus, periksa target dan tampilkan daftar yang akan terkena glob:

```bash
ls -la proyek/catatan
echo rm proyek/catatan/catatan-lama.txt
rm proyek/catatan/catatan-lama.txt
rm -r proyek/konfigurasi-backup
ls -lR proyek
```

Setelah ini, `proyek` hanya berisi `konfigurasi/app.conf` dan `catatan/app.conf.backup`.

## Langkah 4: Verifikasi di workstation

Jalankan perintah berikut dan cocokkan hasilnya:

```bash
test -f proyek/konfigurasi/app.conf && echo "app.conf ada"
test -f proyek/catatan/app.conf.backup && echo "backup ada"
test ! -e proyek/catatan/catatan-lama.txt && echo "file lama terhapus"
test ! -e proyek/konfigurasi-backup && echo "salinan direktori terhapus"
cat proyek/konfigurasi/app.conf
```

Keempat baris harus tercetak dan isi konfigurasi tetap `server=lab01`.

## Langkah 5: Mengorganisasi file di servera

Masuk ke `servera` sebagai `student`. Sistem kelas memakai autentikasi kunci SSH sehingga password tidak diperlukan:

```console
[student@workstation ~]$ ssh student@servera
...output omitted...
[student@servera ~]$
```

Buat tiga direktori di home dan enam file kosong untuk setiap kelompok. Angka `X` diganti 1 sampai 6:

```bash
mkdir Music Pictures Videos
touch song1.mp3 song2.mp3 song3.mp3 song4.mp3 song5.mp3 song6.mp3
touch snap1.jpg snap2.jpg snap3.jpg snap4.jpg snap5.jpg snap6.jpg
touch film1.avi film2.avi film3.avi film4.avi film5.avi film6.avi
ls -l
```

Pindahkan berkas musik ke `Music`, foto ke `Pictures`, dan film ke `Videos`:

```bash
mv song1.mp3 song2.mp3 song3.mp3 song4.mp3 song5.mp3 song6.mp3 Music
mv snap1.jpg snap2.jpg snap3.jpg snap4.jpg snap5.jpg snap6.jpg Pictures
mv film1.avi film2.avi film3.avi film4.avi film5.avi film6.avi Videos
ls -l Music Pictures Videos
```

Buat tiga direktori lagi sekaligus, lalu isi dengan salinan:

```bash
mkdir friends family work
```

Saat menyalin file dari beberapa lokasi ke satu tujuan, Red Hat menyarankan Anda berpindah ke direktori tujuan lebih dulu, lalu memakai sintaks path sesederhana mungkin, baik absolut maupun relatif, untuk setiap sumber. Ingat bahwa ini salinan, jadi file asli tetap di tempat semula.

```bash
cd friends
cp ~/Music/song1.mp3 ~/Music/song2.mp3 \
~/Pictures/snap1.jpg ~/Pictures/snap2.jpg \
~/Videos/film1.avi ~/Videos/film2.avi .
ls -l
cd ../family
cp ~/Music/song3.mp3 ~/Music/song4.mp3 \
~/Pictures/snap3.jpg ~/Pictures/snap4.jpg \
~/Videos/film3.avi ~/Videos/film4.avi .
ls -l
```

Salin kedua direktori itu beserta isinya ke `work`, lalu bersihkan hasil percobaan:

```bash
cd ../work
cp -r ~/family ~/friends .
ls -l
cd ..
rm -r family friends work
ls -l
```

Yang tersisa di home hanyalah `Music`, `Pictures`, dan `Videos` beserta isinya. Kembali ke workstation dengan `exit`.

## Kriteria verifikasi

Latihan selesai bila:

- Empat perintah `test` di workstation tercetak semua dan isi `app.conf` tetap benar.
- Di `servera`, file `.mp3`, `.jpg`, dan `.avi` berada masing-masing di `Music`, `Pictures`, dan `Videos`.
- `friends` berisi file bernomor 1 dan 2, `family` berisi file bernomor 3 dan 4, dan file asli tetap ada di direktori asalnya.
- `work/family` dan `work/friends` terbentuk sebagai salinan lengkap.
- `family`, `friends`, dan `work` sudah dihapus, sementara tiga direktori media masih ada.

## Pembersihan dan pemulihan

Latihan di workstation hanya membuat file di direktori home. Setelah selesai, hapus direktori kerja setelah memastikan path-nya:

```bash
cd ~
ls -la ~/latihan-file
rm -r ~/latihan-file
```

Di workstation, akhiri aktivitas dengan:

```bash
lab finish files-manage
```

> [!CAUTION]
> Pastikan Anda berada di direktori home dan path yang dihapus benar `~/latihan-file`. Perintah `rm -r` tidak memiliki tempat sampah.

Pelajaran terkait: [Mengelola File dengan Alat Command Line](/system-administration/018-mengelola-file-dengan-alat-command-line), [Menentukan File Berdasarkan Nama](/system-administration/016-menentukan-file-berdasarkan-nama), dan [Membuat Link Antar File](/system-administration/020-membuat-link-antar-file).
