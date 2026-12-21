# Guided Exercise: Label Port SELinux

Anda akan mengonfigurasi httpd agar mendengarkan di port 8080, mengamati penolakan SELinux, lalu memperbaikinya dengan label port yang tepat. Latihan ini membuktikan bahwa membuka port di firewall tidak cukup tanpa label SELinux.

## Tujuan dan persiapan

Siapkan VM RHEL 9 dengan snapshot, paket httpd, dan `policycoreutils-python-utils`. Pastikan SELinux enforcing dan port 8080 belum dipakai layanan lain:

```bash
getenforce
sudo dnf install -y httpd policycoreutils-python-utils
sudo ss -tlnp | grep -w 8080 || echo "port 8080 bebas"
sudo semanage port -l | grep -w 8080
```

Keluaran terakhir harus menunjukkan `http_cache_port_t` untuk TCP 8080. Perhatikan bahwa `http_port_t` yang dibutuhkan httpd tidak memuat 8080.

## Langkah 1: Konfigurasi httpd di port 8080

Buat halaman uji di `/var/www/html`, tambahkan file konfigurasi drop-in, lalu restart httpd:

```bash
echo "uji port 8080" | sudo tee /var/www/html/port8080.html
sudo restorecon -v /var/www/html/port8080.html
sudo tee /etc/httpd/conf.d/8080.conf > /dev/null <<'EOF'
Listen 8080
EOF
sudo systemctl restart httpd
```

Perintah restart akan gagal, dan httpd tidak aktif. Periksa penyebabnya:

```bash
sudo systemctl status httpd --no-pager
sudo ausearch -m avc -ts recent | grep -i name_bind
```

AVC akan menyebut domain `httpd_t` mencoba bind ke port bertipe `http_cache_port_t`.

## Langkah 2: Ubah label port dan verifikasi

Karena 8080 sudah terdaftar dengan label lain, gunakan `-m`, bukan `-a`:

```bash
sudo semanage port -m -t http_port_t -p tcp 8080
sudo semanage port -l | grep http_port_t
sudo systemctl restart httpd
curl -sS -I --max-time 5 http://localhost:8080/port8080.html
sudo ss -Ztlnp | grep 8080
```

Contoh output (nilai dapat berbeda):

```text
$ sudo semanage port -l | grep http_port_t
http_port_t                    tcp      80, 81, 443, 488, 8008, 8009, 8080, 8443, 9000
$ sudo ss -Ztlnp | grep 8080
LISTEN 0 511 0.0.0.0:8080 0.0.0.0:* users:(("httpd",pid=2318,fd=4)) "system_u:system_r:httpd_t:s0"
```

## Langkah 3: Buktikan port terbuka dari klien

Jika klien berada di host lain, buka port 8080 di firewalld secara permanen lalu uji dengan `curl`. Untuk pengujian localhost, langkah firewall tidak diperlukan:

```bash
sudo firewall-cmd --permanent --add-port=8080/tcp
sudo firewall-cmd --reload
curl -sS -I --max-time 5 http://servera.lab.example.com:8080/port8080.html
```

## Kriteria verifikasi

- `systemctl is-active httpd` menampilkan `active`.
- `curl -I http://localhost:8080/port8080.html` mengembalikan `HTTP/1.1 200 OK`.
- `sudo ss -Ztlnp | grep 8080` menunjukkan proses `httpd` dengan konteks `httpd_t`.
- `sudo semanage port -l | grep http_port_t` memuat port 8080.
- `sudo ausearch -m avc -ts recent | grep name_bind` tidak menunjukkan penolakan baru setelah perubahan label.
- `getenforce` tetap menampilkan `Enforcing`.

## Pembersihan dan pemulihan

Kembalikan label port, hapus konfigurasi drop-in, lalu restart httpd:

```bash
sudo semanage port -m -t http_cache_port_t -p tcp 8080
sudo rm -f /etc/httpd/conf.d/8080.conf
sudo rm -f /var/www/html/port8080.html
sudo systemctl restart httpd
sudo firewall-cmd --permanent --remove-port=8080/tcp
sudo firewall-cmd --reload
sudo semanage port -l | grep -w 8080
sudo ss -Ztlnp | grep 8080 || echo "port 8080 tidak didengarkan"
```

Jika httpd hanya dipasang untuk latihan, hentikan dan nonaktifkan dengan `sudo systemctl disable --now httpd`. Anda juga dapat mengembalikan snapshot awal.

> [!WARNING]
> Jangan lupa mengembalikan label 8080 ke `http_cache_port_t` setelah latihan. Membiarkannya sebagai `http_port_t` membuat kebijakan port menyimpang dari default dan dapat membingungkan latihan berikutnya.

Pelajaran terkait: [Mengontrol Label Port SELinux](/system-administration/207-mengontrol-label-port-selinux), [Mengelola Firewall Server](/system-administration/205-mengelola-firewall-server), dan [Lab: Mengelola Keamanan Jaringan](/system-administration/209-lab-mengelola-keamanan-jaringan).
