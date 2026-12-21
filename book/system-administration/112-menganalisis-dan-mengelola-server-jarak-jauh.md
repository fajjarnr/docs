# Menganalisis dan Mengelola Server Jarak Jauh

Administrator jarang duduk di depan konsol server. SSH tetap menjadi jalur utama untuk perintah teks dan otomasi, tetapi RHEL 9 juga menyediakan antarmuka berbasis browser yang disebut RHEL Web Console. Antarmuka ini dibangun di atas layanan Cockpit dan dipakai untuk memantau kinerja, membaca log, mengelola layanan, jaringan, akun, serta menjalankan terminal dari browser.

## Apa yang bisa dilakukan Web Console

Web Console adalah antarmuka manajemen berbasis web untuk RHEL. Ia memakai server web sendiri dan melindungi koneksi dengan TLS. Secara bawaan, paket `cockpit` sudah terpasang di hampir semua varian instalasi kecuali instalasi minimal, sehingga yang sering kurang hanyalah status socket-nya.

Dari browser Anda dapat melihat grafik kinerja sistem, menelusuri log, mengubah pengaturan lewat alat grafis, dan membuka sesi terminal interaktif. Halaman Overview menampilkan perangkat keras, sistem operasi, dan hostname. Tombol View details and history membuka metrik CPU, memori, I/O disk, serta trafik jaringan. Pengguna tanpa hak admin dapat melihat semua informasi itu, tetapi tidak mengubah nilai.

Bagian Logs menyaring entri berdasarkan rentang tanggal dan prioritas. Pilihannya mencakup Debug and above sampai Alert and above atau Error and above; standarnya adalah hari berjalan. Dengan membuka satu baris, Anda melihat waktu, prioritas, fasilitas syslog, hostname pengirim pesan, dan detail lain seperti konteks SELinux atau PID proses terkait.

Terminal di navigasi kiri membuka sesi shell tempat pengguna sudah login. Perintah seperti `ls /var/log`, `id`, dan `ps au` cepat memberi gambaran saat masalah izin atau proses muncul. Untuk kebutuhan yang tidak didukung alat grafis, terminal ini menjadi jalan keluar.

## Mengaktifkan dan mengamankan akses

Pasang paket bila belum ada, aktifkan socket, lalu buat aturan firewall bila profil yang dipakai tidak sudah menyediakan layanan `cockpit`:

```bash
rpm -q cockpit || sudo dnf install cockpit
sudo systemctl enable --now cockpit.socket
sudo firewall-cmd --permanent --add-service=cockpit
sudo firewall-cmd --reload
```

Socket mendengarkan pada TCP port 9090. Verifikasi status dan port sebelum mengarahkan browser:

```bash
systemctl status cockpit.socket --no-pager
sudo ss -tulpn | grep ':9090'
sudo firewall-cmd --list-services
```

```text
$ systemctl status cockpit.socket --no-pager
● cockpit.socket - Cockpit Web Service Socket
     Loaded: loaded (/usr/lib/systemd/system/cockpit.socket; enabled; preset: disabled)
     Active: active (listening) since Mon 2026-12-21 10:15:00 WIB; 1min ago
     Listen: [::]:9090 (Stream)
```

Buka `https://<nama-server>:9090`. Sertifikat bawaan bersifat self-signed, sehingga browser memberi peringatan pada koneksi pertama. Untuk produksi, ganti dengan sertifikat yang ditandatangani CA; petunjuknya ada di halaman manual `cockpit-ws(8)`. Kredensial login adalah akun lokal sistem, termasuk `root`, dengan kata sandi yang sama seperti di konsol.

Secara bawaan sesi berjalan dalam mode Limited access. Pengguna yang memiliki hak cukup dapat menekan tombol Limited access atau Turn on administrative access, lalu memasukkan kata sandi untuk beralih ke Administrative access. Tombol yang sama bisa dipakai untuk kembali ke mode terbatas. Pengguna biasa tetap bisa mengubah kata sandi sendiri dan mengelola kunci publik SSH lewat halaman Accounts.

