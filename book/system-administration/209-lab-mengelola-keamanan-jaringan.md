# Lab: Mengelola Keamanan Jaringan

Aplikasi web baru di `serverb.lab.example.com` harus melayani dua alamat: situs utama pada 80/TCP yang menampilkan `SERVER B`, dan virtual host pada 1001/TCP yang menampilkan `VHOST 1`. Selain itu, akses SSH hanya boleh berasal dari subnet admin `192.0.2.0/24`. Semua perubahan harus bertahan setelah reboot, dan Anda perlu menyiapkan catatan rollback.

## Tujuan

- Mendiagnosis kegagalan httpd yang disebabkan oleh label port SELinux.
- Menambahkan label `http_port_t` untuk port nonstandar dengan `semanage`.
- Membuka port di firewalld secara permanen setelah label benar.
- Membatasi SSH dengan rich rule dan menghapus service `ssh` dengan urutan aman.
- Memverifikasi hasil dari klien dan menulis rencana rollback.

## Persiapan

Siapkan dua VM RHEL 9 pada subnet `192.0.2.0/24` dengan snapshot sebelum perubahan. Siapkan akses konsol dan sesi SSH kedua ke server. Ganti `serverb.lab.example.com` dan `workstation` dengan nama host atau alamat VM Anda bila berbeda.

> [!IMPORTANT]
> Bila Anda memakai akses grafis VNC, biarkan 5900/TCP tetap terbuka di zone yang aktif saat mengubah aturan firewall. Jika terkunci dari `serverb`, gunakan akses konsol VM atau kembalikan VM dari snapshot sebelum mengulang.

Pasang paket yang dibutuhkan:

```bash
sudo dnf install -y httpd policycoreutils-python-utils
```

Siapkan konten dan virtual host yang dipakai latihan. Keduanya sengaja dikonfigurasi sebelum label port 1001 ditambahkan, sehingga httpd gagal start pada Langkah 1:

```bash
echo "SERVER B" | sudo tee /var/www/html/index.html
sudo mkdir -p /var/www/vhost1
echo "VHOST 1" | sudo tee /var/www/vhost1/index.html
sudo tee /etc/httpd/conf.d/vhost1001.conf > /dev/null <<'EOF'
Listen 1001
<VirtualHost *:1001>
    DocumentRoot "/var/www/vhost1"
</VirtualHost>
EOF
sudo restorecon -Rv /var/www/html /var/www/vhost1
```

## Langkah 1: Uji kondisi awal

Dari `workstation`, kedua alamat diharapkan gagal:

```bash
curl http://serverb.lab.example.com
curl http://serverb.lab.example.com:1001
```

```text
curl: (7) Failed to connect to serverb.lab.example.com port 80: Connection refused
curl: (7) Failed to connect to serverb.lab.example.com port 1001: No route to host
```

Masuk ke `serverb` sebagai `student`, lalu periksa dan coba aktifkan httpd:

```bash
systemctl is-active httpd
sudo systemctl enable --now httpd
systemctl status httpd.service --no-pager
```

Layanan gagal start dengan pesan `Permission denied` pada `make_sock` untuk `[::]:1001` dan `0.0.0.0:1001`, diikuti `no listening sockets available`.
Log juga menutup rangkaian pesan itu dengan `AH00015: Unable to open logs`.

## Langkah 2: Perbaiki label port

Minta analisis SELinux:

```bash
sudo sealert -a /var/log/audit/audit.log
```

Laporan menyebut `name_bind` pada `tcp_socket port 1001`. Plugin `bind_ports` mengusulkan beberapa tipe, termasuk `http_cache_port_t` dan `http_port_t`, dengan keyakinan 99,5 persen, sedangkan plugin `catchall` memberi saran umum dengan keyakinan 1,49 persen. Cari tipe yang tepat, tambahkan label, lalu aktifkan httpd:

Kandidat tipe lain dari plugin `bind_ports` adalah `jboss_management_port_t`, `jboss_messaging_port_t`, `ntop_port_t`, dan `puppet_port_t`.

```bash
sudo semanage port -l | grep http
sudo semanage port -a -t http_port_t -p tcp 1001
sudo semanage port -l | grep '^http_port_t'
sudo systemctl enable --now httpd
systemctl is-active httpd
systemctl is-enabled httpd
```

Sebelum label ditambahkan, daftar port yang terkait HTTP tampil sebagai berikut:

```text
http_cache_port_t              tcp      8080, 8118, 8123, 10001-10010
http_cache_port_t              udp      3130
http_port_t                    tcp      80, 81, 443, 488, 8008, 8009, 8443, 9000
pegasus_http_port_t            tcp      5988
pegasus_https_port_t           tcp      5989
```

```text
http_port_t            tcp      1001, 80, 81, 443, 488, 8008, 8009, 8443, 9000
```

Kembali ke `workstation`. Situs utama sekarang menampilkan `SERVER B`, tetapi port 1001 masih gagal karena firewall belum membukanya.

