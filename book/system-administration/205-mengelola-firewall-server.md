# Mengelola Firewall Server

Firewalld tidak bekerja sendirian. Ia adalah pengelola dinamis yang duduk di atas nftables, kerangka pemfilteran paket di kernel. Memahami kedua lapis ini membantu ketika sebuah aturan tidak berperilaku seperti yang dibayangkan, terutama saat aturan runtime bertemu aturan permanen.

## Dari netfilter ke nftables

Kernel Linux menyediakan kerangka `netfilter` untuk operasi lalu lintas jaringan: penyaringan paket, network address translation, dan translasi port. Di dalam kerangka ini ada hook, yaitu rutinitas kernel yang menyela peristiwa yang terjadi pada stack jaringan, misalnya sebuah paket masuk melalui antarmuka, lalu menjalankan rutinitas terkait berupa aturan firewall.

`nftables` dibangun di atas netfilter dan menjadi inti firewall sistem di RHEL 9. Kerangka ini menggantikan `iptables` yang sudah usang. Perbandingannya praktis: `iptables` memerlukan satu aturan per protokol dan memakai alat terpisah untuk tiap keluarga, antara lain `iptables`, `ip6tables`, `arptables`, dan `ebtables`. Dengan `nftables`, satu aturan dapat berlaku untuk IPv4 dan IPv6 sekaligus, dan seluruh protokol dikelola lewat satu utilitas userspace, `nft`. Konfigurasi lama yang masih memakai `iptables` dapat diterjemahkan memakai `iptables-translate` dan `ip6tables-translate`.

Di atas nftables berjalan layanan `firewalld`, front end yang dianjurkan dan termasuk dalam paket `firewalld`. Firewalld menyederhanakan pengelolaan dengan mengelompokkan traffic ke dalam zone. Penentuan zone sebuah paket mengikuti urutan ini:

1. Jika alamat IP sumber paket sudah ditetapkan ke sebuah zone, aturan zone itu yang dipakai.
2. Jika tidak, paket mengikuti zone antarmuka jaringan tempat ia masuk.
3. Jika antarmuka tidak memiliki zone, paket masuk ke zone default.

Zone default bukan zone tersendiri, melainkan sebutan yang diberikan kepada salah satu zone yang sudah ada. Awalnya `public` ditetapkan sebagai default, sedangkan antarmuka loopback `lo` dipetakan ke zone `trusted`. Kebanyakan zone mengizinkan lalu lintas yang cocok dengan port, protokol, atau service yang tercantum, dan menolak sisanya. Zone `trusted` adalah pengecualian karena mengizinkan semua lalu lintas. Semua zone mengizinkan koneksi masuk yang masih merupakan kelanjutan dari sesi yang dimulai sistem, serta semua koneksi keluar.

Bagi laptop yang berpindah jaringan, NetworkManager dapat menetapkan zone otomatis per koneksi. Dengan begitu `sshd` bisa tetap dapat dijangkau di jaringan rumah atau kantor, tetapi tidak di jaringan WiFi publik.

### Zone bawaan

Firewalld menyediakan zone siap pakai yang bisa disesuaikan. Ringkasan kondisi awalnya:

| Zone | Konfigurasi awal |
| --- | --- |
| `trusted` | Mengizinkan semua lalu lintas masuk. |
| `home` | Menolak masuk kecuali terkait koneksi keluar atau cocok dengan `ssh`, `mdns`, `ipp-client`, `samba-client`, `dhcpv6-client`. |
| `internal` | Sama seperti `home` pada kondisi awal. |
| `work` | Menolak masuk kecuali terkait koneksi keluar atau cocok dengan `ssh`, `ipp-client`, `dhcpv6-client`. |
| `public` | Menolak masuk kecuali terkait koneksi keluar atau cocok dengan `ssh`, `dhcpv6-client`. Zone default untuk antarmuka baru. |
| `external` | Seperti `work`, ditambah masquerade untuk IPv4 yang diteruskan sehingga tampak berasal dari alamat antarmuka keluar. |
| `dmz` | Menolak masuk kecuali terkait koneksi keluar atau cocok dengan `ssh`. |
| `block` | Menolak semua lalu lintas masuk kecuali yang terkait koneksi keluar. |
| `drop` | Membuang semua lalu lintas masuk kecuali yang terkait koneksi keluar, bahkan tanpa balasan ICMP. |

Daftar zone dan tujuan penggunaannya ada di halaman manual `firewalld.zones(5)`.

### Service bawaan

Service adalah definisi port dan protokol yang sudah dikenal firewalld. Memakai definisi ini lebih aman daripada mencari sendiri nomor port yang dibutuhkan, seperti halnya service `nfs` yang mencakup beberapa port. Beberapa service yang sering muncul di zone default:

