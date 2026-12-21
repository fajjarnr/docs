# Guided Exercise: Server Jarak Jauh

Latihan ini mengaktifkan RHEL Web Console, memverifikasi port 9090, lalu menjelajahi hak akses dan beberapa alat grafisnya. Anda akan membandingkan tampilan Limited access dengan Administrative access, menambah alamat IP, membuat akun, mengubah keanggotaan grup lewat terminal, dan mengaktifkan satu layanan.

## Tujuan dan persiapan

Setelah latihan ini Anda dapat mengaktifkan Cockpit, membaca statusnya dari baris perintah, menaikkan hak di browser, serta memakai menu Logs, Networking, Accounts, Services, dan Terminal tanpa merusak konfigurasi yang sedang dipakai. Pahami materinya di [Menganalisis dan Mengelola Server Jarak Jauh](/system-administration/112-menganalisis-dan-mengelola-server-jarak-jauh).

Siapkan VM RHEL 9 dengan akses `sudo`, koneksi jaringan ke workstation lab, dan akun pengguna yang dapat memakai `sudo`. Jalankan di server:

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
systemctl status cockpit.socket --no-pager
```

Jika paket sudah terpasang, `dnf install` hanya memastikan tidak ada yang diubah. Perhatikan baris `Triggers` dan `Listen` pada status socket.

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

Contoh keluaran (nilai dapat berbeda):

```text
LISTEN 0 128 0.0.0.0:9090 0.0.0.0:* users:(("systemd",pid=1,fd=...))
HTTP/1.1 200 OK
```

Opsi `-k` hanya untuk menguji sertifikat self-signed secara lokal. Jangan menjadikannya kebiasaan pada koneksi produksi.

## Langkah 4: Login dan periksa hak akses

Dari browser workstation lab, buka `https://servera.lab.example.com:9090`. Terima pengecualian sertifikat lab, lalu login dengan akun lokal yang memiliki hak `sudo`. Amati bahwa tombol masih berbunyi Limited access.

1. Buka menu Terminal dan jalankan `id`. Perhatikan keanggotaan grup, termasuk `wheel`, serta konteks SELinux pada keluaran.
2. Buka menu Accounts. Tombol Create new account belum tersedia. Klik nama akun sendiri; Anda hanya dapat mengatur kata sandi dan menambah kunci SSH publik.
3. Klik tombol Limited access, masukkan kata sandi, lalu tekan Authenticate. Tombol berubah menjadi Administrative access. Sekarang tombol Create new account muncul di halaman Accounts.

## Langkah 5: Telusuri metrik dan log

1. Buka menu Overview, lalu pilih View details and history pada bagian Usage. Perhatikan grafik beban, pemakaian disk, I/O, dan trafik jaringan.
2. Buka menu Logs, pilih prioritas Debug and above, lalu klik salah satu entri. Detail yang muncul memuat waktu, prioritas, fasilitas syslog, hostname, dan informasi proses terkait.

Jangan mengubah layanan pada langkah ini. Tujuannya hanya membaca data.

## Langkah 6: Tambah alamat IP kedua

1. Buka menu Networking, lalu pilih baris antarmuka `eth0` pada bagian Interfaces.
2. Di bagian IPv4, klik tautan edit, lalu tombol plus pada daftar Manual.
3. Isi alamat `172.25.250.99` dan panjang prefiks `24`, lalu simpan.
4. Pastikan alamat baru muncul pada baris IPv4 tanpa perlu memuat ulang halaman.

Gunakan konsol VM bila perubahan jaringan memutus sesi browser Anda. Alamat ini hanya untuk latihan dan akan dihapus pada pembersihan.

## Langkah 7: Buat akun dan atur grup lewat terminal

1. Buka menu Accounts dalam mode admin, klik Create new account, lalu isi kolom Full Name dan User Name dengan `manager1`, serta kata sandi dan konfirmasinya. Klik Create.
2. Buka menu Terminal dan jalankan:

```bash
id manager1
sudo usermod -aG wheel manager1
id manager1
```

Keluaran kedua harus memuat `10(wheel)`. Perubahan grup baru biasanya berlaku pada sesi login berikutnya, jadi jangan heran bila sesi lama belum memperlihatkannya.

## Langkah 8: Aktifkan layanan uji dan keluar

1. Buka menu Services, cari `psacct`, lalu klik Start and Enable. Statusnya berubah dari disabled menjadi aktif dan enabled.
2. Log out dari Web Console, lalu tutup browser.

## Kriteria verifikasi

- `systemctl is-active cockpit.socket` mencetak `active`.
- `sudo ss -tulpn | grep ':9090'` menunjukkan proses mendengarkan pada port 9090.
- `curl -kI https://localhost:9090` mengembalikan status HTTP.
- `sudo firewall-cmd --list-services` memuat `cockpit` bila firewalld aktif.
- Limited access menampilkan metrik dan log, tetapi tidak menampilkan tombol Create new account.
- Setelah eskalasi, akun `manager1` dibuat dan `id manager1` memuat grup `wheel`.
- `psacct` berstatus aktif dan enabled.

## Pembersihan dan pemulihan

Jika Cockpit hanya diuji dan tidak diperlukan lagi, tutup aksesnya dan hapus objek lab:

```bash
sudo firewall-cmd --permanent --remove-service=cockpit
sudo firewall-cmd --reload
sudo systemctl disable --now cockpit.socket
sudo userdel -r manager1
sudo systemctl disable --now psacct
```

Hapus pula alamat `172.25.250.99` dari antarmuka lewat menu Networking atau `nmcli connection modify <profil> -ipv4.addresses '172.25.250.99/24'`. Jika Cockpit dipakai pada pelajaran berikutnya, biarkan socket tetap aktif. Pulihkan aturan firewall lain bila sebelumnya Anda memodifikasi zona secara manual.

Pelajaran terkait: [Menganalisis dan Mengelola Server Jarak Jauh](/system-administration/112-menganalisis-dan-mengelola-server-jarak-jauh), [Membuat Laporan Diagnostik](/system-administration/114-membuat-laporan-diagnostik), dan [Mendeteksi dan Menyelesaikan Masalah dengan Red Hat Insights](/system-administration/116-mendeteksi-dan-menyelesaikan-masalah-dengan-red-hat-insights).
