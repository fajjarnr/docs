# Guided Exercise: Troubleshooting SELinux

Layanan httpd gagal start setelah didaftarkan di port `8090`. Anda akan membaca log dan AVC, lalu memperbaiki label port tanpa menonaktifkan SELinux.

## Tujuan dan persiapan

Gunakan VM lab RHEL 9 dengan snapshot. Pastikan SELinux enforcing, httpd terpasang, dan port `8090` belum dipakai:

```bash
getenforce
rpm -q httpd >/dev/null || sudo dnf install -y httpd
sudo systemctl enable --now httpd
sudo ss -tlnp | grep -w 8090 || echo "port 8090 bebas"
```

Jika `8090` terpakai, pilih port lain dan sesuaikan perintah.

## Langkah 1: Reproduksi kegagalan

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

Log menunjukkan `Permission denied` saat bind ke port `8090`.

## Langkah 2: Kumpulkan bukti AVC

```bash
sudo ausearch -m avc -ts recent | grep -E 'comm="httpd".*name_bind' | tail -n 1
sudo semanage port -l | grep -w 8090
```

Contoh output (nilai dapat berbeda):

```text
avc: denied { name_bind } for comm="httpd" src=8090 tcontext=system_u:object_r:unreserved_port_t:s0 tclass=tcp_socket permissive=0
```

`grep -w 8090` kosong berarti port belum berlabel; jangan pakai `setenforce 0`.

## Langkah 3: Labeli port dan jalankan kembali

```bash
sudo semanage port -a -t http_port_t -p tcp 8090
sudo semanage port -l | grep -w 8090
sudo systemctl restart httpd
sudo systemctl is-active httpd
sudo ss -Ztlnp | grep 8090
```

Contoh output (nilai dapat berbeda):

```text
http_port_t                    tcp      8090, 80, 81, 443
active
LISTEN 0 511 0.0.0.0:8090 0.0.0.0:* users:(("httpd",pid=3120,fd=4)) "system_u:system_r:httpd_t:s0"
```

Jika `8090` sebelumnya sudah tampil dengan type lain, pakai `-m` untuk mengubah type tersebut.

## Langkah 4: Verifikasi akses

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:8090/selinux-port-test.html
getenforce
sudo ausearch -m avc -ts recent | grep 8090 | tail -n 2
```

Hasil: `200`, `Enforcing`, tanpa AVC baru setelah restart; AVC lama dapat diabaikan setelah cek timestamp.

## Kriteria verifikasi

- Log httpd menunjukkan kegagalan bind pada port `8090`.
- AVC `name_bind` menunjuk target `unreserved_port_t`.
- `semanage port -l | grep -w 8090` menampilkan `http_port_t`.
- httpd `active`, `ss -Ztlnp` menunjukkan `httpd_t` di port `8090`, curl mengembalikan `200`, dan SELinux tetap enforcing.

## Pembersihan dan pemulihan

```bash
sudo rm -f /etc/httpd/conf.d/port8090.conf /var/www/html/selinux-port-test.html
sudo systemctl restart httpd
sudo semanage port -d -t http_port_t -p tcp 8090
sudo semanage port -l | grep -w 8090
sudo ss -Ztlnp | grep -w 8090
getenforce
```

Kedua `grep` seharusnya kosong. Jika httpd baru dipasang untuk latihan ini, hentikan dengan `sudo systemctl disable --now httpd`. Jika ragu, kembalikan VM ke snapshot.

Pelajaran terkait: [Menyelidiki dan Menyelesaikan Masalah SELinux](/system-administration/175-menyelidiki-dan-menyelesaikan-masalah-selinux), [Mengontrol Context File SELinux](/system-administration/171-mengontrol-context-file-selinux), dan [Lab: Mengelola Keamanan SELinux](/system-administration/177-lab-mengelola-keamanan-selinux).
