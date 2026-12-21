# Mengedit File Konfigurasi Jaringan

NetworkManager menyimpan setiap profil koneksi sebagai berkas keyfile di `/etc/NetworkManager/system-connections/` dengan ekstensi `.nmconnection`. `nmcli` menulis berkas ini secara otomatis, tetapi administrator kadang perlu menyuntingnya langsung, misalnya untuk menambah alamat kedua, menyalin profil ke server lain, atau mengatur nilai yang sulit dinyatakan lewat `nmcli`. Pelajaran ini membahas lokasi penyimpanan, struktur keyfile, izin berkas, dan cara memuat ulang perubahan dengan aman.

## Tempat profil disimpan

Mulai RHEL 8, konfigurasi jaringan memakai format keyfile, bukan format `ifcfg`. Konfigurasi lama di `/etc/sysconfig/network-scripts/` tetap dikenali dan bekerja, tetapi pengaturan baru dan setiap perintah `nmcli con mod` berujung di direktori system-connections. Ada tiga lokasi yang berbeda perannya:

- `/etc/NetworkManager/system-connections/` menyimpan profil persisten yang dibuat dan disunting pengguna.
- `/run/NetworkManager/system-connections/` menyimpan profil sementara yang hilang saat sistem reboot.
- `/usr/lib/NetworkManager/system-connections/` menyimpan profil bawaan yang tidak bisa diubah. Bila profil seperti ini disunting melalui API NetworkManager, salinannya ditempatkan ke penyimpanan persisten atau sementara.

## Izin dan identitas berkas

Berkas keyfile hanya boleh dibaca dan ditulis root. NetworkManager mengabaikan profil dengan izin salah atau pemilik selain root, jadi jaga kepemilikan `root:root` dan mode `600` setelah menyunting. Nama berkas tidak harus sama dengan nama koneksi: `nmcli connection show <nama>` mencocokkan nilai `id` di bagian `[connection]`, sedangkan pencarian dengan nama berkas tanpa ekstensi juga dikenali.

```bash
sudo ls -l /etc/NetworkManager/system-connections/
nmcli -f TYPE,FILENAME,NAME connection
```

Contoh output (nilai dapat berbeda):

```text
$ sudo ls -l /etc/NetworkManager/system-connections/
-rw-------. 1 root root 412 Dec 21 09:14 ens192-static.nmconnection
$ nmcli -f TYPE,FILENAME,NAME connection
TYPE      FILENAME                                                       NAME
ethernet  /etc/NetworkManager/system-connections/ens192-static.nmconnection  ens192-static
```

## Struktur keyfile

NetworkManager memakai format key-value bergaya INI. Pasangan kunci dan nilai dikelompokkan dalam bagian yang sesuai dengan spesifikasi `nm-settings`. Menulis alamat sebagai `192.168.0.1/24` lebih mudah dibaca daripada larik bilangan bulat. Bagian `[connection]` menyimpan identitas, tipe, antarmuka, dan autoconnect; bagian `[ipv4]` dan `[ipv6]` menyimpan metode, alamat, gateway, DNS, dan rute.

```ini
[connection]
id=ens192-static
uuid=4f1c7a6e-2b8d-4c9a-9e10-6c2d3f4a5b6c
type=ethernet
interface-name=ens192
autoconnect=false

[ethernet]

[ipv4]
method=manual
address1=192.0.2.50/24,192.0.2.1
dns=192.0.2.1;1.1.1.1;
dns-search=lab.example.com;
may-fail=false

[ipv6]
method=auto
```

`address1=<alamat>/<prefix>,<gateway>` menggabungkan alamat dan gateway dalam satu baris, tanpa gateway bagian setelah koma bisa dihilangkan. Alamat kedua dan ketiga memakai kunci `address2` dan `address3`. Nilai `dns` dipisahkan titik koma dan diakhiri titik koma. `method=manual` berarti statis, `auto` pada IPv4 berarti DHCP, sedangkan pada IPv6 `auto` berarti SLAAC dari router advertisement dan `dhcp` berarti DHCPv6 tanpa SLAAC. UUID harus unik di host; bila menyalin profil dari mesin lain, buat UUID baru lebih baik daripada memakai ulang yang lama.

