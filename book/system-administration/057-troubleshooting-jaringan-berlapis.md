# Troubleshooting Jaringan Berlapis

Masalah jaringan terlihat sebagai satu gejala, misalnya "server tidak bisa diakses", padahal penyebabnya bisa berada di link, alamat, rute, DNS, port, firewall, atau aplikasi. Periksa lapisan dari bawah ke atas dan ubah satu hal setiap kali. Jangan mematikan firewall atau menambah rute acak hanya untuk melihat apakah masalah hilang.

Dasar alamat, rute, DNS, dan port ada di [IP, Routing, DNS, dan Port](/system-administration/056-ip-routing-dns-dan-port); pelajaran ini fokus pada urutan pemeriksaan.

## Alur pemeriksaan berlapis

```mermaid
flowchart TD
    A[Link] --> B[IP dan rute]
    B --> C[DNS]
    C --> D[Port]
    D --> E[Firewall]
    E --> F[Aplikasi]
```

Uji lapisan paling bawah lebih dulu. Jika link belum aktif, memeriksa DNS atau aplikasi hanya membuang waktu. Setelah setiap perbaikan, ulangi pengujian dari lapisan yang diperbaiki.

> [!TIP]
> Catat hasil setiap perintah dan perubahan yang dilakukan. Satu perubahan per langkah membuat penyebab masalah mudah dikaitkan dengan hasil pengujian.

## Link dan antarmuka

Mulai dari apakah perangkat ada dan aktif. `ip -br link` menunjukkan status `UP` atau `DOWN`, sedangkan `nmcli device status` menunjukkan apakah NetworkManager mengelola perangkat dan apakah ada profil yang aktif.

```bash
ip -br link
ip -s link show ens192
nmcli device status
journalctl -u NetworkManager -b --no-pager | tail -n 30
```

Contoh output (nilai dapat berbeda):

```text
$ ip -br link
lo               UNKNOWN        00:00:00:00:00:00 <LOOPBACK,UP,LOWER_UP>
ens192           UP             52:54:00:12:34:56 <BROADCAST,MULTICAST,UP,LOWER_UP>
$ nmcli device status
DEVICE  TYPE      STATE      CONNECTION
ens192  ethernet  connected  ens192-static
lo      loopback  unmanaged  --
```

Status `DOWN` pada `ip link` berarti link belum aktif; coba `sudo ip link set ens192 up` untuk menguji, tetapi perbaikan permanen dilakukan lewat `nmcli device connect ens192` atau profil yang benar. Baris `NO-CARRIER` biasanya menunjuk kabel atau port switch yang belum tersambung. Status `unmanaged` biasanya berarti perangkat diatur konfigurasi lama atau aturan khusus. Periksa juga error pada log NetworkManager sebelum menyentuh profil.

## Alamat, rute, dan gateway

Setelah link aktif, pastikan alamat dan prefix benar serta ada rute default. `ip -br addr` menampilkan alamat singkat, `ip route` menampilkan rute IPv4, dan `ip -6 route` untuk IPv6.

```bash
ip -br addr
ip route
ip route get 1.1.1.1
ip neigh show
ping -c 3 127.0.0.1
ping -c 3 <gateway>
ping -c 3 1.1.1.1
tracepath -m 5 1.1.1.1
```

Contoh output (nilai dapat berbeda):

```text
$ ip route
default via 192.0.2.1 dev ens192 proto static metric 100
192.0.2.0/24 dev ens192 proto kernel scope link src 192.0.2.10 metric 100
```

Ping ke loopback menguji tumpukan IP lokal. Ping ke gateway menguji segmen lokal dan alamat yang dipakai. Ping ke alamat publik menguji rute default dan NAT. Bila ping alamat publik gagal, periksa rute default, gateway, atau NAT. Bila ping ke subnet yang sama gagal, periksa prefix dan `ip neigh show`; entri `FAILED` atau `INCOMPLETE` menunjukkan tetangga tidak menjawab ARP. Prefix yang salah juga membuat host mengirim paket lewat gateway yang keliru.

Metric lebih kecil diprioritaskan. Jika ada dua rute default, misalnya dari dua profil, periksa `ip route` sebelum menghapus apa pun. Perubahan manual dengan `ip route add` hanya sementara; simpan rute permanen di profil NetworkManager.

## Resolusi nama

Bila ping ke alamat IP berhasil tetapi nama gagal, masalah ada di resolusi nama. Di RHEL 9, NetworkManager menulis informasi DNS ke `/etc/resolv.conf`, dan urutan sumber nama diatur `/etc/nsswitch.conf`. `getent hosts` mengikuti urutan NSS termasuk `/etc/hosts`, sedangkan `dig` bertanya langsung ke server DNS.

