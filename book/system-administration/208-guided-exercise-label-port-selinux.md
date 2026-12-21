# Guided Exercise: Label Port SELinux

Seorang administrator junior sudah menyiapkan aplikasi web di `servera` memakai port 82/TCP, namun isinya tetap tidak bisa dijangkau. Latihan ini mengajak Anda melacak sebab httpd gagal start, lalu memberi label yang tepat pada port dan mengizinkannya lewat firewall. Sebagai variasi di bagian akhir, port 8080 dipakai; port ini sudah memiliki label tersendiri.

## Tujuan dan persiapan

Siapkan VM RHEL 9 dengan snapshot, SELinux enforcing, akses `sudo`, serta paket `httpd`, `policycoreutils-python-utils`, dan `setroubleshoot-server`. Siapkan pula halaman dan konfigurasi httpd yang membuat layanan mencoba bind ke port 82:

```bash
getenforce
sudo dnf install -y httpd policycoreutils-python-utils setroubleshoot-server
echo "Hello" | sudo tee /var/www/html/index.html
sudo restorecon -v /var/www/html/index.html
sudo tee /etc/httpd/conf.d/port82.conf > /dev/null <<'EOF'
Listen 82
EOF
sudo ss -tlnp | grep -wE ':82|:8080' || echo "port uji masih bebas"
sudo semanage port -l | grep -wE '82|8080'
```

Port 8080 biasanya sudah terdaftar sebagai `http_cache_port_t`, sedangkan `http_port_t` yang dibutuhkan httpd tidak memuatnya. Port 82 belum terdaftar sama sekali.

## Langkah 1: Amati kegagalan httpd

Masuk ke `servera` sebagai `student`, lalu gunakan `sudo -i`. Coba mulai ulang layanan:

```bash
systemctl restart httpd.service
systemctl status -l httpd.service --no-pager
```

Restart gagal. Pesan kuncinya mirip dengan:

```text
(13)Permission denied: AH00072: make_sock: could not bind to address [::]:82
(13)Permission denied: AH00072: make_sock: could not bind to address 0.0.0.0:82
no listening sockets available, shutting down
AH00015: Unable to open logs
```

Periksa apakah SELinux yang menolak:

```bash
sudo sealert -a /var/log/audit/audit.log
```

Laporan menyebut SELinux mencegah `/usr/sbin/httpd` melakukan `name_bind` pada `tcp_socket port 82`. Plugin `bind_ports` menyarankan mengubah tipe port dengan tingkat keyakinan 99,5 persen dan mencantumkan pilihan seperti `http_cache_port_t`, `http_port_t`, `jboss_management_port_t`, `jboss_messaging_port_t`, `ntop_port_t`, dan `puppet_port_t`. Pesan AVC mentahnya menyerupai:

```text
type=AVC avc: denied { name_bind } for pid=28393 comm="httpd" src=82 scontext=system_u:system_r:httpd_t:s0 tcontext=system_u:object_r:reserved_port_t:s0 tclass=tcp_socket permissive=0
```

Artinya, proses `httpd_t` mencoba mengikat port yang masih bertipe `reserved_port_t`.

## Langkah 2: Beri label dan mulai ulang httpd

Tipe yang tepat untuk web server adalah `http_port_t`, karena tipe itu memuat port HTTP standar 80/TCP dan 443/TCP. Lihat daftarnya, tambahkan 82, lalu restart:

```bash
sudo semanage port -l | grep http
sudo semanage port -a -t http_port_t -p tcp 82
sudo semanage port -l -C
sudo systemctl restart httpd.service
sudo ss -Ztlnp | grep 82
```

```text
$ sudo semanage port -l | grep http
http_cache_port_t              tcp      8080, 8118, 8123, 10001-10010
http_cache_port_t              udp      3130
http_port_t                    tcp      80, 81, 443, 488, 8008, 8009, 8443, 9000
pegasus_http_port_t            tcp      5988
pegasus_https_port_t           tcp      5989
```

Dari `servera`, uji konten lokal:

```bash
curl http://servera.lab.example.com:82
```

