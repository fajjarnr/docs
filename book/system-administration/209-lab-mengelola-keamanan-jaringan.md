# Lab: Mengelola Keamanan Jaringan

Aplikasi internal di `servera.lab.example.com` harus melayani HTTP pada port 8080, dan akses SSH hanya boleh berasal dari subnet admin `192.0.2.0/24`. Anda diminta mengatur firewalld dan label port SELinux, membuktikan hasilnya dari `workstation.lab.example.com`, serta menyiapkan catatan rollback.

## Tujuan

- Membuka port aplikasi di firewalld secara permanen.
- Memberi label SELinux yang benar pada port nonstandar.
- Membatasi SSH dengan rich rule dan menghapus service `ssh` dengan urutan aman.
- Memverifikasi hasil dari klien dan mencatat rencana rollback.

## Persiapan

Siapkan dua VM RHEL 9 pada subnet `192.0.2.0/24` dengan snapshot sebelum perubahan. Siapkan akses konsol dan sesi SSH kedua ke server. Instal paket yang dibutuhkan di server:

```bash
sudo dnf install -y httpd policycoreutils-python-utils
```

Pastikan port 8080 belum dipakai dan periksa label awalnya:

```bash
sudo ss -tlnp | grep -w 8080 || echo "port 8080 bebas"
sudo semanage port -l | grep -w 8080
```

## Langkah 1: Siapkan httpd di port 8080

Buat halaman uji di lokasi khusus latihan, atur konteks SELinux, dan tambahkan drop-in konfigurasi:

```bash
sudo mkdir -p /var/www/html/lab209
echo "aplikasi internal port 8080" | sudo tee /var/www/html/lab209/index.html
sudo restorecon -Rv /var/www/html/lab209
sudo tee /etc/httpd/conf.d/lab209.conf > /dev/null <<'EOF'
Listen 8080
EOF
```

Labeli port 8080 sebagai `http_port_t`. Gunakan `-m` karena 8080 sudah terdaftar sebagai `http_cache_port_t`. Setelah itu aktifkan httpd dan buka port di firewalld:

```bash
sudo semanage port -m -t http_port_t -p tcp 8080
sudo firewall-cmd --permanent --zone=public --add-port=8080/tcp
sudo firewall-cmd --reload
sudo systemctl enable --now httpd
sudo ss -Ztlnp | grep 8080
```

## Langkah 2: Verifikasi HTTP dari klien

Dari `workstation`, uji akses ke port 8080:

```bash
curl -sS -I --max-time 5 http://servera.lab.example.com:8080/lab209/
sudo firewall-cmd --zone=public --list-ports
```

Respons harus `HTTP/1.1 200 OK`, dan port `8080/tcp` tercantum pada konfigurasi firewalld server.

## Langkah 3: Batasi SSH ke subnet admin

Dari konsol server, tambahkan rich rule permanen lebih dulu, reload, lalu uji aturan terpasang:

```bash
sudo firewall-cmd --permanent --zone=public --add-rich-rule='rule family="ipv4" source address="192.0.2.0/24" service name="ssh" accept'
sudo firewall-cmd --reload
sudo firewall-cmd --zone=public --list-rich-rules
```

Buka sesi SSH baru dari `workstation` dan pastikan login berhasil. Setelah itu, baru hapus service `ssh` dari zone, reload, dan periksa konfigurasi:

```bash
sudo firewall-cmd --permanent --zone=public --remove-service=ssh
sudo firewall-cmd --reload
sudo firewall-cmd --zone=public --list-all
```

Buka sesi SSH baru dari `workstation` dan pastikan login tetap berhasil melalui rich rule. Jika gagal, pulihkan service `ssh` dari konsol. Sekarang SSH hanya diizinkan untuk source `192.0.2.0/24`; jika ada host di luar subnet, SSH dari host itu harus gagal.

## Langkah 4: Tulis rencana rollback

Simpan perintah pemulihan di `/root/lab209-rollback.txt` dengan `sudo tee`:

```bash
sudo tee /root/lab209-rollback.txt > /dev/null <<'EOF'
sudo firewall-cmd --permanent --zone=public --add-service=ssh
sudo firewall-cmd --permanent --zone=public --remove-rich-rule='rule family="ipv4" source address="192.0.2.0/24" service name="ssh" accept'
sudo firewall-cmd --permanent --zone=public --remove-port=8080/tcp
sudo firewall-cmd --reload
sudo semanage port -m -t http_cache_port_t -p tcp 8080
sudo rm -f /etc/httpd/conf.d/lab209.conf
sudo systemctl disable --now httpd
EOF
```

Rencana rollback harus mengembalikan service `ssh` sebelum menghapus rich rule, agar akses tidak hilang di tengah jalan.

## Kriteria verifikasi

- `curl -I http://servera.lab.example.com:8080/lab209/` dari klien mengembalikan `200 OK`.
- `sudo ss -Ztlnp | grep 8080` menunjukkan `httpd` dengan konteks `httpd_t`.
- `sudo firewall-cmd --zone=public --list-all` memuat port `8080/tcp` dan rich rule SSH, tanpa service `ssh` untuk umum.
- SSH dari `192.0.2.0/24` berhasil; akses HTTP dan SSH tetap berfungsi setelah `--reload`.
- `sudo semanage port -l | grep http_port_t` memuat 8080.
- `getenforce` menampilkan `Enforcing` dan `sudo ausearch -m avc -ts recent` tidak menunjukkan penolakan `name_bind` baru.
- File `/root/lab209-rollback.txt` berisi perintah pemulihan yang lengkap.

## Pembersihan dan pemulihan

Terapkan rollback dalam urutan aman: pulihkan `ssh` lebih dulu, baru hapus rich rule. Lalu kembalikan label port, hapus drop-in dan halaman uji:

```bash
sudo firewall-cmd --permanent --zone=public --add-service=ssh
sudo firewall-cmd --permanent --zone=public --remove-rich-rule='rule family="ipv4" source address="192.0.2.0/24" service name="ssh" accept'
sudo firewall-cmd --permanent --zone=public --remove-port=8080/tcp
sudo firewall-cmd --reload
sudo semanage port -m -t http_cache_port_t -p tcp 8080
sudo rm -f /etc/httpd/conf.d/lab209.conf
sudo systemctl disable --now httpd
sudo rm -f /var/www/html/lab209/index.html
sudo rmdir /var/www/html/lab209
sudo rm -f /root/lab209-rollback.txt
```

Verifikasi `sudo firewall-cmd --zone=public --list-all` menampilkan `ssh` kembali dan port 8080 tertutup. Jika ada yang meragukan, kembalikan snapshot.

Pelajaran terkait: [Mengelola Firewall Server](/system-administration/205-mengelola-firewall-server), [Mengontrol Label Port SELinux](/system-administration/207-mengontrol-label-port-selinux), dan [Guided Exercise: Firewall Server](/system-administration/206-guided-exercise-firewall-server).
