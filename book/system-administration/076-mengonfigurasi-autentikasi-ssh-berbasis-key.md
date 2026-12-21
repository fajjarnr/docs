# Mengonfigurasi Autentikasi SSH Berbasis Key

Login dengan password rentan ditebak dan menyulitkan otomasi. Autentikasi berbasis key memakai pasangan kunci kriptografis: kunci privat tetap di tangan Anda, kunci publik dipasang di akun server. Mekanismenya berbasis public key encryption. Saat Anda login, server memakai kunci publik untuk mengenkripsi pesan tantangan dan mengirimkannya ke klien. Klien harus membuktikan bahwa ia bisa mendekripsi pesan itu, yang menunjukkan bahwa ia memiliki kunci privat yang bersesuaian. Bila berhasil, akses diberikan tanpa kata sandi akun. Password mudah diketahui atau dicuri, sedangkan kunci privat yang disimpan aman jauh lebih sulit dikompromikan.

## Membuat pasangan kunci

`ssh-keygen` membuat dua berkas yang saling terkait. Secara bawaan, kunci privat dan publik disimpan sebagai `~/.ssh/id_rsa` dan `~/.ssh/id_rsa.pub`, tetapi nama lain bisa ditentukan dengan opsi `-f`.

```bash
ssh-keygen
ssh-keygen -f .ssh/key-with-pass
```

Perintah kedua menghasilkan `.ssh/key-with-pass` dan `.ssh/key-with-pass.pub`. Bila Anda menentukan nama pasangan kunci yang sudah ada, termasuk pasangan `id_rsa` bawaan, berkas lama akan ditimpa. Kunci privat lama hilang dan akses ke server yang memakai kunci publiknya terputus sampai Anda menyebarkan kunci publik baru. Simpan cadangan kunci sebelum menimpa atau memindahkannya.

Passphrase melindungi kunci privat dengan enkripsi lokal. Passphrase dimasukkan setiap kali kunci dipakai, berbeda dengan kata sandi akun yang dikirim ke server saat autentikasi. Karena itu, passphrase disarankan. Contoh pembuatan kunci dengan passphrase:

```bash
ssh-keygen -t ed25519 -C "budi@workstation"
ssh-keygen -f .ssh/key-with-pass
```

```text
Generating public/private ed25519 key pair.
Enter passphrase (empty for no passphrase):
Enter same passphrase again:
Your identification has been saved in /home/budi/.ssh/id_ed25519
Your public key has been saved in /home/budi/.ssh/id_ed25519.pub
```

> [!CAUTION]
> Jangan pernah menyalin kunci privat ke server atau mesin lain. Siapa pun yang bisa membaca kunci privat dapat login sebagai Anda. Hanya berkas `.pub` yang dibagikan.

Izin berkas juga bagian dari keamanan. Kunci privat harus hanya dapat dibaca dan ditulis oleh pemiliknya, yaitu `600`. Kunci publik tidak rahasia dan boleh berizin `644`.

```bash
chmod 700 ~/.ssh
chmod 600 ~/.ssh/id_ed25519
chmod 644 ~/.ssh/id_ed25519.pub
```

## Memasang public key di server

`ssh-copy-id` menyalin kunci publik ke akun tujuan dan menambahkannya ke `~/.ssh/authorized_keys`. Tanpa opsi `-i`, perintah memakai `~/.ssh/id_rsa.pub` secara bawaan.

```bash
ssh-copy-id -i ~/.ssh/id_ed25519.pub budi@servera.lab.example.com
```

```text
/usr/bin/ssh-copy-id: INFO: Source of key(s) to be installed: "/home/budi/.ssh/id_ed25519.pub"
/usr/bin/ssh-copy-id: INFO: attempting to log in with the new key(s), to filter out any that are already installed
budi@servera.lab.example.com's password:
Number of key(s) added: 1
```

Secara manual, isi `id_ed25519.pub` bisa ditambahkan langsung ke `~/.ssh/authorized_keys` di server. `sshd` menolak kunci bila izin salah: home directory tidak boleh dapat ditulis grup atau user lain, direktori `.ssh` harus `700`, dan `authorized_keys` harus `600`.

```bash
ls -ld ~ ~/.ssh
chmod 700 ~/.ssh
chmod 600 ~/.ssh/authorized_keys
```

Uji hasilnya dengan kunci yang bersesuaian. Bila kunci privat diberi passphrase, klien meminta passphrase saat pertama kali memakai kunci itu, bukan kata sandi akun.

```bash
ssh -i ~/.ssh/id_ed25519 budi@servera.lab.example.com hostname
```

## ssh-agent untuk login tanpa mengetik passphrase

Passphrase harus diketik setiap kali kunci dipakai. `ssh-agent` menyimpan passphrase yang sudah dibuka sekali dalam sesi login, lalu menyediakannya untuk pemakaian berikutnya. Lingkungan grafis GNOME dapat menjalankan dan mengonfigurasi agent otomatis. Di lingkungan teks, agent harus dijalankan manual pada setiap sesi:

```bash
eval "$(ssh-agent -s)"
```

