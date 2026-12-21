# Mengakses Command Line Jarak Jauh dengan SSH

Tujuan bagian ini adalah menyiapkan layanan command line yang aman di sistem jarak jauh dengan OpenSSH. Ada tiga kemampuan yang dibangun berurutan: login dan menjalankan perintah lewat `ssh`, autentikasi berbasis key tanpa kata sandi, dan pengerasan server dengan melarang login `root` langsung serta autentikasi kata sandi. Pelajaran ini membahas kemampuan pertama.

## Protokol dan klien SSH

Paket OpenSSH menyediakan protokol Secure Shell di RHEL. Protokol ini memungkinkan dua sistem berkomunikasi melalui kanal terenkripsi di atas jaringan yang tidak aman. Perintah `ssh` membuka koneksi aman, mengautentikasi sebagai user tertentu, lalu memberi shell interaktif di sistem jarak jauh. Koneksi juga bisa dipakai untuk menjalankan satu perintah tanpa membuka shell interaktif.

```bash
rpm -q openssh-server openssh-clients
systemctl status sshd --no-pager
sudo ss -tlnp | grep ':22'
```

Server dijalankan oleh unit `sshd.service` dan biasanya mendengarkan pada port TCP 22. Klien `ssh` tersedia di hampir semua mesin Linux dan macOS.

## Login, keluar, dan perintah jarak jauh

Bila nama host ditulis tanpa nama user, `ssh` memakai nama user lokal yang sedang login:

```bash
ssh hosta
```

```text
developer1@hosta's password:
```

Gunakan `exit` untuk keluar; koneksi ditutup dan Anda kembali ke shell lokal. Untuk masuk sebagai user lain, awali dengan nama user dan tanda `@`:

```bash
ssh developer2@hosta
```

Perintah bisa langsung dijalankan di server dengan menuliskannya setelah nama host:

```bash
ssh developer2@hosta hostname
```

```text
hosta.lab.example.com
```

Keluaran perintah tampil di terminal lokal, sedangkan perintahnya sendiri dijalankan oleh shell di server. Karena itu, kutip perintah yang memuat spasi, wildcard, atau operator shell supaya tidak diartikan oleh shell lokal lebih dulu.

```bash
ssh budi@servera.lab.example.com 'uptime && df -h /'
scp laporan.txt budi@servera.lab.example.com:/home/budi/
scp budi@servera.lab.example.com:/var/tmp/data.csv .
```

Perintah `w -f` di server menampilkan user yang sedang login, asal koneksi, dan perintah yang mereka jalankan:

```text
USER       TTY      FROM             LOGIN@   IDLE    JCPU   PCPU WHAT
developer2 pts/0    172.25.250.10    16:13    7:30   0.01s  0.01s -bash
developer1 pts/1    172.25.250.10    16:24    3.00s  0.01s  0.00s w
```

Dari baris itu terbaca bahwa `developer2` masuk pukul 16:13 melalui pseudo-terminal `pts/0` dari alamat `172.25.250.10` dan telah diam di prompt shell selama tujuh menit tiga puluh detik. `developer1` berada di `pts/1` dan baru saja menjalankan `w`, sehingga IDLE hanya tiga detik.

## Host key dan koneksi pertama

Sebelum login, server mengirim salinan public key-nya kepada klien. Kunci itu membantu membentuk kanal terenkripsi dan memberi klien cara memverifikasi identitas server. Klien mencari kunci tersebut di `/etc/ssh/ssh_known_hosts` untuk seluruh sistem atau di `~/.ssh/known_hosts` milik user.

Bila kunci sudah ada, klien membandingkannya dengan kunci yang diterima. Ketidakcocokan memicu peringatan karena lalu lintas dianggap berisiko. Parameter `StrictHostKeyChecking` bisa ditulis di `~/.ssh/config`, di `/etc/ssh/ssh_config`, atau lewat opsi `-o StrictHostKeyChecking=` pada perintah `ssh`:

- Nilai `yes` membuat `ssh` membatalkan koneksi bila kunci tidak cocok.
- Nilai `no` mengizinkan koneksi dan menambahkan kunci host ke `~/.ssh/known_hosts`.
- Bila kunci host berubah sejak koneksi terakhir, `ssh` meminta konfirmasi sebelum menerima kunci baru. Kunci yang diterima disimpan agar koneksi berikutnya terverifikasi otomatis.

Red Hat menyarankan `StrictHostKeyChecking` bernilai `yes` agar koneksi selalu dibatalkan saat kunci tidak cocok.

```text
The authenticity of host 'hostb (172.25.250.12)' can't be established.
ECDSA key fingerprint is SHA256:qaS0PToLrqlCO2XGklA0iY7CaP7aPKimerDoaUkv720.
Are you sure you want to continue connecting (yes/no)?
```

