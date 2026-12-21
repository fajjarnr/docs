# Guided Exercise 22: Memperbaiki Konteks dan Boolean

Latihan ini melatih alur diagnosis SELinux yang aman: menghasilkan penolakan, membaca AVC, lalu memperbaiki dengan perubahan paling sempit. Semua langkah dilakukan di VM lab dengan snapshot. Jangan menjalankannya di server produksi.

## Tujuan

Setelah latihan, Anda dapat:

- Menunjukkan perbedaan penolakan karena context file dan karena boolean.
- Membaca pesan AVC dengan `ausearch` dan `sealert`.
- Memperbaiki context dengan `restorecon` dan mengaktifkan boolean dengan `setsebool -P`.

## Persiapan

Pastikan SELinux dalam mode enforcing dan httpd terpasang:

```bash
getenforce
sudo dnf install httpd
sudo systemctl enable --now httpd
```

Ganti `student` pada contoh dengan nama user lab Anda. Buat direktori konten di home dan satu halaman uji:

```bash
mkdir -p /home/student/public_html
echo "Halaman dari home" | sudo tee /home/student/public_html/index.html
sudo chmod 755 /home/student /home/student/public_html
sudo chmod 644 /home/student/public_html/index.html
```

Tambahkan konfigurasi site sementara, lalu restart httpd:

```bash
sudo tee /etc/httpd/conf.d/home-site.conf > /dev/null <<'EOF'
Alias /web /home/student/public_html
<Directory /home/student/public_html>
    Require all granted
</Directory>
EOF
sudo systemctl restart httpd
```

## Langkah

Dasar mode, context, dan perintah `sealert` ada di [Mode dan Context SELinux](/system-administration/105-selinux-mode-dan-context) dan [Policy, Boolean, dan Troubleshooting SELinux](/system-administration/106-selinux-policy-dan-troubleshooting). Jangan mengganti enforcing menjadi permissive selama latihan.

> [!TIP]
> Ambil snapshot VM sebelum mulai dan simpan output AVC sebelum memperbaiki. Bukti sebelum dan sesudah memudahkan penilaian.

1. Uji akses ke halaman di home:

   ```bash
   curl -s -o /dev/null -w "%{http_code}\n" http://localhost/web/
   ```

   Kode yang muncul adalah `403`. Periksa boolean yang mengizinkan httpd membaca direktori home:

   ```bash
   getsebool httpd_enable_homedirs
   ```

2. Baca penolakannya sebelum mengubah apa pun:

   ```bash
   sudo ausearch -m avc -ts recent | grep httpd
   sudo sealert -a /var/log/audit/audit.log | less
   ```

   Anda akan melihat sumber `httpd_t` dan target bertipe `user_home_t`. Ini penolakan karena boolean, bukan context file yang salah.

3. Aktifkan boolean yang tepat secara permanen:

   ```bash
   sudo setsebool -P httpd_enable_homedirs on
   curl -s -o /dev/null -w "%{http_code}\n" http://localhost/web/
   ```

   Kode berubah menjadi `200`.

4. Sekarang buat penolakan kedua karena context. Siapkan file di `/tmp`, lalu pindahkan ke `/var/www/html`:

   ```bash
   echo "Halaman hello" > /tmp/hello.html
   sudo mv /tmp/hello.html /var/www/html/hello.html
   ls -Z /var/www/html/hello.html
   curl -s -o /dev/null -w "%{http_code}\n" http://localhost/hello.html
   ```

   File masih berlabel `user_tmp_t` karena `mv` mempertahankan context. Kode yang muncul `403`.

5. Baca AVC baru, lalu perbaiki dengan mengembalikan label default:

   ```bash
   sudo ausearch -m avc -ts recent | grep httpd
   sudo restorecon -Rv /var/www/html/hello.html
   ls -Z /var/www/html/hello.html
   curl -s -o /dev/null -w "%{http_code}\n" http://localhost/hello.html
   ```

   Label kembali `httpd_sys_content_t` dan kode menjadi `200`.

Contoh output (nilai dapat berbeda):

```text
$ ls -Z /var/www/html/hello.html
unconfined_u:object_r:user_tmp_t:s0 /var/www/html/hello.html
$ sudo restorecon -Rv /var/www/html/hello.html
Relabeled /var/www/html/hello.html from unconfined_u:object_r:user_tmp_t:s0 to unconfined_u:object_r:httpd_sys_content_t:s0
$ curl -s -o /dev/null -w "%{http_code}\n" http://localhost/hello.html
200
```

## Verifikasi

Pastikan kedua halaman dapat diakses, SELinux tetap enforcing, dan tidak ada AVC baru setelah perbaikan:

```bash
getenforce
curl -s http://localhost/web/
curl -s http://localhost/hello.html
sudo ausearch -m avc -ts recent | tail -5
```

Jika AVC terakhir masih muncul, periksa timestamp-nya. Kejadian setelah perbaikan menunjukkan masih ada masalah lain.

## Pemecahan masalah

- `403` pada halaman home: pastikan direktori home dan `public_html` dapat ditelusuri user `apache`, dan file dapat dibaca.
- `sealert` tidak ada: pasang `setroubleshoot-server`, lalu ulangi permintaan yang gagal.
- Konfigurasi tidak terbaca: periksa `sudo apachectl configtest` dan `sudo journalctl -u httpd -n 30`.
- Setelah latihan, hapus `/etc/httpd/conf.d/home-site.conf`, `/var/www/html/hello.html`, dan matikan kembali boolean jika tidak diperlukan: `sudo setsebool -P httpd_enable_homedirs off`.

Pelajaran terkait: [Policy, Boolean, dan Troubleshooting SELinux](/system-administration/106-selinux-policy-dan-troubleshooting), [Merancang Kebijakan SELinux untuk Layanan](/system-administration/107-kebijakan-selinux-layanan), dan [Lab 22: Menjalankan Layanan di Port Nonstandar](/system-administration/109-lab-22-layanan-selinux).
