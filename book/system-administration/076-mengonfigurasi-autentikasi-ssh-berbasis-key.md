# Mengonfigurasi Autentikasi SSH Berbasis Key

Login dengan password rentan terhadap tebakan dan tidak cocok untuk otomasi. Autentikasi berbasis key memakai pasangan kunci kriptografis: kunci privat tetap di mesin asal, kunci publik dipasang di server. Pelajaran ini membahas pembuatan kunci Ed25519, pemasangan kunci, izin file, `ssh-agent`, dan pengujian login kunci.

## Membuat pasangan kunci Ed25519

Gunakan `ssh-keygen` dengan tipe Ed25519 dan komentar identitas. Perintah ini membuat kunci privat `~/.ssh/id_ed25519` dan kunci publik `~/.ssh/id_ed25519.pub`.

```bash
ssh-keygen -t ed25519 -C "budi@workstation"
```

Contoh output (nilai dapat berbeda):

```text
Generating public/private ed25519 key pair.
Enter passphrase (empty for no passphrase):
Enter same passphrase again:
Your identification has been saved in /home/budi/.ssh/id_ed25519
Your public key has been saved in /home/budi/.ssh/id_ed25519.pub
```

Beri passphrase agar kunci tetap terlindungi jika laptop hilang. Untuk kunci otomasi tanpa passphrase, simpan hanya di mesin yang aksesnya benar-benar terbatas.

> [!CAUTION]
> Jangan pernah menyalin private key `~/.ssh/id_ed25519` ke server atau mesin lain. Siapa pun yang dapat membaca private key dapat login sebagai Anda. Hanya file `.pub` yang dibagikan.

## Memasang public key di server

Cara termudah adalah `ssh-copy-id`, yang menambahkan isi kunci publik ke `~/.ssh/authorized_keys` milik user tujuan di server:

```bash
ssh-copy-id -i ~/.ssh/id_ed25519.pub budi@servera.lab.example.com
```

Alternatif manual: salin isi `id_ed25519.pub` ke `~/.ssh/authorized_keys` di server. Izin yang salah membuat `sshd` menolak kunci, jadi atur di kedua sisi:

```bash
chmod 700 ~/.ssh
chmod 600 ~/.ssh/id_ed25519
```

Di server, pastikan home directory tidak dapat ditulis grup atau user lain, `.ssh` berizin `700`, dan `authorized_keys` berizin `600`:

```bash
ls -ld ~ ~/.ssh
chmod 600 ~/.ssh/authorized_keys
```

## ssh-agent dan ssh-add

Private key berpassphrase aman, tetapi mengetik passphrase berulang kali melelahkan. `ssh-agent` menyimpan kunci yang sudah didekripsi di memori selama sesi. Kelola isinya dengan `ssh-add`.

```bash
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_ed25519
ssh-add -l
ssh-add -d ~/.ssh/id_ed25519
```

Contoh output (nilai dapat berbeda):

```text
$ ssh-add -l
256 SHA256:4Kd9mR2xT7vLk4pR1cYb3nH6dJ0aW5zF8eUq budi@workstation (ED25519)
```

> [!WARNING]
> Jangan memakai `ssh -A` atau `ForwardAgent yes` ke host yang tidak sepenuhnya dipercaya. Selama sesi, administrator host tersebut dapat memakai kunci di agent Anda untuk mengakses server lain.

## Konfigurasi klien dan pengujian

Tambahkan `IdentityFile` dan `IdentitiesOnly yes` di `~/.ssh/config` agar klien hanya menawarkan kunci yang tepat ketika agent menyimpan banyak kunci:

```ssh-config
Host servera
    HostName servera.lab.example.com
    User budi
    IdentityFile ~/.ssh/id_ed25519
    IdentitiesOnly yes
```

Uji login di sesi baru tanpa menutup sesi lama. Gunakan `ssh -v` bila perlu bukti detail, atau periksa log server:

```bash
ssh servera hostname
sudo journalctl -u sshd -n 20 --no-pager | grep 'Accepted publickey'
```

> [!TIP]
> Jika muncul `Permission denied (publickey)`, jalankan `ssh -vvv servera` untuk melihat kunci yang ditawarkan. Di server, periksa izin `~`, `~/.ssh`, dan `~/.ssh/authorized_keys`, lalu perbaiki context SELinux dengan `sudo restorecon -Rv ~/.ssh` bila file dipindahkan.

## Checklist

- [ ] Pasangan kunci Ed25519 dibuat dengan passphrase dan private key tidak pernah dibagikan.
- [ ] Public key terpasang di `~/.ssh/authorized_keys` dengan izin `600`.
- [ ] Home directory dan `~/.ssh` tidak dapat ditulis user lain.
- [ ] `ssh-agent` dan `ssh-add -l` bekerja sesuai kebutuhan.
- [ ] Login kunci berhasil di sesi baru dan tercatat sebagai `Accepted publickey`.

Pelajaran terkait: [Guided Exercise: Autentikasi SSH Berbasis Key](/system-administration/077-guided-exercise-autentikasi-ssh-berbasis-key), [Menyesuaikan Konfigurasi Layanan OpenSSH](/system-administration/078-menyesuaikan-konfigurasi-layanan-openssh), dan [Mengakses Command Line Jarak Jauh dengan SSH](/system-administration/074-mengakses-command-line-jarak-jauh-dengan-ssh).
