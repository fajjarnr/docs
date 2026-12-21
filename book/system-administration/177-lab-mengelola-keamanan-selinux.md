# Lab: Mengelola Keamanan SELinux

Tim aplikasi meminta situs statis disajikan di port `8088` dari `/srv/site`. Anda harus menjalankan layanan dengan SELinux enforcing, membuka hanya izin yang diperlukan, dan memastikan konfigurasi bertahan setelah reboot.

## Tujuan

- Menyajikan `/srv/site` melalui httpd pada TCP `8088`.
- Mendaftarkan label file dan port secara permanen.
- Membuka port di firewalld dan membuktikan layanan bertahan setelah reboot.

## Persiapan

Gunakan VM RHEL 9 lab dengan snapshot, akses `sudo`, dan konsol; jangan kerjakan di server produksi. Pastikan SELinux enforcing, httpd tersedia, dan port `8088` bebas:

```bash
getenforce
rpm -q httpd >/dev/null || sudo dnf install -y httpd
sudo systemctl enable --now httpd
sudo ss -tlnp | grep -w 8088 || echo "port 8088 bebas"
systemctl is-active firewalld
```

Jika `firewalld` belum aktif, jalankan `sudo systemctl enable --now firewalld`.

## Langkah 1: Siapkan konten situs

```bash
sudo mkdir -p /srv/site
echo "Selamat datang di situs lab" | sudo tee /srv/site/index.html > /dev/null
echo "body { color: #1d1d1d; }" | sudo tee /srv/site/style.css > /dev/null
sudo chmod 755 /srv/site
```

Jangan memakai `chcon` sebagai perbaikan akhir.

## Langkah 2: Daftarkan label file dan port

```bash
sudo semanage fcontext -a -t httpd_sys_content_t "/srv/site(/.*)?"
sudo restorecon -Rv /srv/site
sudo semanage port -l | grep -w 8088
sudo semanage port -a -t http_port_t -p tcp 8088
sudo semanage port -l | grep -w 8088
```

Gunakan `-a` hanya jika `grep -w 8088` kosong; jika sudah ada dengan type lain, gunakan `-m`.

> [!NOTE]
> Di RHEL 9, TCP `8080` sudah berlabel `http_cache_port_t`. Bila memakai `8080`, gunakan `sudo semanage port -m -t http_port_t -p tcp 8080`; untuk mengembalikan label bawaannya, gunakan `-m -t http_cache_port_t -p tcp 8080`, bukan `-d`.

## Langkah 3: Konfigurasikan dan jalankan httpd

```bash
sudo tee /etc/httpd/conf.d/site8088.conf > /dev/null <<'EOF'
Listen 8088
<VirtualHost *:8088>
    DocumentRoot "/srv/site"
    ErrorLog "/var/log/httpd/site8088_error.log"
    CustomLog "/var/log/httpd/site8088_access.log" combined
</VirtualHost>
EOF
sudo apachectl configtest
sudo systemctl restart httpd
sudo systemctl is-active httpd
sudo ss -Ztlnp | grep 8088
```

Jika restart gagal, periksa `journalctl -u httpd` dan AVC sebelum mengubah mode SELinux.

## Langkah 4: Buka port di firewalld

```bash
sudo firewall-cmd --permanent --add-port=8088/tcp
sudo firewall-cmd --reload
sudo firewall-cmd --list-ports
```

Uji lokal, lalu dari mesin lain seperti `workstation.lab.example.com`:

```bash
curl -sI http://localhost:8088/ | head -n 1
curl -s http://localhost:8088/
curl -sI http://servera.lab.example.com:8088/ | head -n 1
```

Jika akses remote gagal, periksa firewall dan binding alamat.

## Langkah 5: Uji setelah reboot

Reboot VM lab, lalu verifikasi:

```bash
getenforce
systemctl is-active httpd
sudo ss -Ztlnp | grep 8088
ls -Z /srv/site/index.html
sudo semanage port -l | grep -w 8088
sudo firewall-cmd --list-ports
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:8088/
```

Hasil: `Enforcing`, `active`, label `httpd_sys_content_t`, `http_port_t`, aturan firewall tetap ada, kode `200`.

## Kriteria verifikasi

- `getenforce` `Enforcing`; label `/srv/site/index.html` `httpd_sys_content_t`.
- `sudo semanage port -l | grep -w 8088` menampilkan `http_port_t`.
- `sudo ss -Ztlnp | grep 8088` menunjukkan `httpd` dengan context `httpd_t`.
- `curl -I http://localhost:8088/` menghasilkan `200 OK`, dan `sudo firewall-cmd --list-ports` memuat `8088/tcp`.

## Pembersihan dan pemulihan

```bash
sudo rm -f /etc/httpd/conf.d/site8088.conf
sudo systemctl restart httpd
sudo semanage fcontext -d -t httpd_sys_content_t "/srv/site(/.*)?"
sudo semanage port -d -t http_port_t -p tcp 8088
sudo firewall-cmd --permanent --remove-port=8088/tcp
sudo firewall-cmd --reload
sudo rm -rf /srv/site
getenforce
```

Jika memakai `-m`, pulihkan type aslinya dengan `-m`, bukan `-d`. Hentikan httpd jika baru dipasang untuk lab. Pastikan tidak ada sisa port `8088`, lalu kembalikan VM dari snapshot bila perlu.

> [!WARNING]
> Jangan mematikan SELinux atau membuka seluruh rentang port. Semua perubahan hanya untuk VM bersnapshot.

Pelajaran terkait: [Mengubah Mode Enforcement SELinux](/system-administration/169-mengubah-mode-enforcement-selinux), [Mengontrol Context File SELinux](/system-administration/171-mengontrol-context-file-selinux), dan [Menyelidiki dan Menyelesaikan Masalah SELinux](/system-administration/175-menyelidiki-dan-menyelesaikan-masalah-selinux).
