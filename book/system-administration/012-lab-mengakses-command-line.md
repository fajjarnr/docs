# Lab: Mengakses Command Line

Lab ini menyatukan tiga jalur masuk, yaitu konsol teks, terminal desktop, dan SSH, dengan latihan menjalankan program dari Bash. Anda akan membuktikan setiap jalur berfungsi, mengenali jenis file, membaca bagian dari file teks, memakai pintasan riwayat, lalu menyimpan laporan yang bisa diperiksa orang lain.

## Tujuan

Setelah lab ini, Anda dapat menjalankan program sederhana dari prompt Bash, menentukan jenis file dan menampilkan bagian dari file teks, memakai pintasan riwayat untuk mengulang perintah atau bagian dari perintah, serta menyusun laporan berbasis keluaran perintah. Lab memakai `workstation.lab.example.com` dan `servera.lab.example.com`.

## Persiapan

Pastikan kedua VM menyala dan akun `student` memiliki password yang diketahui serta hak `sudo`. Ambil snapshot bila Anda berencana mengubah nama host atau konfigurasi; lab ini sendiri tidak mengubah konfigurasi sistem. Dari home directory `student` di workstation, siapkan file yang dipakai latihan:

```bash
mkdir -p ~/lab-cli
cp "$(command -v zcat)" ~/zcat
```

Salinan `zcat` di home directory dipakai pada Langkah 4 sampai 6, supaya langkah `file`, `wc`, `head`, dan `tail` tidak bergantung pada PATH.

## Langkah 1: Pastikan akses SSH ke server

Dari terminal desktop di workstation, hubungi `servera`:

```bash
ssh student@servera.lab.example.com
```

Pada koneksi pertama, periksa fingerprint lalu ketik `yes`. Bila diminta password, masukkan password akun `student`. Setelah masuk, catat identitas dan status layanan SSH:

```bash
whoami
hostname
pwd
sudo id
systemctl is-active sshd
```

Contoh keluaran (nilai dapat berbeda):

```text
student
servera.lab.example.com
/home/student
uid=0(root) gid=0(root) groups=0(root)
active
```

Keluar dari server dengan `exit`.

## Langkah 2: Menjalankan perintah jarak jauh tanpa login interaktif

Dari workstation, jalankan satu perintah di server dan simpan hasilnya ke file laporan:

```bash
{
  printf 'Tanggal: %s\n' "$(date -Iseconds)"
  ssh student@servera.lab.example.com 'hostname; uname -r'
} > ~/lab-cli/ssh-remote.txt
cat ~/lab-cli/ssh-remote.txt
```

Pastikan file memuat nama host `servera.lab.example.com` dan versi kernel.

## Langkah 3: Terminal desktop dan jenis sesi

Buka aplikasi Terminal dari GNOME, atau jalankan `gnome-terminal` dari sesi yang sudah ada. Periksa jenis sesi dan identitas workstation:

```bash
{
  hostname
  echo "Session: $XDG_SESSION_TYPE"
  tty
  pwd
} >> ~/lab-cli/laporan.txt
```

Nilai `tty` harus berupa `/dev/pts/...` dan `Session` bernilai `wayland` atau `x11`.

## Langkah 4: Waktu dan jenis file

Mulai dengan `date` untuk melihat tanggal dan waktu sekarang. Untuk menampilkan jam saja dalam format 24 jam, gunakan string format `%R`:

```console
[student@workstation ~]$ date
Mon Feb 28 01:57:25 PM PDT 2022
[student@workstation ~]$ date +%R
13:58
```

Selidiki tipe `zcat` di direktori home. Karena `file` membaca bagian awal berkas, perintah ini bisa memberi tahu apakah isinya teks yang bisa dibaca orang:

```console
[student@workstation ~]$ file zcat
zcat: a /usr/bin/sh script, ASCII text executable
```

Hasilnya menunjukkan skrip shell berbentuk teks yang bisa dieksekusi.

## Langkah 5: Menghitung dan membaca potongan file

Jumlah baris, kata, dan byte dari `zcat` dihitung dengan `wc`. Argumen terakhir dari perintah sebelumnya bisa dipanggil lagi lewat pintasan `Esc` + `.`, jadi nama file tidak perlu diketik ulang:

```console
[student@workstation ~]$ wc zcat
  51  299 1988 zcat
```

Lanjutkan dengan pintasan yang sama untuk `head` dan `tail`:

```console
[student@workstation ~]$ head zcat
#!/bin/sh
# Uncompress files to standard output.
# Copyright (C) 2007, 2010-2018 Free Software Foundation, Inc.
[student@workstation ~]$ tail zcat
With no FILE, or when FILE is -, read standard input.
Report bugs to "<bug-gzip@gnu.org>."
exec gzip -cd "$@"
```

