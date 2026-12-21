# Menyesuaikan Konfigurasi Layanan OpenSSH

Setelah login kunci terbukti bekerja, langkah berikutnya adalah memperketat `sshd`. Hardening yang benar mengurangi jalur masuk tanpa mengunci administrator dari servernya sendiri. Pelajaran ini membahas file konfigurasi dan drop-in, direktif inti, validasi, reload, serta pencegahan lockout.

## File konfigurasi dan drop-in

Konfigurasi server ada di `/etc/ssh/sshd_config`, ditambah file di `/etc/ssh/sshd_config.d/*.conf`. Pada RHEL 9, baris `Include /etc/ssh/sshd_config.d/*.conf` berada di bagian atas `sshd_config` dan direktif pertama yang muncul yang dipakai. Artinya nilai di drop-in mengalahkan nilai di file utama dan di baris yang lebih bawah.

Jika direktori tersebut sudah berisi drop-in, misalnya `50-cloud-init.conf` dari cloud-init, jangan menambah direktif yang sama di `/etc/ssh/sshd_config`. Sunting drop-in yang ada atau buat drop-in baru bernomor lebih awal seperti `01-hardening.conf`.

Periksa isi direktori dan nilai efektif sebelum mengubah apa pun:

```bash
ls -l /etc/ssh/sshd_config.d/
sudo grep -rnE 'PermitRootLogin|PasswordAuthentication|PubkeyAuthentication|AllowUsers|AllowGroups' /etc/ssh/sshd_config /etc/ssh/sshd_config.d/
sudo sshd -T | grep -Ei 'permitrootlogin|passwordauthentication|pubkeyauthentication|allowgroups'
```

Contoh output (nilai dapat berbeda):

```text
permitrootlogin no
passwordauthentication no
pubkeyauthentication yes
allowgroups sshusers
```

> [!WARNING]
> Jangan menambah direktif di `/etc/ssh/sshd_config` bila direktif yang sama sudah ada di `/etc/ssh/sshd_config.d/*.conf`. Karena `Include` berada di awal file dan nilai pertama yang berlaku, suntingan di file utama bisa diabaikan tanpa peringatan.

## Direktif pengamanan inti

Pengaturan yang umum direkomendasikan:

```ssh-config
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
PubkeyAuthentication yes
AllowGroups sshusers
```

`PermitRootLogin no` mencegah login langsung sebagai root; gunakan user biasa lalu `sudo`. `PasswordAuthentication no` saja belum cukup karena `KbdInteractiveAuthentication` default-nya `yes` di RHEL 9 dan masih membuka login password lewat PAM. Tambahkan `KbdInteractiveAuthentication no` agar autentikasi kunci menjadi satu-satunya jalur. `AllowUsers` dan `AllowGroups` membatasi akun yang boleh login; `AllowGroups` lebih mudah dikelola untuk tim.

Direktif lain yang berguna adalah `MaxAuthTries`, `ClientAliveInterval`, `ClientAliveCountMax`, dan `X11Forwarding no`. Jangan menyalin konfigurasi dari internet tanpa memeriksa apakah direktifnya valid di OpenSSH versi RHEL 9 Anda.

## Drop-in, validasi, dan reload

Cara paling rapi adalah menulis drop-in dengan `sudo tee`, lalu memvalidasi sebelum reload:

```bash
sudo tee /etc/ssh/sshd_config.d/01-hardening.conf > /dev/null <<'EOF'
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
PubkeyAuthentication yes
AllowGroups sshusers
EOF
sudo sshd -t
sudo sshd -T | grep -Ei 'permitrootlogin|passwordauthentication|kbdinteractiveauthentication'
sudo systemctl reload sshd
```

`sshd -t` memeriksa sintaks dan nilai yang tidak valid. Jika ada kesalahan, perbaiki dulu karena reload tidak akan berhasil dengan konfigurasi rusak. `reload` lebih aman daripada `restart` karena koneksi yang sedang terbuka tidak terputus.

## Mencegah terkunci

Perubahan SSH adalah salah satu cara paling umum administrator mengunci dirinya sendiri. Sebelum mengaktifkan `PasswordAuthentication no` dan `KbdInteractiveAuthentication no`, pastikan kunci publik sudah terpasang dan diuji untuk user yang akan dipakai. Sisakan sesi SSH kedua yang masih terbuka, siapkan akses konsol, dan pastikan `sudo sshd -t` lolos.

> [!CAUTION]
> Jangan menutup sesi lama atau menjalankan `systemctl restart sshd` saat menguji perubahan. Buka sesi baru di terminal lain, pastikan login kunci dan `sudo` berhasil, baru tutup sesi lama. Jika gagal, pulihkan drop-in lewat sesi lama lalu jalankan `sudo sshd -t` dan `sudo systemctl reload sshd`.

## Port forwarding dan pembatasan

SSH dapat meneruskan port TCP di dalam koneksi terautentikasi. Local forwarding meneruskan port di klien ke tujuan melalui server, remote forwarding sebaliknya, dan dynamic forwarding menyediakan proxy SOCKS5:

```bash
ssh -L 8080:localhost:80 servera
ssh -R 9000:localhost:3000 servera
ssh -D 1080 -N servera
```

Karena forwarding melewati firewall, perlakukan akses SSH seperti akses ke jaringan internal. Bila tidak dibutuhkan, batasi dengan `AllowTcpForwarding no` atau `AllowTcpForwarding local` di drop-in yang sama.

## Checklist

- [ ] Nilai efektif diperiksa dengan `sudo sshd -T` sebelum mengubah konfigurasi.
- [ ] Perubahan ditulis di drop-in `/etc/ssh/sshd_config.d/*.conf`, bukan langsung ke `sshd_config`.
- [ ] Kunci publik sudah terbukti bekerja sebelum login password dimatikan.
- [ ] `sudo sshd -t` lolos dan sesi baru berhasil login sebelum sesi lama ditutup.
- [ ] Port forwarding dibatasi bila tidak diperlukan.

Pelajaran terkait: [Guided Exercise: Konfigurasi OpenSSH](/system-administration/079-guided-exercise-konfigurasi-openssh), [Lab: Mengonfigurasi dan Mengamankan SSH](/system-administration/080-lab-mengonfigurasi-dan-mengamankan-ssh), dan [Mengonfigurasi Autentikasi SSH Berbasis Key](/system-administration/076-mengonfigurasi-autentikasi-ssh-berbasis-key).
