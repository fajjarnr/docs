# Guided Exercise: Autentikasi SSH Berbasis Key

Latihan ini membandingkan tiga keadaan kunci: pasangan tanpa passphrase, pasangan yang ditimpa sehingga autentikasi gagal, dan pasangan berpassphrase yang dikelola `ssh-agent`. Anda juga melihat bahwa agent hanya membantu shell tempat agent dijalankan. Konfigurasi `sshd` tidak diubah.

## Tujuan dan persiapan

Setelah latihan, Anda dapat membuat kedua jenis kunci, menyalin kunci publik dengan `ssh-copy-id`, mendiagnosis kegagalan dengan `ssh -v`, dan menjelaskan perbedaan passphrase kunci dengan kata sandi akun.

```bash
ssh student@serverb
su - operator1
```

Gunakan `redhat` sebagai kata sandi `operator1`. Biarkan satu sesi tetap terbuka sebagai cadangan selama latihan.

## Langkah 1: Kunci tanpa passphrase

Buat pasangan kunci dengan nama bawaan dan biarkan passphrase kosong:

```bash
ssh-keygen
```

```text
Enter file in which to save the key (/home/operator1/.ssh/id_rsa):
Enter passphrase (empty for no passphrase):
Enter same passphrase again:
Your identification has been saved in /home/operator1/.ssh/id_rsa.
Your public key has been saved in /home/operator1/.ssh/id_rsa.pub.
```

Salin kunci publik ke akun `operator1` di `servera`. Terima host key bila diminta dan gunakan `redhat` sebagai kata sandi akun:

```bash
ssh-copy-id operator1@servera
ssh operator1@servera hostname
```

```text
servera.lab.example.com
```

Kunci privat yang tidak dilindungi passphrase langsung cocok dengan kunci publik di server, sehingga `ssh` tidak menanyakan kata sandi. Namun siapa pun yang bisa membaca berkas kunci privat itu akan bisa masuk ke `servera` sebagai `operator1`. Jadi cara ini tidak aman.

## Langkah 2: Menimpa kunci dan mendiagnosis kegagalan

Buat pasangan kunci lagi dengan nama yang sama, lalu jawab `y` saat diminta menimpa:

```bash
ssh-keygen
```

```text
/home/operator1/.ssh/id_rsa already exists.
Overwrite (y/n)? y
```

Coba login kembali:

```bash
ssh operator1@servera hostname
ssh -v operator1@servera hostname
```

Perintah kini meminta kata sandi akun. Tekan `Ctrl+C` saat prompt muncul. Keluaran `ssh -v` memperlihatkan bahwa kunci baru ditawarkan tetapi tidak diterima server, setelah itu klien mencoba berkas kunci lain dan akhirnya metode kata sandi:

```text
debug1: Next authentication method: publickey
debug1: Offering public key: /home/operator1/.ssh/id_rsa RSA SHA256:ad597Zf64xckV26xht8bjQbzqSPuOXQPXksGEWVsP80
debug1: Authentications that can continue: publickey,gssapi-keyex,gssapi-with-mic,password
debug1: Next authentication method: password
```

Perbaiki dengan menyalin kunci publik yang baru ke server, lalu uji lagi:

```bash
ssh-copy-id operator1@servera
ssh operator1@servera hostname
```

Kehilangan kunci privat seperti ini hanya bisa dipulihkan jika ada cadangan, atau dengan mendistribusikan kunci publik baru ke setiap server yang memakai kunci lama.

## Langkah 3: Kunci berpassphrase

Buat kunci lain dengan nama `key2` dan passphrase `redhatpass`:

```bash
ssh-keygen -f .ssh/key2
```

Salin publiknya. Perintah ini tidak meminta kata sandi akun karena autentikasi masih memakai kunci tanpa passphrase dari langkah sebelumnya:

```bash
ssh-copy-id -i .ssh/key2.pub operator1@servera
ssh -i .ssh/key2 operator1@servera hostname
```

```text
Enter passphrase for key '.ssh/key2': redhatpass
servera.lab.example.com
```