Dalam mode admin, menu Services menampilkan tab System, Targets, dan Sockets. Anda dapat mencari unit, lalu start, stop, enable, restart, atau mask menurut kebutuhan. Menu Networking menampilkan statistik, konfigurasi firewall, dan log jaringan; pada halaman antarmuka, alamat IPv4 dapat ditambah lewat tautan edit, tombol plus pada daftar Manual, lalu Apply. Menu Accounts menyediakan Create new account untuk membuat akun lokal baru. Menu Overview juga menyediakan opsi reboot dan shutdown.

> [!WARNING]
> Jangan membuka port 9090 ke internet publik. Batasi akses ke jaringan manajemen tepercaya dan gunakan sertifikat yang sesuai. Hindari menjadikan opsi `-k` pada `curl` sebagai kebiasaan.

Jika server hanya bisa dijangkau lewat SSH, tunnel lokal tetap memungkinkan akses browser:

```bash
ssh -L 9091:localhost:9090 <user>@servera.lab.example.com
```

Lalu buka `https://localhost:9091`. Port lokal 9091 dipilih agar tidak bentrok dengan Web Console di komputer sendiri. Tunnel memakai autentikasi dan enkripsi SSH, tetapi jangan dibiarkan terbuka tanpa pengawasan.

## Mengubah kata sandi di Web Console

Pengguna dapat mengganti kata sandi sendiri setelah masuk ke Web Console. Klik tombol Accounts di bilah navigasi, lalu klik label akun sendiri untuk membuka halaman rincian akun. Tekan tombol Set password, lalu isi kolom Old password dengan kata sandi lama, New password dengan kata sandi baru, dan Confirm new password dengan mengulang kata sandi baru yang sama. Tekan tombol Set password lagi untuk menyimpan. Bila kata sandi lama salah atau kedua kolom kata sandi baru tidak cocok, Web Console menolak perubahan. Untuk pengguna tanpa hak admin, penggantian kata sandi dan pengelolaan kunci publik SSH adalah perubahan yang masih diizinkan.

## Membuat laporan diagnostic dari browser

Bagian Diagnostic Reports hanya tersedia bagi pengguna dengan hak admin. Setelah masuk ke halaman itu, jalankan report dengan label, tunggu hingga status Done, lalu unduh arsipnya. Jalur ini menghasilkan berkas yang sama fungsinya dengan `sos report` dari baris perintah, yang dibahas di [Membuat Laporan Diagnostik](/system-administration/114-membuat-laporan-diagnostik).

## Troubleshooting akses

Jika halaman tidak terbuka, periksa berurutan status socket, port yang mendengarkan, daftar layanan firewall, dan log dengan `sudo journalctl -u cockpit -n 50 --no-pager`. Pastikan pula alamat yang diketik sudah benar dan sertifikat diterima. Jika port diubah dari 9090, label SELinux perlu disesuaikan agar layanan tetap bisa berjalan dalam mode enforcing.

Rujukan lanjutan: halaman manual `cockpit(1)`, `cockpit-ws(8)`, dan `cockpit.conf(5)`, serta panduan Managing Systems Using the RHEL 9 Web Console di dokumentasi Red Hat.

## Checklist

- [ ] `cockpit.socket` aktif dan mendengarkan pada port 9090.
- [ ] Layanan `cockpit` dibuka hanya untuk jaringan manajemen.
- [ ] Login memakai akun lokal, dengan eskalasi ke Administrative access bila diperlukan.
- [ ] Sertifikat self-signed hanya diterima di lab, bukan di jaringan publik.
- [ ] Metrik, log, terminal, layanan, jaringan, dan akun dapat dibaca tanpa perubahan yang tidak sengaja.
- [ ] Troubleshooting dimulai dari status socket, port, dan firewall.

Pelajaran terkait: [Guided Exercise: Server Jarak Jauh](/system-administration/113-guided-exercise-server-jarak-jauh), [Membuat Laporan Diagnostik](/system-administration/114-membuat-laporan-diagnostik), dan [Mendeteksi dan Menyelesaikan Masalah dengan Red Hat Insights](/system-administration/116-mendeteksi-dan-menyelesaikan-masalah-dengan-red-hat-insights).
