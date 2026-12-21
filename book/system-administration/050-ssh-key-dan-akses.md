# SSH Key dan Akses Aman

SSH adalah pintu utama administrasi server RHEL 9. Hampir semua pekerjaan jarak jauh melewati OpenSSH, mulai dari login interaktif hingga terowongan port. Lesson ini membahas cara kerja kunci host, membuat kunci Ed25519, memasang kunci di server, dan merapikan akses lewat konfigurasi klien.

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

Perintah ini membuat private key `~/.ssh/id_ed25519` dan public key `~/.ssh/id_ed25519.pub`. Private key tidak boleh dibagikan atau disalin ke server; hanya file `.pub` yang dikirim. Beri passphrase saat membuat kunci agar kunci tetap terlindungi jika laptop hilang atau dicuri. Untuk key yang dipakai skrip otomatis tanpa passphrase, simpan hanya di mesin yang benar-benar terbatas aksesnya.

## Memasang kunci di server

Cara termudah memasang public key adalah `ssh-copy-id`:

```bash
ssh-copy-id budi@server.example.com
```

Perintah ini menambahkan public key ke `~/.ssh/authorized_keys` di server. Alternatif manual: salin isi file `.pub` ke `~/.ssh/authorized_keys` milik user tujuan. Izin file harus benar, atau `sshd` akan menolak kunci:

```bash
chmod 700 ~/.ssh
chmod 600 ~/.ssh/authorized_keys
chmod 600 ~/.ssh/id_ed25519
```

Di sisi server, home directory tidak boleh bisa ditulis grup atau other (`chmod 755 ~` atau lebih ketat). Periksa kepemilikan direktori tersebut dengan `ls -ld ~ ~/.ssh`. Uji login baru di terminal terpisah sebelum menutup sesi yang masih berjalan.

## Konfigurasi klien ~/.ssh/config

Alias di `~/.ssh/config` membuat perintah lebih pendek dan konsisten. Contoh:

```sshconfig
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

- Host key server disimpan di known_hosts; jangan matikan pemeriksaannya.
- Private key tidak pernah keluar dari mesin asal; bagikan hanya file `.pub`.
- Izin `~/.ssh` 700, `authorized_keys` dan private key 600, home tidak writable oleh user lain.
- Alias klien di `~/.ssh/config` diuji dengan sesi baru.
