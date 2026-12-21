# Mengonfigurasi Jaringan dari Command Line

Di RHEL 9, layanan NetworkManager memantau dan mengelola pengaturan jaringan. Di lingkungan GNOME, applet di area notifikasi menampilkan status yang diterima dari daemon NetworkManager, tetapi pengelolaan yang sama bisa dilakukan lewat command line maupun alat grafis. `nmcli` adalah antarmuka command line untuk membuat dan mengubah profil koneksi, baik di server tanpa desktop maupun lewat SSH.

## Perangkat dan koneksi

NetworkManager membedakan **device** dan **connection**. Device adalah antarmuka fisik atau virtual yang lalu lintas jaringannya lewat, misalnya `ens192` atau `enp1s0`. Connection, juga disebut profil jaringan, adalah kumpulan pengaturan untuk satu perangkat dan harus punya nama unik yang boleh sama dengan nama perangkat yang diaturnya.

Satu perangkat boleh memiliki beberapa profil dan berpindah di antaranya, tetapi hanya satu profil yang aktif pada satu waktu. Laptop misalnya bisa punya satu profil dengan alamat tetap untuk dipakai di kantor dan profil lain dengan alamat otomatis plus VPN untuk mengakses jaringan perusahaan dari rumah. Profil dengan `connection.autoconnect yes` otomatis aktif saat boot atau saat perangkat tersedia.

```bash
nmcli device status
nmcli connection show
nmcli connection show --active
nmcli connection show ens192-static
```

Kolom `STATE` bernilai `connected` berarti profil aktif, `disconnected` berarti perangkat ada tanpa profil yang dipakai, dan `unmanaged` berarti NetworkManager tidak mengurus perangkat itu. Saat mengubah sambungan, gunakan nama profil, bukan nama perangkat. Objek dan aksi `nmcli` boleh disingkat selama masih unik, misalnya `nmcli dev dis` untuk `nmcli device disconnect` dan `nmcli con mod` untuk `nmcli connection modify`.

> [!NOTE]
> Mulai RHEL 8, berkas format `ifcfg` dan direktori `/etc/sysconfig/network-scripts/` tidak lagi disarankan. NetworkManager memakai berkas keyfile bergaya INI yang berisi pasangan kunci dan nilai, disimpan di `/etc/NetworkManager/system-connections/`. Berkas `ifcfg` lama tetap dikenali dan dimuat demi kompatibilitas.

## Membuat profil

Profil baru dibuat dengan `nmcli connection add` dan disimpan sebagai berkas bersuffix `.nmconnection` di direktori system-connections. Perintah gagal bila nama profil yang hendak ditambahkan sudah ada.

```bash
sudo nmcli connection add con-name ens192-static type ethernet ifname ens192 \
  ipv4.method manual ipv4.addresses 192.0.2.10/24 \
  ipv4.gateway 192.0.2.1 connection.autoconnect yes
```

Untuk profil DHCP, gunakan `ipv4.method auto` tanpa alamat dan gateway. Bila profil memakai alamat statis sekaligus IPv6, keduanya bisa ditentukan dalam satu perintah dengan gateway masing-masing:

```bash
sudo nmcli connection add con-name enp1s0-dual type ethernet ifname enp1s0 \
  ipv6.method manual ipv6.addresses 2001:db8:0:1::c000:207/64 \
  ipv6.gateway 2001:db8:0:1::1 \
  ipv4.method manual ipv4.addresses 192.0.2.7/24 \
  ipv4.gateway 192.0.2.1
```

DNS yang datang dari DHCP bisa diabaikan dengan `ipv4.ignore-auto-dns yes` lalu diisi sendiri lewat `ipv4.dns`. Rute tambahan ditulis dengan properti `+ipv4.routes`.

## Mengaktifkan dan menghentikan koneksi

`nmcli connection up` mengaktifkan koneksi pada perangkat yang terikat, dan yang diperlukan adalah nama koneksi, bukan nama perangkat. Untuk menghentikan trafik, pakai `nmcli device disconnect`.

```bash
sudo nmcli connection up ens192-static
sudo nmcli device disconnect ens192
```

Perlu dibedakan dengan `nmcli connection down`. Karena kebanyakan koneksi mengaktifkan `autoconnect`, perintah `down` tidak benar-benar menghentikan trafik: selama perangkat aktif dan tersedia, autoconnect langsung mengaktifkan koneksi lagi. Perilaku ini memang diinginkan agar koneksibertahan saat gangguan jaringan sementara. Memutus perangkat memaksa koneksi tetap mati sampai perangkat disambungkan kembali.

> [!WARNING]
> `nmcli connection up`, `down`, atau `device disconnect` pada antarmuka yang dipakai sesi SSH dapat memutus koneksi Anda. Lakukan dari konsol hypervisor atau sesi cadangan, dan siapkan snapshot sebelum menerapkan profil baru.

## Properti statis dan dinamis

Properti koneksi ada dua jenis. Properti statis ditetapkan administrator dan disimpan di berkas `.nmconnection`, sedangkan properti dinamis diminta dari server DHCP dan tidak disimpan permanen. Dalam hasil `nmcli connection show`, huruf kecil menandakan properti statis yang bisa diubah administrator, sementara huruf kapital menandakan nilai aktif yang dipakai instance koneksi saat ini.

```bash
nmcli connection show ens192-static
```