```text
Agent pid 10155
```

Perintah `eval` menjalankan perintah tambahan dari `ssh-agent` untuk menetapkan variabel lingkungan yang dibutuhkan `ssh-add`. Setelah itu, masukkan kunci:

```bash
ssh-add
ssh-add ~/.ssh/id_ed25519
ssh-add .ssh/key-with-pass
ssh-add -l
ssh-add -d ~/.ssh/id_ed25519
```

Kunci yang sudah ditambahkan tidak lagi meminta passphrase saat dipakai dalam sesi itu. Memakai agent lebih nyaman dan mengurangi kesempatan orang lain melihat passphrase Anda. Saat Anda keluar dari sesi, seluruh passphrase yang tersimpan di memori dibersihkan.

> [!WARNING]
> Jangan memakai `ssh -A` atau `ForwardAgent yes` ke host yang tidak sepenuhnya dipercaya. Selama sesi, administrator host itu dapat memakai kunci di agent Anda untuk mengakses server lain.

## Konfigurasi klien

Berkas `~/.ssh/config` menyimpan parameter koneksi seperti user, kunci, dan port untuk host tertentu, sehingga tidak perlu mengetik opsi berulang.

```ssh-config
host servera
     HostName      servera.example.com
     User          usera
     IdentityFile  ~/.ssh/id_rsa_servera

host serverb
     HostName      serverb.example.com
     User          userb
     IdentityFile  ~/.ssh/id_rsa_serverb
```

Bila agent menyimpan banyak kunci, tambahkan `IdentitiesOnly yes` supaya klien hanya menawarkan kunci yang ditentukan:

```ssh-config
Host servera
    HostName servera.lab.example.com
    User budi
    IdentityFile ~/.ssh/id_ed25519
    IdentitiesOnly yes
```

## Mendiagnosis autentikasi yang gagal

Opsi `-v`, `-vv`, dan `-vvv` pada `ssh` menampilkan informasi debug yang makin rinci.

```bash
ssh -v budi@servera.lab.example.com hostname
```

```text
debug1: Connecting to remotehost [192.168.1.10] port 22.
debug1: Authenticating to remotehost:22 as 'user'
debug1: Authentications that can continue: publickey,gssapi-keyex,gssapi-with-mic,password
debug1: Next authentication method: publickey
debug1: Offering public key: /home/user/.ssh/id_rsa RSA SHA256:hDVJjD7xrUjXGZVRJQixxFV6NF/ssMjS6AuQ1+VqUc4
debug1: Server accepts key: /home/user/.ssh/id_rsa RSA SHA256:hDVJjD7xrUjXGZVRJQixxFV6NF/ssMjS6AuQ1+VqUc4
Authenticated to remotehost ([192.168.1.10]:22) using "publickey".
```

Baris-baris itu berurutan memperlihatkan versi OpenSSH dan OpenSSL, berkas konfigurasi yang dibaca, koneksi ke host, upaya autentikasi, metode yang diizinkan server, penawaran kunci, penerimaan kunci oleh server, dan hasil autentikasi. Bila metode gagal, server mencoba metode lain yang diizinkan. Contoh berikut menunjukkan kunci yang ditolak lalu autentikasi kata sandi yang berhasil:

```text
debug1: Next authentication method: password
user@remotehost's password:
Authenticated to remotehost ([172.25.250.10]:22) using "password".
```

> [!TIP]
> Bila muncul `Permission denied (publickey)`, jalankan `ssh -vvv servera` untuk melihat kunci yang ditawarkan. Di server, periksa izin `~`, `~/.ssh`, dan `~/.ssh/authorized_keys`, lalu perbaiki context SELinux dengan `sudo restorecon -Rv ~/.ssh` bila berkas dipindahkan.

## Checklist

- [ ] Anda dapat menjelaskan tantangan kriptografis antara kunci publik dan privat.
- [ ] Anda dapat membuat kunci dengan passphrase dan mengetahui risiko menimpa pasangan lama.
- [ ] Anda menjaga izin `600` pada kunci privat dan `authorized_keys`.
- [ ] Anda dapat memasang kunci publik dengan `ssh-copy-id` dan menguji login tanpa kata sandi akun.
- [ ] Anda dapat menjalankan `ssh-agent`, `ssh-add`, dan `ssh-add -l` serta memahami bahwa cache hilang saat logout.
- [ ] Anda dapat membaca `ssh -v` untuk mengetahui metode autentikasi yang dicoba dan diterima server.

## Referensi

Man page `ssh-keygen`(1), `ssh-copy-id`(1), `ssh-agent`(1), dan `ssh-add`(1).

Pelajaran terkait: [Guided Exercise: Autentikasi SSH Berbasis Key](/system-administration/077-guided-exercise-autentikasi-ssh-berbasis-key), [Menyesuaikan Konfigurasi Layanan OpenSSH](/system-administration/078-menyesuaikan-konfigurasi-layanan-openssh), dan [Mengakses Command Line Jarak Jauh dengan SSH](/system-administration/074-mengakses-command-line-jarak-jauh-dengan-ssh).
