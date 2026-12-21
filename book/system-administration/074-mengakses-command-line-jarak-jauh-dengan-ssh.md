# Mengakses Command Line Jarak Jauh dengan SSH

Hampir semua administrasi server RHEL 9 dilakukan dari jarak jauh. OpenSSH menyediakan jalur terenkripsi untuk login, menjalankan perintah, dan menyalin file. Pelajaran ini membahas cara kerja klien dan server SSH, verifikasi identitas server pada koneksi pertama, penggunaan perintah jarak jauh, serta alias di `~/.ssh/config`.

## Klien, server, dan host key

Paket OpenSSH terdiri dari dua sisi: `sshd` sebagai server dan `ssh` sebagai klien. Di RHEL 9, server dijalankan oleh unit `sshd.service` dan biasanya mendengarkan port TCP 22. Klien `ssh` tersedia di hampir semua mesin Linux dan macOS.

```bash
rpm -q openssh-server openssh-clients
systemctl status sshd --no-pager
sudo ss -tlnp | grep ':22'
```

Saat pertama kali terpasang, `sshd` membuat host key di `/etc/ssh/`, misalnya `ssh_host_ed25519_key` dan file publiknya. Host key adalah identitas server. Ketika klien tersambung pertama kali, klien menampilkan fingerprint host key lalu menyimpannya di `~/.ssh/known_hosts`. Jika fingerprint berubah di koneksi berikutnya, klien menolak koneksi karena itu bisa berarti server diganti atau koneksi disadap.

## Koneksi pertama dan verifikasi fingerprint

Format perintah dasar adalah `ssh <user>@<host>`. Pada koneksi pertama, bandingkan fingerprint yang ditampilkan klien dengan fingerprint di server. Di server, administrator dapat melihatnya dengan perintah berikut:

```bash
ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub
```

Contoh output (nilai dapat berbeda):

```text
256 SHA256:4Kd9mR2xT7vLk4pR1cYb3nH6dJ0aW5zF8eUq root@servera (ED25519)
```

Jika fingerprint sama, terima dan lanjutkan. Jangan menonaktifkan pemeriksaan host key dengan `StrictHostKeyChecking no` sebagai kebiasaan.

## Menjalankan perintah dan menyalin file

`ssh` tidak hanya membuka shell interaktif. Anda dapat menjalankan satu perintah di server tanpa membuka sesi, atau menyalin file dengan `scp`. Perintah berikut dijalankan dari workstation:

```bash
ssh budi@servera.lab.example.com hostname
ssh budi@servera.lab.example.com 'uptime && df -h /'
scp laporan.txt budi@servera.lab.example.com:/home/budi/
scp budi@servera.lab.example.com:/var/tmp/data.csv .
```

Perintah jarak jauh dijalankan oleh shell di server, jadi kutip perintah yang mengandung spasi, wildcard, atau operator shell agar tidak dieksekusi oleh shell lokal.

## Alias di ~/.ssh/config

Alias membuat perintah lebih pendek dan konsisten. Blok `Host` yang spesifik diletakkan sebelum blok wildcard karena direktif pertama yang cocok yang dipakai. File ini sebaiknya berizin `600`.

```ssh-config
Host servera
    HostName servera.lab.example.com
    User budi
    Port 22

Host web*
    User deploy
```

Dengan konfigurasi tersebut, `ssh servera` sama dengan menuliskan seluruh opsinya. Verifikasi konfigurasi efektif memakai `ssh -G servera | grep -E '^(hostname|user|port|identityfile)'`.

> [!TIP]
> Gunakan `ssh -v servera` saat koneksi bermasalah untuk melihat tahap autentikasi dan negosiasi kunci. Untuk koneksi pertama, `ssh-keyscan` dapat mengambil fingerprint server, tetapi selalu verifikasi hasilnya ke server melalui jalur lain.

> [!WARNING]
> Perubahan pada `sshd_config` dapat mengunci akses. Pada pelajaran ini konfigurasi server tidak diubah; autentikasi berbasis key dan hardening dibahas terpisah.

## Checklist

- [ ] Anda dapat menjelaskan fungsi host key dan `known_hosts`.
- [ ] Anda dapat membandingkan fingerprint server sebelum menerima koneksi.
- [ ] Anda dapat menjalankan perintah jarak jauh dan menyalin file dengan `scp`.
- [ ] Anda dapat membuat alias di `~/.ssh/config` dan mengujinya dengan `ssh -G`.

Pelajaran terkait: [Guided Exercise: Akses Command Line Jarak Jauh](/system-administration/075-guided-exercise-akses-command-line-jarak-jauh), [Mengonfigurasi Autentikasi SSH Berbasis Key](/system-administration/076-mengonfigurasi-autentikasi-ssh-berbasis-key), dan [Menyesuaikan Konfigurasi Layanan OpenSSH](/system-administration/078-menyesuaikan-konfigurasi-layanan-openssh).