Karena passphrase kunci dan kata sandi akun itu dua rahasia yang berbeda, keduanya harus diketahui pengguna. Sekalipun berkas kunci privat jatuh ke tangan orang lain, passphrase tetap mencegah kunci itu dipakai.

## Langkah 4: Memakai ssh-agent

Jalankan agent di shell tempat Anda bekerja, lalu tambahkan kunci `key2`:

```bash
eval $(ssh-agent)
ssh-add .ssh/key2
```

```text
Agent pid 1729
Enter passphrase for .ssh/key2: redhatpass
Identity added: .ssh/key2 (operator1@serverb.lab.example.com)
```

Ulangi perintah jarak jauh tanpa mengetik passphrase:

```bash
ssh -i .ssh/key2 operator1@servera hostname
```

```text
servera.lab.example.com
```

## Langkah 5: Agent tidak mewaris ke shell lain

Buka terminal kedua di `workstation`, masuk ke `serverb` sebagai `student`, lalu beralih ke `operator1`:

```bash
ssh student@serverb
su - operator1
ssh -i .ssh/key2 operator1@servera
```

Kali ini passphrase diminta lagi. Agent berjalan di shell pertama, sedangkan perintah ini dijalankan dari shell lain yang tidak memiliki variabel lingkungan agent.

## Pemeriksaan tambahan dengan alias dan journal

Di klien, alias bisa menyimpan nama kunci agar perintah lebih pendek:

```ssh-config
Host servera-key
    HostName 192.0.2.10
    User budi
    IdentityFile ~/.ssh/id_ed25519
    IdentitiesOnly yes
```

Uji dengan `ssh servera-key hostname` dan `ssh -v servera-key true 2>&1 | grep -E 'Offering public key|Server accepts key'`. Di server, pastikan autentikasi benar-benar memakai kunci:

```bash
sudo journalctl -u sshd -n 20 --no-pager | grep 'Accepted publickey'
```

## Kriteria verifikasi

- `ssh operator1@servera hostname` berhasil tanpa kata sandi setelah kunci pertama dipasang.
- Setelah kunci ditimpa, autentikasi gagal dan `ssh -v` menunjukkan kunci ditawarkan tetapi tidak diterima.
- Kunci `key2` meminta passphrase saat dipakai langsung.
- Setelah `ssh-add`, perintah dengan `key2` tidak meminta passphrase lagi di shell yang sama.
- Dari shell lain, passphrase tetap diminta.
- Journal server mencatat `Accepted publickey`.

## Pembersihan dan pemulihan

Tutup semua terminal tambahan. Jalankan `exit` pada sesi `operator1@servera`, hentikan agent dengan `ssh-agent -k` pada shell tempat agent aktif, lalu jalankan `exit` pada sesi `student@serverb`. Hapus kunci yang dibuat di `serverb` dan entri publiknya di akun `operator1@servera`:

```bash
for pub in ~/.ssh/id_rsa.pub ~/.ssh/key2.pub; do
  kunci=$(cut -d' ' -f2 "$pub")
  ssh operator1@servera "grep -v -F -- '$kunci' ~/.ssh/authorized_keys > ~/.ssh/authorized_keys.new && mv ~/.ssh/authorized_keys.new ~/.ssh/authorized_keys"
done
rm -f ~/.ssh/id_rsa ~/.ssh/id_rsa.pub ~/.ssh/key2 ~/.ssh/key2.pub
```

Hapus blok `Host servera-key` dari `~/.ssh/config` secara manual bila dibuat untuk pemeriksaan tambahan. Latihan ini tidak mengubah `sshd_config`, jadi login password atau kunci lama tetap bisa dipakai untuk keluar dari sesi cadangan.

Pelajaran terkait: [Mengonfigurasi Autentikasi SSH Berbasis Key](/system-administration/076-mengonfigurasi-autentikasi-ssh-berbasis-key), [Menyesuaikan Konfigurasi Layanan OpenSSH](/system-administration/078-menyesuaikan-konfigurasi-layanan-openssh), dan [Lab: Mengonfigurasi dan Mengamankan SSH](/system-administration/080-lab-mengonfigurasi-dan-mengamankan-ssh).
