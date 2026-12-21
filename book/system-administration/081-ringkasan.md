# Ringkasan

Bab ini menutup rangkaian administrasi SSH di RHEL 9, mulai dari koneksi pertama sampai pengamanan server. Protokol SSH diimplementasikan oleh layanan `sshd`, sedangkan `ssh` di sisi klien membuka koneksi terenkripsi ke mesin lain. Identitas server disimpan sebagai host key di `/etc/ssh/`; klien mencatat hostname dan fingerprint-nya di `~/.ssh/known_hosts`, sedangkan catatan sistem elders tersimpan di `/etc/ssh/ssh_known_hosts`. Bila fingerprint berubah, klien menolak koneksi karena tidak bisa memastikan bahwa itu masih server yang sama.

Ada dua cara autentikasi: password dan kunci. `ssh-keygen` membuat pasangan kunci, lalu `ssh-copy-id` mengirim public key ke akun tujuan di server jauh. Keduanya didukung oleh SSH, tetapi kunci lebih aman dan lebih nyaman untuk otomatisasi. Private key tetap di klien, public key ditempatkan di `~/.ssh/authorized_keys` server, dan izin yang ketat pada kedua berkas menjadi bagian dari pengamanan. `ssh-agent` bersama `ssh-add` menyimpan kunci yang sudah didekripsi selama sesi, sementara `~/.ssh/config` merapikan alias, `IdentityFile`, `IdentitiesOnly`, dan `ProxyJump`.

Konfigurasi lanjutan berada di `/etc/ssh/sshd_config` dan di drop-in `/etc/ssh/sshd_config.d/*.conf`. Direktif pertama yang terbacalah yang berlaku, maka periksa hasil gabungannya dengan `sudo sshd -T`, tulis perubahan di berkas drop-in, validasi sintaks dengan `sudo sshd -t`, lalu terapkan dengan `sudo systemctl reload sshd`. Baris yang dikomentari menunjukkan nilai default, bukan pengaturan yang tidak aktif. Praktik yang disarankan adalah mematikan login jarak jauh sebagai root dan mewajibkan autentikasi kunci, bukan password. Sisakan selalu sesi kedua dan jangan menutup sesi lama sebelum login baru terbukti berhasil.

## Checklist

- [ ] Anda dapat memverifikasi host key, memakai alias SSH, dan mengetahui letak `known_hosts` serta `ssh_known_hosts`.
- [ ] Anda dapat membuat, memasang, dan menguji autentikasi kunci dengan `ssh-keygen` dan `ssh-copy-id`.
- [ ] Anda dapat mengelola `ssh-agent` dan izin berkas SSH.
- [ ] Anda dapat menulis drop-in, memvalidasi, dan me-reload `sshd` dengan aman.
- [ ] Anda dapat mematikan login root dan password serta membatasi grup yang diizinkan masuk.

Pelajaran terkait: [Mengakses Command Line Jarak Jauh dengan SSH](/system-administration/074-mengakses-command-line-jarak-jauh-dengan-ssh), [Mengonfigurasi Autentikasi SSH Berbasis Key](/system-administration/076-mengonfigurasi-autentikasi-ssh-berbasis-key), dan [Menyesuaikan Konfigurasi Layanan OpenSSH](/system-administration/078-menyesuaikan-konfigurasi-layanan-openssh).
