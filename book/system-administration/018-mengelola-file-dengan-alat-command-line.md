# Mengelola File dengan Alat Command Line

Membuat direktori, menyalin konfigurasi, memindahkan log, dan menghapus file lama adalah pekerjaan harian administrator. Semuanya bisa dilakukan dari command line, diulang dengan cepat, dan dicatat dalam skrip. Satu hal yang harus diwaspadai: arti sebuah opsi bisa berbeda antarperintah, jadi periksa kembali opsi yang Anda pakai.

## Membuat direktori

`mkdir` membuat satu atau beberapa direktori. Argumennya adalah daftar path yang dipisah spasi:

```console
[user@host ~]$ cd Documents
[user@host Documents]$ mkdir ProjectX ProjectY ProjectZ
[user@host Documents]$ ls
ProjectX  ProjectY  ProjectZ
```

Perintah ini gagal dan menampilkan pesan error bila direktori sudah ada atau direktori induknya belum ada. Opsi `-p` dari *parent* membuat induk yang hilang sekaligus, sehingga satu perintah bisa membangun tiga subdirektori:

```console
[user@host Documents]$ mkdir -p Thesis/Chapter1 Thesis/Chapter2 Thesis/Chapter3
[user@host Documents]$ ls -R Thesis/
Thesis/:
Chapter1  Chapter2  Chapter3

Thesis/Chapter1:

Thesis/Chapter2:

Thesis/Chapter3:
```

Gunakan `-p` dengan hati-hati. Bila Anda mengetik `mkdir Video/Watched` padahal yang ada `Videos`, perintah biasa gagal karena `Video` tidak ada. Dengan `-p`, direktori `Video` yang salah itu justru dibuat tanpa pesan error, lalu `Watched` ikut masuk ke sana.

Seperti yang sudah dikenal, `touch` membuat file kosong atau memperbarui waktu modifikasi file yang ada:

```bash
mkdir -p ~/latihan/konfigurasi/backup
touch ~/latihan/catatan.txt
ls -la ~/latihan
```

Contoh keluaran (nilai dapat berbeda):

```text
total 0
drwxr-xr-x. 3 andi andi 17 Dec 21 09:05 .
drwx------. 5 andi andi 74 Dec 21 09:00 ..
-rw-r--r--. 1 andi andi  0 Dec 21 09:05 catatan.txt
drwxr-xr-x. 3 andi andi 17 Dec 21 09:05 konfigurasi
```

Titik di akhir kolom izin, seperti `drwxr-xr-x.`, menandakan file atau direktori itu memiliki konteks SELinux.

## Menyalin file dan direktori

`cp` menyalin sebuah file ke direktori saat ini atau ke direktori lain yang disebutkan:

```console
[user@host ~]$ cd Videos
[user@host Videos]$ cp blockbuster1.ogg blockbuster3.ogg
[user@host Videos]$ ls -l
total 0
-rw-rw-r--. 1 user user 0 Feb  8 16:23 blockbuster1.ogg
-rw-rw-r--. 1 user user 0 Feb  8 16:24 blockbuster2.ogg
-rw-rw-r--. 1 user user 0 Feb  8 16:34 blockbuster3.ogg
```

Bila beberapa file disalin sekaligus, argumen terakhir harus berupa direktori. Nama file tetap seperti semula di direktori tujuan, dan file yang sudah ada akan ditimpa. Secara default `cp` tidak menyalin direktori; direktori yang masuk daftar argumen diabaikan:

```console
[user@host Documents]$ cp thesis_chapter1.txt thesis_chapter2.txt Thesis ProjectX
cp: -r not specified; omitting directory 'Thesis'
```

Dua file tetap tersalin ke `ProjectX`, sementara direktori `Thesis` tidak ikut. Gunakan `-r` untuk menyalin direktori beserta isinya. Direktori khusus `.` dan `..` bisa dipakai dalam perintah:

```console
[user@host Documents]$ cd ProjectY
[user@host ProjectY]$ cp -r ../Thesis/ .
[user@host ProjectY]$ ls -lR
.:
total 0
drwxr-xr-x. 5 user user 54 Mar  7 15:08 Thesis

./Thesis:
total 0
drwxr-xr-x. 2 user user 6 Mar  7 15:08 Chapter1
drwxr-xr-x. 2 user user 6 Mar  7 15:08 Chapter2
drwxr-xr-x. 2 user user 6 Mar  7 15:08 Chapter3
```

Opsi `-a` menyalin secara rekursif sambil mempertahankan izin, timestamp, dan atribut lain, serta kepemilikan bila dijalankan root. Opsi `-i` meminta konfirmasi sebelum menimpa file yang sudah ada.

```bash
cp /etc/hosts ~/latihan/hosts.salinan
cp -a ~/latihan/konfigurasi ~/latihan/konfigurasi-backup
cp -i /etc/hosts ~/latihan/hosts.salinan
```

Perilaku tujuan perlu diperhatikan. Bila direktori tujuan belum ada, `cp -a sumber tujuan` membuat direktori tujuan berisi salinan `sumber`. Bila direktori tujuan sudah ada, perintah yang sama menaruh direktori `sumber` di dalam `tujuan`. Periksa hasil dengan `ls` sebelum melanjutkan.

