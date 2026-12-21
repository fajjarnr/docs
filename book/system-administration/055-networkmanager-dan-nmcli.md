# NetworkManager dan nmcli

Di RHEL 9, konfigurasi jaringan dikelola oleh NetworkManager. Layanan ini berjalan di semua instalasi standar, termasuk server tanpa desktop, dan menyimpan profil koneksi di `/etc/NetworkManager/system-connections/`. Lesson ini membahas cara melihat perangkat, membuat profil statis dan DHCP, serta menerapkan perubahan dengan aman lewat `nmcli`.

## NetworkManager dan profil koneksi

NetworkManager memisahkan perangkat fisik dari profil konfigurasi. Perangkat adalah antarmuka seperti `ens192` atau `eth0`; profil adalah kumpulan pengaturan bernama seperti `ens192-static`. Satu perangkat bisa punya beberapa profil, tetapi hanya satu yang aktif. Profil inilah yang dipakai saat boot. Anda bisa mengubah jaringan lewat `nmcli`, berkas di direktori system-connections, atau `nmtui` untuk antarmuka teks. Lesson ini memakai `nmcli` karena tersedia di semua server RHEL 9.

## Melihat perangkat dan koneksi

Mulai dari keadaan perangkat. `nmcli device status` menunjukkan setiap antarmuka, jenisnya, status koneksi, dan profil yang dipakai.

```bash
nmcli device status
nmcli connection show
nmcli connection show "System eth0"
nmcli connection show ens192-static
```

Kolom `STATE` bernilai `connected` berarti profil aktif. Nilai `disconnected` berarti perangkat ada tetapi tidak ada profil yang dipakai. Nilai `unmanaged` berarti NetworkManager tidak mengurus perangkat itu, biasanya karena konfigurasi manual lama di `/etc/sysconfig/network-scripts/` atau aturan khusus. Saat mengubah sambungan, lakukan lewat `nmcli connection modify` pada nama profil, bukan nama perangkat.

## Membuat profil statis dan DHCP

Profil baru dibuat dengan `nmcli connection add`. Berikut contoh Ethernet statis:

```bash
nmcli connection add type ethernet con-name ens192-static ifname ens192 \
  ipv4.method manual ipv4.addresses 192.168.10.20/24 \
  ipv4.gateway 192.168.10.1 ipv4.dns "192.168.10.1 1.1.1.1" \
  connection.autoconnect yes
nmcli connection up ens192-static
```

Untuk DHCP, ganti `ipv4.method manual` menjadi `ipv4.method auto` dan hilangkan alamat serta gateway. DNS dari DHCP bisa ditimpa dengan `ipv4.ignore-auto-dns yes` lalu isi `ipv4.dns` sendiri.

## Mengubah dan menerapkan profil

Mengubah profil yang sudah ada dilakukan dengan `modify`:

```bash
nmcli connection modify ens192-static ipv4.addresses 192.168.10.25/24
nmcli connection modify ens192-static ipv4.gateway 192.168.10.1
nmcli connection down ens192-static
nmcli connection up ens192-static
```

Perubahan tidak berlaku sampai koneksi diaktifkan ulang. Pada server yang diakses lewat SSH, restart koneksi dapat memutus sesi Anda. Siapkan konsol cadangan atau jalankan perubahan dari sesi yang tidak bergantung pada antarmuka tersebut. Periksa hasilnya dengan `ip addr show` dan `ip route`; perintah `ip` adalah alat kernel yang tidak menyimpan konfigurasi, jadi semua yang dibuat dengan `ip addr add` hilang setelah reboot atau koneksi di-reset.

## Checklist

- Kenali nama perangkat dan nama profil sebelum mengubah apa pun.
- Profil statis menyertakan alamat, prefix, gateway, dan DNS yang benar.
- Perubahan diterapkan dengan `connection up`, bukan langsung setelah `modify`.
- `ip addr show` dan `ip route` menunjukkan hasil sesuai rencana.
