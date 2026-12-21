# Firewalld: Zone dan Service

Firewalld adalah pengelola firewall default di RHEL 9. Ia membagi aturan ke dalam zone, menyimpan konfigurasi runtime dan permanen secara terpisah, dan memakai nftables sebagai backend. Pelajaran ini fokus pada cara membaca zone dan membuka layanan atau port dengan aman.

## Zone dan pola pikir default-deny

Zone adalah kumpulan aturan untuk antarmuka atau sumber dengan tingkat kepercayaan tertentu. Zone default di RHEL 9 biasanya `public`, yang menolak semua koneksi masuk kecuali layanan yang diizinkan. Lihat kondisi saat ini:

```bash
sudo firewall-cmd --get-active-zones
sudo firewall-cmd --get-default-zone
sudo firewall-cmd --list-all
sudo firewall-cmd --get-zones
```

`--list-all` menampilkan antarmuka, source, service, port, dan rich rule pada zone default. Untuk zone lain:

```bash
sudo firewall-cmd --zone=internal --list-all
sudo firewall-cmd --list-all-zones
```

Pola pikirnya default-deny: hanya buka yang benar-benar dibutuhkan. Jangan langsung mematikan firewalld saat koneksi gagal. Cari tahu port dan protokol layanannya, lalu buka secara spesifik. Saat membuka akses, pastikan Anda masih punya sesi lain atau akses konsol, sebab aturan keliru bisa memutus SSH Anda sendiri.

## Runtime dan konfigurasi permanen

Firewalld menyimpan dua konfigurasi. Perubahan tanpa `--permanent` hanya berlaku di runtime sampai reboot atau reload. Perubahan dengan `--permanent` disimpan di `/etc/firewalld/` dan berlaku setelah `--reload` atau reboot.

```bash
# runtime saja
sudo firewall-cmd --add-service=https

# permanen
sudo firewall-cmd --permanent --add-service=https
sudo firewall-cmd --reload
sudo firewall-cmd --list-services
```

Simpan perubahan runtime yang sudah teruji dengan:

```bash
sudo firewall-cmd --runtime-to-permanent
```

`--reload` memuat ulang konfigurasi permanen dan membuang perubahan runtime yang belum disimpan. Setelah reload, verifikasi dengan `--list-all`, bukan hanya `--list-services`, karena aturan bisa ada di zona atau interface yang berbeda.

## Membuka service dan port

Service adalah definisi port dan modul yang dikenal firewalld, misalnya `ssh`, `http`, dan `https`. Port membuka nomor tertentu secara manual.

```bash
sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --permanent --add-port=8443/tcp
sudo firewall-cmd --reload
sudo firewall-cmd --list-services
sudo firewall-cmd --list-ports
```

Untuk menutup, ganti `--add-` dengan `--remove-`. Daftar service yang dikenal bisa dilihat dengan `firewall-cmd --get-services`, dan detailnya ada di `/usr/lib/firewalld/services/`. Jika aplikasi tidak punya definisi service, buka port-nya langsung dan catat alasannya.

## Membuka SSH dengan urutan aman

SSH adalah jalur administrasi Anda, jadi perlakukan dengan hati-hati. Sebelum mengubah aturan, periksa antarmuka dan zone yang menanganinya:

```bash
ip -br addr
sudo firewall-cmd --get-active-zones
sudo firewall-cmd --zone=public --list-services
```

Jika `ssh` belum ada di zone tersebut, tambahkan secara permanen lalu reload. Jangan menghapus service SSH dari runtime sebelum aturan baru terpasang; sesi baru Anda bisa terputus. Untuk membatasi SSH hanya dari jaringan admin, gunakan source atau rich rule yang dibahas di pelajaran berikutnya. Uji selalu dari klien kedua, bukan hanya dari sesi yang sedang terbuka.

## Checklist

- [ ] Zone default dan zone aktif dipahami.
- [ ] Setiap pembukaan layanan disimpan permanen dan diuji setelah reload.
- [ ] Perubahan runtime yang lolos uji disimpan dengan `--runtime-to-permanent`.
- [ ] Ada akses konsol cadangan sebelum mengubah aturan SSH.
- [ ] Daftar port yang dibuka punya alasan dan pemilik yang jelas.