Gunakan `nmcli connection modify` untuk mengubahnya. Perubahan tersimpan di `/etc/NetworkManager/system-connections/ens192-static.nmconnection`, dan daftar pengaturan yang tersedia ada di manual `nm-settings` (5).

```bash
sudo nmcli connection modify ens192-static \
  ipv4.addresses 192.0.2.25/24 ipv4.gateway 192.0.2.1 \
  connection.autoconnect yes
```

Bila koneksi DHCP diubah menjadi statis, `ipv4.method` harus diganti dari `auto` atau `dhcp` menjadi `manual`; untuk IPv6, ganti `ipv6.method`. Bila metode tidak diubah dengan benar, koneksi bisa menggantung atau tetap memperoleh alamat dari DHCP maupun SLAAC di samping alamat statis.

Beberapa pengaturan bisa memuat beberapa nilai. Tanda `+` menambah nilai ke daftar, tanda `-` menghapusnya, dan tanpa keduanya nilai yang diberikan menggantikan seluruh daftar:

```bash
sudo nmcli connection modify ens192-static +ipv4.dns 1.1.1.1
sudo nmcli connection modify ens192-static +ipv4.routes "198.51.100.0/24 192.0.2.1"
```

> [!TIP]
> `nmcli -f NAME,DEVICE connection show --active` memberi ringkasan singkat sebelum dan sesudah perubahan. Biasakan memeriksa `ip addr` dan `ip route` untuk memastikan kernel memakai konfigurasi yang diharapkan.

## Menyunting berkas profil

Profil juga bisa diubah dengan menyunting langsung berkas di `/etc/NetworkManager/system-connections/`. Bedanya, perintah `nmcli` berbicara langsung dengan NetworkManager sehingga perubahan berlaku segera, sedangkan suntingan berkas baru berlaku setelah NetworkManager diminta memuat ulang. Cara ini berguna untuk membangun konfigurasi kompleks bertahap lalu memuat hasil akhirnya.

```bash
sudo nmcli connection reload
sudo nmcli connection reload enp1s0
```

Perintah pertama memuat semua profil, yang kedua hanya profil `enp1s0`.

## Menghapus profil dan izin

`nmcli connection delete` memutus perangkat dan menghapus berkas konfigurasi profil.

```bash
sudo nmcli connection delete ens192-lama
```

> [!CAUTION]
> Jangan menghapus profil aktif atau profil asli yang dipakai untuk mengakses server. Hapus hanya profil uji yang sudah tidak aktif, dan periksa `nmcli connection show --active` sebelum menghapus.

User `root` bebas mengubah konfigurasi jaringan. User biasa yang login di konsol fisik atau virtual juga dapat melakukan sebagian besar perubahan, karena mesin yang diakses dari konsol biasanya dipakai sebagai workstation atau laptop. User yang masuk lewat `ssh` harus beralih ke `root`. Izin yang dimiliki bisa dilihat dengan `nmcli general permissions`; nilainya `yes` untuk diizinkan, `no` untuk ditolak, dan `auth` untuk memerlukan otorisasi.

```bash
nmcli general permissions
```

Ringkasan perintah yang paling sering dipakai:

| Perintah | Fungsi |
| --- | --- |
| `nmcli dev status` | Status semua antarmuka menurut NetworkManager. |
| `nmcli con show` | Daftar semua koneksi. |
| `nmcli con show name` | Pengaturan koneksi bernama `name`. |
| `nmcli con add con-name name` | Menambah profil koneksi baru. |
| `nmcli con mod name` | Mengubah koneksi `name`. |
| `nmcli con reload` | Memuat ulang berkas setelah suntingan manual. |
| `nmcli con up name` | Mengaktifkan koneksi `name`. |
| `nmcli dev dis dev` | Memutus antarmuka dan menonaktifkan koneksinya. |
| `nmcli con del name` | Menghapus koneksi beserta berkasnya. |

## Referensi

Manual `NetworkManager` (8), `nmcli` (1), `nmcli-examples` (5), `nm-settings` (5), `hostnamectl` (1), `resolv.conf` (5), `hostname` (5), `ip` (8), dan `ip-address` (8), serta bab *Getting Started with nmcli* dalam panduan *Configuring and Managing Networking* untuk RHEL 9.

## Checklist

- [ ] Anda dapat membedakan perangkat dan profil koneksi, serta menjelaskan `autoconnect`.
- [ ] Anda dapat membuat profil statis, DHCP, dan dual-stack dengan `nmcli connection add`.
- [ ] Anda dapat mengubah alamat, gateway, DNS, dan rute dengan `nmcli connection modify`.
- [ ] Anda memahami beda `connection down` dan `device disconnect`, serta risiko `up`/`down` pada sesi SSH.
- [ ] Anda dapat memuat ulang dan menghapus profil dengan aman.
- [ ] Anda mengetahui bahwa user SSH harus menjadi root, dan dapat membaca izin dengan `nmcli general permissions`.

Pelajaran terkait: [Guided Exercise: Konfigurasi Jaringan](/system-administration/087-guided-exercise-konfigurasi-jaringan), [Mengedit File Konfigurasi Jaringan](/system-administration/088-mengedit-file-konfigurasi-jaringan), dan [Menjelaskan Konsep Jaringan](/system-administration/082-menjelaskan-konsep-jaringan).
