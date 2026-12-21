# Mengonfigurasi Jaringan dari Command Line

Di RHEL 9, NetworkManager mengelola konfigurasi jaringan dan menyimpan profil koneksi di disk. `nmcli` adalah antarmuka command line untuk membuat, mengubah, dan mengaktifkan profil tersebut, baik di server tanpa desktop maupun melalui SSH. Pelajaran ini membahas perbedaan perangkat dan profil serta operasi `nmcli` untuk konfigurasi statis dan DHCP.

## Perangkat dan profil koneksi

NetworkManager memisahkan perangkat fisik dari profil konfigurasi. Perangkat adalah antarmuka seperti `ens192` atau `enp1s0`; profil adalah kumpulan pengaturan bernama seperti `ens192-static`. Satu perangkat dapat memiliki beberapa profil, tetapi hanya satu yang aktif pada satu waktu. Profil dengan `connection.autoconnect yes` akan diaktifkan saat boot dan saat perangkat tersedia.

```bash
nmcli device status
nmcli connection show
nmcli connection show --active
nmcli connection show ens192-static
```

Contoh output (nilai dapat berbeda):

```text
$ nmcli device status
DEVICE  TYPE      STATE      CONNECTION
ens192  ethernet  connected  ens192-static
lo      loopback  unmanaged  --
```

Kolom `STATE` bernilai `connected` berarti profil aktif. Nilai `disconnected` berarti perangkat ada tetapi tidak ada profil yang dipakai, sedangkan `unmanaged` berarti NetworkManager tidak mengurus perangkat itu. Saat mengubah sambungan, gunakan nama profil, bukan nama perangkat.

## Membuat profil statis dan DHCP

Profil baru dibuat dengan `nmcli connection add`. Contoh Ethernet statis dengan gateway, DNS, dan autoconnect:

```bash
sudo nmcli connection add type ethernet con-name ens192-static ifname ens192 \
  ipv4.method manual ipv4.addresses 192.0.2.10/24 \
  ipv4.gateway 192.0.2.1 ipv4.dns "192.0.2.1 1.1.1.1" \
  connection.autoconnect yes
sudo nmcli connection up ens192-static
```

Untuk profil DHCP, gunakan `ipv4.method auto` dan hilangkan alamat serta gateway. DNS dari DHCP dapat ditimpa dengan `ipv4.ignore-auto-dns yes` lalu isi `ipv4.dns` sendiri. Untuk menambah rute statis, gunakan properti `+ipv4.routes`:

```bash
sudo nmcli connection modify ens192-static +ipv4.routes "198.51.100.0/24 192.0.2.1"
sudo nmcli connection modify ens192-static ipv4.dns "192.0.2.1 1.1.1.1"
```

## Mengubah dan menerapkan profil

Gunakan `modify` untuk mengubah properti, lalu aktifkan ulang koneksi agar perubahan berlaku. Perubahan tidak langsung diterapkan ke kernel sampai profil di-`up` ulang. Perintah `down` lalu `up` dapat memutus sesi jika profil yang diubah adalah profil yang dipakai koneksi SSH Anda.

```bash
sudo nmcli connection modify ens192-static ipv4.addresses 192.0.2.25/24
sudo nmcli connection down ens192-static
sudo nmcli connection up ens192-static
ip -br addr
ip route
```

> [!WARNING]
> `nmcli connection up` atau `down` pada antarmuka yang dipakai sesi SSH dapat memutus koneksi Anda. Lakukan dari konsol hypervisor atau sesi cadangan, dan siapkan snapshot sebelum menerapkan profil baru.

## Menghapus dan menyalakan otomatis

Profil yang tidak diperlukan dapat dihapus dengan `connection delete`. Pastikan profil tersebut tidak sedang aktif sebelum menghapus.

```bash
sudo nmcli connection delete ens192-lama
sudo nmcli connection modify ens192-static connection.autoconnect yes
```

> [!CAUTION]
> Jangan menghapus profil aktif atau profil asli yang dipakai untuk mengakses server. Hapus hanya profil uji yang sudah tidak aktif, dan periksa `nmcli connection show --active` sebelum menghapus.

`nmcli` menulis perubahan ke file keyfile di `/etc/NetworkManager/system-connections/`. File tersebut dapat disunting langsung bila diperlukan, tetapi perubahan manual wajib diikuti `nmcli connection reload` seperti dibahas di [Mengedit File Konfigurasi Jaringan](/system-administration/088-mengedit-file-konfigurasi-jaringan).

> [!TIP]
> Perintah `nmcli -f NAME,DEVICE connection show --active` memberi ringkasan singkat sebelum dan sesudah perubahan. Biasakan memeriksa `ip addr` dan `ip route` untuk memastikan kernel memakai konfigurasi yang diharapkan.

## Checklist

- [ ] Anda dapat membedakan perangkat jaringan dan profil koneksi.
- [ ] Anda dapat membuat profil statis dan DHCP dengan `nmcli connection add`.
- [ ] Anda dapat mengubah alamat, gateway, DNS, dan rute dengan `nmcli connection modify`.
- [ ] Anda tahu bahwa `up`/`down` dapat memutus sesi SSH jarak jauh.
- [ ] Anda dapat menghapus profil uji dengan aman.

Pelajaran terkait: [Guided Exercise: Konfigurasi Jaringan](/system-administration/087-guided-exercise-konfigurasi-jaringan), [Mengedit File Konfigurasi Jaringan](/system-administration/088-mengedit-file-konfigurasi-jaringan), dan [Menjelaskan Konsep Jaringan](/system-administration/082-menjelaskan-konsep-jaringan).
