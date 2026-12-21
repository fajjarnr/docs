# Lab: Mengonfigurasi dan Mengelola Server

Lab ini mensimulasikan penyiapan server web internal dengan aturan dasar keamanan SSH: mengaktifkan layanan, membuka port firewall secara permanen, menerapkan perubahan `sshd` lewat drop-in, lalu memverifikasi setiap langkah.

## Tujuan

Mengelola service dengan `systemctl`, menyajikan halaman uji dengan `httpd`, mengatur `firewalld` secara permanen, menyesuaikan konfigurasi OpenSSH, dan memeriksa log layanan.

## Persiapan

Gunakan VM RHEL 9 dengan akses `sudo` dan akses konsol cadangan. Ambil snapshot VM sebelum mengubah firewall dan konfigurasi SSH. Periksa keadaan awal:

```bash
sudo systemctl is-active firewalld sshd
rpm -q httpd || echo "httpd belum terpasang"
ls /etc/ssh/sshd_config.d/ 2>/dev/null || true
```

Pastikan Anda dapat login sebagai user biasa dengan `sudo`. Jangan menonaktifkan SSH atau menutup port 22 selama lab.

> [!WARNING]
> Perubahan pada `sshd` atau `firewalld` dapat memutus sesi SSH yang sedang dipakai. Simpan sesi konsol VM atau sesi SSH kedua sebelum melanjutkan, dan uji login baru sebelum menutup sesi lama.

## Langkah 1: menyiapkan layanan web

Pasang `httpd` bila belum ada, buat halaman uji, lalu aktifkan dan nyalakan layanan:

```bash
sudo dnf install -y httpd
echo "Halaman uji lab122 di $(hostname -s)" | sudo tee /var/www/html/index.html > /dev/null
sudo systemctl enable --now httpd
systemctl is-enabled httpd
systemctl is-active httpd
```

Checkpoint: status `enabled` dan `active`, serta `curl -fsS http://localhost/` menampilkan teks halaman uji.

## Langkah 2: membuka HTTP di firewall

```bash
sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --reload
sudo firewall-cmd --list-services
ss -tlnp | grep ':80'
```

Contoh output (nilai dapat berbeda):

```text
$ sudo firewall-cmd --list-services
cockpit dhcpv6-client http ssh
$ ss -tlnp | grep ':80'
LISTEN 0 511 0.0.0.0:80 0.0.0.0:* users:(("httpd",pid=2314,fd=4),...)
```

Checkpoint: `http` muncul di daftar layanan setelah `--reload` dan port 80 mendengarkan.

## Langkah 3: menyesuaikan OpenSSH dengan drop-in

Cadangkan konfigurasi, lalu tulis drop-in baru. Direktif pertama yang terbaca berlaku dan file di `sshd_config.d` dibaca sebelum file utama, jadi gunakan nomor kecil:

```bash
sudo cp -a /etc/ssh/sshd_config /root/sshd_config.bak-122
sudo tee /etc/ssh/sshd_config.d/50-lab122.conf > /dev/null <<'EOF'
PermitRootLogin no
MaxAuthTries 3
EOF
sudo sshd -t
sudo systemctl reload sshd
sudo sshd -T | grep -E '^(permitrootlogin|maxauthtries) '
```

Contoh output (nilai dapat berbeda):

```text
$ sudo sshd -T | grep -E '^(permitrootlogin|maxauthtries) '
permitrootlogin no
maxauthtries 3
```

`sshd -t` memvalidasi sintaks sebelum reload. Jika perintah itu gagal, perbaiki atau hapus drop-in dan jangan reload `sshd`.

## Langkah 4: mengumpulkan bukti

```bash
{
  echo "== Layanan =="
  systemctl is-enabled httpd; systemctl is-active httpd
  systemctl is-active sshd
  echo "== Firewall =="
  sudo firewall-cmd --list-services
  echo "== HTTP =="
  curl -fsS http://localhost/
  echo "== SSH =="
  sudo sshd -T | grep -E '^(permitrootlogin|maxauthtries) '
  echo "== Log httpd =="
  sudo journalctl -u httpd -n 5 --no-pager
} | sudo tee /root/lab122-bukti.txt
```

Pastikan log `httpd` tanpa error. Dari terminal kedua, buka sesi SSH baru sebagai user biasa untuk memastikan login tetap berfungsi.

## Kriteria verifikasi

- `systemctl is-enabled httpd` dan `systemctl is-active httpd` bernilai `enabled` dan `active`.
- `sudo firewall-cmd --list-services` memuat `http` dan masih memuat `ssh`.
- `ss -tlnp` menunjukkan port 80 mendengarkan.
- `sudo sshd -T` menampilkan `permitrootlogin no` dan `maxauthtries 3`.
- Login SSH baru sebagai user biasa berhasil dan `/root/lab122-bukti.txt` lengkap.

## Pembersihan dan pemulihan

Hapus drop-in SSH, uji konfigurasi, lalu reload. Hentikan layanan web dan tutup kembali HTTP di firewall:

```bash
sudo rm -f /etc/ssh/sshd_config.d/50-lab122.conf
sudo sshd -t && sudo systemctl reload sshd
sudo systemctl disable --now httpd
sudo firewall-cmd --permanent --remove-service=http
sudo firewall-cmd --reload
sudo rm -f /root/lab122-bukti.txt
```

Jika ragu, kembalikan VM ke snapshot. Jangan menghapus seluruh `/etc/ssh/sshd_config.d/` karena direktori itu juga berisi konfigurasi bawaan sistem.

Pelajaran terkait: [Mengontrol Service Sistem](/system-administration/070-mengontrol-service-sistem), [Menyesuaikan Konfigurasi Layanan OpenSSH](/system-administration/078-menyesuaikan-konfigurasi-layanan-openssh), dan [Lab: Mengontrol Service dan Daemon](/system-administration/072-lab-mengontrol-service-dan-daemon).
