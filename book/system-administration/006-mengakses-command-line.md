# Mengakses Command Line

Hampir semua pekerjaan administrator RHEL dimulai dari shell. Command line adalah antarmuka berbasis teks untuk memberi instruksi ke komputer, dan program yang membaca serta menjalankan instruksi itu disebut shell. Pelajaran ini membahas apa itu Bash, bagaimana promptnya dibaca, jalur masuk lewat konsol maupun SSH, dan cara menutup sesi dengan aman.

## Shell dan Bash

Berbagai program shell pernah dikembangkan, dan tiap user sebenarnya boleh memakai shell yang berbeda. Untuk administrasi sistem, Red Hat menyarankan shell default. Di RHEL, shell default itu adalah GNU Bourne-Again Shell, disingkat `bash`, yaitu pengembangan dari Bourne Shell (`sh`) di UNIX.

Bash bukan sekadar penerjemah perintah. Ia memiliki bahasa skrip yang mendukung otomatisasi, dan kemampuannya mempermudah pekerjaan yang sulit dilakukan secara massal lewat alat grafis. Itulah sebabnya administrator lebih sering mengetik perintah daripada mengklik wizard.

Sebagai perbandingan, `bash` secara konseptual mirip `cmd.exe` di Microsoft Windows, tetapi bahasa skripnya jauh lebih lengkap dan lebih dekat ke PowerShell. Di macOS, `bash` menjadi shell default sebelum Catalan 10.15; sejak Catalina, Apple beralih ke `zsh`, yang juga tersedia di RHEL.

Tiga bagian dasar perintah yang diketik di shell adalah nama perintah, opsi, dan argumen. Opsi biasanya diawali `-` atau `--` untuk membedakannya dari argumen, dan argumen menunjukkan sasaran perintah. Pada `usermod -L user01`, `usermod` adalah perintah, `-L` opsi, dan `user01` argumen; gabungan itu mengunci password akun `user01`.

## Prompt sebagai penanda identitas

Saat menunggu input, shell menampilkan string yang disebut shell prompt. User biasa mendapat akhiran `$`:

```text
[user@host ~]$
```

Ketika shell berjalan sebagai superuser `root`, tanda `#` menggantikan `$`. Penanda ini sengaja dibedakan agar Anda sadar sedang memegang hak penuh yang bisa merusak seluruh sistem:

```text
[root@host ~]#
```

Prompt RHEL 9 memuat nama user, nama host, direktori kerja, dan penanda hak. Tilde `~` adalah direktori home. Bila Anda pindah ke direktori lain, prompt menampilkan komponen terakhir dari path, misalnya `[student@workstation /etc]$`.

## Konsol fisik dan konsol virtual

Untuk menjalankan shell, Anda harus login pada sebuah terminal, yaitu antarmuka teks untuk memasukkan perintah dan melihat keluaran. Keyboard dan monitor yang tersambung langsung ke mesin disebut konsol fisik. Konsol fisik menyediakan beberapa konsol virtual yang masing-masing dapat menampung sesi login mandiri. Berpindah di antaranya dilakukan dengan menekan `Ctrl` plus `Alt` dan kunci fungsi `F1` sampai `F6` secara bersamaan. Kebanyakan konsol virtual menampilkan prompt login teks.

Salah satu konsol virtual juga bisa menampilkan prompt login grafis. Lingkungan grafis tetap berjalan di atas konsol virtual, dan untuk mendapatkan prompt shell Anda harus membuka program terminal di dalamnya.

Di RHEL 9, layar login grafis berada di konsol virtual pertama, `tty1`, sementara lima prompt login teks tersedia di `tty2` sampai `tty6`. Lingkungan grafis dimulai pada konsol virtual pertama yang tidak sedang dipakai sesi lain. Biasanya sesi grafis menggantikan prompt login di `tty2`. Namun bila `tty2` sedang dipakai sesi teks yang sudah aktif, bukan sekadar menampilkan prompt, lingkungan grafis memakai konsol berikutnya yang kosong. Layar login grafis tetap berjalan di `tty1`. Jika Anda sudah masuk ke sesi grafis lalu beralih ke user lain tanpa logout, lingkungan grafis baru dibuka untuk user itu di konsol berikutnya yang tersedia. Saat sesi grafis diakhiri, konsol fisik kembali ke layar login di `tty1`.

