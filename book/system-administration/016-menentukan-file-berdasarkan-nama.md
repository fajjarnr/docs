# Menentukan File Berdasarkan Nama

Linux tidak mencari file berdasarkan isi atau ekstensi, melainkan berdasarkan nama dan lokasinya di pohon direktori. Setiap file dikenali oleh path, yaitu rangkaian direktori dari akar hingga nama file. Pelajaran ini membahas cara menulis path dengan benar, aturan penamaan file, dan cara memastikan file yang Anda maksud benar-benar file yang dipakai shell.

## Path absolut dan relatif

Path absolut selalu dimulai dengan `/`, misalnya `/etc/hosts` atau `/var/log/messages`. Path ini menunjuk lokasi yang sama dari direktori mana pun. Path relatif tidak diawali `/` dan dihitung dari direktori kerja saat ini.

```bash
pwd
cd /etc
cat hosts
cat ./hosts
cat ../etc/hosts
```

Jika direktori kerja Anda `/etc`, maka `hosts`, `./hosts`, dan `/etc/hosts` merujuk file yang sama. Perintah `cd ..` naik ke `/`, sedangkan `cd /etc` kembali ke `/etc`. Gunakan `pwd` bila ragu tentang posisi Anda.

## Komponen khusus path

Beberapa notasi sering muncul dalam path:

- `/` adalah akar filesystem.
- `.` merujuk direktori saat ini.
- `..` merujuk direktori induk.
- `~` merujuk direktori home user yang sedang aktif, misalnya `/home/andi`.
- `~user` merujuk home milik user lain, jika izinnya mengizinkan.

Nama file yang diawali titik, seperti `.bashrc`, adalah file tersembunyi. Perintah `ls` tidak menampilkannya tanpa opsi `-a`. Shell juga tidak mencocokkan file tersembunyi dengan pola `*`.

```bash
ls -la ~
ls -la /etc/skel
```

## Aturan penamaan file

Linux membedakan huruf besar dan kecil. `Laporan.txt` dan `laporan.txt` adalah dua file berbeda. Hampir semua karakter boleh dipakai dalam nama file, kecuali `/` dan karakter null. Panjang satu komponen nama dibatasi 255 byte.

Meski bebas, tidak semua nama nyaman dipakai. Hindari spasi, tanda kutip, dan karakter khusus seperti `*`, `?`, `[`, `]`, `$`, atau `;` karena memiliki arti khusus di shell. Jika terpaksa memakai nama dengan spasi, kutip path tersebut:

```bash
mkdir -p "$HOME/latihan file"
touch "$HOME/latihan file/catatan penting.txt"
ls -l "$HOME/latihan file"
```

Nama file yang diawali tanda hubung, misalnya `-catatan.txt`, dapat dibaca sebagai opsi perintah. Awali dengan `./` atau gunakan `--` untuk menandai akhir opsi:

```bash
ls -l -- -catatan.txt
rm -- ./-catatan.txt
```

## Memastikan lokasi akhir file

Perintah `realpath` menampilkan path absolut setelah semua link diselesaikan. `basename` mengambil nama file saja, sedangkan `dirname` mengambil direktori induknya.

```bash
realpath ../etc/hosts
basename /etc/hosts
dirname /etc/hosts
```

Contoh output (nilai dapat berbeda):

```text
$ basename /etc/hosts
hosts
$ dirname /etc/hosts
/etc
```

Saat membuat skrip, gunakan path absolut atau variabel yang sudah dikutip. Direktori kerja skrip dapat berbeda dari direktori tempat Anda mengetik perintah, sehingga path relatif mudah salah.

> [!TIP]
> Jika perintah `ls` tidak menemukan file yang Anda lihat di file manager, periksa apakah nama file diawali titik dan coba `ls -la`.

## Kesalahan umum

- Mengetik path relatif saat direktori kerja bukan yang Anda kira. Jalankan `pwd` terlebih dahulu.
- Memakai nama berspasi tanpa tanda kutip, sehingga shell memecahnya menjadi dua argumen.
- Lupa bahwa Linux peka huruf besar dan kecil.
- Memberi nama file dengan tanda hubung di awal tanpa `./` atau `--`.

## Checklist

- [ ] Membedakan path absolut dan relatif serta memakai `pwd` untuk memastikan posisi.
- [ ] Memahami arti `.`, `..`, dan `~` dalam path.
- [ ] Mengutip path yang mengandung spasi.
- [ ] Memakai `./` atau `--` untuk nama file yang diawali tanda hubung.
- [ ] Menggunakan `realpath` untuk melihat lokasi akhir setelah link diselesaikan.

Pelajaran terkait: [Menjelaskan Konsep Hierarki Filesystem Linux](/system-administration/014-menjelaskan-konsep-hierarki-filesystem-linux), [Mengelola File dengan Alat Command Line](/system-administration/018-mengelola-file-dengan-alat-command-line), dan [Mencocokkan Nama File dengan Ekspansi Shell](/system-administration/022-mencocokkan-nama-file-dengan-ekspansi-shell).
