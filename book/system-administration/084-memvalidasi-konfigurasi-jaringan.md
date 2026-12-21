# Memvalidasi Konfigurasi Jaringan

Konfigurasi jaringan sering terlihat benar di file tetapi gagal saat dipakai. Validasi berarti membuktikan setiap lapisan bekerja: link aktif, alamat dan rute benar, nama dapat di-resolve, port mendengarkan, dan aplikasi merespons. Pelajaran ini membahas urutan pemeriksaan tersebut di RHEL 9.

## Perangkat dan link

Mulai dari lapisan paling bawah. `ip -br link` menunjukkan status antarmuka, sedangkan `nmcli device status` menunjukkan apakah NetworkManager mengelola perangkat dan profil apa yang aktif. Status `DOWN` atau `NO-CARRIER` berarti link belum siap. Status `unmanaged` biasanya menandakan perangkat tidak diatur NetworkManager.

```bash
ip -br link
nmcli device status
ip -s link show ens192
sudo journalctl -u NetworkManager -b --no-pager | tail -n 30
```

Contoh output (nilai dapat berbeda):

```text
$ nmcli device status
DEVICE  TYPE      STATE      CONNECTION
ens192  ethernet  connected  ens192-static
lo      loopback  unmanaged  --
```

## Alamat, rute, dan gateway

Setelah link aktif, periksa alamat dan prefix dengan `ip -br addr`, lalu tabel rute dengan `ip route`. Pastikan ada rute default dan alamat berada di subnet yang benar. Uji loopback, gateway, dan alamat di luar subnet untuk memisahkan masalah lokal dari masalah routing.

```bash
ip -br addr
ip route
ip route get 198.51.100.40
ping -c 3 127.0.0.1
ping -c 3 192.0.2.1
ping -c 3 1.1.1.1
```

Jika `ip route` menampilkan lebih dari satu rute default, periksa metric dan profil mana yang menghasilkan rute tersebut. Alamat dengan prefix salah membuat host mengirim paket ke gateway yang keliru atau gagal menjangkau tetangga di subnet yang sama.

## Resolusi nama

Bila ping ke alamat IP berhasil tetapi nama gagal, masalah ada di DNS atau `/etc/hosts`. `getent hosts` mengikuti urutan NSS termasuk file hosts, sedangkan `dig` bertanya langsung ke server DNS.

```bash
cat /etc/resolv.conf
nmcli connection show ens192-static | grep -E '^ipv4\.dns|^ipv6\.dns'
getent hosts servera.lab.example.com
dig +short servera.lab.example.com
dig +short servera.lab.example.com @192.0.2.1
```

Jika `getent` berhasil tetapi `dig` gagal, kemungkinan jawaban berasal dari `/etc/hosts`. Jika `dig @server` berhasil tetapi permintaan biasa gagal, periksa DNS di profil aktif.

## Port, firewall, dan aplikasi

Lapisan terakhir adalah port dan aplikasi. `ss -tulpn` memerlukan `sudo` untuk menampilkan nama proses milik user lain. Perhatikan alamat bind: proses yang mendengarkan di `127.0.0.1` tidak menerima koneksi dari luar host.

```bash
sudo ss -tulpn
ss -tnp state established
curl -v --max-time 5 http://192.0.2.10:8080/
sudo firewall-cmd --list-all
```

Galat `Connection refused` biasanya berarti tidak ada yang mendengarkan atau ditolak tegas, sedangkan timeout sering berarti paket dijatuhkan firewall atau rute. Jika port terbuka di server tetapi gagal dari klien lain, periksa firewall dan routing di antara keduanya.

> [!WARNING]
> Jangan mematikan `firewalld` sebagai cara cepat menguji konektivitas. Matikan hanya untuk diagnosis terkontrol di lab, lalu segera nyalakan kembali; di server produksi, buka hanya layanan yang diperlukan dengan aturan permanen.

## Pola kegagalan umum

- Perangkat `DOWN` atau `unmanaged`: periksa link, kabel, atau pengelolaan NetworkManager.
- IP benar tetapi keluar gagal: periksa rute default, gateway, dan NAT.
- IP dapat di-ping tetapi nama gagal: periksa DNS dan `/etc/hosts`.
- Nama resolve tetapi koneksi port gagal: periksa layanan, alamat bind, dan firewall.
- Koneksi diterima tetapi respons lambat: periksa log aplikasi dan waktu proses.

> [!TIP]
> Catat hasil setiap perintah dan ubah satu hal dalam satu waktu. Setelah perbaikan, ulangi pengujian dari lapisan yang diperbaiki agar penyebab masalah mudah dikaitkan dengan hasilnya.

## Checklist

- [ ] Link dan profil NetworkManager diperiksa sebelum alamat dan rute.
- [ ] Alamat, prefix, gateway, dan rute default sesuai rencana.
- [ ] Resolusi diuji dengan `getent hosts` dan dibandingkan dengan `dig`.
- [ ] Port yang mendengarkan dan alamat bind diperiksa dengan `sudo ss -tulpn`.
- [ ] Firewall tidak dinonaktifkan sembarangan saat diagnosis.

Pelajaran terkait: [Guided Exercise: Validasi Konfigurasi Jaringan](/system-administration/085-guided-exercise-validasi-konfigurasi-jaringan), [Menjelaskan Konsep Jaringan](/system-administration/082-menjelaskan-konsep-jaringan), dan [Mengonfigurasi Jaringan dari Command Line](/system-administration/086-mengonfigurasi-jaringan-dari-command-line).
