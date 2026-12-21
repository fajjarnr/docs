# Mengakses Command Line

Hampir semua pekerjaan administrator RHEL dilakukan dari command line. Pelajaran ini membahas cara masuk ke shell lewat konsol dan SSH, membaca prompt, memastikan identitas Anda, serta keluar dari sesi dengan aman.

## Login lewat konsol

Setiap mesin Linux menyediakan konsol teks yang dapat diakses langsung dari keyboard dan monitor, atau melalui jendela konsol hypervisor. Setelah sistem selesai boot, layar menampilkan prompt login:

```text
Red Hat Enterprise Linux 9.5 (Plow)
Kernel 5.14.0-503.el9.x86_64 on an x86_64

workstation login:
```

Ketik nama user, tekan Enter, lalu masukkan password. Saat mengetik password, layar tidak menampilkan karakter apa pun; itu perilaku normal. Setelah berhasil, Anda masuk ke shell Bash dengan prompt seperti `[student@workstation ~]$`.

Pada mesin yang memakai GNOME desktop, layar grafis berjalan di tty1 dan konsol teks tersedia di tty lain. Tekan `Ctrl+Alt+F2` hingga `Ctrl+Alt+F6` untuk berpindah ke konsol teks, lalu `Ctrl+Alt+F1` untuk kembali ke grafis. Di dalam VM, hypervisor terkadang menangkap kombinasi `Ctrl+Alt`, jadi gunakan menu keyboard pada jendela konsol VM bila perlu.

## Login jarak jauh dengan SSH

Untuk server tanpa desktop, cara paling umum adalah SSH dari mesin kerja:

```bash
ssh student@servera.lab.example.com
```

Saat pertama kali terhubung, SSH menampilkan fingerprint kunci host dan meminta konfirmasi. Ketik `yes` hanya jika fingerprint cocok dengan yang diberikan instruktur atau terlihat di konsol server. Setelah login, prompt berubah mengikuti host dan user di server tujuan.

Jika nama user di server sama dengan user lokal, cukup sebut hostnya. Untuk menjalankan satu perintah tanpa sesi interaktif, tambahkan perintah di akhir:

```bash
ssh student@servera.lab.example.com hostname
```

Perintah itu mencetak nama host server lalu langsung keluar.

## Membaca prompt dan memeriksa identitas

Prompt default Bash di RHEL 9 kurang lebih terlihat seperti ini:

```text
[student@workstation ~]$
```

Isinya adalah nama user, nama host, direktori kerja saat ini, dan penanda hak. Tanda `$` berarti user biasa, sedangkan `#` berarti root. Tilde `~` adalah direktori home user. Jika Anda berada di direktori lain, prompt menampilkan path-nya, misalnya `[student@workstation /etc]$`.

Untuk memastikan siapa Anda dan di mesin mana Anda berada, jalankan:

```bash
whoami
hostname
pwd
echo "$SHELL"
id
```

Contoh output (nilai dapat berbeda):

```text
student
servera.lab.example.com
/home/student
/bin/bash
uid=1000(student) gid=1000(student) groups=1000(student),10(wheel)
```

Selalu periksa prompt atau `hostname` sebelum menjalankan perintah administratif. Kesalahan paling umum adalah menjalankan perintah pada server yang salah karena lupa sesi SSH mana yang sedang aktif.

## Menggunakan sudo dan keluar dari sesi

Setelah login sebagai user biasa, gunakan `sudo` untuk perintah yang membutuhkan hak root:

```bash
sudo dnf update
sudo systemctl restart sshd
```

Hindari login langsung sebagai root, terutama lewat SSH. Jika `sudo` belum tersedia untuk user Anda, minta administrator menambahkannya ke grup `wheel`. Setelah selesai bekerja, keluar dengan `exit` atau `logout`. Sesi SSH yang dibiarkan terbuka adalah akses yang tidak terkunci.

> [!TIP]
> Gunakan `passwd -S "$USER"` atau `sudo -l` untuk memeriksa status password dan hak sudo Anda. Jangan pernah membagikan password atau meninggalkan terminal tanpa terkunci; kunci layar dengan `Super+L` di GNOME.

## Checklist

- [ ] Saya dapat login lewat konsol teks dan membaca prompt login.
- [ ] Saya dapat terhubung lewat SSH dan memverifikasi fingerprint host.
- [ ] Saya dapat menjelaskan arti prompt `user@host dir $`.
- [ ] Saya memakai `sudo` untuk tugas administratif, bukan login sebagai root.
- [ ] Saya selalu keluar dari sesi dengan `exit` setelah selesai.

Pelajaran terkait: [Mengakses Command Line dari Desktop](/system-administration/008-mengakses-command-line-dari-desktop), [Guided Exercise: Mengakses Command Line dari Desktop](/system-administration/009-guided-exercise-mengakses-command-line-dari-desktop), dan [Menjalankan Perintah dengan Shell Bash](/system-administration/010-menjalankan-perintah-dengan-shell-bash).
