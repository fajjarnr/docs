# Menentukan File Berdasarkan Nama

Shell tidak membaca isi file untuk mencarinya. Yang dipakai adalah path, yaitu lokasi unik yang dituliskan sebagai rangkaian nama subdirektori yang dipisah `/` sampai mencapai file. Direktori juga sering disebut folder dan penulisannya sama seperti file. Pelajaran ini membahas cara menulis path, berpindah direktori, aturan nama, dan cara memastikan file yang Anda maksud benar-benar yang dipakai shell.

## Path absolut dan relatif

Path absolut adalah nama lengkap yang menunjukkan lokasi pasti di hierarki. Ciri paling sederhana: karakter pertama adalah `/`. Contohnya `/etc/hosts` atau `/var/log/messages`, yang tidak berubah artinya dari direktori mana pun.

Path relatif hanya menuliskan bagian yang diperlukan dari direktori kerja. Cirinya: karakter pertama apa pun selain `/`. Bila posisi Anda di `/var`, file log itu cukup ditulis `log/messages`. Saat login atau membuka jendela perintah, lokasi awal biasanya direktori home, dan proses sistem juga memiliki direktori awal. Lokasi tempat user atau proses berada itulah yang disebut direktori kerja atau current working directory.

```bash
pwd
cd /etc
cat hosts
cat ./hosts
cat ../etc/hosts
```

Bila direktori kerja `/etc`, maka `hosts`, `./hosts`, dan `/etc/hosts` merujuk file yang sama. `cd ..` naik ke `/`, sedangkan `cd /etc` kembali ke `/etc`. Jalankan `pwd` bila ragu dengan posisi Anda.

## Berpindah dan melihat isi direktori

`pwd` menampilkan path lengkap direktori kerja. `ls` menampilkan isi direktori yang disebut sebagai argumen, atau direktori kerja bila tidak ada argumen. `cd` mengubah direktori kerja; tanpa argumen, perintah ini kembali ke home.

```console
[user@host ~]$ pwd
/home/user
[user@host ~]$ ls
Desktop  Documents  Downloads  Music  Pictures  Public  Templates  Videos
[user@host ~]$ cd Videos
[user@host Videos]$ pwd
/home/user/Videos
[user@host Videos]$ cd /home/user/Documents
[user@host Documents]$ pwd
/home/user/Documents
[user@host Documents]$ cd
[user@host ~]$ pwd
/home/user
```

Prompt menampilkan komponen terakhir dari path direktori, misalnya `Videos` untuk `/home/user/Videos`, dan tilde `~` bila sedang berada di home. Untuk kembali ke direktori sebelumnya, pakai `cd -`; perintah ini berguna saat mengerjakan serangkaian tugas yang bolak-balik antara dua folder.

```console
[user@host Documents]$ cd -
[user@host Videos]$ pwd
/home/user/Videos
```

Perintah `cd .` tetap berada di direktori saat ini, sedangkan `cd ..` naik satu level. Keduanya memakai direktori khusus `.` dan `..` yang ada di setiap direktori, jadi Anda tidak perlu mengetahui nama induknya. Rangkaian `cd../..` naik dua level sekaligus. Tilde juga bisa dipakai bersama perintah lain, misalnya `ls -l ~` dari `/var/log` akan menampilkan isi home Anda.

## Membuat file latihan dengan touch

`touch` memperbarui timestamp file ke tanggal dan waktu saat ini tanpa mengubah isinya. Bila nama file belum ada, perintah ini membuat file kosong, sehingga sering dipakai untuk latihan:

```console
[user@host ~]$ touch Videos/blockbuster1.ogg
[user@host ~]$ touch Videos/blockbuster2.ogg
[user@host ~]$ touch Documents/thesis_chapter1.txt
[user@host ~]$ touch Documents/thesis_chapter2.txt
```

## Opsi ls dan file tersembunyi

Tiga opsi `ls` yang paling sering dipakai adalah `-l` untuk tampilan panjang, `-a` untuk menyertakan file tersembunyi, dan `-R` untuk menelusuri seluruh subdirektori secara rekursif:

```console
[user@host ~]$ ls -la
total 40
drwx------. 17 user user 4096 Mar  2 03:07 .
drwxr-xr-x.  4 root root   35 Feb 10 10:48 ..
drwxr-xr-x.  4 user user   27 Mar  2 03:01 .ansible
-rw-------.  1 user user  444 Mar  2 04:32 .bash_history
-rw-r--r--.  1 user user   18 Aug  9  2021 .bash_logout
-rw-r--r--.  1 user user  141 Aug  9  2021 .bash_profile
-rw-r--r--.  1 user user  492 Aug  9  2021 .bashrc
drwxr-xr-x.  2 user user    6 Mar  2 02:45 Desktop
...output omitted...
```

Nama yang diawali titik adalah file tersembunyi. `ls` biasa tidak menampilkannya, dan shell tidak mencocokkannya dengan pola `*`. Sifat ini bukan fitur keamanan; tujuannya mencegah berkas konfigurasi user mengacaui tampilan direktori home. Banyak perintah memproses file tersembunyi hanya bila ada opsi khusus, sehingga konfigurasi satu user tidak mudah tersalin ke direktori atau akun lain. Untuk melindungi isi file, gunakan izin file.

