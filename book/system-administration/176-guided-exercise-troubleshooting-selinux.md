# Guided Exercise: Troubleshooting SELinux

Latihan ini terdiri dari dua kasus. Pertama, halaman dari direktori nonstandar ditolak dan jejaknya dilacak lewat `sealert`. Kedua, httpd gagal bind pada port `8090` sampai port itu diberi type yang tepat. Keduanya memakai AVC sebagai bukti, bukan dengan menurunkan mode SELinux.

Di lingkungan kelas RH134, jalankan `lab start selinux-issues` untuk menyiapkan sistem dan `lab finish selinux-issues` saat selesai. Di VM mandiri, reproduksi kedua kasus dilakukan dengan perintah di bawah.

## Tujuan dan persiapan

Gunakan VM lab RHEL 9 dengan snapshot. Pastikan SELinux enforcing, httpd terpasang, dan port `8090` belum dipakai:

```bash
getenforce
rpm -q httpd >/dev/null || sudo dnf install -y httpd
sudo systemctl enable --now httpd
sudo ss -tlnp | grep -w 8090 || echo "port 8090 bebas"
```

Jika `8090` terpakai, pilih port lain dan sesuaikan seluruh perintah. Pasang `setroubleshoot-server` bila `sealert` belum tersedia.

## Bagian A: Melacak penolakan file lewat sealert

### Langkah 1: Reproduksi kegagalan

Siapkan halaman di direktori luar standar dan arahkan httpd ke sana:

```bash
sudo mkdir -p /custom
echo "uji sealert" | sudo tee /custom/index.html > /dev/null
sudo tee /etc/httpd/conf.d/custom.conf > /dev/null <<'EOF'
Alias /custom /custom
<Directory /custom>
    Require all granted
</Directory>
EOF
sudo apachectl configtest
sudo systemctl restart httpd
curl -s -o /dev/null -w "%{http_code}\n" http://localhost/custom/index.html
```

Kode `403` mengonfirmasi penolakan.

### Langkah 2: Temukan saran sealert di log

`less /var/log/messages`, tekan `/`, cari `sealert`, lalu tekan `n` sampai mencapai kejadian terakhir. Tekan `q` untuk keluar. Salin perintah yang disarankan:

```bash
sudo less /var/log/messages
```

```text
SELinux is preventing /usr/sbin/httpd from getattr access on the file /custom/index.html. For complete SELinux messages run: sealert -l 9a96294a-239b-4568-8f1e-9f35b5fb472b
```

Jalankan perintah itu, lalu perhatikan source context, target objects, policy type, dan enforcing mode:

```bash
sudo sealert -l 9a96294a-239b-4568-8f1e-9f35b5fb472b
sudo ls -ldZ /var/www/html
```

```text
Source Context                system_u:system_r:httpd_t:s0
Target Context                unconfined_u:object_r:default_t:s0
Target Objects                /custom/index.html [ file ]
Enforcing Mode                Enforcing
drwxr-xr-x. 2 root root system_u:object_r:httpd_sys_content_t:s0 /var/www/html
```

Laporan menyarankan `semanage fcontext -a -t FILE_TYPE '/custom/index.html'`. Bandingkan dengan direktori bawaan httpd: type yang tepat adalah `httpd_sys_content_t`, bukan menebak dari daftar panjang FILE_TYPE. Bagian `Raw Audit Messages` berasal dari `audit.log` dan bisa diperiksa ulang:

```bash
sudo ausearch -m AVC -ts recent
```

### Langkah 3: Perbaiki label dan verifikasi

```bash
sudo semanage fcontext -a -t httpd_sys_content_t '/custom(/.*)?'
sudo restorecon -Rv /custom
curl -s -o /dev/null -w "%{http_code}\n" http://localhost/custom/index.html
curl -s http://localhost/custom/index.html
```

Hasil yang diharapkan: `200` dan isi `uji sealert`, dengan `getenforce` tetap `Enforcing`.

## Bagian B: Kasus port 8090

### Langkah 4: Reproduksi kegagalan bind