| Service | Konfigurasi |
| --- | --- |
| `ssh` | Server SSH lokal, lalu lintas ke 22/tcp. |
| `dhcpv6-client` | Klien DHCPv6 lokal, 546/udp pada jaringan fe80::/64. |
| `ipp-client` | Cetak IPP lokal, 631/udp. |
| `samba-client` | Klien berbagi berkas dan cetak Windows, 137/udp dan 138/udp. |
| `mdns` | Resolusi nama mDNS lokal, 5353/udp ke 224.0.0.251 (IPv4) atau ff02::fb (IPv6). |
| `cockpit` | Antarmuka web RHEL untuk mengelola dan memantau sistem, port 9090. |

Daftar lengkapnya:

```bash
sudo firewall-cmd --get-services
sudo firewall-cmd --info-service=http
```

Jika tidak ada definisi yang sesuai, port dan protokol dapat ditentukan sendiri. Baik service maupun port dapat ditinjau dari web console.

## Mengelola firewalld

Ada dua jalur pengelolaan: web console dan `firewall-cmd`. Web console cocok untuk perubahan sesekali, sedangkan `firewall-cmd` dipakai di server tanpa grafis dan di skrip. Di web console, masuk dan tingkatkan hak lewat tombol Limited access atau Turn on administrative access, lalu masukkan kata sandi. Kembali ke mode akses terbatas setelah selesai. Pilih Networking di menu kiri, lalu Edit rules and zones pada bagian Firewall. Halaman Firewall menampilkan zone aktif dan service yang diizinkan; panah di samping nama service membuka rinciannya, sedangkan tombol Add services di pojok kanan atas zone menambah service. Di halaman Add Services, gunakan kolom Filter services, misalnya `http`, centang service yang diinginkan, lalu klik Add services.

Perintah `firewall-cmd` berbicara langsung dengan daemon firewalld dan terpasang bersama paketnya. Kebanyakan perintah berlaku pada konfigurasi runtime. Penambahan `--permanent` menyimpan aturan, tetapi aturan tersebut baru aktif setelah `firewall-cmd --reload` membaca konfigurasi permanen sebagai konfigurasi runtime baru. Opsi `--zone=ZONE` menentukan zone sasaran; bila dihilangkan, zone default yang dipakai. Untuk alamat jaringan gunakan notasi CIDR, misalnya `192.168.1.0/24`.

| Perintah | Fungsi |
| --- | --- |
| `--get-default-zone` | Menampilkan zone default saat ini. |
| `--set-default-zone=ZONE` | Menetapkan zone default, baik di runtime maupun permanen. |
| `--get-zones` | Menampilkan semua zone yang tersedia. |
| `--get-active-zones` | Menampilkan zone yang sedang dipakai beserta antarmuka dan source-nya. |
| `--add-source=CIDR [--zone=ZONE]` | Mengarahkan seluruh traffic dari alamat atau jaringan ke zone tertentu. |
| `--remove-source=CIDR [--zone=ZONE]` | Menghapus aturan source dari zone. |
| `--add-interface=INTERFACE [--zone=ZONE]` | Mengarahkan traffic dari antarmuka ke zone. |
| `--change-interface=INTERFACE [--zone=ZONE]` | Memindahkan antarmuka dari zone saat ini ke zone lain. |
| `--list-all [--zone=ZONE]` | Menampilkan antarmuka, source, service, dan port zone. |
| `--list-all-zones` | Menampilkan informasi semua zone. |
| `--add-service=SERVICE [--zone=ZONE]` | Mengizinkan traffic menuju service. |
| `--add-port=PORT/PROTOCOL [--zone=ZONE]` | Mengizinkan traffic menuju port dan protokol tertentu. |
| `--remove-service=SERVICE [--zone=ZONE]` | Menghapus service dari daftar yang diizinkan. |
| `--remove-port=PORT/PROTOCOL [--zone=ZONE]` | Menghapus port dari daftar yang diizinkan. |
| `--reload` | Membuang konfigurasi runtime dan menerapkan konfigurasi permanen. |

Contoh berikut menetapkan `dmz` sebagai default, memasukkan jaringan `192.168.0.0/24` ke zone `internal`, lalu membuka port untuk `mysql` di zone tersebut:

```bash
sudo firewall-cmd --set-default-zone=dmz
sudo firewall-cmd --permanent --zone=internal --add-source=192.168.0.0/24
sudo firewall-cmd --permanent --zone=internal --add-service=mysql
sudo firewall-cmd --reload
```

Untuk memasukkan satu alamat IPv4 ke zone `public`:

```bash
sudo firewall-cmd --permanent --zone=public --add-source=172.25.25.11/32
sudo firewall-cmd --reload
```

## Memeriksa kondisi dan menyimpan aturan

Mulailah dari kondisi yang sebenarnya, bukan dari dugaan:

```bash
sudo firewall-cmd --get-active-zones
sudo firewall-cmd --get-default-zone
sudo firewall-cmd --list-all
sudo firewall-cmd --get-zones
```

Contoh keluaran (nilai dapat berbeda):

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

Untuk zone lain gunakan `--zone=internal --list-all`; untuk semuanya gunakan `--list-all-zones`.