Perilaku ini berbeda di RHEL 6 dan 7: saat login, lingkungan grafis menggantikan layar login di konsol pertama. RHEL 8 sudah memakai perilaku yang sama seperti RHEL 9.

Banyak administrator sengaja tidak menjalankan lingkungan grafis di server, karena server tidak dipakai sebagai workstation dan sumber daya yang dipakai grafis lebih baik dipakai beban aplikasi.

## Server tanpa layar

Server headless tidak memiliki keyboard dan monitor yang tersambung permanen. Rak data center bisa diisi banyak server seperti ini tanpa biaya dan ruang tambahan. Bila perlu masuk, prompt login dapat disediakan lewat konsol serial, yaitu port serial yang dihubungkan ke server konsol jaringan untuk akses jarak jauh. Jalur ini terutama dipakai saat konfigurasi kartu jaringan salah sehingga koneksi SSH normal tidak mungkin. Untuk sehari-hari, server headless diakses lewat jaringan, misalnya dengan VNC bila ingin menjalankan antarmuka grafis di mesin tujuan.

## Masuk jarak jauh dengan SSH

Cara paling umum mendapat prompt shell di mesin lain adalah Secure Shell. Sebagian besar sistem Linux, termasuk RHEL, dan macOS menyediakan program `ssh` dari OpenSSH:

```console
[user@host ~]$ ssh remoteuser@remotehost
remoteuser@remotehost's password: password
[remoteuser@remotehost ~]$
```

Perintah `ssh` mengenkripsi koneksi, sehingga password dan isi sesi tidak mudah disadap atau dibajak. Beberapa sistem, terutama instance cloud baru, melarang login dengan password. Alternatifnya adalah autentikasi kunci publik: Anda menyimpan file identitas berisi private key yang rahasia, sementara akun di server menyimpan public key yang pas dan tidak perlu dirahasiakan. Saat login, `ssh` menyerahkan private key; bila public key yang cocok terpasang di akun tujuan, login berhasil tanpa password.

```console
[user@host ~]$ ssh -i mylab.pem remoteuser@remotehost
[remoteuser@remotehost ~]$
```

Agar koneksi diterima, hanya pemilik file yang boleh membaca private key. Gunakan `chmod 600 mylab.pem` untuk membatasi izinnya. Pengguna juga bisa memiliki kunci yang dicoba otomatis, tetapi pembahasannya di luar bagian ini.

## Fingerprint kunci host

Setiap kali `ssh` menghubungi host, host mengirim kunci host untuk membuktikan identitasnya dan membantu membangun koneksi terenkripsi. `ssh` membandingkan kunci itu dengan daftar kunci yang sudah disimpan. Bila belum ada entri untuk host tersebut, muncul peringatan:

```text
[user@host ~]$ ssh -i mylab.pem remoteuser@remotehost
The authenticity of host 'remotehost (192.0.2.42)' can't be established.
ECDSA key fingerprint is 47:bf:82:cd:fa:68:06:ee:d8:83:03:1a:bb:29:14:a3.
Are you sure you want to continue connecting (yes/no)? yes
[remoteuser@remotehost ~]$
```

Menjawab `yes` menyimpan kunci host untuk koneksi berikutnya dan login berlanjut. Menjawab `no` menolak kunci dan menutup koneksi. Bila ternyata ada kunci tersimpan yang tidak cocok dengan yang dikirim host, koneksi ditutup otomatis dengan peringatan. Kunci host melindungi dari serangan penyamar host atau interceptor, bersifat unik per server, dan perlu diganti secara berkala serta setiap kali ada dugaan kompromi.

