# Memvalidasi Konfigurasi Jaringan

Konfigurasi jaringan sering terlihat benar di berkas tetapi gagal saat dipakai. Validasi berarti membuktikan tiap lapisan bekerja: perangkat dikenali, alamat dan rute benar, nama bisa di-resolve, port mendengarkan, dan aplikasi merespons. Urutan pemeriksaan ini penting karena gejala di lapisan atas sering berakar di lapisan bawah.

## Perangkat dan alamat MAC

Mulai dari daftar perangkat. `ip link show` menampilkan semua antarmuka, termasuk `lo` yang merupakan loopback yang menghubungkan mesin ke dirinya sendiri. Alamat hardware (MAC) tercantum setelah `link/ether`. Bila perangkat fisik atau VM diketahui alamat MAC-nya, nilai itu bisa dipakai untuk memastikan mana antarmuka yang tersambung ke jaringan yang mana, karena nama antarmuka bisa berbeda antar platform.

```bash
ip link show
ip -br link
nmcli device status
```

Perhatikan status `UP` pada antarmuka aktif. Dari `nmcli device status`, status `connected` berarti profil NetworkManager aktif, `disconnected` berarti perangkat ada tanpa profil yang dipakai, dan `unmanaged` berarti NetworkManager tidak mengurusnya. Bila link belum siap, periksa kabel, konektivitas virtual, atau pengelolaan perangkat.

## Alamat, scope, dan statistik

Satu antarmuka bisa memegang beberapa alamat IPv4 maupun IPv6. Perintah `ip addr show` memperlihatkan baris `inet` untuk IPv4 dan `inet6` untuk IPv6, lengkap dengan panjang prefix dan scope. Alamat IPv6 ber-scope `global` lazim dipakai untuk komunikasi umum, sedangkan yang ber-scope `link` hanya berlaku di tautan Ethernet lokal.

```bash
ip -br addr
ip -s link show ens192
```

Opsi `-s` menampilkan penghitung statistik per antarmuka: jumlah byte dan paket yang diterima (RX) serta dikirim (TX), beserta `errors`, `dropped`, `overrun`, `carrier`, dan `collsns`. Counter yang terus naik untuk error atau paket yang dijatuhkan menjadi petunjuk adanya masalah pada link, bukan sekadar gangguan aplikasi.

Contoh keluaran (nilai dapat berbeda):

```text
$ nmcli device status
DEVICE  TYPE      STATE      CONNECTION
ens192  ethernet  connected  ens192-static
lo      loopback  unmanaged  --

2: ens192: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc fq_codel state UP
    link/ether 52:54:00:00:fa:0a brd ff:ff:ff:ff:ff:ff
    RX: bytes  packets  errors  dropped overrun mcast
    269850     2931     0       0       0       0
    TX: bytes  packets  errors  dropped carrier collsns
    300556     3250     0       0       0       0
```

## Tabel rute

Tabel rute menentukan antarmuka yang dipakai untuk tujuan tertentu. Entri untuk jaringan yang terhubung langsung dikirim lewat perangkat yang bersangkutan, sedangkan tujuan lain mengikuti rute default menuju router gateway. Bila ada beberapa rute default, bandingkan metric dan profil yang menghasilkan tiap rute.

```bash
ip route
ip -6 route
ip route get 198.51.100.40
```

Pada IPv6, tabel rute memuat entri `unreachable` untuk ruang yang tidak dipakai, rute `2001:db8:0:1::/64` dan `fe80::/64` lewat antarmuka lokal, serta rute default `::/0` menuju router. Bila sistem punya beberapa antarmuka, rute ke `fe80::/64` muncul untuk masing-masing alamat link-local.

## Menguji konektivitas

Perintah `ping` mengirim echo request dan berjalan terus sampai ditekan Ctrl+c, kecuali jumlah paket dibatasi dengan `-c`. Ringkasan di akhir menampilkan paket terkirim, diterima, persentase kehilangan, serta waktu tempuh minimum, rata-rata, maksimum, dan deviasi. `ping6` adalah versi IPv6 dan menerima alamat IPv6.

```bash
ping -c 3 127.0.0.1
ping -c 3 192.0.2.1
ping -c 3 1.1.1.1
ping6 2001:db8:0:1::1
```

Untuk alamat link-local maupun grup multicast all-nodes `ff02::1`, antarmuka harus disebut secara eksplisit lewat pengenal zone seperti `ff02::1%ens192`. Bila dihilangkan, perintah gagal dengan pesan `connect: Invalid argument`. Menjalankan `ping6 ff02::1%ens192` berguna untuk menemukan node IPv6 lain di jaringan lokal; balasan yang ditandai `DUP!` berasal dari beberapa host. Alamat link-local juga bisa dipakai seperti alamat biasa, misalnya untuk `ssh` ke host lain dalam satu tautan, asalkan pengenal antarmukanya disertakan.

Ping ke alamat publik bisa gagal bila ICMP difilter, jadi perlakukan sebagai temuan, bukan kesimpulan mutlak.

## Melacak jalur paket

Bila tujuan jauh tidak tercapai, jalur antar router bisa diperiksa dengan `tracepath` atau `traceroute`. Keduanya memakai paket UDP secara default, dan banyak jaringan memblokir UDP maupun ICMP. `traceroute` punya opsi `-I` untuk ICMP dan `-T` untuk TCP, tetapi perintah ini sering tidak terpasang secara bawaan.

```bash
tracepath access.redhat.com
tracepath6 2001:db8:0:2::451
```