Sebelum menjawab, verifikasi fingerprint langsung di server yang bersangkutan. Karena koneksi SSH belum bisa dipercaya, lakukan login lokal atau pakai jalur komunikasi lain, misalnya panggilan telepon atau konferensi video, untuk membandingkan hasilnya:

```bash
ssh-keygen -lf /etc/ssh/ssh_host_ecdsa_key.pub
```

```text
256 SHA256:qaS0PToLrqlCO2XGklA0iY7CaP7aPKimerDoaUkv720 root@server (ECDSA)
```

Bila sidik jari sama, jawab `yes`. Kunci server akan disimpan dan koneksi dilanjutkan.

## Berkas known hosts

`/etc/ssh/ssh_known_hosts` menyimpan kunci host untuk seluruh sistem. Berkas ini harus dibuat dan dikelola sendiri, baik manual maupun lewat otomatisasi seperti Ansible atau skrip yang memakai `ssh-keyscan`. Bila klien tidak menemukan kunci di berkas sistem, ia mencari di `~/.ssh/known_hosts` milik user.

Tiap entri terdiri dari tiga kolom: daftar hostname dan alamat IP yang memakai kunci itu, algoritma enkripsi, lalu isi kuncinya.

```text
server1 ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOmiLKMExRnsS1g7OTxMsOmgHuUSGQBUxHhuUGcv19uT
```

Kunci server bisa berubah karena hard disk rusak atau memang diganti secara sah. Dalam kasus itu, entri lama harus diganti agar login berhasil kembali.

## Mengatasi perubahan host key

Bila alamat IP atau kunci publik server berubah, klien mendeteksi bahwa entri di `known_hosts` tidak lagi cocok:

```text
@    WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!     @
IT IS POSSIBLE THAT SOMEONE IS DOING SOMETHING NASTY!
Someone could be eavesdropping on you right now (man-in-the-middle attack)!
Offending ECDSA key in /home/user/.ssh/known_hosts:12
Host key verification failed.
```

Bila penyebabnya tidak diketahui, verifikasi sidik jari baru lewat jalur di luar SSH karena bisa jadi memang ada serangan. Bila perubahan memang wajar, misalnya alamat IP berubah, hapus entri yang ditunjuk dan sambung kembali agar kunci baru tersimpan.

```bash
ssh-keygen -R remotesystemname -f ~/.ssh/known_hosts
```

```text
# Host remotesystemname found: line 12
/home/user/.ssh/known_hosts updated.
Original contents retained as /home/user/.ssh/known_hosts.old
```

## Alias di ~/.ssh/config

Alias membuat perintah lebih pendek dan konsisten. Blok `Host` yang spesifik diletakkan sebelum blok wildcard karena direktif pertama yang cocok yang dipakai. Beri berkas ini izin `600`.

```ssh-config
Host servera
    HostName servera.lab.example.com
    User budi
    Port 22

Host web*
    User deploy
```

Dengan konfigurasi itu, `ssh servera` setara dengan menuliskan seluruh opsinya. Periksa konfigurasi efektif dengan `ssh -G servera | grep -E '^(hostname|user|port|identityfile)'`.

> [!TIP]
> Gunakan `ssh -v servera` saat koneksi bermasalah untuk melihat tahap autentikasi dan negosiasi kunci. Untuk koneksi pertama, `ssh-keyscan` bisa mengambil kunci server, tetapi tetap verifikasi hasilnya lewat jalur lain.

> [!WARNING]
> Perubahan pada `sshd_config` dapat mengunci akses. Pelajaran ini tidak mengubah konfigurasi server; autentikasi berbasis key dan hardening dibahas terpisah.

## Checklist

- [ ] Anda dapat menjelaskan peran host key dan berkas `known_hosts`.
- [ ] Anda dapat membandingkan fingerprint server sebelum menerima koneksi pertama.
- [ ] Anda dapat menjalankan perintah jarak jauh dan menyalin file dengan `scp`.
- [ ] Anda dapat membaca sesi jarak jauh dari `w -f` dan menafsirkan kolomnya.
- [ ] Anda dapat mengatasi peringatan perubahan host key dengan `ssh-keygen -R` setelah verifikasi.
- [ ] Anda dapat membuat alias di `~/.ssh/config` dan mengujinya dengan `ssh -G`.

## Referensi

Man page `ssh`(1), `w`(1), dan `hostname`(1).

Pelajaran terkait: [Guided Exercise: Akses Command Line Jarak Jauh](/system-administration/075-guided-exercise-akses-command-line-jarak-jauh), [Mengonfigurasi Autentikasi SSH Berbasis Key](/system-administration/076-mengonfigurasi-autentikasi-ssh-berbasis-key), dan [Menyesuaikan Konfigurasi Layanan OpenSSH](/system-administration/078-menyesuaikan-konfigurasi-layanan-openssh).
