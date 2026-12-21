# Menganalisis dan Mengelola Server Jarak Jauh

Administrator jarang bekerja di depan konsol server. Selain SSH untuk command line, RHEL 9 menyediakan RHEL Web Console (Cockpit) yang memberi antarmuka berbasis browser untuk memantau dan mengelola server, mulai dari CPU, memori, layanan, log, storage, jaringan, hingga terminal. Pelajaran ini membahas pemasangan, akses aman, dan penggunaan Cockpit untuk analisis jarak jauh.

## SSH dan Web Console

SSH tetap menjadi jalur utama untuk otomasi dan perintah teks. Cockpit melengkapi SSH untuk pekerjaan visual: melihat grafik beban, menelusuri journal, mengelola unit systemd, memeriksa filesystem, dan menjalankan terminal dari browser. Cockpit berjalan sebagai layanan systemd dengan socket `cockpit.socket` pada port TCP 9090.

Cockpit memakai akun sistem lokal melalui PAM dan aturan sudo yang sama. Tidak ada akun terpisah untuk Cockpit. Untuk tugas administratif, login dengan user yang memiliki hak `sudo`, lalu masukkan password saat diminta.

## Memasang dan mengaktifkan Cockpit

Paket `cockpit` sudah tersedia di banyak varian instalasi RHEL 9, tetapi bisa dipasang manual bila belum ada. Aktifkan socket dan buka layanan di firewall:

```bash
rpm -q cockpit || sudo dnf install cockpit
sudo systemctl enable --now cockpit.socket
sudo firewall-cmd --permanent --add-service=cockpit
sudo firewall-cmd --reload
```

Verifikasi status layanan dan port:

```bash
systemctl status cockpit.socket --no-pager
sudo ss -tulpn | grep ':9090'
sudo firewall-cmd --list-services
```

Contoh output (nilai dapat berbeda):

```text
$ systemctl status cockpit.socket --no-pager
● cockpit.socket - Cockpit Web Service Socket
     Loaded: loaded (/usr/lib/systemd/system/cockpit.socket; enabled; preset: disabled)
     Active: active (listening) since Mon 2026-12-21 10:15:00 WIB; 1min ago
     Listen: [::]:9090 (Stream)
```

## Mengakses dan mengenali fitur

Dari browser di jaringan manajemen, buka `https://servera.lab.example.com:9090` atau alamat IP server. Sertifikat bawaan adalah self-signed sehingga browser menampilkan peringatan pada akses pertama. Di lab, peringatan itu boleh diterima setelah memeriksa alamat server. Di lingkungan organisasi, pasang sertifikat yang ditandatangani CA di `/etc/cockpit/ws-certs.d/`.

Halaman utama Cockpit menampilkan ringkasan sistem: pemakaian CPU, memori, swap, ruang disk, dan lalu lintas jaringan. Menu navigasi memberi akses ke:

- **Services**: status, start, stop, enable, dan log unit systemd.
- **Logs**: penelusuran journal dengan filter waktu dan prioritas.
- **Storage**: daftar filesystem, mount, dan pengelolaan perangkat sesuai plugin yang terpasang.
- **Networking**: status antarmuka dan koneksi NetworkManager.
- **Accounts**: pengelolaan akun lokal.
- **Terminal**: sesi shell di browser, dengan hak yang sama seperti login SSH.

Gunakan Cockpit untuk diagnosis cepat, misalnya melihat unit yang gagal lalu membuka log-nya. Untuk perubahan massal dan otomasi, tetap gunakan perintah CLI agar dapat dicatat dan diulang.

## Keamanan akses

> [!WARNING]
> Jangan membuka port 9090 Cockpit ke internet publik. Batasi akses ke jaringan manajemen tepercaya dengan firewall atau aturan organisasi, dan gunakan HTTPS dengan sertifikat yang sesuai.

Jika server hanya dapat dijangkau lewat SSH, buat tunnel lokal:

```bash
ssh -L 9091:localhost:9090 <user>@servera.lab.example.com
```

Lalu buka `https://localhost:9091` di browser. Port lokal 9091 dipilih agar tidak bentrok dengan Cockpit di komputer Anda. Tunnel ini memakai autentikasi dan enkripsi SSH, tetapi jangan meninggalkannya terbuka tanpa pengawasan.

## Troubleshooting akses

Jika halaman tidak terbuka, periksa berurutan: `systemctl status cockpit.socket`, `sudo ss -tulpn | grep ':9090'`, `sudo firewall-cmd --list-services`, dan log dengan `sudo journalctl -u cockpit -n 50 --no-pager`. Pastikan juga SELinux dalam mode enforcing tidak memblokir perubahan port; jika port diubah dari 9090, label SELinux perlu disesuaikan.

## Checklist

- [ ] `cockpit.socket` aktif dan mendengarkan pada port 9090.
- [ ] Layanan `cockpit` dibuka hanya untuk jaringan manajemen.
- [ ] Login memakai akun lokal dengan hak `sudo` yang sesuai.
- [ ] Sertifikat self-signed hanya diterima di lab, bukan di jaringan publik.
- [ ] Troubleshooting dimulai dari status socket, port, dan firewall.

Pelajaran terkait: [Guided Exercise: Server Jarak Jauh](/system-administration/113-guided-exercise-server-jarak-jauh), [Membuat Laporan Diagnostik](/system-administration/114-membuat-laporan-diagnostik), dan [Mendeteksi dan Menyelesaikan Masalah dengan Red Hat Insights](/system-administration/116-mendeteksi-dan-menyelesaikan-masalah-dengan-red-hat-insights).
