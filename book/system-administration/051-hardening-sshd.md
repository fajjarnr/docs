# Hardening Server SSH

Setelah kunci terbukti bisa dipakai, langkah berikutnya adalah memperketat `sshd`. Hardening yang benar mengurangi jalur masuk tanpa mengunci administrator dari servernya sendiri. Pelajaran ini membahas lokasi konfigurasi, direktif inti, cara menguji perubahan, dasar port forwarding, dan pencegahan lockout.

## File konfigurasi dan drop-in

Konfigurasi server ada di `/etc/ssh/sshd_config`, ditambah file di `/etc/ssh/sshd_config.d/*.conf`. Pada RHEL 9, baris `Include /etc/ssh/sshd_config.d/*.conf` berada di bagian atas `sshd_config`, dan direktif pertama yang muncul yang dipakai. Artinya nilai di drop-in mengalahkan nilai di file utama. Jika direktori `sshd_config.d` sudah berisi drop-in, misalnya `50-cloud-init.conf` dari cloud-init, jangan mengedit `/etc/ssh/sshd_config` untuk direktif yang sama; ubah drop-in yang ada atau buat drop-in baru di direktori tersebut dengan nama yang urut lebih awal. Menambah baris di akhir `sshd_config` tidak berguna bila direktif yang sama sudah muncul lebih awal.

Periksa isi direktori dan konfigurasi efektif sebelum mengubah apa pun:

```bash
ls -l /etc/ssh/sshd_config.d/
sudo grep -rnE 'PermitRootLogin|PasswordAuthentication|PubkeyAuthentication|AllowUsers' /etc/ssh/sshd_config /etc/ssh/sshd_config.d/
sudo sshd -t
sudo sshd -T | grep -Ei 'permitrootlogin|passwordauthentication|pubkeyauthentication|allowusers'
```

Contoh output (nilai dapat berbeda):

```text
$ sudo sshd -t && echo "konfigurasi valid"
konfigurasi valid
$ sudo sshd -T | grep -Ei 'permitrootlogin|passwordauthentication|pubkeyauthentication'
permitrootlogin no
passwordauthentication no
pubkeyauthentication yes
```

> [!WARNING]
> Jangan menambah direktif di `/etc/ssh/sshd_config` bila direktif yang sama sudah ada di `/etc/ssh/sshd_config.d/*.conf`. Karena `Include` berada di awal file dan nilai pertama yang berlaku, suntingan di file utama bisa diabaikan tanpa peringatan.

Jika ada drop-in dari cloud-init atau tim lain, koordinasikan perubahannya.

## Direktif pengamanan inti

Pengaturan yang umum direkomendasikan:

```ssh-config
PermitRootLogin no
PasswordAuthentication no
PubkeyAuthentication yes
AllowUsers budi citra
```

`PermitRootLogin no` mencegah login langsung sebagai root; gunakan user biasa lalu `sudo`. `PasswordAuthentication no` memaksa autentikasi kunci sehingga tebakan password tidak lagi menjadi jalur masuk. `PubkeyAuthentication yes` memastikan login kunci aktif. `AllowUsers` membatasi user yang boleh login; opsi ini juga menerima pola seperti `budi@192.0.2.*`. Alternatifnya `AllowGroups`, yang lebih mudah dikelola untuk tim. Direktif lain yang berguna adalah `MaxAuthTries`, `ClientAliveInterval`, dan `X11Forwarding no`. Jangan menyalin konfigurasi dari internet tanpa memeriksa validitas direktifnya di OpenSSH versi RHEL 9.

## Menguji dan menerapkan

Selalu uji konfigurasi sebelum reload:

```bash
sudo sshd -t
sudo systemctl reload sshd
```

`sshd -t` memeriksa sintaks dan nilai yang tidak valid. Jika ada kesalahan, perbaiki dulu; reload tidak akan berjalan dengan konfigurasi rusak. `reload` lebih aman daripada `restart` karena koneksi yang sedang terbuka tidak terputus. Setelah reload, buka sesi baru di terminal lain dan pastikan Anda masih bisa login sebelum menutup sesi lama. Verifikasi hasilnya lewat `sudo sshd -T`.

> [!WARNING]
> Mengaktifkan `PasswordAuthentication no` sebelum kunci terbukti bekerja akan mengunci akses. Biarkan sesi SSH kedua tetap terbuka dan uji login baru sebelum menutupnya.

> [!TIP]
> Buat perubahan dalam drop-in bernomor kecil seperti `/etc/ssh/sshd_config.d/01-hardening.conf` agar mudah ditinjau dan dikembalikan, lalu jalankan `sshd -t` sebelum `reload`.

## Port forwarding dasar

SSH bisa meneruskan port. Local forwarding meneruskan port di mesin klien ke tujuan melalui server:

```bash
ssh -L 8080:localhost:80 web1
```

Setelah itu, `http://localhost:8080` di klien diteruskan ke port 80 di web1. Remote forwarding bekerja sebaliknya, membuka port di server yang diteruskan ke klien:

```bash
ssh -R 9000:localhost:3000 web1
```

Tambahkan `-N` bila hanya ingin meneruskan tanpa membuka shell. Port forwarding melewati firewall karena berjalan di dalam koneksi SSH, jadi perlakukan akses SSH seperti akses ke jaringan internal.

## Mencegah terkunci

Perubahan SSH adalah salah satu cara paling umum administrator mengunci dirinya sendiri. Sebelum mengubah `sshd_config`, pastikan:

- Ada sesi SSH kedua yang masih terbuka dan belum ditutup.
- Akses konsol atau recovery tersedia jika perlu.
- Public key sudah terpasang dan diuji untuk user yang akan dipakai.
- `sshd -t` lolos sebelum `systemctl reload sshd`.

Jika `PasswordAuthentication no` diaktifkan sebelum kunci terbukti bekerja, tidak ada lagi jalur login. Uji login kunci lebih dulu, baru matikan password. Jika `AllowUsers` dipakai, pastikan akun yang Anda gunakan tercantum, termasuk akun cadangan. Dokumentasikan siapa saja yang diizinkan dan kunci siapa yang masih valid. Lanjutkan latihan praktisnya di [Lab 11: Hardening dan Uji Akses SSH](/system-administration/054-lab-11-harden-ssh).

## Checklist

- [ ] `sudo sshd -T` diperiksa untuk melihat nilai efektif sebelum mengubah konfigurasi.
- [ ] Perubahan ditulis di drop-in `/etc/ssh/sshd_config.d/*.conf`, bukan langsung ke `sshd_config`.
- [ ] Kunci publik sudah terbukti bekerja sebelum `PasswordAuthentication no` diaktifkan.
- [ ] `sudo sshd -t` lolos dan sesi baru berhasil login sebelum sesi lama ditutup.

Pelajaran terkait: [Lab 11: Hardening dan Uji Akses SSH](/system-administration/054-lab-11-harden-ssh) dan [SSH Agent dan Port Forwarding](/system-administration/052-ssh-agent-dan-port-forwarding).
