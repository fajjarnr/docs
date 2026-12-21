# Menyesuaikan Konfigurasi Layanan OpenSSH

Setelah login kunci terbukti bekerja, langkah berikutnya adalah memperketat `sshd`. Dua perubahan yang paling sering dilakukan adalah melarang login langsung sebagai `root` dan mematikan autentikasi password agar hanya kunci privat yang dipakai. Keduanya harus dilakukan dengan hati-hati karena kesalahan kecil dapat mengunci administrator dari servernya sendiri.

## Mengapa login root langsung berisiko

Ada tiga alasan untuk melarang login `root` lewat SSH. Nama `root` ada di hampir setiap sistem Linux, sehingga penyerang hanya perlu menebak kata sandi tanpa harus mencari nama akun yang valid. Hak `root` tidak dibatasi, jadi akun yang terbobol memberi kerusakan maksimal. Dari sisi audit, sulit mengetahui user mana yang pernah menjadi `root` dan melakukan perubahan; bila semua orang login sebagai user biasa lalu beralih ke `root`, jejaknya dapat dilacak.

Pengaturan yang mengatur ini adalah `PermitRootLogin` di `/etc/ssh/sshd_config`:

```ssh-config
PermitRootLogin no
```

Nilai `yes` mengizinkan siapa pun login sebagai `root` dari jauh. Nilai `no` melarangnya. Nilai `without-password` mencegah autentikasi password tetapi tetap mengizinkan login `root` dengan kunci privat. Mulai RHEL 9, nilai bawaan adalah `prohibit-password`, yang mewajibkan autentikasi berbasis kunci untuk `root` dan mengurangi risiko serangan tebakan kata sandi.

Setiap perubahan pada konfigurasi `sshd` baru berlaku setelah layanan dimuat ulang:

```bash
sudo systemctl reload sshd
```

## Mengapa hanya autentikasi kunci

Mengizinkan login hanya dengan kunci privat memberi beberapa keuntungan. Penyerang tidak bisa memakai serangan tebakan kata sandi terhadap akun yang sudah diketahui. Bila kunci privat dilindungi passphrase, penyerang memerlukan salinan kunci sekaligus passphrase, sedangkan pada autentikasi password ia hanya perlu kata sandi. Dengan `ssh-agent`, passphrase dimasukkan dan terpapar lebih jarang, sehingga login lebih nyaman sekaligus lebih aman.

Parameter `PasswordAuthentication` mengontrol jalur ini. Nilai bawaan `yes` mengizinkan login dengan kata sandi; nilai `no` mencegahnya.

```ssh-config
PasswordAuthentication no
```

Sebelum mematikan kata sandi, pastikan berkas `~/.ssh/authorized_keys` di server sudah berisi kunci publik user yang bersangkutan. Tanpa itu, user tidak akan bisa login sama sekali. Untuk RHEL 9, periksa pula `KbdInteractiveAuthentication` karena jalur interaktif berbasis PAM tetap bisa membuka login password bila dibiarkan aktif.

```ssh-config
KbdInteractiveAuthentication no
PubkeyAuthentication yes
```

## File konfigurasi dan prioritas drop-in

Konfigurasi server ada di `/etc/ssh/sshd_config`, ditambah berkas di `/etc/ssh/sshd_config.d/*.conf`. Pada RHEL 9, baris `Include /etc/ssh/sshd_config.d/*.conf` berada di bagian atas `sshd_config` dan direktif pertama yang muncul yang dipakai. Nilai di drop-in mengalahkan nilai di file utama dan di baris yang lebih bawah.

Bila direktori itu sudah berisi drop-in, misalnya `50-cloud-init.conf` dari cloud-init, jangan menambahkan direktif yang sama di `/etc/ssh/sshd_config`. Sunting drop-in yang ada atau buat drop-in baru bernomor lebih awal, seperti `01-hardening.conf`.

```bash
ls -l /etc/ssh/sshd_config.d/
sudo grep -rnE 'PermitRootLogin|PasswordAuthentication|PubkeyAuthentication|AllowUsers|AllowGroups' /etc/ssh/sshd_config /etc/ssh/sshd_config.d/
sudo sshd -T | grep -Ei 'permitrootlogin|passwordauthentication|pubkeyauthentication|kbdinteractiveauthentication'
```