```bash
echo "uji port selinux" > /tmp/selinux-port-test.html
sudo mv /tmp/selinux-port-test.html /var/www/html/
sudo restorecon -v /var/www/html/selinux-port-test.html
sudo tee /etc/httpd/conf.d/port8090.conf > /dev/null <<'EOF'
Listen 8090
<VirtualHost *:8090>
    DocumentRoot "/var/www/html"
</VirtualHost>
EOF
sudo apachectl configtest
sudo systemctl restart httpd
sudo journalctl -u httpd -n 10 --no-pager
```

Log menunjukkan kegagalan `Permission denied` saat bind ke port `8090`.

### Langkah 5: Kumpulkan bukti AVC port

```bash
sudo ausearch -m avc -ts recent | grep -E 'comm="httpd".*name_bind' | tail -n 1
sudo semanage port -l | grep -w 8090
```

```text
avc: denied { name_bind } for comm="httpd" src=8090 tcontext=system_u:object_r:unreserved_port_t:s0 tclass=tcp_socket permissive=0
```

Keluaran `grep -w 8090` yang kosong berarti port belum berlabel. Jangan menjawabnya dengan `setenforce 0`.

### Langkah 6: Labeli port dan jalankan ulang

```bash
sudo semanage port -a -t http_port_t -p tcp 8090
sudo semanage port -l | grep -w 8090
sudo systemctl restart httpd
sudo systemctl is-active httpd
sudo ss -Ztlnp | grep 8090
```

```text
http_port_t                    tcp      8090, 80, 81, 443
active
LISTEN 0 511 0.0.0.0:8090 0.0.0.0:* users:(("httpd",pid=3120,fd=4)) "system_u:system_r:httpd_t:s0"
```

Bila `8090` sebelumnya sudah tampil dengan type lain, gunakan `-m` untuk mengubah type itu.

### Langkah 7: Verifikasi akses

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:8090/selinux-port-test.html
getenforce
sudo ausearch -m avc -ts recent | grep 8090 | tail -n 2
```

Hasil: `200`, `Enforcing`, tanpa AVC baru setelah restart. AVC lama boleh diabaikan setelah timestamp dicek.

## Kriteria verifikasi

- Laporan `sealert` menunjukkan `httpd_t` terhadap `default_t` pada direktori `/custom`.
- Aturan fcontext untuk `/custom(/.*)?` terdaftar dengan type `httpd_sys_content_t`.
- AVC `name_bind` menunjuk target `unreserved_port_t`.
- `semanage port -l | grep -w 8090` menampilkan `http_port_t`.
- httpd `active`, `ss -Ztlnp` menunjukkan `httpd_t` di port `8090`, dan `curl` mengembalikan `200`.
- SELinux tetap enforcing di akhir latihan.

## Pembersihan dan pemulihan

Hapus konfigurasi, aturan, dan berkas dari dua kasus:

```bash
sudo rm -f /etc/httpd/conf.d/custom.conf /etc/httpd/conf.d/port8090.conf
sudo rm -rf /custom
sudo systemctl restart httpd
sudo semanage fcontext -d -t httpd_sys_content_t '/custom(/.*)?'
sudo semanage port -d -t http_port_t -p tcp 8090
sudo rm -f /var/www/html/selinux-port-test.html
sudo semanage port -l | grep -w 8090 || true
sudo ss -Ztlnp | grep -w 8090 || true
getenforce
```

Kedua `grep` seharusnya kosong. Jika httpd baru dipasang untuk latihan ini, hentikan dengan `sudo systemctl disable --now httpd`. Bila ragu, kembalikan VM ke snapshot.

Pelajaran terkait: [Menyelidiki dan Menyelesaikan Masalah SELinux](/system-administration/175-menyelidiki-dan-menyelesaikan-masalah-selinux), [Mengontrol Context File SELinux](/system-administration/171-mengontrol-context-file-selinux), dan [Lab: Mengelola Keamanan SELinux](/system-administration/177-lab-mengelola-keamanan-selinux).
