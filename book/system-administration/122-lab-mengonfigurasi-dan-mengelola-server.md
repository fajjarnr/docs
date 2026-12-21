# Lab: Mengonfigurasi dan Mengelola Server

Lab ini menyiapkan server web internal, membuka port lewat aturan firewall permanen, mengeraskan OpenSSH, dan menambahkan pasangan kunci SSH untuk login tanpa kata sandi. Setiap perubahan diverifikasi dari baris perintah sebelum sesi lama ditutup.

## Tujuan

- Mengelola layanan dengan `systemctl` dan menyajikan halaman uji dengan `httpd`.
- Membuka HTTP di firewalld secara permanen.
- Membuat kunci SSH, menyalin kunci publik, dan menguji login berbasis kunci.
- Menonaktifkan login `root` serta autentikasi kata sandi setelah kunci berhasil diuji.
- Memasang paket tambahan dan memeriksa modul DNF bila diperlukan.

## Persiapan

Gunakan VM RHEL 9 dengan akses `sudo`, akses konsol cadangan, dan akses SSH ke VM kedua untuk menguji kunci. Ambil snapshot sebelum mengubah firewall dan konfigurasi SSH. Periksa keadaan awal:

```bash
sudo systemctl is-active firewalld sshd
rpm -q httpd || echo "httpd belum terpasang"
ls /etc/ssh/sshd_config.d/ 2>/dev/null || true
```

Pastikan Anda dapat login sebagai pengguna biasa dengan `sudo`.

> [!WARNING]
> Perubahan pada `sshd` atau `firewalld` dapat memutus sesi SSH yang sedang dipakai. Simpan sesi konsol VM atau sesi SSH kedua sebelum melanjutkan, dan uji login baru sebelum menutup sesi lama.

## Langkah 1: Menyiapkan layanan web

```bash
sudo dnf install -y httpd
echo "Halaman uji lab122 di $(hostname -s)" | sudo tee /var/www/html/index.html > /dev/null
sudo systemctl enable --now httpd
systemctl is-enabled httpd
systemctl is-active httpd
curl -fsS http://localhost/
```

Checkpoint: status `enabled` dan `active`, serta `curl` menampilkan teks halaman uji.

## Langkah 2: Membuka HTTP di firewall

```bash
sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --reload
sudo firewall-cmd --list-services
ss -tlnp | grep ':80'
```

```text
$ sudo firewall-cmd --list-services
cockpit dhcpv6-client http ssh
$ ss -tlnp | grep ':80'
LISTEN 0 511 0.0.0.0:80 0.0.0.0:* users:(("httpd",pid=2314,fd=4),...)
```

`http` muncul setelah `--reload` dan port 80 mendengarkan. Aturan tanpa `--permanent` hanya bertahan sampai reload berikutnya.

## Langkah 3: Membuat dan menguji kunci SSH

Buat pasangan kunci dengan nama khusus dan tanpa passphrase agar pengujian tidak terhalang permintaan kata sandi kunci:

```bash
ssh-keygen
```

Saat ditanya lokasi, isi `.ssh/review3_key`; pada dua kolom passphrase, tekan Enter. Keluaran menyebut `.ssh/review3_key` sebagai private key dan `.ssh/review3_key.pub` sebagai public key. Salin kunci publik ke akun yang sama di VM kedua:

```bash
ssh-copy-id -i .ssh/review3_key.pub <user>@<server-tujuan>
ssh -i .ssh/review3_key <user>@<server-tujuan> 'id'
exit
```

Login terakhir harus berhasil tanpa meminta kata sandi akun. Jika gagal, periksa izin `.ssh` dan isi `authorized_keys` di server tujuan sebelum melanjutkan.

## Langkah 4: Mengeraskan OpenSSH dengan drop-in

Cadangkan konfigurasi, lalu tulis drop-in bernomor kecil karena berkas di `sshd_config.d` dibaca sebelum berkas utama dan direktif pertama yang terbaca berlaku:

```bash
sudo cp -a /etc/ssh/sshd_config /root/sshd_config.bak-122
sudo tee /etc/ssh/sshd_config.d/50-lab122.conf >/dev/null <<'EOF'
PermitRootLogin no
PasswordAuthentication no
MaxAuthTries 3
EOF
sudo sshd -t
sudo systemctl reload sshd
sudo sshd -T | grep -E '^(permitrootlogin|passwordauthentication|maxauthtries) '
```

```text
$ sudo sshd -T | grep -E '^(permitrootlogin|passwordauthentication|maxauthtries) '
permitrootlogin no
passwordauthentication no
maxauthtries 3
```

`sshd -t` memvalidasi sintaks sebelum reload. Jika gagal, perbaiki atau hapus drop-in dan jangan reload. Setelah autentikasi kata sandi dimatikan, uji lagi login berbasis kunci dari terminal kedua. Jika kunci belum berfungsi, jangan menutup sesi lama.

## Langkah 5: Memasang paket dan memeriksa modul

```bash
sudo dnf install zsh
dnf module list | head -20
rpm -q zsh
```

Modul DNF menyatukan beberapa versi aplikasi beserta dependensinya dalam satu repositori. Lab ini hanya memasang `zsh`; daftar modul diperiksa supaya Anda mengenal tempat versi alternatif dikelola.

## Langkah 6: Mengumpulkan bukti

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
  sudo sshd -T | grep -E '^(permitrootlogin|passwordauthentication|maxauthtries) '
  echo "== Paket =="
  rpm -q zsh
  echo "== Log httpd =="
  sudo journalctl -u httpd -n 5 --no-pager
} | sudo tee /root/lab122-bukti.txt
```

Pastikan log `httpd` tanpa error. Dari terminal kedua, buka sesi SSH baru memakai kunci untuk memastikan login masih berfungsi.

## Kriteria verifikasi

- `systemctl is-enabled httpd` dan `systemctl is-active httpd` bernilai `enabled` dan `active`.
- `sudo firewall-cmd --list-services` memuat `http` dan tetap memuat `ssh`.
- `ss -tlnp` menunjukkan port 80 mendengarkan.
- `ssh -i .ssh/review3_key <user>@<server-tujuan>` berhasil tanpa kata sandi.
- `sudo sshd -T` menampilkan `permitrootlogin no`, `passwordauthentication no`, dan `maxauthtries 3`.
- `rpm -q zsh` berhasil dan `/root/lab122-bukti.txt` lengkap.

## Pembersihan dan pemulihan

Hapus drop-in SSH, uji konfigurasi, lalu reload. Hentikan web server dan tutup HTTP:

```bash
sudo rm -f /etc/ssh/sshd_config.d/50-lab122.conf
sudo sshd -t && sudo systemctl reload sshd
sudo systemctl disable --now httpd
sudo firewall-cmd --permanent --remove-service=http
sudo firewall-cmd --reload
sudo dnf remove zsh
sudo rm -f /root/lab122-bukti.txt
```

Jika ragu, kembalikan VM ke snapshot. Jangan menghapus seluruh `/etc/ssh/sshd_config.d/` karena direktori itu juga berisi konfigurasi bawaan sistem. Hapus kunci uji dari `authorized_keys` server tujuan bila tidak diperlukan lagi.

Pelajaran terkait: [Mengontrol Service Sistem](/system-administration/070-mengontrol-service-sistem), [Menyesuaikan Konfigurasi Layanan OpenSSH](/system-administration/078-menyesuaikan-konfigurasi-layanan-openssh), dan [Lab: Mengontrol Service dan Daemon](/system-administration/072-lab-mengontrol-service-dan-daemon).
