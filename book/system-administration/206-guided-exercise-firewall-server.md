# Guided Exercise: Firewall Server

Latihan ini membangun server web di `servera.lab.example.com`, membuktikan bahwa port 80 dan 443 masih tertutup, lalu membuka akses lewat service `http` dan `https` secara permanen. Di bagian kedua, akses SSH dibatasi hanya untuk subnet admin `192.0.2.0/24` dengan urutan yang aman. Pengujian dilakukan dari `workstation.lab.example.com`.

## Tujuan dan persiapan

Siapkan VM server dan VM klien pada subnet `192.0.2.0/24`, snapshot, akses konsol, dan sesi SSH kedua ke server. Jika klien berada di subnet lain, gunakan alamat klien sebagai source rich rule. Jangan memakai panic mode. Di lingkungan kelas, perintah `lab start netsecurity-firewalls` menyiapkan resource yang diperlukan.

Pasang web server beserta ekstensi SSL, lalu buat halaman uji dan aktifkan layanannya:

```bash
sudo dnf install -y httpd mod_ssl
echo "uji firewall server" | sudo tee /var/www/html/index.html
sudo restorecon -Rv /var/www/html
sudo systemctl enable --now httpd
```

Paket `mod_ssl` dibutuhkan agar server dapat melayani konten lewat SSL pada 443/TCP.

## Langkah 1: Audit kondisi awal

Dari server, periksa keadaan firewalld dan port yang mendengarkan:

```bash
systemctl status firewalld --no-pager
sudo firewall-cmd --get-default-zone
sudo firewall-cmd --get-active-zones
sudo firewall-cmd --zone=public --list-all
sudo ss -tlnp | grep -E ':22|:80|:443'
```

Layanan `firewalld` harus aktif. Jika zone default bukan `public`, betulkan dengan `sudo firewall-cmd --set-default-zone public`. Catat service yang sudah terbuka, termasuk `ssh`.

Dari `workstation`, coba capai server lewat kedua port. Keduanya diharapkan gagal:

```bash
curl http://servera.lab.example.com
curl -k https://servera.lab.example.com
```

Keluaran yang wajar menyerupai:

```text
curl: (7) Failed to connect to servera.lab.example.com port 80: No route to host
curl: (7) Failed to connect to servera.lab.example.com port 443: No route to host
```

Opsi `-k` menerima sertifikat self-signed, sehingga kegagalan di sini benar-benar berasal dari firewall, bukan dari sertifikat.

## Langkah 2: Buka HTTP dan HTTPS secara permanen

Tambahkan service ke konfigurasi permanen zone `public`, lalu reload:

```bash
sudo firewall-cmd --permanent --zone=public --add-service=http
sudo firewall-cmd --permanent --zone=public --add-service=https
sudo firewall-cmd --reload
sudo firewall-cmd --permanent --zone=public --list-all
```

Daftar service sekarang memuat `http` dan `https` di samping `cockpit`, `dhcpv6-client`, dan `ssh`.

Dari `workstation`, uji kembali:

```bash
curl -sS -I --max-time 5 http://servera.lab.example.com/
curl -ksS --max-time 5 https://servera.lab.example.com/
```

Respons `HTTP/1.1 200 OK` atau isi halaman uji membuktikan kedua service terbuka. Bila gagal, periksa apakah `httpd` aktif dan mendengarkan di port 80 serta 443.

Pemeriksaan lewat web console juga bisa dilakukan. Buka `https://servera.lab.example.com:9090`, terima risiko sertifikat self-signed, masuk sebagai `student`, lalu pilih Turn on administrative access. Buka Networking, klik Edit rules and zones pada bagian Firewall, dan pastikan `http` serta `https` tercantum di kolom Service zone `public`. Kembali ke mode akses terbatas setelah selesai.

## Langkah 3: Batasi SSH dengan rich rule

Jalankan langkah ini dari konsol server. Tambahkan rich rule permanen untuk subnet admin, reload, lalu uji bahwa aturan terpasang:

```bash
sudo firewall-cmd --permanent --zone=public --add-rich-rule='rule family="ipv4" source address="192.0.2.0/24" service name="ssh" accept'
sudo firewall-cmd --reload
sudo firewall-cmd --zone=public --list-rich-rules
```

Dari `workstation` di subnet tersebut, buka sesi SSH baru dan pastikan login berhasil. Setelah itu, baru hapus service `ssh` dari zone dan reload:

```bash
sudo firewall-cmd --permanent --zone=public --remove-service=ssh
sudo firewall-cmd --reload
sudo firewall-cmd --zone=public --list-all
```

Buka sesi SSH baru lagi dari `workstation`. Login harus tetap berhasil karena rich rule cocok dengan subnet. Jika gagal, pulihkan service `ssh` dari konsol. Jika tersedia host di luar subnet `192.0.2.0/24`, SSH dari host itu harus gagal atau timeout.

> [!WARNING]
> Jangan menghapus service `ssh` sebelum rich rule permanen terpasang dan diuji. Di RHEL 9, rich rule hanya mengizinkan sumber yang cocok; klien lain akan kehilangan akses SSH. Siapkan akses konsol dan sesi SSH kedua sebelum menjalankan `--remove-service=ssh`.

## Kriteria verifikasi

- `sudo firewall-cmd --zone=public --list-all` menampilkan `http` dan `https`, rich rule SSH, tanpa service `ssh` untuk umum.
- `curl -I http://servera.lab.example.com/` dan `curl -kI https://servera.lab.example.com/` dari klien mengembalikan `200 OK`.
- SSH dari klien di `192.0.2.0/24` berhasil, sedangkan dari luar subnet gagal.
- `sudo firewall-cmd --permanent --zone=public --list-all` memuat service dan rich rule yang sama dengan konfigurasi runtime.
- `systemctl is-active firewalld` menampilkan `active`.

## Pembersihan dan pemulihan

Pulihkan akses SSH lebih dulu, baru hapus rich rule, agar tidak terkunci:

```bash
sudo firewall-cmd --permanent --zone=public --add-service=ssh
sudo firewall-cmd --permanent --zone=public --remove-rich-rule='rule family="ipv4" source address="192.0.2.0/24" service name="ssh" accept'
sudo firewall-cmd --reload
sudo firewall-cmd --zone=public --list-all
```

Hentikan dan nonaktifkan `httpd` jika hanya dipakai untuk latihan, lalu hapus halaman uji:

```bash
sudo systemctl disable --now httpd
sudo rm -f /var/www/html/index.html
```

Verifikasi bahwa `ssh` kembali ada di daftar service zone `public` sebelum menutup sesi. Di lingkungan kelas, akhiri dengan `lab finish netsecurity-firewalls` dari direktori rumah `student` di `workstation` agar resource latihan tidak mengganggu sesi berikutnya.

Pelajaran terkait: [Mengelola Firewall Server](/system-administration/205-mengelola-firewall-server), [Mengontrol Label Port SELinux](/system-administration/207-mengontrol-label-port-selinux), dan [Guided Exercise: Label Port SELinux](/system-administration/208-guided-exercise-label-port-selinux).