## Membaca prompt dan memeriksa identitas

Di lingkungan lab, prompt login teks terlihat seperti ini:

```text
Red Hat Enterprise Linux 9.5 (Plow)
Kernel 5.14.0-503.el9.x86_64 on an x86_64

workstation login:
```

Ketik nama user, tekan Enter, lalu masukkan password. Layar tidak menampilkan karakter saat password diketik, dan itu normal. Pada mesin dengan GNOME, layar grafis berjalan di `tty1`; berpindah ke `Ctrl+Alt+F2` sampai `Ctrl+Alt+F6` membuka konsol teks, lalu `Ctrl+Alt+F1` kembali ke grafis. Hypervisor terkadang menangkap kombinasi `Ctrl+Alt`, jadi gunakan menu keyboard jendela VM bila perlu.

Setelah masuk, pastikan siapa Anda dan di mesin mana:

```bash
whoami
hostname
pwd
echo "$SHELL"
id
ssh student@servera.lab.example.com hostname
```

Contoh keluaran (nilai dapat berbeda):

```text
student
servera.lab.example.com
/home/student
/bin/bash
uid=1000(student) gid=1000(student) groups=1000(student),10(wheel)
servera.lab.example.com
```

Perintah SSH terakhir menjalankan satu perintah di server tanpa sesi interaktif, lalu langsung keluar. Bila nama user di server sama dengan user lokal, host saja sudah cukup ditulis. Selalu cek prompt atau `hostname` sebelum perintah administratif, karena kesalahan paling umum adalah menjalankan perintah di server yang salah akibat lupa sesi SSH mana yang aktif.

## sudo dan akhir sesi

Login sebagai user biasa, lalu gunakan `sudo` untuk pekerjaan yang membutuhkan hak root:

```bash
sudo dnf update
sudo systemctl restart sshd
```

Hindari login langsung sebagai root lewat SSH. Bila `sudo` belum tersedia, minta administrator memasukkan akun Anda ke grup `wheel`. Status password dan hak sudo bisa dicek dengan `passwd -S "$USER"` dan `sudo -l`.

Selesaikan sesi dengan `exit` atau `Ctrl+D`:

```console
[remoteuser@remotehost ~]$ exit
logout
Connection to remotehost closed.
[user@host ~]$
```

Sesi SSH yang dibiarkan terbuka adalah akses yang tidak terkunci. Di GNOME, kunci layar dengan `Super+L` bila harus meninggalkan terminal.

> [!TIP]
> Periksa fingerprint lewat konsol mesin sebelum menjawab `yes` pada koneksi pertama, dan jangan pernah membagikan password.

## Rujukan

Halaman man `intro(1)`, `bash(1)`, `pts(4)`, `ssh(1)`, dan `ssh-keygen(1)`. Panduan *Red Hat Enterprise Linux 9 Securing Networks*, bab *Using Secure Communications between Two Systems with OpenSSH*: https://access.redhat.com/documentation/en-us/red_hat_enterprise_linux/9/html-single/securing_networks/index

## Checklist

- [ ] Saya dapat menjelaskan shell, Bash, terminal, konsol fisik, dan konsol virtual.
- [ ] Saya membaca arti `$`, `#`, nama host, dan direktori pada prompt.
- [ ] Saya mengetahui alur login di `tty1` sampai `tty6` pada RHEL 9.
- [ ] Saya dapat login lewat SSH, memeriksa fingerprint, dan memakai autentikasi kunci publik.
- [ ] Saya memakai `sudo` untuk tugas administratif dan menutup sesi dengan `exit` atau `Ctrl+D`.

Pelajaran terkait: [Mengakses Command Line dari Desktop](/system-administration/008-mengakses-command-line-dari-desktop), [Guided Exercise: Mengakses Command Line dari Desktop](/system-administration/009-guided-exercise-mengakses-command-line-dari-desktop), dan [Menjalankan Perintah dengan Shell Bash](/system-administration/010-menjalankan-perintah-dengan-shell-bash).