Secara bawaan, `head` mengeluarkan sepuluh baris pertama dari berkas, sedangkan `tail` mengeluarkan sepuluh baris terakhirnya.

## Langkah 6: Mengulang perintah lewat riwayat

Perintah `tail zcat` bisa diulang dengan beberapa ketukan saja: tekan panah atas sekali untuk memanggil perintah sebelumnya lalu Enter, atau ketik `!!` diikuti Enter.

```console
[student@workstation]$ !!
tail zcat
```

Agar 20 baris terakhir tampil, panggil kembali perintah sebelumnya dengan panah atas. Pindahkan kursor ke awal baris memakai `Ctrl` + `A`, lompat ke kata berikutnya dengan `Ctrl` + `RightArrow`, tambahkan `-n 20`, lalu tekan Enter:

```console
[student@workstation ~]$ tail -n 20 zcat
```

Sebagai penutup, ulangi `date +%R` dengan memanggil nomor riwayatnya. Karena daftar riwayat tiap sesi berbeda, lihat dulu hasil `history` milik Anda sendiri untuk memilih nomor yang tepat:

```console
[student@workstation ~]$ history
    1   date
    2   date +%R
    3   file zcat
    4   wc zcat
    5   head zcat
    6   tail zcat
    7   tail -n 20 zcat
    8   history
[student@workstation ~]$ !2
date +%R
14:02
```

## Langkah 7: Operator dan kode keluar

Di terminal yang sama, uji alur perintah dan catat hasilnya:

```bash
test -f /etc/os-release && echo "os-release ada"
ls /etc/os-release /tidak-ada 2>/dev/null; echo "exit=$?"
ls /etc/os-release /tidak-ada 2>> ~/lab-cli/error.log
cat ~/lab-cli/error.log
```

Baris pertama mencetak `os-release ada`, baris kedua `exit=2`, dan file `error.log` memuat pesan untuk `/tidak-ada`.

## Langkah 8: Menyusun laporan akhir

Gabungkan ringkasan ke `~/lab-cli/laporan.txt` dengan heredoc biasa, tanpa `sudo`:

```bash
cat >> ~/lab-cli/laporan.txt <<'EOF'
Ringkasan Lab Command Line
- SSH ke servera: lihat ssh-remote.txt
- sudo bekerja sebagai root
- Operator &&, ;, dan 2>> diuji
- date, file, wc, head, tail, dan riwayat diuji
EOF
```

## Kriteria verifikasi

Lab dianggap selesai bila:

- `cat ~/lab-cli/ssh-remote.txt` menampilkan `servera.lab.example.com` dan versi kernel.
- `~/lab-cli/laporan.txt` memuat hostname, jenis sesi, `tty` pseudo-terminal, dan ringkasan langkah.
- `~/lab-cli/error.log` memuat pesan error untuk `/tidak-ada`.
- `sudo id` pada `servera` menampilkan `uid=0(root)`.
- Perintah `date +%R`, `file zcat`, `wc`, `head`, `tail`, dan pengulangannya lewat riwayat berhasil dijalankan.

Periksa dengan:

```bash
test -s ~/lab-cli/laporan.txt && echo "laporan siap"
cat ~/lab-cli/ssh-remote.txt
grep -q "servera.lab.example.com" ~/lab-cli/ssh-remote.txt && echo "SSH ok"
```

Bila ada kriteria yang gagal, ulangi langkah terkait lalu jalankan lagi pemeriksaan di atas.

## Pembersihan dan pemulihan

Hapus direktori latihan dan salinan `zcat` setelah laporan diperiksa:

```bash
rm -rf -- ~/lab-cli
rm -f -- ~/zcat
```

> [!CAUTION]
> `rm -rf -- ~/lab-cli` dan `rm -f -- ~/zcat` menghapus file latihan tanpa tempat sampah. Pastikan path sudah benar sebelum menjalankannya.

Tidak ada konfigurasi sistem yang diubah di lab ini. Bila Anda mengubah nama host atau konfigurasi SSH di luar lab, pulihkan snapshot VM.

Pelajaran terkait: [Mengakses Command Line](/system-administration/006-mengakses-command-line), [Guided Exercise: Mengakses Command Line dari Desktop](/system-administration/009-guided-exercise-mengakses-command-line-dari-desktop), dan [Menjalankan Perintah dengan Shell Bash](/system-administration/010-menjalankan-perintah-dengan-shell-bash).
