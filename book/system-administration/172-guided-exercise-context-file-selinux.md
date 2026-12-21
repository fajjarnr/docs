# Guided Exercise: Context File SELinux

Lokasi konten web yang tidak standar tetap bisa disajikan httpd tanpa menurunkan mode SELinux. Yang dibutuhkan hanyalah aturan fcontext yang menyatakan direktori itu memang konten web, lalu penerapan aturan dengan `restorecon`. Latihan ini juga menampilkan AVC sebagai bukti sebelum dan sesudah perbaikan.

Di lingkungan kelas RH134, jalankan `lab start selinux-filecontexts` untuk menyiapkan sistem dan `lab finish selinux-filecontexts` di akhir latihan. Di VM mandiri, siapkan httpd dan direktori uji seperti langkah di bawah.

## Tujuan dan persiapan

Anda akan memakai `semanage fcontext`, `restorecon`, `systemctl status`, `ausearch`, dan `curl` di VM RHEL 9 bersnapshot. Pastikan SELinux enforcing dan httpd tersedia:

```bash
getenforce
rpm -q httpd >/dev/null || sudo dnf install -y httpd
sudo systemctl enable --now httpd
systemctl status httpd --no-pager | head -n 8
```

Periksa bahwa status layanan `active (running)` dan mode masih `Enforcing` sebelum melanjutkan.

## Langkah 1: Siapkan konten di lokasi nonstandar

Buat direktori beserta halaman uji, lalu arahkan httpd ke sana. Cara termudah adalah menambahkan `Alias` di berkas konfigurasi, atau mengganti dua kemunculan `/var/www/html` menjadi direktori baru di `/etc/httpd/conf/httpd.conf` agar `DocumentRoot` dan blok `Directory` sama-sama berubah:

```bash
sudo mkdir -p /webapp
echo "Halaman webapp" | sudo tee /webapp/index.html > /dev/null
sudo chmod 755 /webapp
sudo chmod 644 /webapp/index.html
sudo tee /etc/httpd/conf.d/webapp.conf > /dev/null <<'EOF'
Alias /app /webapp
<Directory /webapp>
    Require all granted
</Directory>
EOF
sudo apachectl configtest
sudo systemctl restart httpd
ls -Zd /webapp
ls -Z /webapp/index.html
```

```text
unconfined_u:object_r:default_t:s0 /webapp
unconfined_u:object_r:default_t:s0 index.html
```

Direktori di luar `/var/www` mewarisi `default_t` dari `/`, sehingga httpd tidak diizinkan membacanya.

## Langkah 2: Buktikan penolakan dan baca AVC

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://localhost/app/
sudo ausearch -m avc -ts recent | grep -E 'comm="httpd".*webapp' | tail -n 1
```

```text
403
type=AVC msg=audit(...): avc: denied { read } for pid=2411 comm="httpd" name="index.html" ... tcontext=unconfined_u:object_r:default_t:s0 tclass=file permissive=0
```

Target `default_t` menunjukkan file belum berlabel konten web. Jangan menurunkan mode SELinux untuk mengatasi ini.

## Langkah 3: Daftarkan aturan dan terapkan

Daftarkan aturan permanen untuk direktori beserta seluruh isinya, lalu relabel:

```bash
sudo semanage fcontext -a -t httpd_sys_content_t "/webapp(/.*)?"
sudo semanage fcontext -l | grep webapp
sudo restorecon -Rv /webapp
ls -Z /webapp/index.html
```

```text
/webapp(/.*)?                                 all files          system_u:object_r:httpd_sys_content_t:s0
Relabeled /webapp from unconfined_u:object_r:default_t:s0 to unconfined_u:object_r:httpd_sys_content_t:s0
Relabeled /webapp/index.html from unconfined_u:object_r:default_t:s0 to unconfined_u:object_r:httpd_sys_content_t:s0
```

Perhatikan bahwa `restorecon` mengubah label direktori sekaligus file di dalamnya. `semanage fcontext -a` hanya menambah aturan dan tidak menyentuh file yang sudah ada.

## Langkah 4: Verifikasi akses

```bash
getenforce
curl -s -o /dev/null -w "%{http_code}\n" http://localhost/app/
curl -s http://localhost/app/
sudo ausearch -m avc -ts recent | grep -E 'comm="httpd".*webapp' | tail -n 1
```

Hasil yang diharapkan: `Enforcing`, kode `200`, dan isi `Halaman webapp`. AVC lama masih muncul bila waktu pencarian mencakupnya; periksa timestamp sebelum menyimpulkan ada penolakan baru.

## Kriteria verifikasi

- AVC menunjukkan target `default_t` sebelum perbaikan.
- `semanage fcontext -l | grep webapp` menampilkan aturan dengan type `httpd_sys_content_t`.
- Label `/webapp` dan `/webapp/index.html` setelah `restorecon` adalah `httpd_sys_content_t`.
- `curl` menghasilkan `200` dan `getenforce` tetap `Enforcing`.
- Tidak ada AVC baru dengan timestamp setelah perbaikan.

## Pembersihan dan pemulihan

Hapus konfigurasi, aturan fcontext, dan direktori latihan:

```bash
sudo rm -f /etc/httpd/conf.d/webapp.conf
sudo systemctl restart httpd
sudo semanage fcontext -d -t httpd_sys_content_t "/webapp(/.*)?"
sudo rm -rf /webapp
sudo semanage fcontext -l | grep webapp
getenforce
```

`grep` terakhir seharusnya kosong. Jika httpd baru dipasang untuk latihan ini, hentikan dengan `sudo systemctl disable --now httpd`. Bila konfigurasi httpd gagal, periksa `sudo apachectl configtest` dan `sudo journalctl -u httpd -n 30`.

> [!WARNING]
> `rm -rf /webapp` menghapus seluruh isi direktori. Jalankan hanya untuk direktori latihan ini.

Pelajaran terkait: [Mengontrol Context File SELinux](/system-administration/171-mengontrol-context-file-selinux), [Menyesuaikan Kebijakan SELinux dengan Boolean](/system-administration/173-menyesuaikan-kebijakan-selinux-dengan-boolean), dan [Lab: Mengelola Keamanan SELinux](/system-administration/177-lab-mengelola-keamanan-selinux).
