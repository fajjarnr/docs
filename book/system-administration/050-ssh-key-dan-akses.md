# SSH Key dan Akses Aman

SSH adalah pintu utama administrasi server RHEL 9. Hampir semua pekerjaan jarak jauh melewati OpenSSH, mulai dari login interaktif hingga terowongan port. Pelajaran ini membahas cara kerja kunci host, membuat kunci Ed25519, memasang kunci di server, dan merapikan akses lewat konfigurasi klien.

## Server, klien, dan host key

Paket OpenSSH menyediakan dua sisi: `sshd` sebagai server dan `ssh` sebagai klien. Di RHEL 9, server dijalankan oleh unit `sshd.service`.

```bash
rpm -q openssh-server
systemctl status sshd
ss -tlnp | grep :22
```

Saat pertama kali terpasang, `sshd` membuat host key di `/etc/ssh/`, misalnya `ssh_host_ed25519_key` dan pasangan publiknya. Host key adalah identitas server. Ketika klien tersambung pertama kali, klien menyimpan fingerprint host key di `~/.ssh/known_hosts`. Jika fingerprint berubah, klien menolak koneksi karena itu bisa berarti server diganti atau koneksi disadap. Jangan menonaktifkan pemeriksaan ini dengan `StrictHostKeyChecking no` sebagai kebiasaan.

## Membuat kunci Ed25519

Autentikasi berbasis kunci lebih aman daripada password dan cocok untuk otomasi. Buat pasangan kunci dengan Ed25519:

```bash
ssh-keygen -t ed25519 -C "budi@laptop"
```

Contoh output (nilai dapat berbeda):

```text
$ ssh-keygen -t ed25519 -C "budi@laptop"
Generating public/private ed25519 key pair.
Enter passphrase (empty for no passphrase):
Enter same passphrase again:
Your identification has been saved in /home/budi/.ssh/id_ed25519
Your public key has been saved in /home/budi/.ssh/id_ed25519.pub
The key fingerprint is:
SHA256:8sT2xQ9m2v7Lk4pR1cYb3nH6dJ0aW5zF8eUq budi@laptop
```

Perintah ini membuat private key `~/.ssh/id_ed25519` dan public key `~/.ssh/id_ed25519.pub`. Private key tidak boleh dibagikan atau disalin ke server; hanya file `.pub` yang dikirim. Beri passphrase saat membuat kunci agar kunci tetap terlindungi jika laptop hilang atau dicuri. Untuk key yang dipakai skrip otomatis tanpa passphrase, simpan hanya di mesin yang benar-benar terbatas aksesnya.

> [!CAUTION]
> Jangan pernah menyalin private key `~/.ssh/id_ed25519` ke server atau mesin lain, dan jaga izinnya tetap `600` dengan direktori `~/.ssh` `700`. Siapa pun yang dapat membaca private key dapat login sebagai Anda; hanya file `.pub` yang dibagikan.

## Memasang kunci di server

Cara termudah memasang public key adalah `ssh-copy-id`:

```bash
ssh-copy-id budi@server.lab.example.com
```

Perintah ini menambahkan public key ke `~/.ssh/authorized_keys` di server. Alternatif manual: salin isi file `.pub` ke `~/.ssh/authorized_keys` milik user tujuan. Izin file harus benar, atau `sshd` akan menolak kunci:

```bash
chmod 700 ~/.ssh
chmod 600 ~/.ssh/authorized_keys
chmod 600 ~/.ssh/id_ed25519
```

Di sisi server, home directory tidak boleh bisa ditulis grup atau other (`chmod 755 ~` atau lebih ketat). Periksa kepemilikan direktori tersebut dengan `ls -ld ~ ~/.ssh`. Uji login baru di terminal terpisah sebelum menutup sesi yang masih berjalan.

> [!WARNING]
> Perubahan konfigurasi SSH dapat mengunci akses. Jangan menutup sesi yang masih berjalan sebelum login lewat sesi baru terbukti berhasil, dan siapkan akses konsol. Setelah kunci terbukti bekerja, lanjutkan ke [Hardening Server SSH](/system-administration/051-hardening-sshd).

## Konfigurasi klien ~/.ssh/config

Alias di `~/.ssh/config` membuat perintah lebih pendek dan konsisten. Contoh:

```ssh-config
Host web1
    HostName 192.0.2.10
    User budi
    IdentityFile ~/.ssh/id_ed25519
    Port 22

Host db*
    User admin
    ProxyJump bastion
```

Dengan konfigurasi ini, `ssh web1` sama dengan menuliskan seluruh opsinya. `ProxyJump` memungkinkan koneksi ke server internal melalui bastion tanpa membuka port internal ke internet. File ini sebaiknya berizin `600`: `chmod 600 ~/.ssh/config`.

## Checklist

- [ ] Host key server disimpan di known_hosts; jangan matikan pemeriksaannya.
- [ ] Private key tidak pernah keluar dari mesin asal; bagikan hanya file `.pub`.
- [ ] Izin `~/.ssh` 700, `authorized_keys` dan private key 600, home tidak writable oleh user lain.
- [ ] Alias klien di `~/.ssh/config` diuji dengan sesi baru.

Pelajaran terkait: [Hardening Server SSH](/system-administration/051-hardening-sshd) dan [SSH Agent dan Port Forwarding](/system-administration/052-ssh-agent-dan-port-forwarding).
