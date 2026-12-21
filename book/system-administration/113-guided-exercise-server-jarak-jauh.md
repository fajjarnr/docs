# Guided Exercise: Server Jarak Jauh

Latihan ini mengaktifkan RHEL Web Console di server lab, membuka akses firewall, lalu memverifikasi halaman login dari browser workstation.

## Tujuan dan persiapan

Setelah latihan ini Anda dapat memasang dan mengaktifkan Cockpit, memverifikasi port 9090, serta mengelola akses jarak jauh dengan aman. Pahami materinya di [Menganalisis dan Mengelola Server Jarak Jauh](/system-administration/112-menganalisis-dan-mengelola-server-jarak-jauh).

Siapkan VM RHEL 9 dengan akses `sudo`, koneksi jaringan ke workstation lab, dan akun user yang dapat memakai `sudo`. Jalankan di server:

```bash
hostname -f
rpm -q cockpit || true
systemctl is-active cockpit.socket || true
```

## Langkah 1: Pastikan paket dan aktifkan socket

```bash
sudo dnf install -y cockpit
sudo systemctl enable --now cockpit.socket
systemctl is-active cockpit.socket
```

Jika paket sudah terpasang, `dnf install` hanya memastikan tidak ada yang perlu diubah. Socket harus aktif setelah perintah enable.

## Langkah 2: Buka layanan di firewall

```bash
sudo firewall-cmd --permanent --add-service=cockpit
sudo firewall-cmd --reload
sudo firewall-cmd --list-services
```

Pastikan `cockpit` muncul di daftar layanan zona aktif. Jika firewalld tidak aktif di lab, catat kondisi itu dan lanjutkan pemeriksaan port.

## Langkah 3: Verifikasi port dan halaman lokal

```bash
sudo ss -tulpn | grep ':9090'
curl -kI https://localhost:9090 | head -1
```

Contoh output (nilai dapat berbeda):

```text
LISTEN 0 128 0.0.0.0:9090 0.0.0.0:* users:(("systemd",pid=1,fd=...))
HTTP/1.1 200 OK
```

Opsi `-k` hanya untuk menguji sertifikat self-signed secara lokal. Jangan menjadikannya kebiasaan pada koneksi ke server produksi.

## Langkah 4: Uji dari browser dan telusuri fitur

Dari browser workstation lab, buka `https://servera.lab.example.com:9090`. Terima peringatan sertifikat lab, lalu login dengan akun lokal yang memiliki hak `sudo`. Coba tiga aktivitas berikut:

1. Lihat ringkasan CPU, memori, dan disk di halaman utama.
2. Buka **Services**, cari `sshd`, lalu lihat status dan log tanpa mengubah apa pun.
3. Buka **Logs**, filter beberapa entri terbaru, lalu buka **Terminal** dan jalankan `uptime`.

Jika browser tidak tersedia, selesaikan verifikasi baris perintah dan catat hasilnya.

## Kriteria verifikasi

- `systemctl is-active cockpit.socket` mencetak `active`.
- `sudo ss -tulpn | grep ':9090'` menunjukkan proses mendengarkan pada port 9090.
- `curl -kI https://localhost:9090` mengembalikan status HTTP.
- `sudo firewall-cmd --list-services` memuat `cockpit` bila firewalld aktif.
- Login berhasil dan ringkasan sistem atau log terlihat tanpa mengubah layanan.

## Pembersihan dan pemulihan

Jika Cockpit hanya diuji dan tidak diperlukan lagi, tutup kembali aksesnya:

```bash
sudo firewall-cmd --permanent --remove-service=cockpit
sudo firewall-cmd --reload
sudo systemctl disable --now cockpit.socket
```

Jika Cockpit akan dipakai pada pelajaran berikutnya, biarkan tetap aktif. Perubahan yang dilakukan latihan ini hanya menambah layanan firewall dan mengaktifkan socket; tidak ada konfigurasi sistem lain yang diubah. Pulihkan aturan firewall lain bila sebelumnya Anda memodifikasi zona secara manual.

Pelajaran terkait: [Menganalisis dan Mengelola Server Jarak Jauh](/system-administration/112-menganalisis-dan-mengelola-server-jarak-jauh), [Membuat Laporan Diagnostik](/system-administration/114-membuat-laporan-diagnostik), dan [Mendeteksi dan Menyelesaikan Masalah dengan Red Hat Insights](/system-administration/116-mendeteksi-dan-menyelesaikan-masalah-dengan-red-hat-insights).
