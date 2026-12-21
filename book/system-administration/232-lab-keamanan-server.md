# Lab: Keamanan Server

## Skenario

Server lab menjalankan web di port 8443 dan SSH. Hanya subnet `192.0.2.0/24` yang boleh SSH, semua host boleh mengakses 8443, login root lewat SSH dimatikan, dan SELinux tetap enforcing. Anda diminta menerapkan aturan permanen, mengujinya dari klien berbeda, lalu mendokumentasikan rollback.

## Tujuan

- Web tersaji di port 8443 dari `/srv/portal` dan dapat diakses klien lain.
- SSH hanya diterima dari `192.0.2.0/24`; host di luar subnet ditolak.
- `PermitRootLogin no` berlaku dan `sshd -t` bersih.
- `getenforce` bernilai `Enforcing` tanpa AVC baru.
- Semua aturan bertahan setelah reboot.

## Persiapan

Siapkan VM RHEL 9 dengan `sudo`, konsol VM, snapshot, dan user di grup `wheel` yang bisa login SSH. Siapkan klien di subnet `192.0.2.0/24` dan, bila tersedia, klien di luar subnet. Dasar firewall ada di [Mengelola Firewall Server](/system-administration/205-mengelola-firewall-server) dan [Mengontrol Label Port SELinux](/system-administration/207-mengontrol-label-port-selinux).

> [!WARNING]
> Rich rule SSH yang salah dapat mengunci akses jarak jauh. Jangan menutup sesi SSH pertama sebelum login dari sesi kedua berhasil, dan pastikan konsol VM tersedia.

## Langkah 1: Catat kondisi awal

```bash
sudo firewall-cmd --list-all
getenforce
sudo semanage port -l | grep -w 8443
sudo sshd -T | grep -i permitrootlogin
```

## Langkah 2: Siapkan web di port 8443

```bash
sudo dnf install -y httpd policycoreutils-python-utils
sudo mkdir -p /srv/portal
echo '<h1>Portal Aman</h1>' | sudo tee /srv/portal/index.html
sudo semanage fcontext -a -t httpd_sys_content_t "/srv/portal(/.*)?"
sudo restorecon -Rv /srv/portal
```

Buat `/etc/httpd/conf.d/portal.conf`:

```bash
sudo tee /etc/httpd/conf.d/portal.conf >/dev/null <<'EOF'
Listen 8443
<VirtualHost *:8443>
  DocumentRoot /srv/portal
  <Directory /srv/portal>
    Require all granted
  </Directory>
</VirtualHost>
EOF
```

Izinkan port 8443 di SELinux dan nyalakan httpd:

```bash
sudo semanage port -a -t http_port_t -p tcp 8443 2>/dev/null || \
  sudo semanage port -m -t http_port_t -p tcp 8443
sudo httpd -t
sudo systemctl enable --now httpd
sudo ss -ltnp | grep 8443
```

Jika `8443` berlabel `http_cache_port_t`, perintah `-m` mengubahnya menjadi `http_port_t`; catat label awal.

## Langkah 3: Aturan firewall permanen

```bash
sudo firewall-cmd --permanent --zone=public --add-port=8443/tcp
sudo firewall-cmd --permanent --zone=public --add-rich-rule='rule family="ipv4" source address="192.0.2.0/24" service name="ssh" accept'
sudo firewall-cmd --permanent --zone=public --remove-service=ssh
sudo firewall-cmd --reload
sudo firewall-cmd --list-all
```

Contoh output (nilai dapat berbeda):

```text
public (active)
  target: default
  interfaces: eth0
  services: cockpit dhcpv6-client
  ports: 8443/tcp
  rich rules:
        rule family="ipv4" source address="192.0.2.0/24" service name="ssh" accept
```

## Langkah 4: Hardening SSH

```bash
echo 'PermitRootLogin no' | sudo tee /etc/ssh/sshd_config.d/50-no-root.conf
sudo sshd -t
sudo systemctl reload sshd
sudo sshd -T | grep -i permitrootlogin
```

Hasilnya `permitrootlogin no`; jangan reload bila `sshd -t` melaporkan error.

## Langkah 5: Verifikasi dari klien

Dari klien di subnet `192.0.2.0/24`:

```bash
ssh labadmin@192.0.2.10
curl -s http://192.0.2.10:8443
curl -sI http://192.0.2.10:8443 | head -n 1
```

Dari klien di luar subnet, `ssh labadmin@192.0.2.10` harus timeout. Di server:

```bash
getenforce
sudo ausearch -m avc -ts recent
sudo systemctl --failed
sudo reboot
```

Setelah reboot, ulangi pemeriksaan firewall, `curl`, dan SSH dari klien.

## Kriteria verifikasi

- `curl` ke port 8443 menampilkan `Portal Aman` dari klien yang diizinkan.
- SSH dari subnet berhasil, SSH dari luar subnet ditolak.
- `sudo firewall-cmd --list-all` menampilkan port `8443/tcp` dan rich rule, tanpa service `ssh` umum.
- `sudo sshd -T | grep -i permitrootlogin` bernilai `no`.
- `getenforce` bernilai `Enforcing`, tidak ada AVC baru, dan `systemctl --failed` kosong.

## Pembersihan dan pemulihan

```bash
sudo rm -f /etc/httpd/conf.d/portal.conf
sudo systemctl disable --now httpd
sudo firewall-cmd --permanent --zone=public --remove-port=8443/tcp
sudo firewall-cmd --permanent --zone=public --remove-rich-rule='rule family="ipv4" source address="192.0.2.0/24" service name="ssh" accept'
sudo firewall-cmd --permanent --zone=public --add-service=ssh
sudo firewall-cmd --reload
sudo rm -f /etc/ssh/sshd_config.d/50-no-root.conf
sudo sshd -t && sudo systemctl reload sshd
```

Kembalikan label port 8443 ke kondisi awal atau pulihkan snapshot.

Pelajaran terkait: [Mengelola Firewall Server](/system-administration/205-mengelola-firewall-server), [Mengontrol Label Port SELinux](/system-administration/207-mengontrol-label-port-selinux), dan [Menyesuaikan Konfigurasi Layanan OpenSSH](/system-administration/078-menyesuaikan-konfigurasi-layanan-openssh).
