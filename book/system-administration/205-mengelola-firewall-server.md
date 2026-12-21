# Mengelola Firewall Server

firewalld adalah pengelola firewall default di RHEL 9 dengan backend nftables. Aturan dikelompokkan ke dalam zone berdasarkan tingkat kepercayaan antarmuka atau sumber. Server umumnya memakai zone `public` dengan kebijakan default-deny: semua koneksi masuk ditolak kecuali layanan atau port yang diizinkan secara eksplisit.

## Melihat zone dan aturan aktif

Mulai dengan memeriksa kondisi sebenarnya:

```bash
sudo firewall-cmd --get-active-zones
sudo firewall-cmd --get-default-zone
sudo firewall-cmd --list-all
sudo firewall-cmd --get-zones
```

`--list-all` menampilkan antarmuka, source, service, port, dan rich rule pada zone default. Untuk zone lain gunakan `--zone=internal --list-all`, atau lihat semuanya dengan `--list-all-zones`.

Contoh output (nilai dapat berbeda):

```text
$ sudo firewall-cmd --list-all
public (active)
  target: default
  icmp-block-inversion: no
  interfaces: eth0
  sources:
  services: cockpit dhcpv6-client ssh
  ports:
  protocols:
  forward: no
  masquerade: no
  forward-ports:
  source-ports:
  icmp-blocks:
  rich rules:
```

Zone `public` menolak koneksi masuk yang tidak cocok dengan service, port, atau rich rule yang diizinkan. Jangan mematikan firewalld saat koneksi gagal; cari layanan dan port yang dibutuhkan, lalu buka secara spesifik.

## Runtime dan konfigurasi permanen

firewalld menyimpan dua konfigurasi. Perubahan tanpa `--permanent` hanya berlaku sampai reboot atau reload. Perubahan dengan `--permanent` disimpan di `/etc/firewalld/` dan berlaku setelah `--reload` atau reboot:

```bash
# uji di runtime
sudo firewall-cmd --add-service=https

# simpan permanen
sudo firewall-cmd --permanent --add-service=https
sudo firewall-cmd --reload
sudo firewall-cmd --list-services
```

Jika aturan runtime sudah teruji, salin seluruh konfigurasi runtime ke permanen:

```bash
sudo firewall-cmd --list-all-zones
sudo firewall-cmd --runtime-to-permanent
sudo firewall-cmd --permanent --list-all
```

`--runtime-to-permanent` menyalin semua perubahan runtime di semua zone, bukan hanya aturan terakhir. Tinjau `--list-all-zones` lebih dulu. Sebaliknya, `--reload` membuang perubahan runtime yang belum disimpan.

> [!WARNING]
> `firewall-cmd --reload` menghapus semua aturan runtime yang belum permanen. Simpan aturan yang sudah diuji dengan `--runtime-to-permanent` sebelum reload atau reboot.

## Membuka service dan port

Service adalah definisi port yang dikenal firewalld, misalnya `ssh`, `http`, `https`, `nfs`, dan `samba`. Port membuka nomor dan protokol tertentu secara manual:

```bash
sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --permanent --add-port=8080/tcp
sudo firewall-cmd --reload
sudo firewall-cmd --list-services
sudo firewall-cmd --list-ports
```

Daftar service yang dikenal tersedia lewat `firewall-cmd --get-services`. Detail port suatu service dapat dilihat dengan `firewall-cmd --info-service=http`. Jika aplikasi tidak memiliki definisi service, buka port secara eksplisit dan catat alasannya. Untuk menutup akses, ganti `--add-` menjadi `--remove-`.

## Rich rule untuk aturan spesifik

Rich rule memungkinkan aturan yang lebih rinci, misalnya hanya mengizinkan SSH dari subnet admin:

```bash
sudo firewall-cmd --permanent --zone=public --add-rich-rule='rule family="ipv4" source address="192.0.2.0/24" service name="ssh" accept'
sudo firewall-cmd --reload
sudo firewall-cmd --list-rich-rules
```

Rich rule `accept` hanya menambah pengecualian. Jika service `ssh` masih terbuka untuk semua, aturan tersebut belum membatasi apa pun. Untuk membatasi SSH, tambahkan rich rule permanen lebih dulu, reload, uji dari klien di subnet yang diizinkan, lalu hapus service `ssh` dari zone:

```bash
sudo firewall-cmd --permanent --zone=public --remove-service=ssh
sudo firewall-cmd --reload
sudo firewall-cmd --zone=public --list-all
```

> [!CAUTION]
> Di RHEL 9, menghapus service `ssh` dari zone menutup akses SSH bagi klien yang tidak cocok dengan rich rule, walaupun rich rule `accept` untuk SSH sudah ada. Rich rule hanya mengizinkan sumber yang cocok; service `ssh` yang dihapus tidak lagi terbuka untuk klien lain. Karena itu, tambahkan rich rule permanen lebih dulu, reload, uji dari klien di subnet yang benar, baru hapus service `ssh`. Jika urutan terbalik atau subnet salah, SSH dapat tertutup sepenuhnya. Siapkan akses konsol dan sesi SSH kedua sebelum mengubah aturan SSH.

Untuk membuang rich rule, gunakan teks aturan yang sama dengan `--remove-rich-rule`. Uji lagi dari klien di dalam dan di luar subnet.

## Source, antarmuka, dan panic mode

Selain rich rule, subnet dapat dimasukkan ke zone tertentu sebagai source, dan antarmuka dapat dipindahkan ke zone lain:

```bash
sudo firewall-cmd --permanent --zone=internal --add-source=192.0.2.0/24
sudo firewall-cmd --permanent --zone=internal --change-interface=eth1
sudo firewall-cmd --reload
sudo firewall-cmd --zone=internal --list-all
```

Panic mode memblokir semua lalu lintas masuk dan keluar, termasuk SSH:

```bash
sudo firewall-cmd --panic-on
sudo firewall-cmd --query-panic
sudo firewall-cmd --panic-off
```

> [!WARNING]
> `firewall-cmd --panic-on` dari sesi SSH langsung memutus koneksi Anda. Hanya gunakan dari konsol lokal saat benar-benar perlu mengisolasi mesin.

firewalld memakai nftables. Jangan mencampur perubahan langsung dengan `nft` dan firewalld; aturan manual dapat tertimpa saat reload. Utamakan rich rule atau direct rule firewalld, dan periksa port yang mendengarkan dengan `sudo ss -tulpn`.

## Checklist

- [ ] Zone default, zone aktif, dan antarmukanya dipahami.
- [ ] Setiap aturan yang dibuka disimpan permanen dan diuji setelah reload.
- [ ] Perubahan runtime yang lolos uji disimpan dengan `--runtime-to-permanent`.
- [ ] Rich rule dipasang sebelum service `ssh` dihapus, lalu diuji dari dalam dan luar subnet.
- [ ] Akses konsol atau sesi SSH kedua tersedia sebelum mengubah aturan SSH.

Pelajaran terkait: [Guided Exercise: Firewall Server](/system-administration/206-guided-exercise-firewall-server), [Mengontrol Label Port SELinux](/system-administration/207-mengontrol-label-port-selinux), dan [Lab: Mengelola Keamanan Jaringan](/system-administration/209-lab-mengelola-keamanan-jaringan).
