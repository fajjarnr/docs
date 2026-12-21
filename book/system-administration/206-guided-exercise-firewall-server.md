# Guided Exercise: Firewall Server

Latihan ini menyiapkan HTTP di `servera.lab.example.com`, membuka akses secara permanen, lalu membatasi SSH hanya untuk subnet `192.0.2.0/24` dengan urutan yang aman. Anda akan menguji hasilnya dari `workstation.lab.example.com`.

## Tujuan dan persiapan

Siapkan VM server dan klien pada subnet `192.0.2.0/24`, snapshot, akses konsol, dan sesi SSH kedua. Jika klien berada di subnet lain, gunakan alamat klien sebagai source rich rule. Jangan memakai panic mode. Pastikan `httpd` terpasang di server:

```bash
sudo dnf install -y httpd
```

Di server, buat halaman uji dan aktifkan layanan:

```bash
echo "uji firewall server" | sudo tee /var/www/html/index.html
sudo restorecon -Rv /var/www/html
sudo systemctl enable --now httpd
```

## Langkah 1: Audit kondisi awal

```bash
sudo firewall-cmd --get-active-zones
sudo firewall-cmd --zone=public --list-all
sudo firewall-cmd --zone=public --list-services
sudo ss -tlnp | grep -E ':22|:80'
```

Catat service yang sudah terbuka, termasuk `ssh`, dan zone yang menangani antarmuka utama.

## Langkah 2: Buka HTTP secara permanen

```bash
sudo firewall-cmd --permanent --zone=public --add-service=http
sudo firewall-cmd --reload
sudo firewall-cmd --zone=public --list-services
```

Dari `workstation`, uji akses HTTP dan pastikan port 80 terbuka:

```bash
curl -sS -I --max-time 5 http://servera.lab.example.com/
```

Respons `HTTP/1.1 200 OK` membuktikan service `http` terbuka. Jika gagal, periksa apakah `httpd` aktif dan mendengarkan di port 80.

## Langkah 3: Batasi SSH dengan rich rule

Jalankan dari konsol server. Tambahkan rich rule permanen untuk subnet admin, reload, lalu uji bahwa aturan terpasang:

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

Setelah reload, buka sesi SSH baru dari `workstation`. Login harus tetap berhasil karena rich rule cocok dengan subnet. Jika gagal, segera pulihkan service `ssh` dari konsol. Jika tersedia host di luar subnet `192.0.2.0/24`, SSH dari host itu harus gagal atau timeout.

> [!WARNING]
> Jangan menghapus service `ssh` sebelum rich rule permanen terpasang dan diuji. Di RHEL 9, rich rule hanya mengizinkan sumber yang cocok; klien lain akan kehilangan akses SSH. Siapkan akses konsol dan sesi SSH kedua sebelum menjalankan `--remove-service=ssh`.

## Kriteria verifikasi

- `sudo firewall-cmd --zone=public --list-all` menampilkan service `http` dan rich rule SSH, tanpa service `ssh` untuk umum.
- `curl -I http://servera.lab.example.com/` dari klien mengembalikan `200 OK`.
- SSH dari klien di `192.0.2.0/24` berhasil, sedangkan dari luar subnet gagal.
- `sudo firewall-cmd --permanent --zone=public --list-all` memuat service `http` dan rich rule yang sama dengan konfigurasi runtime.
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

Verifikasi bahwa `ssh` kembali ada di daftar service zone `public` sebelum menutup sesi.

Pelajaran terkait: [Mengelola Firewall Server](/system-administration/205-mengelola-firewall-server), [Mengontrol Label Port SELinux](/system-administration/207-mengontrol-label-port-selinux), dan [Guided Exercise: Label Port SELinux](/system-administration/208-guided-exercise-label-port-selinux).
