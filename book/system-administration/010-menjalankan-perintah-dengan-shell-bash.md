# Menjalankan Perintah dengan Shell Bash

Bash adalah program yang menafsirkan perintah yang Anda ketik. Setiap baris yang siap dijalankan ditekan dengan Enter, keluaran perintah tampil, lalu prompt muncul lagi. Pelajaran ini mengumpulkan sintaks dasar, perintah untuk membaca file, pintasan penghemat waktu, kutipan, operator, dan kode keluar yang dipakai sehari-hari.

## Sintaks dan metacharacter

Sebuah baris perintah dapat terdiri dari hingga tiga bagian: nama perintah, opsi yang biasanya diawali `-` atau `--`, dan argumen yang menjadi sasaran. Kata satu dengan kata lain dipisah spasi. Nama perintah adalah program yang terpasang di sistem, dan tiap program punya kumpulan opsi serta argumennya sendiri.

Opsi pendek memakai satu tanda hubung, opsi panjang dua tanda hubung, dan banyak perintah menerima gabungan opsi pendek. Opsi panjang lebih enak dibaca dalam dokumentasi atau skrip. Bila lupa nama opsi, gunakan `man <perintah>` atau `<perintah> --help`.

```bash
ls -l /var/log
ls -lh /var/log
dnf --assumeyes update
```

```console
[user@host ~]$ whoami
user
[user@host ~]$
```

Bila ingin menaruh beberapa perintah dalam satu baris, pakai titik koma `;`. Titik koma termasuk metacharacter, yaitu karakter yang diberi arti khusus oleh Bash. Keluaran kedua perintah baru tampil sebelum prompt berikutnya:

```console
[user@host ~]$ command1 ; command2
command1 output
command2 output
[user@host ~]$
```

## Perintah sederhana yang sering dipakai

`date` menampilkan tanggal dan waktu saat ini. Superuser atau user privileged juga bisa memakainya untuk mengatur jam sistem. Tanda `+` diikuti string format mengubah bentuk keluarannya:

```console
[user@host ~]$ date
Sun Feb 27 08:32:42 PM EST 2022
[user@host ~]$ date +%R
20:33
[user@host ~]$ date +%x
02/27/2022
```

`passwd` tanpa opsi mengganti password user saat ini. Perintah ini meminta password lama terlebih dahulu. Secara default sistem menuntut password kuat yang memuat huruf kecil, huruf besar, angka, dan simbol, serta tidak berasal dari kata kamus. Superuser atau user privileged dapat mengganti password akun lain.

```console
[user@host ~]$ passwd
Changing password for user user.
Current password: old_password
New password: new_password
Retype new password: new_password
passwd: all authentication tokens updated successfully.
```

Linux tidak memakai ekstensi nama file untuk menentukan jenisnya. Perintah `file` memindai header hasil kompilasi untuk mencari magic number dua digit lalu menampilkan jenis file. File teks dikenali karena tidak dikompilasi.

```console
[user@host ~]$ file /etc/passwd
/etc/passwd: ASCII text
[user@host ~]$ file /bin/passwd
/bin/passwd: setuid ELF 64-bit LSB pie executable, x86-64, version 1 (SYSV), dynamically linked, interpreter /lib64/ld-linux-x86-64.so.2, for GNU/Linux 3.2.0, stripped
[user@host ~]$ file /home
/home: directory
```

## Membaca isi file

`cat` dipakai untuk membuat file, melihat isinya, menggabungkan beberapa file, dan mengalihkan isi file ke terminal atau file lain:

```console
[user@host ~]$ cat /etc/passwd
root:x:0:0:root:/root:/bin/bash
bin:x:1:1:bin:/bin:/sbin/nologin
daemon:x:2:2:daemon:/sbin:/sbin/nologin
adm:x:3:4:adm:/var/adm:/sbin/nologin
...output omitted...
[user@host ~]$ cat file1 file2
Hello World!!
Introduction to Linux commands.
```

`cat` tidak membagi tampilan menjadi halaman. Untuk file panjang, `less` menampilkan satu halaman setiap kali dan Anda bebas bergerak maju mundur dengan tombol panah atas dan bawah. Tekan `q` untuk keluar.

`head` dan `tail` menampilkan awal dan akhir file. Keduanya memakai 10 baris sebagai nilai default dan memiliki opsi `-n` untuk jumlah lain:

