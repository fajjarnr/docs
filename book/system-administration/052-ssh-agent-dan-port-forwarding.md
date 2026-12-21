# SSH Agent dan Port Forwarding

Setelah autentikasi kunci berjalan, OpenSSH menyediakan dua kemampuan yang sangat sering dipakai administrator: agent untuk menyimpan kunci yang sudah didekripsi selama sesi, dan port forwarding untuk meneruskan koneksi melalui SSH. Keduanya nyaman, tetapi keduanya juga memperluas akses bila salah digunakan.

## ssh-agent dan ssh-add

Private key yang dilindungi passphrase aman, tetapi mengetik passphrase berulang kali melelahkan. `ssh-agent` menyimpan kunci yang sudah didekripsi di memori proses. Setelah agent berjalan dan kunci ditambahkan, klien `ssh` dapat memakai kunci itu tanpa bertanya lagi selama agent masih hidup.

```bash
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_ed25519
ssh-add -l
ssh-add -d ~/.ssh/id_ed25519
```

Contoh output (nilai dapat berbeda):

```text
$ ssh-add ~/.ssh/id_ed25519
Enter passphrase for /home/budi/.ssh/id_ed25519:
Identity added: /home/budi/.ssh/id_ed25519 (budi@laptop)
$ ssh-add -l
256 SHA256:8sT2xQ9m2v7Lk4pR1cYb3nH6dJ0aW5zF8eUq budi@laptop (ED25519)
```

`ssh-add -l` menampilkan fingerprint kunci yang tersedia; `-d` menghapus satu kunci dari agent. Agent adalah proses lokal, jadi jangan menaruhnya di mesin bersama yang bisa diakses user lain. Forwarding agent (`ssh -A`) memberi host jarak jauh akses memakai kunci Anda selama sesi. Aktifkan hanya untuk host yang benar-benar dipercaya dan bukan untuk server yang dikelola banyak orang. Umumnya lebih aman menyalin kunci yang diperlukan atau memakai `ProxyJump` daripada meneruskan agent.

> [!WARNING]
> Jangan memakai `ssh -A` atau `ForwardAgent yes` ke host yang tidak sepenuhnya dipercaya. Selama sesi, administrator host tersebut dapat memakai kunci di agent Anda untuk mengakses server lain.

Izin file private key harus `600` dan direktori `~/.ssh` sebaiknya `700`. Agent tidak mengubah aturan izin server; `sshd` tetap menolak kunci atau direktori yang bisa ditulis user lain.

## Alias di ~/.ssh/config

File `~/.ssh/config` menyimpan opsi per host. Direktif pertama yang cocok yang dipakai, jadi urutkan blok spesifik sebelum blok wildcard. `IdentitiesOnly yes` penting bila agent menyimpan banyak kunci, agar klien hanya menawarkan kunci yang ditentukan host tersebut.

```ssh-config
Host web1
    HostName 192.0.2.10
    User budi
    IdentityFile ~/.ssh/id_ed25519
    IdentitiesOnly yes
    ServerAliveInterval 60

Host db
    HostName 198.51.100.40
    User dba
    ProxyJump bastion
```

Dengan konfigurasi ini, `ssh web1` cukup ditulis singkat. Beri izin `chmod 600 ~/.ssh/config` karena file tersebut bisa memuat nama user dan path kunci.

> [!TIP]
> Saat agent menyimpan banyak kunci, gunakan `IdentitiesOnly yes` di `~/.ssh/config` agar klien hanya menawarkan kunci yang ditentukan untuk host tersebut. Dasar pembuatan kunci dan izinnya ada di [SSH Key dan Akses Aman](/system-administration/050-ssh-key-dan-akses).

## Port forwarding

SSH dapat meneruskan port TCP di dalam koneksi yang sudah terautentikasi. Ada tiga bentuk utama:

```bash
ssh -L 8080:web1.lab.example.com:80 bastion
ssh -R 9000:localhost:3000 web1
ssh -D 1080 -N web1
```

Tiga perintah di atas adalah local, remote, dan dynamic forwarding berurutan. Pada local forwarding, membuka `http://localhost:8080` di klien sama dengan membuka `http://web1.lab.example.com:80` dari `bastion`. Forwarding juga bisa ditulis di config dengan `LocalForward 8080 web1.lab.example.com:80` atau `RemoteForward 9000 localhost:3000`. Opsi `-N` berarti jangan menjalankan perintah jarak jauh; koneksi hanya dipakai untuk forwarding.

Remote forwarding secara default hanya mendengarkan di loopback server. Opsi `GatewayPorts yes` di server membuka port remote ke antarmuka lain dan sebaiknya tidak dipakai tanpa alasan kuat. Dynamic forwarding menyediakan proxy SOCKS5; aplikasi dapat diarahkan ke `socks5h://127.0.0.1:1080`.

## ProxyJump dan batasan keamanan

`ProxyJump` membuka koneksi SSH kedua dari bastion ke host internal tanpa perlu membuka port internal ke jaringan klien.

```bash
ssh -J bastion budi@198.51.100.40
```

Karena forwarding berjalan di dalam SSH, ia melewati firewall yang membatasi port langsung. Artinya akses SSH yang permisif berarti akses jaringan yang luas. Di sisi server, `AllowTcpForwarding no`, `AllowTcpForwarding local`, atau `PermitOpen` dapat membatasi fitur ini bila tidak diperlukan. Di sisi klien, jaga `StrictHostKeyChecking` tetap aktif dan jangan mematikan verifikasi host key hanya agar tidak muncul prompt.

## Ringkasan

- `ssh-agent` menyimpan kunci yang sudah didekripsi; kelola dengan `ssh-add -l` dan `-d`, dan hindari `ForwardAgent` ke host tidak tepercaya.
- `~/.ssh/config` merapikan alias, `IdentityFile`, `IdentitiesOnly`, dan `ProxyJump`; izin file `600`.
- Local, remote, dan dynamic forwarding memakai `-L`, `-R`, dan `-D`; remote forwarding default hanya di loopback.
- Perlakuan port forwarding sebagai akses jaringan internal; batasi bila tidak dibutuhkan.

Pelajaran terkait: [SSH Key dan Akses Aman](/system-administration/050-ssh-key-dan-akses) dan [Hardening Server SSH](/system-administration/051-hardening-sshd).
