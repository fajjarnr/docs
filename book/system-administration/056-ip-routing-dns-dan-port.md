# IP, Routing, DNS, dan Port

Setelah profil jaringan aktif, administrator perlu memeriksa alamat, rute, resolusi nama, dan port yang terbuka. Pelajaran ini merangkum alat bantu tersebut di RHEL 9, termasuk IPv6 dasar, `/etc/hosts`, dan cara menguji konektivitas berlapis.

## Alamat dan rute dengan ip

`ip` adalah alat kernel untuk melihat dan mengubah alamat serta rute. Perubahan lewat `ip` bersifat sementara. Lihat keadaan saat ini dengan:

```bash
ip addr show
ip -br addr
ip route show
ip -6 route show
ip route get 198.51.100.40
```

Baris `default via 192.0.2.1` adalah rute default. Untuk rute statis permanen, tambahkan ke profil NetworkManager agar bertahan setelah reboot:

```bash
nmcli connection modify ens192-static +ipv4.routes "198.51.100.0/24 192.0.2.1"
nmcli connection up ens192-static
```

## IPv6 dasar

IPv6 biasanya aktif otomatis dengan autoconfiguration atau DHCPv6. Jika alamat statis diperlukan:

```bash
nmcli connection modify ens192-static ipv6.method manual \
  ipv6.addresses 2001:db8:10::20/64 ipv6.gateway 2001:db8:10::1
```

Jangan menonaktifkan IPv6 tanpa alasan yang jelas. Banyak layanan lokal memakai `::1` dan bergantung pada IPv6 loopback. Periksa alamat dan rute dengan `ip -6 addr show` serta `ip -6 route show`.

## DNS dan /etc/hosts

Resolusi nama memakai NSS. Urutan sumbernya ada di `/etc/nsswitch.conf`, umumnya `files dns`. Artinya `/etc/hosts` dibaca sebelum DNS. Isi file hosts dengan format alamat, nama, dan alias:

```text
192.0.2.10 web01.lab.example.com web01
```

Di RHEL 9, `systemd-resolved` tidak dipakai secara default. NetworkManager menulis server DNS ke `/etc/resolv.conf` atau ke profil yang aktif. Cek dengan `cat /etc/resolv.conf`, atau `resolvectl status` jika tersedia. Uji resolusi memakai `getent hosts <nama-host>`, bukan hanya `dig`, karena `getent` melewati NSS dan hosts.

## Hostname dan port

Hostname statis diatur dengan `hostnamectl`, yang langsung memperbarui `/etc/hostname`:

```bash
hostnamectl set-hostname web01.lab.example.com
hostnamectl status
```

Pastikan nama yang sama bisa di-resolve, minimal lewat `/etc/hosts`, agar layanan tidak mengeluh saat start. Untuk memeriksa port yang mendengarkan, gunakan `ss`. Opsi `-tulpn` menampilkan TCP, UDP, port terbuka, dan proses pemiliknya:

```bash
ss -tulpn
ss -tn state established
```

Contoh output (nilai dapat berbeda):

```text
$ ip -br addr
lo               UNKNOWN        127.0.0.1/8 ::1/128
ens192           UP             192.0.2.10/24 fe80::5054:ff:fe12:3456/64
$ sudo ss -tulpn
Netid State  Recv-Q Send-Q Local Address:Port Peer Address:Port Process
tcp   LISTEN 0      128          0.0.0.0:22       0.0.0.0:*     users:(("sshd",pid=914,fd=3))
udp   UNCONN 0      0            127.0.0.1:323    0.0.0.0:*     users:(("chronyd",pid=1082,fd=5))
```

> [!TIP]
> Perubahan dengan `ip` bersifat sementara dan hilang saat reboot atau reset koneksi. Simpan alamat dan rute permanen di profil NetworkManager dengan `nmcli connection modify`.

> [!WARNING]
> Jangan menonaktifkan IPv6 hanya karena belum memakainya. Banyak layanan lokal memakai `::1` dan bergantung pada IPv6 loopback.

## Uji konektivitas berlapis

`ping` memeriksa ICMP dan resolusi nama, `traceroute` menunjukkan hop yang dilewati, dan `curl -v` menguji lapisan aplikasi.

```bash
ping -c 3 192.0.2.1
ping -c 3 web01.lab.example.com
traceroute 198.51.100.40
curl -v http://web01.lab.example.com:8080/
```

Mulai dari alamat IP, lalu nama, lalu port, baru lapisan aplikasi. Pola ini mempersempit lokasi masalah sebelum Anda menyentuh konfigurasi layanan.

Firewall atau kebijakan jaringan dapat memblokir ICMP, sehingga ping gagal belum tentu berarti host mati. Jika ping ke gateway berhasil tetapi ke host lain gagal, periksa rute dan firewall tujuan. Jika nama gagal di-resolve, periksa `/etc/resolv.conf` dan `getent hosts`. Jika port tidak terbuka, periksa `ss -tulpn` dan status service di sisi server. Urutan ini memisahkan masalah jaringan dari masalah aplikasi dengan cepat.

Untuk aturan firewall per zona dan service, lihat [Firewalld: Zone dan Service](/system-administration/130-firewalld-zone-dan-service). Saat perlu menangani gangguan end-to-end, ikuti alur di [Troubleshooting Jaringan Berlapis](/system-administration/057-troubleshooting-jaringan-berlapis).

## Checklist

- [ ] `ip -br addr` dan `ip route` menunjukkan alamat serta rute default yang diharapkan.
- [ ] DNS diuji dengan `getent hosts` dan `dig` bila tersedia.
- [ ] Listener diperiksa dengan `sudo ss -tulpn`.
- [ ] Perubahan permanen dilakukan lewat `nmcli connection modify`, bukan perintah `ip` sementara.

Pelajaran terkait: [NetworkManager dan nmcli](/system-administration/055-networkmanager-dan-nmcli) dan [Troubleshooting Jaringan Berlapis](/system-administration/057-troubleshooting-jaringan-berlapis).