```bash
cat /etc/resolv.conf
nmcli connection show --active | grep -E 'ipv4.dns|ipv6.dns'
getent hosts example.com
dig +short example.com
dig +short example.com @192.0.2.1
```

Bila `getent` berhasil tetapi `dig` gagal, periksa apakah jawabannya berasal dari `/etc/hosts`. Bila `dig @server` berhasil tetapi permintaan biasa gagal, periksa DNS di profil aktif. Gunakan nama FQDN dengan titik akhir saat menguji agar domain `search` tidak menambah pencarian.

## Port, firewall, dan aplikasi

Sampai di sini host dan nama sudah benar, tetapi layanan belum bisa diakses. Periksa apakah proses benar-benar mendengarkan dan di alamat mana. `ss -tulpn` memerlukan `sudo` untuk menampilkan nama proses milik user lain.

```bash
sudo ss -tulpn
ss -tnp state established
curl -v --max-time 5 http://192.0.2.10:8080/
nc -vz 192.0.2.10 8080
sudo firewall-cmd --list-all
```

Contoh output (nilai dapat berbeda):

```text
$ sudo ss -tulpn
Netid State  Recv-Q Send-Q Local Address:Port Peer Address:Port Process
tcp   LISTEN 0      128          0.0.0.0:22       0.0.0.0:*     users:(("sshd",pid=914,fd=3))
tcp   LISTEN 0      128        127.0.0.1:8080     0.0.0.0:*     users:(("python3",pid=3420,fd=3))
udp   UNCONN 0      0          127.0.0.1:323      0.0.0.0:*     users:(("chronyd",pid=1082,fd=5))
```

Proses yang mendengarkan di `127.0.0.1` tidak menerima koneksi dari luar. Jika port tidak muncul di `ss`, periksa `systemctl status` layanan terkait. Jika `ss` menunjukkan port terbuka tetapi koneksi ditolak atau menggantung, periksa firewall di server (`firewall-cmd --list-all` untuk zona aktif) dan di jaringan. Galat `Connection refused` biasanya berarti tidak ada yang mendengarkan atau ditolak tegas, sedangkan timeout atau `filtered` sering berarti paket dijatuhkan firewall atau rute. Untuk aturan zona dan service, lihat [Firewalld: Zone dan Service](/system-administration/130-firewalld-zone-dan-service).

> [!WARNING]
> Jangan mematikan `firewalld` (`systemctl stop firewalld` atau `firewall-cmd --panic-on`) atau menambah rute acak sebagai cara cepat menguji. Perubahan seperti itu dapat memutus akses dan menyamarkan penyebab; periksa konfigurasi dan buka hanya layanan yang diperlukan.

## Pola kegagalan umum

- Perangkat `DOWN` atau `unmanaged`: masalah di lapisan link atau manajemen NetworkManager.
- IP dan gateway benar tetapi keluar gagal: rute default atau NAT.
- IP bisa di-ping tetapi nama gagal: DNS atau `/etc/hosts`.
- Nama resolve tetapi port gagal: layanan mati, salah bind alamat, atau firewall.
- Port terbuka di server tetapi gagal dari klien: firewall atau routing di antara keduanya.
- Koneksi diterima tetapi respons lambat atau 5xx: periksa log aplikasi dan waktu proses.

Gunakan `journalctl -u NetworkManager` dan log aplikasi untuk melengkapi temuan sebelum mengubah konfigurasi. Setelah perbaikan, uji ulang dari lapisan yang paling rendah hingga aplikasi. Latihan pemeriksaan tanpa perubahan konfigurasi tersedia di [Guided Exercise 12: Memeriksa Koneksi Jaringan](/system-administration/058-guided-exercise-12-jaringan).

## Checklist

- [ ] Gejala dicatat dan pengujian dimulai dari lapisan link ke atas.
- [ ] Setiap lapisan diuji sebelum menyimpulkan penyebab.
- [ ] Alamat IP diuji sebelum nama, lalu port dan aplikasi.
- [ ] Firewall dan routing tidak dinonaktifkan sembarangan; hanya perubahan yang diperlukan yang diuji.

Pelajaran terkait: [IP, Routing, DNS, dan Port](/system-administration/056-ip-routing-dns-dan-port), [NetworkManager dan nmcli](/system-administration/055-networkmanager-dan-nmcli), dan [Firewalld: Zone dan Service](/system-administration/130-firewalld-zone-dan-service).
