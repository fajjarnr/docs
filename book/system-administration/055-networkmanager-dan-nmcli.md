# NetworkManager dan nmcli

Di RHEL 9, konfigurasi jaringan dikelola oleh NetworkManager. Layanan ini berjalan di semua instalasi standar, termasuk server tanpa desktop, dan menyimpan profil koneksi di `/etc/NetworkManager/system-connections/`. Pelajaran ini membahas cara melihat perangkat, membuat profil statis dan DHCP, serta menerapkan perubahan dengan aman lewat `nmcli`.

## NetworkManager dan profil koneksi

NetworkManager memisahkan perangkat fisik dari profil konfigurasi. Perangkat adalah antarmuka seperti `ens192` atau `eth0`; profil adalah kumpulan pengaturan bernama seperti `ens192-static`. Satu perangkat bisa punya beberapa profil, tetapi hanya satu yang aktif. Profil inilah yang dipakai saat boot. Anda bisa mengubah jaringan lewat `nmcli`, file di direktori system-connections, atau `nmtui` untuk antarmuka teks. Pelajaran ini memakai `nmcli` karena tersedia di semua server RHEL 9.

## Melihat perangkat dan koneksi

Mulai dari keadaan perangkat. `nmcli device status` menunjukkan setiap antarmuka, jenisnya, status koneksi, dan profil yang dipakai.

```bash
nmcli device status
nmcli connection show
nmcli connection show "System eth0"
nmcli connection show ens192-static
```

Contoh output (nilai dapat berbeda):

```text
$ nmcli device status
DEVICE  TYPE      STATE      CONNECTION
ens192  ethernet  connected  ens192-static
lo      loopback  unmanaged  --
$ nmcli connection show --active
NAME            UUID                                  TYPE      DEVICE
ens192-static   a1b2c3d4-5e6f-7a8b-9c0d-1e2f3a4b5c6d  ethernet  ens192
```

Kolom `STATE` bernilai `connected` berarti profil aktif. Nilai `disconnected` berarti perangkat ada tetapi tidak ada profil yang dipakai. Nilai `unmanaged` berarti NetworkManager tidak mengurus perangkat itu, biasanya karena konfigurasi manual lama di `/etc/sysconfig/network-scripts/` atau aturan khusus. Saat mengubah sambungan, lakukan lewat `nmcli connection modify` pada nama profil, bukan nama perangkat.

## Membuat profil statis dan DHCP

Profil baru dibuat dengan `nmcli connection add`. Berikut contoh Ethernet statis:

```bash
nmcli connection add type ethernet con-name ens192-static ifname ens192 \
  ipv4.method manual ipv4.addresses 192.0.2.10/24 \
  ipv4.gateway 192.0.2.1 ipv4.dns "192.0.2.1 1.1.1.1" \
  connection.autoconnect yes
nmcli connection up ens192-static
```

Untuk DHCP, ganti `ipv4.method manual` menjadi `ipv4.method auto` dan hilangkan alamat serta gateway. DNS dari DHCP bisa ditimpa dengan `ipv4.ignore-auto-dns yes` lalu isi `ipv4.dns` sendiri.

## Mengubah dan menerapkan profil

Mengubah profil yang sudah ada dilakukan dengan `modify`:

```bash
nmcli connection modify ens192-static ipv4.addresses 192.0.2.25/24
nmcli connection modify ens192-static ipv4.gateway 192.0.2.1
nmcli connection down ens192-static
nmcli connection up ens192-static
```

Perubahan tidak berlaku sampai koneksi diaktifkan ulang. Pada server yang diakses lewat SSH, restart koneksi dapat memutus sesi Anda. Siapkan konsol cadangan atau jalankan perubahan dari sesi yang tidak bergantung pada antarmuka tersebut. Periksa hasilnya dengan `ip addr show` dan `ip route`; perintah `ip` adalah alat kernel yang tidak menyimpan konfigurasi, jadi semua yang dibuat dengan `ip addr add` hilang setelah reboot atau koneksi di-reset.

### Mengedit file keyfile dan memuat ulang dengan nmcli

Jika Anda mengedit file keyfile di `/etc/NetworkManager/system-connections/` secara manual, jaga izinnya tetap `600`, muat ulang konfigurasi, lalu aktifkan kembali profil:

```bash
sudo chmod 600 /etc/NetworkManager/system-connections/ens192-static.nmconnection
sudo nmcli connection reload
nmcli -f NAME,DEVICE connection show --active
```

Contoh output (nilai dapat berbeda):

```text
$ sudo nmcli connection reload
$ nmcli -f NAME,DEVICE connection show --active
NAME           DEVICE
ens192-static  ens192
```

`nmcli connection reload` membaca ulang semua file keyfile tanpa me-restart NetworkManager; perubahan tetap baru aktif setelah `nmcli connection up`. Jika reload gagal atau profil hilang, periksa `journalctl -u NetworkManager -n 30 --no-pager` untuk kesalahan sintaks atau izin file.

> [!WARNING]
> `nmcli connection up` atau `nmcli connection down` pada antarmuka yang dipakai sesi SSH Anda dapat memutus koneksi. Lakukan dari konsol hypervisor atau sesi cadangan, dan siapkan snapshot sebelum menerapkan profil baru.

> [!TIP]
> Gunakan `ip addr add` hanya untuk uji sementara. Simpan alamat, gateway, rute, dan DNS permanen di profil NetworkManager, lalu verifikasi dengan perintah di [IP, Routing, DNS, dan Port](/system-administration/056-ip-routing-dns-dan-port).

## Checklist

- [ ] Kenali nama perangkat dan nama profil sebelum mengubah apa pun.
- [ ] Profil statis menyertakan alamat, prefix, gateway, dan DNS yang benar.
- [ ] Perubahan diterapkan dengan `connection up`, bukan langsung setelah `modify`.
- [ ] `ip addr show` dan `ip route` menunjukkan hasil sesuai rencana.

Pelajaran terkait: [IP, Routing, DNS, dan Port](/system-administration/056-ip-routing-dns-dan-port) dan [Lab 12: Konfigurasi Jaringan dengan nmcli](/system-administration/059-lab-12-networkmanager).
