# Guided Exercise: Akses Superuser

Latihan ini mengamati apa yang sebenarnya berubah ketika Anda memakai `sudo su`, `sudo su -`, dan `sudo -i`, lalu mempraktikkan delegasi perintah tanpa mengetahui password akun tujuan. Anda memerlukan user biasa yang masuk aturan sudo dan satu akun lain yang diberi hak penuh lewat drop-in. Konsepnya ada di [Memperoleh Akses Superuser](/system-administration/040-memperoleh-akses-superuser).

## Tujuan dan persiapan

Setelah latihan ini Anda dapat menjelaskan perbedaan shell login dan non-login, membaca aturan yang berlaku, menjalankan perintah sebagai user lain, dan menemukan jejak audit sudo. Pastikan Anda login sebagai user biasa yang dapat menjalankan `sudo`, bukan root.

```bash
whoami
id
sudo -l
```

`sudo -l` akan meminta password Anda sendiri bila cache autentikasi belum aktif, lalu menampilkan daftar perintah yang diizinkan. Cache sudo berlaku sekitar lima menit secara default, sehingga perintah sudo berikutnya mungkin tidak meminta password lagi.

Buat akun `sinta` dan aturan sudo-nya bila belum ada. Catat password yang Anda set karena akun itu dipakai di Langkah 7.

```bash
id sinta &>/dev/null || sudo useradd -m -s /bin/bash sinta
sudo passwd sinta
printf 'sinta ALL=(ALL) ALL\n' | sudo tee /etc/sudoers.d/sinta >/dev/null
sudo chmod 0440 /etc/sudoers.d/sinta
sudo visudo -c
```

## Langkah 1: Lingkungan user asal

Catat identitas, direktori kerja, dan dua variabel yang paling sering berubah saat berpindah akun.

```bash
id
pwd
echo $HOME
echo $PATH
```

Contoh output (nilai dapat berbeda):

```text
uid=1000(dimas) gid=1000(dimas) groups=1000(dimas),10(wheel)
/home/dimas
/home/dimas/.local/bin:/home/dimas/bin:/usr/local/bin:/usr/bin:/usr/local/sbin:/usr/sbin
```

## Langkah 2: Non-login shell dengan sudo su

Gunakan `sudo su` untuk menjadi root, lalu bandingkan lingkungannya dengan lingkungan awal Anda. Karena password root tidak Anda ketahui, `sudo` yang menjalankan `su` sebagai root; demi keamanan `sudo` menimpa `PATH`. Maka `PATH` yang terlihat bukan lagi `PATH` `dimas` apa adanya, tetapi juga belum berubah menjadi `PATH` root seperti hasil skrip login.

```bash
sudo su
id
pwd
echo $HOME
echo $PATH
exit
```

Perhatikan bahwa prompt menunjukkan direktori `/home/dimas`, bukan `/root`, dan `su` tanpa dash tidak menjalankan skrip login root.

## Langkah 3: Login shell dengan sudo su -

Jeda autentikasi sudo selama lima menit bisa membuat perintah berikutnya tidak meminta password. Setelah itu, jalankan `su -` supaya skrip login root dijalankan dan `HOME`, `PATH`, serta direktori kerja menyerupai sesi root yang baru masuk.

```bash
sudo su -
id
pwd
echo $HOME
echo $PATH
exit
```

Contoh output (nilai dapat berbeda):

```text
uid=0(root) gid=0(root) groups=0(root)
/root
/root/.local/bin:/root/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin
```

Prompt root juga berubah menjadi `[root@host ~]#`, berbeda dengan hasil `sudo su` tadi.

## Langkah 4: Shell root langsung lewat sudo -i

`sudo -i` mencapai hasil serupa tanpa memanggil `su`: ia menjalankan shell default root beserta skrip login interaktif. Periksa identitas dan direktori kerja, lalu keluar.

```bash
sudo -i
id
pwd
exit
```
```text
# id
uid=0(root) gid=0(root) groups=0(root)
# pwd
/root
```

## Langkah 5: Menjalankan perintah sebagai akun lain

`sudo -u` memakai hak Anda sendiri untuk menjalankan perintah atas nama akun lain, tanpa meminta password akun itu. Akun `chrony` tersedia pada RHEL 9 standar.

