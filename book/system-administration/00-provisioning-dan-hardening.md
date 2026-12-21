# Provisioning dan hardening awal server

Server yang baru dibuat dari image default belum layak menerima traffic publik. Proses provisioning menyiapkan mesin sampai bisa diakses dengan aman, sedangkan hardening menutup permukaan serangan yang tidak diperlukan. Keduanya sebaiknya dijalankan sebagai langkah yang terdokumentasi dan bisa diulang, bukan rangkaian perintah manual yang hanya diingat satu orang.

## Baseline dan provisioning yang bisa diulang

Mulai dari sistem operasi yang didukung dan versinya tercatat. Distribusi seperti Debian, Ubuntu LTS, atau Rocky Linux punya siklus dukungan keamanan yang jelas. Pilih instalasi minimal, lalu tambahkan paket sesuai kebutuhan. Semakin sedikit paket dan layanan yang berjalan, semakin kecil yang harus ditambal.

Simpan konfigurasi awal dalam bentuk kode, misalnya cloud-init atau Ansible, di repositori. Catat juga spesifikasi server, grup keamanan jaringan, dan siapa pemiliknya. Dengan begitu server kedua dan ketiga tidak lahir dari langkah yang berbeda-beda. Perubahan manual di server produksi sebaiknya segera dikembalikan ke definisi kode atau minimal dicatat.

```bash
# Contoh pemeriksaan awal setelah login pertama
cat /etc/os-release
uname -r
systemctl --failed
ss -tulpn
```

## Identitas: hostname, DNS, dan waktu

Hostname yang jelas memudahkan korelasi log dan alert. Gunakan pola seperti `web-01.prod.example.com`, atur dengan `hostnamectl`, lalu pastikan record DNS internal dan publik mengarah ke alamat yang benar. Untuk server yang saling terhubung, pertimbangkan nama internal yang stabil daripada bergantung pada IP.

Sinkronisasi waktu penting untuk TLS, token, log, dan replikasi database. `systemd-timesyncd` cukup untuk banyak kasus, sedangkan `chrony` memberi kontrol lebih baik untuk jaringan yang tidak stabil.

```bash
sudo hostnamectl set-hostname web-01.prod.example.com
timedatectl status
chronyc tracking
```

Jika jam server melenceng jauh, sertifikat bisa dianggap belum atau sudah kedaluwarsa dan tanda tangan log sulit dibandingkan antar mesin.

## Akses pengguna dan SSH

Buat akun personal, bukan akun bersama. Setiap operator memakai kunci SSH sendiri dan mendapat akses `sudo` bila perlu. Nonaktifkan login password dan login langsung sebagai root. Di `/etc/ssh/sshd_config` atau file di `/etc/ssh/sshd_config.d/`, atur setidaknya:

```ini
PermitRootLogin no
PasswordAuthentication no
PubkeyAuthentication yes
AllowUsers deploy admin
```

Selalu uji konfigurasi dan buka sesi SSH baru sebelum menutup sesi lama. Jika konfigurasi salah, Anda masih punya akses untuk memperbaikinya.

```bash
sudo sshd -t
sudo systemctl reload ssh
```

Untuk akses ke server produksi, pertimbangkan bastion atau VPN agar port SSH tidak terbuka ke seluruh internet. Batasi juga pengguna yang boleh masuk dan cabut kunci milik karyawan yang sudah tidak bertugas.

## Firewall

Firewall host adalah lapisan tambahan setelah security group atau firewall jaringan. Prinsipnya default deny untuk inbound, lalu izinkan port yang benar-benar dibutuhkan. Sebelum mengaktifkan firewall, pastikan port SSH sudah diizinkan dari alamat yang tepat agar Anda tidak terkunci.

```bash
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow from <alamat-admin> to any port 22 proto tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
sudo ufw status verbose
```

Pada sistem yang memakai `nftables` atau firewall cloud, terapkan aturan yang setara. Jangan membuka port database seperti 5432 atau 3306 ke internet. Untuk akses administrasi, lebih baik lewat tunnel SSH atau jaringan privat.

## Pembaruan dan reboot

Pasang pembaruan keamanan secara rutin. `unattended-upgrades` di Debian/Ubuntu atau `dnf-automatic` di keluarga RHEL bisa memasang patch keamanan otomatis. Namun pembaruan kernel dan library inti sering baru aktif setelah reboot. Tentukan kebijakan reboot, misalnya jadwal bulanan atau otomatis pada malam hari, dan pastikan layanan pulih setelah mesin menyala kembali.

```bash
sudo apt update
sudo apt upgrade
sudo reboot
```

Jangan menunda reboot tanpa batas. Server yang sudah berbulan-bulan menjalankan kernel lama sebenarnya belum menerima perbaikan keamanan yang dipasang.

## Kebersihan secret

Secret seperti kunci API, password database, dan private key tidak boleh berada di repositori, image Docker, atau riwayat shell. Gunakan secret manager atau minimal file dengan izin ketat di luar direktori aplikasi. Jangan menaruh secret di variabel lingkungan yang tercetak ke log.

```bash
install -m 600 /dev/null /etc/myapp/secrets.env
sudo chown myapp:myapp /etc/myapp/secrets.env
```

Rotasi secret secara berkala, dan pastikan ada prosedur untuk mencabut kunci yang bocor. Audit akses ke file secret juga bagian dari hardening.

## Checklist

- [ ] Versi OS dan daftar paket tercatat di repositori konfigurasi.
- [ ] Hostname, DNS, dan sinkronisasi waktu sudah benar.
- [ ] Login root dan password SSH dinonaktifkan, kunci personal terdokumentasi.
- [ ] Firewall default deny dan hanya port yang diperlukan yang terbuka.
- [ ] Pembaruan keamanan otomatis aktif dan kebijakan reboot jelas.
- [ ] Secret tidak berada di repositori atau image dan memiliki izin ketat.