Tiap baris keluaran mewakili satu hop yang dilalui paket, lengkap dengan waktu pergi-pulang (RTT) dan perubahan MTU. Tanda `asymm` berarti paket yang sampai ke router itu kembali lewat jalur yang berbeda, jadi router yang terlihat adalah jalur keluar, bukan jalur pulang. Untuk IPv6, pakai `tracepath6` atau `traceroute -6`.

## Resolusi nama

Bila ping ke alamat IP berhasil tetapi nama gagal, masalah ada di DNS atau `/etc/hosts`. `getent hosts` mengikuti urutan Name Service Switch termasuk berkas hosts, sedangkan `dig` bertanya langsung ke server DNS. Nama port yang dikenal tersimpan di `/etc/services`.

```bash
cat /etc/resolv.conf
nmcli connection show ens192-static | grep -E '^ipv4\.dns|^ipv6\.dns'
getent hosts servera.lab.example.com
dig +short servera.lab.example.com
dig +short servera.lab.example.com @192.0.2.1
```

Bila `getent` berhasil tetapi `dig` gagal, besar kemungkinan jawaban berasal dari `/etc/hosts`. Bila `dig @server` berhasil sementara permintaan biasa gagal, periksa DNS pada profil aktif.

## Port, socket, dan layanan

Socket TCP dibentuk dari alamat IP, protokol, dan nomor port. Layanan biasanya mendengar di port standar, klien memakai port acak yang tersedia, dan `ss` menggantikan `netstat` dari paket `net-tools` yang tidak selalu terpasang.

```bash
sudo ss -tulpn
ss -ta
ss -tnp state established
curl -v --max-time 5 http://192.0.2.10:8080/
sudo firewall-cmd --list-all
```

Tanda `*:ssh` berarti port SSH mendengar di semua alamat IPv4, `[::]:ssh` berarti di semua alamat IPv6, sedangkan `127.0.0.1:smtp` dan `[::1]:smtp` hanya mendengar di loopback. Koneksi `ESTAB` memperlihatkan alamat lokal dan alamat rekan yang terhubung. Opsi yang sering dipakai:

| Opsi | Fungsi |
| --- | --- |
| `-n` | Tampilkan angka, bukan nama antarmuka dan port. |
| `-t` | Tampilkan socket TCP. |
| `-u` | Tampilkan socket UDP. |
| `-l` | Hanya socket yang mendengarkan. |
| `-a` | Semua socket, yang mendengarkan maupun yang terhubung. |
| `-p` | Tampilkan proses yang memakai socket. |
| `-A inet` | Koneksi aktif keluarga `inet`, tanpa socket UNIX lokal; pada `ss` mencakup IPv4 dan IPv6, pada `netstat` hanya IPv4. |

Untuk IPv6 pada `netstat` gunakan `-A inet6`, dan `-46` untuk menampilkan IPv4 serta IPv6 sekaligus.

Galat `Connection refused` biasanya berarti tidak ada yang mendengarkan atau koneksi ditolak tegas, sedangkan timeout sering berarti paket dijatuhkan firewall atau rute. Bila port terbuka di server tetapi gagal diakses dari klien lain, periksa firewall dan routing di antaranya.

> [!WARNING]
> Jangan mematikan `firewalld` sebagai jalan pintas menguji konektivitas. Matikan hanya untuk diagnosis terkontrol di lab, lalu segera nyalakan kembali; di server produksi, buka hanya layanan yang diperlukan dengan aturan permanen.

## Pola kegagalan umum

- Perangkat `DOWN` atau `unmanaged`: periksa link, kabel, atau pengelolaan NetworkManager.
- IP benar tetapi keluar gagal: periksa rute default, gateway, dan NAT.
- IP dapat di-ping tetapi nama gagal: periksa DNS dan `/etc/hosts`.
- Nama resolve tetapi koneksi port gagal: periksa layanan, alamat bind, dan firewall.
- Counter RX/TX menunjukkan error atau drop: periksa link dan statistik antarmuka.
- Koneksi diterima tetapi respons lambat: periksa log aplikasi dan waktu proses.

> [!TIP]
> Catat hasil setiap perintah dan ubah satu hal dalam satu waktu. Setelah perbaikan, ulangi pengujian mulai dari lapisan yang diperbaiki agar penyebab masalah mudah dikaitkan dengan hasilnya.

## Referensi

Manual `ip-link` (8), `ip-address` (8), `ip-route` (8), `ip` (8), `ping` (8), `tracepath` (8), `traceroute` (8), `ss` (8), dan `netstat` (8), serta panduan *Configuring and Managing Networking* untuk RHEL 9.

## Checklist

- [ ] Perangkat, alamat MAC, dan status NetworkManager diperiksa sebelum alamat dan rute.
- [ ] Alamat, prefix, gateway, rute default, dan statistik RX/TX sesuai rencana.
- [ ] Pengujian `ping`, `ping6`, dan `tracepath` denominasi dengan benar, termasuk zone identifier.
- [ ] Resolusi diuji dengan `getent hosts` dan dibandingkan dengan `dig`.
- [ ] Socket yang mendengarkan dan alamat bind diperiksa dengan `sudo ss -tulpn`.
- [ ] Firewall tidak dinonaktifkan sembarangan saat diagnosis.

Pelajaran terkait: [Guided Exercise: Validasi Konfigurasi Jaringan](/system-administration/085-guided-exercise-validasi-konfigurasi-jaringan), [Menjelaskan Konsep Jaringan](/system-administration/082-menjelaskan-konsep-jaringan), dan [Mengonfigurasi Jaringan dari Command Line](/system-administration/086-mengonfigurasi-jaringan-dari-command-line).