## Memindahkan dan mengganti nama

`mv` memindahkan file atau direktori sekaligus bisa mengganti namanya. Bila path absolut dianggap sebagai nama lengkap file, memindahkan file pada dasarnya sama dengan mengganti nama; isi file tidak berubah. Opsi `-v` menampilkan penjelasan operasi yang dilakukan, sedangkan `-i` meminta konfirmasi sebelum menimpa.

```console
[user@host Documents]$ mv thesis_chapter2.txt thesis_chapter2_reviewed.txt
[user@host Documents]$ mv -v thesis_chapter1.txt Thesis/Chapter1
renamed 'thesis_chapter1.txt' -> 'Thesis/Chapter1/thesis_chapter1.txt'
```

Pada filesystem yang sama, pemindahan hanya mengubah entri nama di direktori dan data tidak disalin ulang. Bila tujuannya direktori yang sudah ada, file masuk ke dalamnya dengan nama yang sama.

```bash
mv ~/latihan/catatan.txt ~/latihan/catatan-lama.txt
mv ~/latihan/hosts.salinan /tmp/
```

## Menghapus file dan direktori

`rm` menghapus file. Secara default perintah ini tidak menghapus direktori; gunakan `-r` atau `--recursive` agar direktori dan isinya ikut terhapus. Prosesnya menelusuri setiap subdirektori lebih dulu, menghapus file di dalamnya, lalu menghapus direktori.

```console
[user@host Documents]$ rm Thesis/Chapter1/thesis_chapter1.txt
[user@host Documents]$ rm Thesis/Chapter1
rm: cannot remove 'Thesis/Chapter1': Is a directory
[user@host Documents]$ rm -r Thesis/Chapter1
```

RHEL tidak menyediakan perintah undelete lewat command line, juga tidak ada tempat sampah yang dipakai perintah shell. Tempat sampah adalah fitur desktop seperti GNOME, bukan fasilitas `rm`. Karena itu, periksa direktori kerja dengan `pwd` dan lihat target dengan `ls -l thesis*` sebelum menghapus memakai path relatif.

Opsi `-i` meminta konfirmasi interaktif pada setiap penghapusan, sedangkan `-f` memaksa penghapusan tanpa bertanya. Bila keduanya dipakai bersama, `-f` yang menang dan Anda tidak akan melihat konfirmasi.

```console
[user@host Documents]$ rm -ri Thesis
rm: descend into directory 'Thesis'? y
rm: remove directory 'Thesis'? y
```

`rmdir` menghapus direktori kosong. Bila direktori masih berisi, perintah gagal dan `rm -r` yang dibutuhkan.

```console
[user@host Documents]$ rmdir ProjectZ
[user@host Documents]$ rmdir ProjectX
rmdir: failed to remove 'ProjectX': Directory not empty
[user@host Documents]$ rm -r ProjectX
```

```bash
rm ~/latihan/catatan-lama.txt
rmdir ~/latihan/kosong
rm -r ~/latihan/tmp
```

> [!CAUTION]
> `rm -r` dan `rm -rf` tidak dapat dibatalkan. Jangan menjalankan `rm -rf /`, `rm -rf ~/`, atau glob yang belum diperiksa. Tampilkan dulu targetnya dengan `echo rm -r ~/latihan/*`. Bila ragu, pindahkan direktori ke lokasi sementara dengan `mv` agar masih ada kesempatan memulihkannya.

## Memeriksa hasil operasi

Setelah operasi, verifikasi dengan `ls -l`. Untuk direktorinya sendiri, tambahkan `-d` agar isinya tidak ditampilkan. Perintah `file` memastikan jenis isi file, bukan sekadar ekstensinya:

```bash
ls -l ~/latihan
ls -ld ~/latihan/konfigurasi
file ~/latihan/hosts.salinan
```

## Rujukan

Halaman man `cp(1)`, `mkdir(1)`, `mv(1)`, `rm(1)`, dan `rmdir(1)`.

## Checklist

- [ ] Menggunakan `mkdir -p` untuk struktur direktori bertingkat dan memahami risiko salah ketik.
- [ ] Mengetahui bahwa `cp` mengabaikan direktori tanpa `-r` dan bahwa argumen terakhir harus direktori saat menyalin banyak file.
- [ ] Memilih `cp -a` untuk salinan dengan atribut terjaga dan `cp -i` saat menimpa file.
- [ ] Memahami perbedaan hasil `cp` saat direktori tujuan sudah ada dan belum ada.
- [ ] Memeriksa target dengan `pwd`, `ls`, atau `echo rm` sebelum menjalankan `rm -r`.
- [ ] Mengetahui bahwa `-f` mengalahkan `-i`, dan bahwa shell tidak punya tempat sampah.
- [ ] Memverifikasi hasil operasi dengan `ls -l`, `ls -ld`, dan `file`.

Pelajaran terkait: [Menentukan File Berdasarkan Nama](/system-administration/016-menentukan-file-berdasarkan-nama), [Membuat Link Antar File](/system-administration/020-membuat-link-antar-file), dan [Guided Exercise: Mengelola File dengan Command Line](/system-administration/019-guided-exercise-mengelola-file-dengan-command-line).
