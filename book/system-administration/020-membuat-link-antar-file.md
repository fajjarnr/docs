# Membuat Link Antar File

Satu berkas sebenarnya adalah pasangan antara nama dan data di media penyimpanan. Biasanya setiap kumpulan data punya satu nama, tetapi Linux membolehkan beberapa nama menunjuk ke data yang sama. Nama tambahan itu disebut link. Ada dua model yang perlu dibedakan: hard link yang menautkan nama langsung ke data, dan symbolic link yang menautkan nama ke nama lain. Perbedaannya menentukan apa yang terjadi ketika salah satu nama dihapus.

## Inode, link count, dan hard link

Setiap file mendapat satu nomor inode saat dibuat, dan nama pertamanya adalah satu hard link yang menghubungkan nama itu ke datanya. Inode menyimpan metadata: izin, pemilik, ukuran, timestamp, dan penunjuk ke blok data. Yang disebut "nama file" di direktori sebenarnya adalah entri yang berisi nomor inode.

Perintah `ln` membuat entri nama baru tanpa menyalin isi:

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

Kolom kedua pada `ls -l` adalah link count, yaitu jumlah hard link yang mengarah ke inode itu. Opsi `-i` menampilkan nomor inode; kedua nama di atas berbagi nomor yang sama, jadi keduanya adalah nama untuk data yang sama. Setelah link dibuat, tidak ada cara dari `ls` untuk membedakan mana nama asli dan mana nama tambahan.

Seluruh struktur inode ikut dibagi: link count, izin akses, kepemilikan user dan grup, timestamp, serta isi. Mengubah isi atau izin lewat satu nama langsung terlihat lewat nama lain, karena keduanya menunjuk ke data yang sama di perangkat penyimpanan.

Data baru dihapus dari penyimpanan hanya ketika hard link terakhir dihapus. Jadi menghapus `laporan.txt` tidak menghilangkan isinya selama `laporan-hardlink.txt` masih ada; link count turun menjadi 1 dan isi tetap terbaca. Sebaliknya, jika Anda menghapus hard link lalu membuat lagi file dengan nama yang sama memakai perintah biasa seperti `echo`, file baru itu tidak otomatis terhubung dengan data lama.

## Batas hard link

Hard link hanya berlaku untuk file reguler. Perintah `ln` tidak bisa membuat hard link ke direktori maupun ke file khusus. Batas kedua adalah filesystem: kedua nama harus berada di perangkat yang sama. Hierarki direktori bisa tersusun atas beberapa perangkat, jadi berpindah ke direktori lain belum tentu masih di filesystem yang sama.

Gunakan `df` untuk melihat perangkat yang dipasang di titik berbeda:

```text
Filesystem                   1K-blocks    Used Available Use% Mounted on
devtmpfs                        886788       0    886788   0% /dev
tmpfs                           902108       0    902108   0% /dev/shm
tmpfs                           902108    8696    893412   1% /run
tmpfs                           902108       0    902108   0% /sys/fs/cgroup
/dev/mapper/rhel_rhel9--root  10258432 1630460   8627972  16% /
/dev/sda1                      1038336  167128    871208  17% /boot
tmpfs                           180420       0    180420   0% /run/user/1000
```

File di dalam dua direktori yang berbeda pada kolom `Mounted on` berada di filesystem yang berbeda. Pada contoh ini, hard link antara `/var/tmp/link1` dan `/home/user/file` diperbolehkan karena keduanya berada di bawah `/` dan tidak masuk titik pasang lain. Hard link antara `/boot/test/badlink` dan `/home/user/file` tidak bisa, karena yang pertama ada di filesystem `/dev/sda1` sedangkan yang kedua di `/dev/mapper/rhel_rhel9--root`.

## Symbolic link: nama yang menunjuk nama

Symbolic link, sering disingkat symlink atau disebut soft link, dibuat dengan `ln -s`. Ia bukan file reguler melainkan file khusus yang isinya adalah sebuah path:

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

Huruf `l` di awal `ls -l` menandakan tipe symbolic link. Symlink punya inode sendiri dan menyimpan path, bukan isi target. Karena itu ia bisa menyeberang filesystem, boleh menunjuk ke direktori atau file khusus, dan targetnya boleh belum ada.