```text
permitrootlogin prohibit-password
passwordauthentication yes
kbdinteractiveauthentication yes
pubkeyauthentication yes
```

> [!WARNING]
> Jangan menambah direktif di `/etc/ssh/sshd_config` bila direktif yang sama sudah ada di drop-in. Karena `Include` berada di awal file dan nilai pertama yang berlaku, suntingan di file utama bisa diabaikan tanpa peringatan.

## Sekumpulan direktif pengamanan

```bash
sudo tee /etc/ssh/sshd_config.d/01-hardening.conf > /dev/null <<'EOF'
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
PubkeyAuthentication yes
AllowGroups sshusers
EOF
```

`AllowUsers` dan `AllowGroups` membatasi akun yang boleh login. `AllowGroups` lebih mudah dikelola untuk tim karena cukup memasukkan user ke grup. Direktif lain yang sering dipakai adalah `MaxAuthTries`, `ClientAliveInterval`, `ClientAliveCountMax`, dan `X11Forwarding no`. Periksa dulu apakah direktif tersebut valid pada versi OpenSSH di sistem Anda sebelum menyalinnya dari internet.

## Validasi dan pencegahan lockout

```bash
sudo sshd -t
sudo sshd -T | grep -Ei 'permitrootlogin|passwordauthentication|kbdinteractiveauthentication'
sudo systemctl reload sshd
```

`sshd -t` memeriksa sintaks. Bila ada kesalahan, perbaiki dulu karena reload tidak akan berhasil dengan konfigurasi rusak. `reload` lebih aman daripada `restart` karena koneksi yang sedang terbuka tidak terputus.

Sebelum mematikan `PasswordAuthentication` dan `KbdInteractiveAuthentication`, uji login kunci untuk user yang akan dipakai. Sisakan sesi SSH kedua yang masih terbuka dan sediakan akses konsol. Untuk menguji satu perintah tanpa mengubah berkas, opsi `ssh -o PubkeyAuthentication` dan `ssh -o PasswordAuthentication` dapat mengaktifkan atau menonaktifkan parameter hanya untuk koneksi itu.

> [!CAUTION]
> Jangan menutup sesi lama atau menjalankan `systemctl restart sshd` saat menguji perubahan. Buka sesi baru di terminal lain, pastikan login kunci dan `sudo` berhasil, baru tutup sesi lama. Jika gagal, pulihkan drop-in lewat sesi lama lalu jalankan `sudo sshd -t` dan `sudo systemctl reload sshd`.

## Port forwarding

SSH dapat meneruskan port TCP di dalam koneksi terautentikasi. Local forwarding meneruskan port di klien ke tujuan melalui server, remote forwarding melakukan sebaliknya, dan dynamic forwarding menyediakan proxy SOCKS5:

```bash
ssh -L 8080:localhost:80 servera
ssh -R 9000:localhost:3000 servera
ssh -D 1080 -N servera
```

Karena forwarding melewati firewall, perlakukan akses SSH seperti akses ke jaringan internal. Bila tidak diperlukan, batasi dengan `AllowTcpForwarding no` atau `AllowTcpForwarding local` di drop-in yang sama.

## Checklist

- [ ] Anda dapat menjelaskan tiga risiko login `root` langsung dan arti `prohibit-password` sebagai nilai bawaan RHEL 9.
- [ ] Anda dapat menyebutkan keuntungan autentikasi kunci dibanding kata sandi.
- [ ] Anda memastikan `authorized_keys` terisi sebelum mematikan `PasswordAuthentication`.
- [ ] Anda memeriksa nilai efektif dengan `sudo sshd -T` dan menulis perubahan di drop-in.
- [ ] `sudo sshd -t` lolos dan sesi baru berhasil login sebelum sesi lama ditutup.
- [ ] Anda membatasi port forwarding bila tidak diperlukan.

## Referensi

Man page `ssh`(1) dan `sshd_config`(5).

Pelajaran terkait: [Guided Exercise: Konfigurasi OpenSSH](/system-administration/079-guided-exercise-konfigurasi-openssh), [Lab: Mengonfigurasi dan Mengamankan SSH](/system-administration/080-lab-mengonfigurasi-dan-mengamankan-ssh), dan [Mengonfigurasi Autentikasi SSH Berbasis Key](/system-administration/076-mengonfigurasi-autentikasi-ssh-berbasis-key).