```console
[user@host ~]$ head /etc/passwd
root:x:0:0:root:/root:/bin/bash
bin:x:1:1:bin:/bin:/sbin/nologin
daemon:x:2:2:daemon:/sbin:/sbin/nologin
adm:x:3:4:adm:/var/adm:/sbin/nologin
lp:x:4:7:lp:/var/spool/lpd:/sbin/nologin
sync:x:5:0:sync:/sbin:/bin/sync
shutdown:x:6:0:shutdown:/sbin:/sbin/shutdown
halt:x:7:0:halt:/sbin:/bin/halt
mail:x:8:12:mail:/var/spool/mail:/sbin/nologin
operator:x:11:0:operator:/root:/sbin/nologin
[user@host ~]$ tail -n 3 /etc/passwd
gdm:x:42:42::/var/lib/gdm:/sbin/nologin
gnome-initial-setup:x:980:978::/run/gnome-initial-setup/:/sbin/nologin
dnsmasq:x:979:977:Dnsmasq DHCP and DNS server:/var/lib/dnsmasq:/sbin/nologin
```

`wc` menghitung baris, kata, dan karakter. Opsi `-l`, `-w`, dan `-c` menampilkan masing-masing secara terpisah:

```console
[user@host ~]$ wc /etc/passwd
41   98 2338 /etc/passwd
[user@host ~]$ wc -l /etc/passwd ; wc -l /etc/group
41 /etc/passwd
63 /etc/group
[user@host ~]$ wc -c /etc/group /etc/hosts
883 /etc/group
114 /etc/hosts
997 total
```

## Tab completion

Tekan Tab setelah menulis cukup banyak karakter sehingga perintah atau nama file menjadi unik. Bila masih ambigu, Tab dua kali menampilkan semua pilihan:

```console
[user@host ~]$ pasTab+Tab
passwd       paste        pasuspender
[user@host ~]$ passTab
[user@host ~]$ passwd
```

Untuk argumen nama file, tekan Tab sekadar untuk melengkapi sebanyak mungkin, lalu tekan lagi untuk melihat semua yang cocok, misalnya `/etc/passwd` dan `/etc/passwd-`. Tab juga melengkapi opsi panjang. Perintah `useradd` memiliki banyak opsi yang sulit dihafal; ketik `useradd --`, tekan Tab dua kali, dan daftar seperti `--base-dir`, `--comment`, `--home-dir`, `--shell`, serta `--uid` akan tampil.

## Perintah panjang di beberapa baris

Perintah dengan banyak opsi bisa dipecah agar mudah dibaca. Karakter backslash `\` disebut escape character karena mengabaikan arti karakter yang mengikutinya. Dengan menempatkan `\` sebelum Enter, newline tidak mengakhiri perintah; shell menampilkan prompt lanjutan bertanda `>` pada baris baru. Prompt sekunder ini memakai tanda `>` secara default. Pemula sering keliru mengetik tanda itu sendiri, yang kemudian dibaca sebagai redirection keluaran, jadi jangan menuliskannya.

```console
[user@host ~]$ head -n 3 \
/usr/share/dict/words \
/usr/share/dict/linux.words
==> /usr/share/dict/words <==
1080
10-point
10th

==> /usr/share/dict/linux.words <==
1080
10-point
10th
```

## Riwayat dan penyuntingan baris

`history` menampilkan perintah yang pernah dijalankan beserta nomor urutnya. Tanda `!` adalah metacharacter untuk mengulang perintah tanpa mengetik ulang. `!number` mengambil perintah bernomor itu, sedangkan `!string` mengambil perintah terakhir yang diawali string tersebut.

```console
[user@host ~]$ history
   23  clear
   24  who
   25  pwd
   26  ls /etc
   27  uptime
   28  ls -l
   29  date
   30  history