## Langkah 3: Buka port 1001 di firewalld

Periksa zone default dan isi zone `public`:

```bash
sudo firewall-cmd --get-default-zone
sudo firewall-cmd --zone=public --list-all
```

Apabila zone yang berlaku bukan `public`, kembalikan ke `public` dengan `sudo firewall-cmd --set-default-zone public`. Service yang tercantum umumnya `cockpit`, `dhcpv6-client`, `http`, dan `ssh`, belum ada port tambahan. Sekarang buka port tersebut secara permanen:

```bash
sudo firewall-cmd --permanent --zone=public --add-port=1001/tcp
sudo firewall-cmd --reload
sudo firewall-cmd --zone=public --list-all
```

```text
services: cockpit dhcpv6-client http ssh
ports: 1001/tcp
```

Dari `workstation`, kedua alamat sekarang berhasil: `SERVER B` dan `VHOST 1`.

## Langkah 4: Batasi SSH ke subnet admin

Dari konsol server, pasang rich rule permanen lebih dulu, reload, lalu uji:

```bash
sudo firewall-cmd --permanent --zone=public --add-rich-rule='rule family="ipv4" source address="192.0.2.0/24" service name="ssh" accept'
sudo firewall-cmd --reload
sudo firewall-cmd --zone=public --list-rich-rules
```

Buka sesi SSH baru dari `workstation` dan pastikan login berhasil. Setelah itu, baru hapus service `ssh` dan reload:

```bash
sudo firewall-cmd --permanent --zone=public --remove-service=ssh
sudo firewall-cmd --reload
sudo firewall-cmd --zone=public --list-all
```

Buka sesi SSH baru lagi. Login harus tetap berhasil lewat rich rule. Jika gagal, pulihkan service `ssh` dari konsol.

> [!CAUTION]
> Rich rule hanya mengizinkan sumber yang cocok. Pasang dan uji rich rule sebelum menghapus service `ssh`, dan siapkan akses konsol serta sesi SSH kedua.

## Langkah 5: Tulis rencana rollback

Simpan perintah pemulihan di `/root/rollback-lab.md`:

```bash
sudo tee /root/rollback-lab.md > /dev/null <<'EOF'
sudo firewall-cmd --permanent --zone=public --add-service=ssh
sudo firewall-cmd --permanent --zone=public --remove-rich-rule='rule family="ipv4" source address="192.0.2.0/24" service name="ssh" accept'
sudo firewall-cmd --permanent --zone=public --remove-port=1001/tcp
sudo firewall-cmd --reload
sudo semanage port -d -t http_port_t -p tcp 1001
sudo systemctl disable --now httpd
EOF
```

Service `ssh` dipulihkan lebih dulu agar akses tidak hilang di tengah proses. Port 5900/TCP tidak termasuk dalam rollback karena memang tidak diubah.

## Kriteria verifikasi

- `curl http://serverb.lab.example.com` menampilkan `SERVER B`.
- `curl http://serverb.lab.example.com:1001` menampilkan `VHOST 1`.
- `sudo semanage port -l | grep '^http_port_t'` memuat 1001.
- `sudo systemctl is-active httpd` dan `sudo systemctl is-enabled httpd` keduanya bernilai positif.
- `sudo firewall-cmd --permanent --zone=public --list-all` memuat `1001/tcp` dan rich rule SSH, tanpa service `ssh` untuk umum.
- SSH dari `192.0.2.0/24` berhasil, dan akses tetap berfungsi setelah reload.
- `sudo ausearch -m avc -ts recent` tidak menampilkan penolakan `name_bind` baru.
- File `/root/rollback-lab.md` berisi perintah pemulihan lengkap.

## Pembersihan dan pemulihan

Terapkan rollback dalam urutan aman: pulihkan `ssh` lebih dulu, baru hapus rich rule dan port. Kembalikan juga label port dan hapus catatan rollback:

```bash
sudo firewall-cmd --permanent --zone=public --add-service=ssh
sudo firewall-cmd --permanent --zone=public --remove-rich-rule='rule family="ipv4" source address="192.0.2.0/24" service name="ssh" accept'
sudo firewall-cmd --permanent --zone=public --remove-port=1001/tcp
sudo firewall-cmd --reload
sudo semanage port -d -t http_port_t -p tcp 1001
sudo systemctl disable --now httpd
sudo rm -f /root/rollback-lab.md
sudo rm -f /var/www/html/index.html /etc/httpd/conf.d/vhost1001.conf
sudo rm -rf /var/www/vhost1
```

Verifikasi `ssh` kembali ada di daftar service zone `public` dan port 1001 tertutup. Jika ada yang meragukan, kembalikan snapshot.

Pelajaran terkait: [Mengelola Firewall Server](/system-administration/205-mengelola-firewall-server), [Mengontrol Label Port SELinux](/system-administration/207-mengontrol-label-port-selinux), dan [Guided Exercise: Firewall Server](/system-administration/206-guided-exercise-firewall-server).
