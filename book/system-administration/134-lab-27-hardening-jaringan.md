# Lab 27: Hardening Layanan Jaringan

Server lab Anda menjalankan SSH dan HTTP, ditambah satu layanan lama yang masih membuka port 9000. Tugas Anda adalah merapikan paparan jaringan: membatasi SSH hanya untuk subnet admin, menutup port dan layanan lama, memverifikasi dari klien, serta menyiapkan rencana rollback. Kerjakan di VM lab dengan snapshot dan akses konsol.

## Skenario dan Tujuan

- Menyediakan HTTP yang bisa diakses klien dan memastikan hanya layanan yang dibutuhkan yang mendengarkan.
- Membatasi SSH dengan rich rule hanya dari subnet atau alamat admin.
- Menutup port 9000 dan menghentikan listener lama.
- Membuktikan hasil dengan `ss`, `firewall-cmd`, dan pengujian dari host lain.

## Prasyarat

- VM server dan VM klien admin pada jaringan lab yang sama, atau klien dari hypervisor yang bisa menjangkau server.
- Snapshot `sebelum-lab27`, akses `sudo`, dan konsol VM. Siapkan sesi SSH kedua sebelum mengubah aturan SSH.
- Catat IP server, IP klien admin, dan subnet admin, misalnya `192.168.122.0/24`. Ganti contoh di bawah dengan nilai lab Anda.
- Peringatan: menghapus service `ssh` tanpa rich rule yang benar bisa mengunci akses. Jangan lakukan lewat satu sesi SSH tanpa konsol.

## Tugas

1. Audit awal dengan `sudo ss -tulpn` dan `sudo firewall-cmd --list-all`. Pasang `httpd`, buat halaman uji di `/var/www/html/index.html`, jalankan `restorecon -Rv /var/www/html`, aktifkan layanan, lalu buka `http` secara permanen dan reload. Uji dengan `curl` dari klien admin.

2. Buat skenario layanan lama: jalankan listener terkendali di port 9000 dari direktori `/tmp/legacy`, lalu buka `9000/tcp` secara permanen. Verifikasi dari klien bahwa port itu terbuka.

3. Batasi SSH ke subnet admin. Tambahkan rich rule permanen pada zona `public`, lalu hapus service `ssh` dari zona tersebut, dan reload:

```bash
sudo firewall-cmd --permanent --zone=public --add-rich-rule='rule family="ipv4" source address="192.168.122.0/24" service name="ssh" accept'
sudo firewall-cmd --permanent --zone=public --remove-service=ssh
sudo firewall-cmd --reload
sudo firewall-cmd --zone=public --list-all
```

4. Hapus port 9000 dari firewall, jalankan reload, dan hentikan listener lama. Periksa kembali `ss -tulpn`. Jika ada layanan lain yang mendengarkan dan jelas tidak dipakai, nonaktifkan dengan `systemctl disable --now`; jika ragu, jangan dimatikan dan catat sebagai kandidat.

5. Tulis rencana rollback di `/root/lab27-rollback.txt`: perintah mengembalikan service `ssh`, menghapus rich rule, membuka kembali port bila perlu, dan opsi mengembalikan snapshot. Jika Anda menguji rollback, terapkan ulang hardening setelahnya.

## Verifikasi

- `sudo ss -tulpn` hanya menunjukkan layanan yang dibutuhkan, seperti `sshd` di 22 dan `httpd` di 80; tidak ada listener 9000.
- `sudo firewall-cmd --zone=public --list-all` menampilkan rich rule SSH, tanpa service `ssh` terbuka untuk umum, dan tanpa port 9000.
- Dari klien admin: `ssh user@IP-SERVER` dan `curl -I http://IP-SERVER/` berhasil, sedangkan `curl --max-time 5 http://IP-SERVER:9000/` gagal.
- Jika tersedia host di luar subnet admin, SSH dari host itu gagal.
- `ls -Z /var/www/html/index.html` menunjukkan konteks `httpd_sys_content_t`, dan `ausearch -m avc -ts recent` tidak menunjukkan penolakan baru.
- `systemctl is-active firewalld` dan `getenforce` menunjukkan `active` dan `Enforcing`.

## Pembersihan dan Tantangan

Hentikan listener lama dan hapus direktori `/tmp/legacy` serta halaman uji. Kembalikan snapshot atau terapkan rollback sesuai catatan bila layanan tidak lagi diperlukan. Tantangan: tambahkan rich rule yang membatasi HTTP hanya dari subnet admin, uji dari dalam dan luar subnet, lalu kembalikan aturan HTTP semula dengan aman.