Hasilnya `Hello` atau isi halaman uji yang disiapkan. Dari `workstation`, uji yang sama masih gagal dengan `No route to host`, karena firewall belum membuka port tersebut.

## Langkah 3: Buka port di firewall

Buka 82/TCP pada konfigurasi permanen zone default, lalu reload:

```bash
sudo firewall-cmd --get-default-zone
sudo firewall-cmd --permanent --add-port=82/tcp
sudo firewall-cmd --reload
sudo firewall-cmd --list-ports
```

Ulangi `curl http://servera.lab.example.com:82` dari `workstation`. Sekarang permintaan berhasil.

## Variasi: port yang sudah terdaftar

Untuk latihan port 8080, siapkan halaman uji dan file konfigurasi drop-in, lalu restart httpd. Karena 8080 sudah memiliki label `http_cache_port_t`, gunakan `-m`, bukan `-a`:

```bash
echo "uji port 8080" | sudo tee /var/www/html/port8080.html
sudo restorecon -v /var/www/html/port8080.html
sudo tee /etc/httpd/conf.d/8080.conf > /dev/null <<'EOF'
Listen 8080
EOF
sudo systemctl restart httpd
```

Jika belum dilabeli ulang, restart gagal dan AVC menyebut `httpd_t` mencoba bind ke `http_cache_port_t`. Perbaikannya:

```bash
sudo semanage port -m -t http_port_t -p tcp 8080
sudo semanage port -l | grep http_port_t
sudo systemctl restart httpd
curl -sS -I --max-time 5 http://localhost:8080/port8080.html
sudo ss -Ztlnp | grep 8080
```

```text
$ sudo semanage port -l | grep http_port_t
http_port_t                    tcp      80, 81, 443, 488, 8008, 8009, 8080, 8443, 9000
$ sudo ss -Ztlnp | grep 8080
LISTEN 0 511 0.0.0.0:8080 0.0.0.0:* users:(("httpd",pid=2318,fd=4)) "system_u:system_r:httpd_t:s0"
```

Bila klien berada di host lain, buka juga 8080/tcp di firewalld secara permanen.

## Kriteria verifikasi

- `systemctl is-active httpd` menampilkan `active`.
- `curl http://servera.lab.example.com:82` berhasil dari `servera` dan dari `workstation`.
- `sudo semanage port -l -C` menampilkan `http_port_t` untuk 82/TCP.
- `sudo ss -Ztlnp | grep 82` menunjukkan proses `httpd` dengan konteks `httpd_t`.
- `sudo firewall-cmd --list-ports` memuat `82/tcp`.
- `sudo ausearch -m avc -ts recent | grep name_bind` tidak menunjukkan penolakan baru setelah perubahan label.
- `getenforce` tetap menampilkan `Enforcing`.

## Pembersihan dan pemulihan

Kembalikan label port, hapus konfigurasi uji, dan tutup port yang dibuka:

```bash
sudo semanage port -d -t http_port_t -p tcp 82
sudo rm -f /etc/httpd/conf.d/port82.conf
sudo rm -f /var/www/html/index.html
sudo firewall-cmd --permanent --remove-port=82/tcp
sudo semanage port -m -t http_cache_port_t -p tcp 8080
sudo rm -f /etc/httpd/conf.d/8080.conf
sudo rm -f /var/www/html/port8080.html
sudo firewall-cmd --permanent --remove-port=8080/tcp
sudo firewall-cmd --reload
sudo systemctl disable --now httpd
```

> [!WARNING]
> Jangan lupa mengembalikan label 8080 ke `http_cache_port_t` setelah latihan. Membiarkannya sebagai `http_port_t` membuat kebijakan port menyimpang dari default dan dapat membingungkan latihan berikutnya.

Verifikasi `semanage port -l -C` kembali kosong sebelum menutup sesi.

Pelajaran terkait: [Mengontrol Label Port SELinux](/system-administration/207-mengontrol-label-port-selinux), [Mengelola Firewall Server](/system-administration/205-mengelola-firewall-server), dan [Lab: Mengelola Keamanan Jaringan](/system-administration/209-lab-mengelola-keamanan-jaringan).