Periksa file tersembunyi dengan `ls -la ~` atau `ls -la /etc/skel`.

## Komponen khusus path

Beberapa notasi perlu dihafal:

- `/` adalah akar filesystem sekaligus pemisah antardirektori.
- `.` merujuk direktori saat ini.
- `..` merujuk direktori induk.
- `~` merujuk home user yang sedang aktif, misalnya `/home/andi`.
- `~user` merujuk home user lain bila izinnya mengizinkan.

## Peka huruf besar dan kecil

Filesystem Linux seperti ext4, XFS, GFS2, dan GlusterFS membedakan huruf besar dan kecil. `FileCase.txt` dan `filecase.txt` dalam satu direktori adalah dua file berbeda. Filesystem bukan Linux seperti VFAT, NTFS milik Microsoft, dan HFS+ milik Apple bersifat case-preserving: nama ditampilkan dengan huruf aslinya, tetapi tidak membedakan huruf besar dan kecil. Kedua nama tadi akan menunjuk ke file yang sama.

## Aturan penamaan file

Hampir semua karakter boleh dipakai dalam nama file kecuali `/` dan karakter null, dengan batas panjang 255 byte per komponen. Meski demikian, hindari spasi, tanda kutip, dan karakter khusus seperti `*`, `?`, `[`, `]`, `$`, atau `;` karena punya arti khusus di shell. Spasi memang diperbolehkan dalam nama file, tetapi shell juga memakai spasi untuk memisahkan opsi dan argumen. Tanpa tanda kutip, nama berspasi akan dibaca sebagai beberapa argumen. Red Hat menyarankan sama sekali tidak memakai spasi dalam nama file. Bila terpaksa, kutip pathnya:

```bash
mkdir -p "$HOME/latihan file"
touch "$HOME/latihan file/catatan penting.txt"
ls -l "$HOME/latihan file"
```

Nama yang diawali tanda hubung, misalnya `-catatan.txt`, bisa disangka opsi perintah. Awali dengan `./` atau gunakan `--` untuk menandai akhir opsi:

```bash
ls -l -- -catatan.txt
rm -- ./-catatan.txt
```

## Memastikan lokasi akhir file

`realpath` menampilkan path absolut setelah semua link diselesaikan. `basename` mengambil hanya nama file, sedangkan `dirname` mengambil direktori induknya:

```bash
realpath ../etc/hosts
basename /etc/hosts
dirname /etc/hosts
```

Contoh keluaran (nilai dapat berbeda):

```text
$ basename /etc/hosts
hosts
$ dirname /etc/hosts
/etc
```

Saat menulis skrip, gunakan path absolut atau variabel yang sudah dikutip. Direktori kerja skrip bisa berbeda dari direktori tempat Anda mengetik perintah, sehingga path relatif mudah meleset.

> [!TIP]
> Bila `ls` tidak menemukan file yang terlihat di file manager, periksa apakah namanya diawali titik dan coba `ls -la`.

## Kesalahan umum

- Mengetik path relatif saat direktori kerja bukan yang Anda kira. Jalankan `pwd` terlebih dahulu.
- Memakai nama berspasi tanpa tanda kutip, sehingga shell memecahnya menjadi dua argumen.
- Lupa bahwa Linux membedakan huruf besar dan kecil.
- Memberi nama file dengan tanda hubung di awal tanpa `./` atau `--`.

## Rujukan

Bagian 11.2.2 *File Name Resolution* dari GNU C Library Reference Manual: https://www.gnu.org/software/libc/manual/html_node/File-Name-Resolution.html . Halaman man `bash(1)`, `cd(1)`, `ls(1)`, `pwd(1)`, `unicode(7)`, dan `utf-8(7)`. Bacaan tambahan tentang UTF-8 dan Unicode: http://www.utf-8.com/ .

## Checklist

- [ ] Membedakan path absolut dan relatif serta memakai `pwd` untuk memastikan posisi.
- [ ] Memahami arti `.`, `..`, `~`, dan `~user` dalam path.
- [ ] Menggunakan `cd`, `cd -`, `touch`, serta opsi `ls -l`, `-a`, dan `-R`.
- [ ] Mengetahui bahwa file tersembunyi bukan perlindungan isi dan izin file yang menjaga isi.
- [ ] Mengutip path yang mengandung spasi dan memakai `./` atau `--` untuk nama yang diawali tanda hubung.
- [ ] Menggunakan `realpath`, `basename`, dan `dirname` untuk melihat lokasi akhir file.

Pelajaran terkait: [Menjelaskan Konsep Hierarki Filesystem Linux](/system-administration/014-menjelaskan-konsep-hierarki-filesystem-linux), [Mengelola File dengan Alat Command Line](/system-administration/018-mengelola-file-dengan-alat-command-line), dan [Mencocokkan Nama File dengan Ekspansi Shell](/system-administration/022-mencocokkan-nama-file-dengan-ekspansi-shell).
