# Navigasi, Globbing, dan Variabel Shell

Shell tidak hanya menjalankan perintah, tetapi juga menentukan di mana Anda berada, file apa yang dirujuk, dan program mana yang dipanggil. Pelajaran ini membahas navigasi direktori, pola nama file, variabel lingkungan, serta lokasi file startup shell.

## Berpindah direktori dan memahami path

Gunakan `pwd` untuk posisi saat ini, `ls` untuk melihat isi, dan `cd` untuk berpindah:

```bash
pwd
ls -la
cd /var/log
cd ..
cd ~
cd -
```

`cd ..` naik satu tingkat, `cd ~` kembali ke home, dan `cd -` kembali ke direktori sebelumnya. Perintah `ls -a` menampilkan file tersembunyi, `-l` memberi format panjang, dan `-h` membuat ukuran mudah dibaca. Menggabungkannya menjadi `ls -la` adalah kebiasaan yang berguna.

Contoh output (nilai dapat berbeda):

```text
total 32
drwx------. 5 andi andi 4096 Dec 21 09:00 .
drwxr-xr-x. 3 root root  20 Dec 20 08:00 ..
-rw-r--r--. 1 andi andi  124 Dec 20 08:00 .bashrc
```

Output `ls -la` di atas memperlihatkan direktori kerja saat ini (`.`), induknya (`..`), dan file tersembunyi `.bashrc`. Dasar login dan prompt dibahas di [Login dan Dasar Shell](/system-administration/010-login-dan-shell-dasar), sedangkan alur perintah dibahas di [Exit Code, Operator, dan Alur Perintah](/system-administration/012-exit-code-dan-alur-perintah).

Path absolut dimulai dari `/`, misalnya `/etc/hosts`. Path relatif dihitung dari direktori kerja saat ini, misalnya `logs/app.log`. Saat menulis skrip atau menjalankan perintah sebagai root, path absolut lebih sulit disalahartikan.

## Globbing

Shell memperluas pola nama file sebelum perintah dijalankan:

```bash
ls /etc/*.conf
ls /var/log/*.log
ls file-?.txt
touch laporan-{jan,feb,mar}.txt
```

`*` cocok dengan sejumlah karakter, `?` cocok dengan satu karakter, dan `{a,b}` menghasilkan beberapa variasi. Perlu diingat, `*` tidak cocok dengan file tersembunyi yang diawali titik. Pola juga tidak menggali subdirektori kecuali Anda menulis `**` dengan opsi shell yang sesuai.

> [!CAUTION]
> `rm *` menghapus semua file yang cocok di direktori saat ini tanpa tempat sampah. Selalu lihat ekspansi glob dengan `echo` sebelum menghapus.

Berhati-hatilah: `rm *` menghapus semua file yang cocok di direktori saat ini. Sebelum menjalankan perintah destruktif dengan glob, lihat dulu ekspansinya dengan `echo`:

```bash
echo rm ~/latihan/*
```

## Variabel lingkungan dan PATH

Variabel lingkungan adalah nilai bernama yang diwarisi proses anak. Melihatnya:

```bash
env
echo $USER
echo $HOME
echo $PATH
```

`PATH` adalah daftar direktori yang dicari shell saat Anda mengetik nama perintah. Shell memeriksa dari kiri ke kanan dan menjalankan yang pertama ditemukan. Untuk menambah direktori lokal di akhir `PATH`:

```bash
export PATH="$PATH:$HOME/bin"
```

Perubahan itu hanya berlaku untuk sesi saat ini. Untuk memeriksa perintah mana yang akan dijalankan:

```bash
which ls
type ls
type -a python3
```

`which` menampilkan path executable pertama. `type` juga menunjukkan alias, fungsi shell, atau builtin. `type -a` memperlihatkan semua kandidat.

## File startup shell

Bash membaca file startup tergantung jenis shell. Login shell membaca `/etc/profile` lalu file di `/etc/profile.d/`, kemudian `~/.bash_profile`. Shell interaktif non-login membaca `/etc/bashrc` dan `~/.bashrc`. Definisi alias biasanya diletakkan di `~/.bashrc`, sedangkan variabel untuk sesi login dapat diletakkan di `~/.bash_profile`.

Agar perubahan permanen untuk user, tambahkan baris seperti `export PATH="$PATH:$HOME/bin"` ke `~/.bashrc`. Untuk mengetahui isi file tanpa membuka editor:

```bash
cat ~/.bashrc
```

Jangan menaruh perintah yang mencetak output atau menunggu input di file startup karena dapat mengganggu sesi SSH dan alat otomasi.

## Checklist

- [ ] Gunakan `pwd` dan path absolut saat ragu tentang lokasi file.
- [ ] Uji glob dengan `echo` sebelum perintah `rm`.
- [ ] Periksa `PATH` dan hasil `type` jika perintah tampak menjalankan program yang salah.
- [ ] Simpan konfigurasi permanen di file startup yang sesuai jenis shell.

Pelajaran terkait: [Login dan Dasar Shell](/system-administration/010-login-dan-shell-dasar), [Exit Code, Operator, dan Alur Perintah](/system-administration/012-exit-code-dan-alur-perintah), dan [Manajemen Path dan Operasi File yang Aman](/system-administration/017-manajemen-path-dan-file-aman).
