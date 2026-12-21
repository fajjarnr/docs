# Ringkasan

Bab ini membahas administrasi SSH di RHEL 9, dari koneksi pertama sampai hardening. OpenSSH menyediakan klien `ssh` dan server `sshd` dengan host key di `/etc/ssh/` untuk membuktikan identitas server. Klien menyimpan fingerprint di `~/.ssh/known_hosts` dan menolak koneksi bila fingerprint berubah.

Autentikasi berbasis key memakai pasangan Ed25519: private key tetap di klien dengan izin `600`, public key dipasang di `~/.ssh/authorized_keys` server dengan izin yang sama. `ssh-agent` dan `ssh-add` menyimpan kunci yang sudah didekripsi selama sesi, sedangkan `~/.ssh/config` merapikan alias, `IdentityFile`, `IdentitiesOnly`, dan `ProxyJump`.

Konfigurasi server berada di `/etc/ssh/sshd_config` dan drop-in `/etc/ssh/sshd_config.d/*.conf`. Direktif pertama yang muncul yang berlaku, jadi periksa dengan `sudo sshd -T`, tulis perubahan di drop-in, validasi dengan `sudo sshd -t`, lalu terapkan dengan `sudo systemctl reload sshd`. Selalu sisakan sesi kedua dan jangan menutup sesi lama sebelum login baru terbukti berhasil.

## Checklist

- [ ] Anda dapat memverifikasi host key dan memakai alias SSH.
- [ ] Anda dapat membuat, memasang, dan menguji autentikasi kunci Ed25519.
- [ ] Anda dapat mengelola `ssh-agent` dan izin file SSH.
- [ ] Anda dapat menulis drop-in, memvalidasi, dan me-reload `sshd` dengan aman.
- [ ] Anda dapat membatasi login root, password, dan grup yang boleh masuk.

Pelajaran terkait: [Mengakses Command Line Jarak Jauh dengan SSH](/system-administration/074-mengakses-command-line-jarak-jauh-dengan-ssh), [Mengonfigurasi Autentikasi SSH Berbasis Key](/system-administration/076-mengonfigurasi-autentikasi-ssh-berbasis-key), dan [Menyesuaikan Konfigurasi Layanan OpenSSH](/system-administration/078-menyesuaikan-konfigurasi-layanan-openssh).