```bash
sudo -u chrony id
sudo -u chrony whoami
```

## Langkah 6: Membaca kebijakan sudo

Periksa aturan grup `wheel`, isi direktori drop-in, dan validasi sintaksnya. Semua perintah di sini hanya membaca.

```bash
sudo grep -R '^%wheel' /etc/sudoers /etc/sudoers.d 2>/dev/null
ls -l /etc/sudoers.d/
sudo visudo -c
sudo cat /etc/sudoers.d/sinta 2>/dev/null
```

Drop-in `sinta` berisi aturan hak penuh, misalnya `sinta ALL=(ALL) ALL`. Baris seperti ini yang akan diuji pada langkah berikutnya.

## Langkah 7: Menguji delegasi dari akun lain

Masuk sebagai `sinta` memakai password akunnya, lalu uji tiga tugas yang butuh hak admin. Ekspektasinya, ketiganya ditolak bila dijalankan tanpa `sudo` dan berhasil bila diawali `sudo`. Pada langkah ini jangan beralih ke root lewat `sudo su`.

```bash
su - sinta
tail -n 5 /var/log/messages
sudo tail -n 5 /var/log/messages
cp /etc/motd /etc/motdOLD
sudo cp /etc/motd /etc/motdOLD
rm /etc/motdOLD
sudo rm /etc/motdOLD
exit
```

Contoh output (nilai dapat berbeda):

```text
$ tail -n 5 /var/log/messages
tail: cannot open '/var/log/messages' for reading: Permission denied
$ sudo tail -n 5 /var/log/messages
[sudo] password for sinta: kata-sandi-sinta
Mar  9 15:53:36 host su[2304]: FAILED SU (to sinta) dimas on pts/1
Mar  9 15:54:12 host su[2322]: (to sinta) dimas on pts/1
$ cp /etc/motd /etc/motdOLD
cp: cannot create regular file '/etc/motdOLD': Permission denied
$ rm /etc/motdOLD
rm: remove write-protected regular empty file '/etc/motdOLD'? y
rm: cannot remove '/etc/motdOLD': Permission denied
```

Percobaan `rm` tanpa sudo memang sempat menampilkan konfirmasi, tetapi tetap ditolak pada tahap penghapusan.

## Langkah 8: Jejak sudo dan cache autentikasi

Lihat perintah yang baru Anda jalankan, lalu hapus cache agar sudo meminta password lagi.

```bash
sudo journalctl _COMM=sudo -n 10 --no-pager
sudo -k
sudo -l
```

## Kriteria verifikasi

- `sudo tail -n 5 /var/log/secure` berhasil, sedangkan perintah `tail` tanpa sudo gagal dengan `Permission denied`.
- `sudo su` mempertahankan direktori `/home/dimas`, sedangkan `sudo su -` dan `sudo -i` menampilkan `/root`.
- `PATH` pada `sudo su`, `sudo su -`, dan shell asal berbeda satu sama lain, sehingga tanda dash benar-benar berpengaruh.
- `sudo -u chrony id` menampilkan UID akun `chrony`.
- `sudo visudo -c` melaporkan `parsed OK`.
- Sebagai `sinta`, membaca `/var/log/messages`, menyalin `/etc/motd`, dan menghapus salinan itu hanya berhasil dengan `sudo`.
- Setelah `sudo -k`, `sudo -l` meminta password lagi.

## Pembersihan dan pemulihan

Latihan ini hanya meninggalkan satu file sementara bila langkah penghapusan dengan sudo terlewat. Hapus file itu, drop-in, dan akun `sinta`, lalu bersihkan cache sudo.

```bash
sudo rm -f /etc/motdOLD /etc/sudoers.d/sinta
sudo userdel -r sinta
sudo -k
```

Bila Anda membuka sesi root atau shell `sinta` di terminal lain, tutup dengan `exit`.

Pelajaran terkait: [Memperoleh Akses Superuser](/system-administration/040-memperoleh-akses-superuser), [Mengelola Akun User Lokal](/system-administration/042-mengelola-akun-user-lokal), dan [Lab: Mengelola User dan Grup Lokal](/system-administration/048-lab-mengelola-user-dan-grup-lokal).