Firewalld menyimpan dua konfigurasi. Perubahan tanpa `--permanent` hanya berlaku sampai reboot atau reload. Perubahan dengan `--permanent` tersimpan di `/etc/firewalld/` dan aktif setelah reload:

```bash
sudo firewall-cmd --add-service=https
sudo firewall-cmd --permanent --add-service=https
sudo firewall-cmd --reload
sudo firewall-cmd --list-services
```

Jika serangkaian uji runtime sudah terbukti benar, salin seluruhnya ke konfigurasi permanen:

```bash
sudo firewall-cmd --list-all-zones
sudo firewall-cmd --runtime-to-permanent
sudo firewall-cmd --permanent --list-all
```

`--runtime-to-permanent` menyalin semua perubahan runtime di semua zone, bukan hanya aturan terakhir. Karena itu, tinjau `--list-all-zones` lebih dulu.

> [!WARNING]
> `firewall-cmd --reload` membuang semua aturan runtime yang belum permanen. Simpan aturan yang sudah diuji dengan `--runtime-to-permanent` sebelum reload atau reboot.

Untuk membuka service dan port:

```bash
sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --permanent --add-port=8080/tcp
sudo firewall-cmd --reload
sudo firewall-cmd --list-services
sudo firewall-cmd --list-ports
```

Untuk menutup akses, ganti `--add-` dengan `--remove-`.

## Rich rule dan pembatasan SSH

Ketika sintaks dasar tidak cukup, firewalld menyediakan rich rule. Berikut contoh yang hanya mengizinkan SSH dari subnet admin:

```bash
sudo firewall-cmd --permanent --zone=public --add-rich-rule='rule family="ipv4" source address="192.0.2.0/24" service name="ssh" accept'
sudo firewall-cmd --reload
sudo firewall-cmd --list-rich-rules
```

Rich rule `accept` hanya menambah pengecualian. Selama service `ssh` masih terbuka untuk semua, aturan itu belum membatasi apa pun. Urutannya harus: pasang rich rule permanen, reload, uji dari klien di subnet yang diizinkan, baru hapus service `ssh`:

```bash
sudo firewall-cmd --permanent --zone=public --remove-service=ssh
sudo firewall-cmd --reload
sudo firewall-cmd --zone=public --list-all
```

> [!CAUTION]
> Di RHEL 9, menghapus service `ssh` menutup akses bagi klien yang tidak cocok dengan rich rule. Siapkan akses konsol dan sesi SSH kedua sebelum mengubah aturan SSH. Jika urutan terbalik atau subnet salah, SSH dapat tertutup sepenuhnya.

Rich rule dihapus dengan teks aturan yang sama lewat `--remove-rich-rule`. Uji ulang dari klien di dalam dan di luar subnet. Jika rich rule pun tidak cukup, ada Direct Configuration rules yang mencampur sintaks `nft` mentah ke dalam aturan firewalld; konfigurasi tingkat lanjut ini berada di luar cakupan pelajaran ini.

Zone juga dapat diatur lewat source dan antarmuka:

```bash
sudo firewall-cmd --permanent --zone=internal --add-source=192.0.2.0/24
sudo firewall-cmd --permanent --zone=internal --change-interface=eth1
sudo firewall-cmd --reload
sudo firewall-cmd --zone=internal --list-all
```

Panic mode memblokir semua traffic masuk dan keluar, termasuk SSH:

```bash
sudo firewall-cmd --panic-on
sudo firewall-cmd --query-panic
sudo firewall-cmd --panic-off
```

> [!WARNING]
> `firewall-cmd --panic-on` dari sesi SSH langsung memutus koneksi Anda. Gunakan hanya dari konsol lokal saat benar-benar perlu mengisolasi mesin.

Firewalld memakai nftables, jadi jangan mencampur perubahan langsung dengan `nft`; aturan manual dapat tertimpa saat reload. Utamakan rich rule atau direct rule firewalld, dan periksa port yang mendengarkan dengan `sudo ss -tulpn`.

Halaman manual yang berguna: `firewall-cmd(1)`, `firewalld(1)`, `firewalld.zone(5)`, `firewalld.zones(5)`, dan `nft(8)`.

## Checklist

- [ ] Zone default, zone aktif, dan antarmukanya dipahami.
- [ ] Setiap aturan yang dibuka disimpan permanen dan diuji setelah reload.
- [ ] Perubahan runtime yang lolos uji disimpan dengan `--runtime-to-permanent`.
- [ ] Rich rule dipasang sebelum service `ssh` dihapus, lalu diuji dari dalam dan luar subnet.
- [ ] Akses konsol atau sesi SSH kedua tersedia sebelum mengubah aturan SSH.

Pelajaran terkait: [Guided Exercise: Firewall Server](/system-administration/206-guided-exercise-firewall-server), [Mengontrol Label Port SELinux](/system-administration/207-mengontrol-label-port-selinux), dan [Lab: Mengelola Keamanan Jaringan](/system-administration/209-lab-mengelola-keamanan-jaringan).