[user@host ~]$ !ls
ls -l
total 0
[user@host ~]$ !26
ls /etc
abrt  hosts  pulse
...output omitted...
```

Tombol panah atas dan bawah menelusuri riwayat; panah kiri dan kanan menggeser kursor pada baris yang diambil agar bisa disunting dulu. Kombinasi `Esc` + `.` atau `Alt` + `.` menyisipkan kata terakhir dari perintah sebelumnya. Pengulangan kombinasi itu menggantinya dengan kata terakhir dari perintah yang lebih lama; dengan `Alt` + `.`, Anda bisa menekan `.` berulang sambil menahan `Alt`.

| Pintasan | Fungsi |
| --- | --- |
| `Ctrl` + `A` | Lompat ke awal baris perintah. |
| `Ctrl` + `E` | Lompat ke akhir baris perintah. |
| `Ctrl` + `U` | Hapus dari kursor sampai awal baris. |
| `Ctrl` + `K` | Hapus dari kursor sampai akhir baris. |
| `Ctrl` + `LeftArrow` | Lompat ke awal kata sebelumnya. |
| `Ctrl` + `RightArrow` | Lompat ke akhir kata berikutnya. |
| `Ctrl` + `R` | Cari pola dalam riwayat perintah. |

`Ctrl+R` juga dipakai untuk mencari riwayat secara interaktif. Periksa dulu perintah yang ditemukan sebelum menekannya, terutama `rm` atau `dd`. `Ctrl+C` membatalkan baris yang sedang diketik atau menghentikan proses di foreground.

## Kutipan dan variabel

Kutipan menentukan apakah shell menafsirkan isi string:

```bash
echo 'nilai $HOME tidak diperluas'
echo "nilai $HOME diperluas"
nama="laporan akhir.txt"
touch "$nama"
```

Kutip tunggal membuat semuanya literal. Kutip ganda tetap memperluas variabel seperti `$HOME`. Backslash melindungi satu karakter, misalnya spasi dalam nama file. Selalu kutip variabel dan nama file yang mungkin berisi spasi:

```bash
cat "$nama"
```

Untuk menyimpan keluaran perintah ke variabel, pakai command substitution `$(...)`:

```bash
tanggal=$(date +%F)
printf 'Hari ini %s\n' "$tanggal"
```

## Operator dan pengalihan

Berikut operator yang menggabungkan perintah:

- `;` menjalankan perintah berikutnya apa pun hasil sebelumnya.
- `&&` melanjutkan hanya bila perintah kiri berhasil.
- `||` melanjutkan hanya bila perintah kiri gagal.
- `|` mengirim stdout perintah kiri ke stdin perintah kanan.
- `>` menimpa file dengan stdout, `>>` menambahkan, dan `2>` menulis stderr.

```bash
pwd ; hostname
systemctl is-active sshd && echo "ssh aktif"
systemctl is-active firewalld || echo "firewalld tidak aktif"
ls /etc/os-release /tidak-ada 2> ~/error.log
```

> [!WARNING]
> Jangan menulis `sudo cmd > /file-root`. Redirection dijalankan shell sebelum `sudo`, sehingga file tetap dibuat sebagai user biasa atau gagal karena izin. Untuk menulis file milik root, pakai `echo "isi" | sudo tee /etc/contoh.conf`.

## Kode keluar dan alur

Setiap perintah mengembalikan kode keluar antara 0 dan 255. Kode 0 berarti berhasil; kode lain berarti gagal atau membawa arti khusus. Variabel `$?` menyimpan kode perintah terakhir:

```bash
true; echo $?
ls /etc/hosts >/dev/null; echo $?
ls /tidak-ada 2>/dev/null; echo $?
```

Contoh keluaran:

```text
0
0
2
```

Kode `127` berarti perintah tidak ditemukan, `126` berarti file tidak dapat dieksekusi, dan `130` muncul setelah proses dihentikan dengan `Ctrl+C`. Tidak semua kode bukan nol berarti kerusakan: `grep` mengembalikan 1 bila pola tidak ditemukan. Untuk skrip yang memakai pipa, aktifkan `set -o pipefail` agar kegagalan di sisi kiri tidak tertutup oleh keberhasilan perintah kanan.

## Rujukan

Halaman man `bash(1)`, `date(1)`, `file(1)`, `magic(5)`, `cat(1)`, `more(1)`, `less(1)`, `head(1)`, `passwd(1)`, `tail(1)`, dan `wc(1)`.

## Checklist

- [ ] Saya dapat menulis perintah dengan opsi pendek dan panjang yang benar.
- [ ] Saya membedakan kutip tunggal dan ganda serta mengutip variabel.
- [ ] Saya memakai Tab, `Ctrl+R`, `Ctrl+C`, `!number`, `!string`, dan command substitution `$(...)`.
- [ ] Saya memakai `&&`, `||`, titik koma, backslash, pipa, dan redirection sesuai kebutuhan.
- [ ] Saya dapat membaca `$?` dan tidak menulis `sudo cmd >` untuk file root.

Pelajaran terkait: [Mengakses Command Line](/system-administration/006-mengakses-command-line), [Lab: Mengakses Command Line](/system-administration/012-lab-mengakses-command-line), dan [Mengalihkan Output ke File atau Program](/system-administration/030-mengalihkan-output-ke-file-atau-program).
