# Troubleshooting Jaringan Berlapis

Masalah jaringan biasanya terlihat sebagai satu gejala, misalnya "server tidak bisa diakses", padahal penyebabnya bisa berada di link, alamat, rute, DNS, port, firewall, atau aplikasi. Periksa lapisan dari bawah ke atas dan ubah satu hal setiap kali. Jangan mematikan firewall atau menambah rute acak hanya untuk melihat apakah masalah hilang.

## Link dan antarmuka

Mulai dari apakah perangkat ada dan aktif. `ip -br link` menunjukkan status `UP` atau `DOWN`, sedangkan `nmcli device status` menunjukkan apakah NetworkManager mengelola perangkat dan apakah ada profil yang aktif.

```bash
ip -br link
ip -s link show ens192
nmcli device status
journalctl -u NetworkManager -b --no-pager | tail -n 30
```

Status `DOWN` pada `ip link` berarti link belum aktif; coba `sudo ip link set ens192 up` untuk menguji, tetapi perbaikan permanen dilakukan lewat `nmcli device connect ens192` atau profil yang benar. Status `unmanaged` di NetworkManager biasanya berarti perangkat diatur konfigurasi lama atau aturan khusus. Periksa juga error pada log NetworkManager sebelum menyentuh profil.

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

Ping ke loopback menguji tumpukan IP lokal. Ping ke gateway menguji segmen lokal dan alamat yang dipakai. Ping ke alamat publik menguji rute default dan NAT. Bila ping alamat publik gagal, periksa rute default, gateway, atau NAT. Bila ping ke subnet yang sama gagal, periksa prefix dan `ip neigh show`.

## Resolusi nama

Bila ping ke alamat IP berhasil tetapi nama gagal, masalah ada di resolusi nama. Di RHEL 9, NetworkManager menulis informasi DNS ke `/etc/resolv.conf`, dan urutan sumber nama diatur `/etc/nsswitch.conf`. `getent hosts` mengikuti urutan NSS termasuk `/etc/hosts`, sedangkan `dig` bertanya langsung ke server DNS.

```bash
cat /etc/resolv.conf
nmcli connection show --active | grep -E 'ipv4.dns|ipv6.dns'
getent hosts example.com
dig +short example.com
dig +short example.com @192.0.2.1
```

Bila `getent` berhasil tetapi `dig` gagal, periksa apakah jawabannya berasal dari `/etc/hosts`. Bila `dig @server` berhasil tetapi permintaan biasa gagal, periksa DNS yang tertulis di profil aktif. Perhatikan juga domain `search` dan gunakan nama FQDN dengan titik akhir saat menguji untuk menghindari pencarian domain tambahan.

## Port, firewall, dan aplikasi

Sampai di sini host dan nama sudah benar, tetapi layanan belum bisa diakses. Periksa apakah proses benar-benar mendengarkan dan di alamat mana. `ss -tulpn` memerlukan `sudo` untuk menampilkan nama proses.

```bash
sudo ss -tulpn
ss -tnp state established
curl -v --max-time 5 http://192.0.2.10:8080/
nc -vz 192.0.2.10 8080
sudo firewall-cmd --list-all
```

Proses yang mendengarkan di `127.0.0.1` tidak menerima koneksi dari luar. Jika port tidak muncul di `ss`, periksa `systemctl status` layanan terkait. Jika `ss` menunjukkan port terbuka tetapi koneksi ditolak atau menggantung, periksa firewall di server (`firewall-cmd --list-all` untuk zona aktif) dan di jaringan. Galat `Connection refused` biasanya berarti tidak ada yang mendengarkan atau ditolak tegas, sedangkan timeout atau `filtered` sering berarti paket dijatuhkan firewall atau rute.

## Pola kegagalan umum

- Perangkat `DOWN` atau `unmanaged`: masalah di lapisan link atau manajemen NetworkManager.
- IP dan gateway benar tetapi keluar gagal: rute default atau NAT.
- IP bisa di-ping tetapi nama gagal: DNS atau `/etc/hosts`.
- Nama resolve tetapi port gagal: layanan mati, salah bind alamat, atau firewall.
- Port terbuka di server tetapi gagal dari klien: firewall atau routing di antara keduanya.

Gunakan `journalctl -u NetworkManager` dan log aplikasi untuk melengkapi temuan sebelum mengubah konfigurasi. Setelah perbaikan, uji ulang dari lapisan yang paling rendah hingga aplikasi.