Pemetaan antara perintah `nmcli` dan isi berkas:

| `nmcli con mod` | Kunci dalam `*.nmconnection` | Efek |
| --- | --- | --- |
| `ipv4.method manual` | `[ipv4]` `method=manual` | Alamat IPv4 ditetapkan statis. |
| `ipv4.method auto` | `[ipv4]` `method=auto` | Pengaturan diminta dari server DHCPv4; alamat statis baru muncul bila ada info DHCP. |
| `ipv4.addresses 192.0.2.1/24` | `[ipv4]` `address1=192.0.2.1/24` | Alamat dan prefix statis; `address2` dan `address3` menampung alamat tambahan. |
| `ipv4.gateway 192.0.2.254` | `[ipv4]` `gateway=192.0.2.254` | Gateway default. |
| `ipv4.dns 8.8.8.8` | `[ipv4]` `dns=8.8.8.8` | Menulis nameserver ke `/etc/resolv.conf`. |
| `ipv4.dns-search example.com` | `[ipv4]` `dns-search=example.com` | Menulis domain pada direktif `search` di `/etc/resolv.conf`. |
| `ipv4.ignore-auto-dns true` | `[ipv4]` `ignore-auto-dns=true` | Mengabaikan DNS yang diberikan DHCP. |
| `ipv6.method manual` | `[ipv6]` `method=manual` | Alamat IPv6 statis. |
| `ipv6.method auto` | `[ipv6]` `method=auto` | Konfigurasi lewat SLAAC dari router advertisement. |
| `ipv6.method dhcp` | `[ipv6]` `method=dhcp` | Konfigurasi lewat DHCPv6, bukan SLAAC. |
| `ipv6.addresses 2001:db8::a/64` | `[ipv6]` `address1=2001:db8::a/64` | Alamat dan prefix IPv6 statis; `address2` dan `address3` untuk alamat tambahan. |
| `ipv6.gateway 2001:db8::1` | `[ipv6]` `gateway=2001:db8::1` | Gateway default IPv6. |
| `ipv6.dns fde2:6494:1e09:2::d` | `[ipv6]` `dns=fde2:6494:1e09:2::d` | Nameserver IPv6 di `/etc/resolv.conf`, sama seperti IPv4. |
| `ipv6.dns-search example.com` | `[ipv6]` `dns-search=example.com` | Domain pada direktif `search` untuk IPv6. |
| `ipv6.ignore-auto-dns true` | `[ipv6]` `ignore-auto-dns=true` | Mengabaikan DNS dari server DHCPv6. |
| `connection.autoconnect yes` | `[connection]` `autoconnect=true` | Koneksi aktif otomatis saat boot. |
| `connection.id ens3` | `[connection]` `id=Main eth0` | Nama koneksi. |
| `connection.interface-name ens3` | `[connection]` `interface-name=ens3` | Koneksi diikat ke antarmuka bernama tersebut. |
| `802-3-ethernet.mac-address …` | `[802-3-ethernet]` `mac-address=` | Koneksi diikat ke antarmuka dengan alamat MAC itu. |

Ringkasan pilihan untuk konfigurasi IPv4:

| Statis | Dinamis | Keduanya |
| --- | --- | --- |
| `[ipv4]` `address1=172.25.0.10/24` `gateway=172.25.0.254` `dns=172.25.254.254` | `method=auto` | `[connection]` `interface-name=ens3` `id=Main eth0` `autoconnect=true` `uuid=…` `type=ethernet` |