Jika target dihapus, symlink tetap ada tetapi menjadi dangling symbolic link. Membacanya lewat `cat` menghasilkan pesan `No such file or directory`. Menariknya, symlink itu menjadi normal kembali begitu file dengan nama yang sama dibuat ulang, karena ia hanya menyimpan path. Hard link tidak berperilaku seperti itu.

Perbandingan yang mudah diingat: hard link memetakan sebuah nama ke data di perangkat penyimpanan, sedangkan symbolic link memetakan sebuah nama ke nama lain, yang baru memetakan ke data.

Path relatif pada symlink dihitung dari direktori tempat symlink berada, bukan dari direktori kerja Anda saat membuatnya. Perintah `ln -s laporan.txt laporan-symlink.txt` sudah tepat selama kedua nama berada di direktori yang sama.

## Symlink ke direktori

Symlink boleh menunjuk ke direktori dan saat itu ia berlaku seperti direktori tersebut. Perlu dicatat bahwa `cd` secara bawaan memperbarui direktori kerja dengan nama symlink yang Anda masukkan, bukan nama direktori aslinya. Opsi `-P` pada `cd` memaksa shell memakai nama direktori yang sebenarnya.

```bash
ln -s /etc ~/latihan/link/konfigurasi
cd ~/latihan/link/konfigurasi
pwd
cd -P ~/latihan/link/konfigurasi
pwd
```

Perintah `pwd` pertama menampilkan path lewat symlink, sedangkan setelah `cd -P` hasilnya adalah direktori `/etc` itu sendiri.

## Mengganti symlink yang aktif

Pola yang sering dipakai di server adalah symlink yang menunjuk ke versi konfigurasi atau rilis yang sedang aktif. Untuk mengalihkannya tanpa menyalin file, gunakan satu perintah:

```bash
ln -sfn rilis-v2 app.conf
ls -l app.conf
```

Opsi `-n` mencegah `ln` menaruh symlink baru di dalam direktori target lama, sementara `-f` menimpa symlink yang sudah ada. Selektiflah dengan kombinasi ini: ia memang dimaksudkan untuk mengganti penunjuk, bukan untuk membuat link baru di dalam target.

## Menghapus link dan memilih jenisnya

Menghapus symlink dengan `rm` hanya menghapus file link, bukan targetnya. Hindari `rm -r` pada symlink direktori supaya tidak ada risiko menyentuh isi target. Menghapus hard link hanya menurunkan link count dan membiarkan data tetap ada selama masih ada nama lain.

```bash
rm laporan-symlink.txt
ls -l
```

Pakai hard link untuk nama arsip dalam satu filesystem, misalnya ketika satu data ingin punya nama cadangan tanpa memakai ruang tambahan. Pakai symbolic link untuk penunjuk konfigurasi, nama versi aplikasi, atau path yang melintasi batas filesystem. Symlink lebih fleksibel, tetapi bisa rusak ketika target dipindahkan atau dihapus.

Rujukan lebih lanjut ada di halaman manual `ln (1)` dan `info ln` pada bagian **Make links between files**.

## Checklist

- [ ] Memahami bahwa hard link adalah nama tambahan untuk inode yang sama.
- [ ] Membuat hard link dengan `ln` dan memverifikasi inode dengan `ls -li` atau `stat`.
- [ ] Membedakan link count sebelum dan sesudah penghapusan salah satu nama.
- [ ] Membuat symlink dengan `ln -s` dan membaca targetnya dengan `readlink`.
- [ ] Memakai `ln -sfn` untuk mengganti symlink yang sudah ada.
- [ ] Menjelaskan symlink dangling dan bagaimana ia pulih bila target dibuat ulang.
- [ ] Menghapus symlink dengan `rm`, bukan `rm -r`.

Pelajaran terkait: [Mengelola File dengan Alat Command Line](/system-administration/018-mengelola-file-dengan-alat-command-line), [Guided Exercise: Membuat Link Antar File](/system-administration/021-guided-exercise-membuat-link-antar-file), dan [Menentukan File Berdasarkan Nama](/system-administration/016-menentukan-file-berdasarkan-nama).
