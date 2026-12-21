# Lab 22: Menjalankan Layanan di Port Nonstandar

Skenario lab ini meniru permintaan tim aplikasi: menyajikan situs statis di port 8088 dengan direktori konten di luar `/var/www/html`. Anda harus membuat layanan berjalan, hanya membuka izin yang diperlukan, dan memastikan konfigurasi bertahan setelah reboot.

## Tujuan dan lingkungan

Gunakan VM RHEL 9 lab dengan snapshot sebelum mulai. Jangan kerjakan di server produksi. Anda memerlukan hak `sudo`, akses konsol VM, dan jika memungkinkan satu mesin lain untuk menguji akses jaringan. Jangan mengubah port SSH default.

Kriteria yang harus dipenuhi:

- httpd melayani konten dari `/srv/site22` pada port 8088.
- SELinux tetap enforcing tanpa mematikan perlindungan untuk seluruh sistem.
- Port 8088 terbuka di firewalld, tetapi tidak ada aturan tambahan yang tidak perlu.
- Konfigurasi SELinux, httpd, dan firewall bertahan setelah reboot.

## Tugas

1. Periksa kondisi awal: apakah httpd sudah terpasang, port 8088 sudah dilabeli, dan apakah ada proses lain yang memakai port tersebut.

2. Buat `/srv/site22` berisi `index.html` dan satu file aset, misalnya CSS. Pastikan file dapat dibaca user layanan dan direktori dapat ditelusuri.

3. Konfigurasikan httpd agar mendengarkan port 8088 dan menyajikan `/srv/site22` sebagai dokumen utama, tanpa mengganggu port 80 yang sudah ada. Tambahkan konfigurasi di `/etc/httpd/conf.d/`, uji sintaks, lalu restart layanan.

4. Atur SELinux:
   - Daftarkan label konten yang sesuai untuk `/srv/site22` agar `restorecon` dapat mengembalikannya.
   - Izinkan httpd memakai port 8088.
   - Jangan memakai `chcon` sebagai perbaikan akhir dan jangan mengubah mode menjadi permissive.

   Aturan permanen dan label port dijelaskan di [Merancang Kebijakan SELinux untuk Layanan](/system-administration/107-kebijakan-selinux-layanan). Jika akses masih ditolak, baca AVC seperti di [Policy, Boolean, dan Troubleshooting SELinux](/system-administration/106-selinux-policy-dan-troubleshooting).

5. Atur firewalld agar port 8088 dapat diakses dari jaringan lab. Ganti permanen dan muat ulang, lalu tampilkan aturan aktif.

6. Uji dari mesin itu sendiri dan dari mesin lain bila tersedia. Periksa juga log httpd dan audit bila permintaan gagal.

7. Reboot VM, lalu buktikan layanan, label, port, dan aturan firewall masih aktif. Jangan lupa cek akses setelah reboot.

> [!WARNING]
> Jangan mengubah port SSH default atau mematikan SELinux untuk mempermudah lab. Uji konfigurasi di VM bersnapshot dan buka hanya port yang diminta.

## Kriteria verifikasi

Tunjukkan bukti berikut saat menutup lab:

```bash
getenforce
systemctl is-enabled httpd
sudo ss -Ztlnp | grep 8088
ls -Z /srv/site22
sudo semanage fcontext -l | grep site22
sudo semanage port -l | grep 8088
sudo firewall-cmd --list-all
curl -I http://localhost:8088/
```

Contoh output (nilai dapat berbeda):

```text
$ getenforce
Enforcing
$ sudo ss -Ztlnp | grep 8088
LISTEN 0 511 0.0.0.0:8088 0.0.0.0:* users:(("httpd",pid=2310,fd=4)) "system_u:system_r:httpd_t:s0"
$ curl -I http://localhost:8088/
HTTP/1.1 200 OK
Server: Apache/2.4.57 (Red Hat Enterprise Linux)
```

`curl -I` harus mengembalikan `200 OK`. Label harus kembali ke tipe yang Anda daftarkan setelah `restorecon`, dan aturan firewall harus muncul tanpa flag sementara. Jika akses dari host lain gagal, bedakan masalah firewall, binding alamat, dan SELinux dengan menguji dari localhost lebih dulu.

## Pembersihan

Setelah dinilai, kembalikan VM ke snapshot atau bersihkan perubahan:

- Hapus file konfigurasi di `/etc/httpd/conf.d/` lalu restart httpd.
- Hapus aturan `semanage fcontext` dan `semanage port` yang Anda tambahkan.
- Hapus aturan firewall 8088 dan muat ulang firewalld.
- Hapus `/srv/site22` jika tidak diperlukan.

Catat perintah yang Anda pakai dan pesan AVC yang muncul di log. Jika ada langkah yang membuat httpd gagal start, periksa `apachectl configtest` dan `journalctl -u httpd` sebelum reboot.

Pelajaran terkait: [Mode dan Context SELinux](/system-administration/105-selinux-mode-dan-context), [Merancang Kebijakan SELinux untuk Layanan](/system-administration/107-kebijakan-selinux-layanan), dan [Guided Exercise 22: Memperbaiki Konteks dan Boolean](/system-administration/108-guided-exercise-22-selinux).