> [!WARNING]
> Kesalahan sintaks, nama kunci yang salah, atau izin yang bukan `600` membuat NetworkManager mengabaikan profil. Selalu cadangkan berkas sebelum menyunting dan periksa hasilnya dengan `nmcli connection show` setelah reload.

## Menyunting dan memuat ulang

Jangan memakai redirect `sudo ... >` untuk menulis berkas milik root, karena redirect dilakukan shell sebelum `sudo` berjalan. Gunakan editor dengan `sudo`, atau tulis ulang seluruh isi berkas dengan `sudo tee`. Setelah berkas berubah, beri tahu NetworkManager dengan `connection reload`, lalu verifikasi profil terbaca:

```bash
sudo tee /etc/NetworkManager/system-connections/ens192-static.nmconnection > /dev/null <<'EOF'
[connection]
id=ens192-static
uuid=4f1c7a6e-2b8d-4c9a-9e10-6c2d3f4a5b6c
type=ethernet
interface-name=ens192
autoconnect=false

[ethernet]

[ipv4]
method=manual
address1=192.0.2.50/24,192.0.2.1
dns=192.0.2.1;1.1.1.1;
may-fail=false

[ipv6]
method=auto
EOF
sudo chown root:root /etc/NetworkManager/system-connections/ens192-static.nmconnection
sudo chmod 600 /etc/NetworkManager/system-connections/ens192-static.nmconnection
sudo nmcli connection reload
nmcli -f TYPE,FILENAME,NAME connection
```

`nmcli connection reload` membaca ulang berkas keyfile tanpa me-restart NetworkManager. Bila `autoconnect=false`, aktifkan koneksi secara manual dengan `nmcli connection up ens192-static`. Perubahan baru berlaku di kernel setelah profil diaktifkan ulang. Bila profil tidak muncul setelah reload, periksa `sudo journalctl -u NetworkManager -n 30 --no-pager` untuk pesan kesalahan sintaks atau izin.

Contoh output (nilai dapat berbeda):

```text
$ sudo nmcli connection reload
$ nmcli -f NAME,DEVICE connection show --active
NAME           DEVICE
ens192-static  ens192
```

> [!WARNING]
> `nmcli connection reload` saja tidak mengubah alamat yang sedang aktif. Mengaktifkan ulang profil dapat memutus sesi SSH, jadi lakukan dari konsol hypervisor atau sesi cadangan.

> [!TIP]
> Untuk membuat keyfile baru tanpa mengetik seluruh bagian, jalankan `nmcli connection add` lebih dulu, lalu sunting berkas yang dihasilkan. Cara ini menjamin UUID, tipe, dan sintaks awal sudah benar.

## Referensi

Manual `nmcli` (1), `nm-settings` (5), dan `nm-settings-keyfile` (5), serta panduan *Manually Creating NetworkManager Profiles in Key File Format* untuk RHEL 9.

## Checklist

- [ ] Berkas keyfile berada di `/etc/NetworkManager/system-connections/` dengan izin `600` milik root.
- [ ] Perubahan ditulis dengan `sudo tee` atau editor ber-`sudo`, bukan redirect biasa.
- [ ] `nmcli connection reload` dijalankan setelah setiap suntingan manual.
- [ ] Profil terbaca di `nmcli -f TYPE,FILENAME,NAME connection` dan nilai efektif diverifikasi.
- [ ] Alamat kedua memakai `address2`, dan metode IPv6 dibedakan antara `auto` dan `dhcp`.
- [ ] Aktivasi ulang dilakukan dengan mempertimbangkan risiko putusnya sesi SSH.

Pelajaran terkait: [Guided Exercise: File Konfigurasi Jaringan](/system-administration/089-guided-exercise-file-konfigurasi-jaringan), [Mengonfigurasi Jaringan dari Command Line](/system-administration/086-mengonfigurasi-jaringan-dari-command-line), dan [Mengonfigurasi Hostname dan Resolusi Nama](/system-administration/090-mengonfigurasi-hostname-dan-resolusi-nama).
