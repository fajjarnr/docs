# Guided Exercise: Konfigurasi Jaringan

Latihan ini membuat profil koneksi statis dengan `nmcli`, memverifikasi isinya sebelum aktivasi, lalu mengembalikan sistem ke profil semula. Anda memerlukan VM RHEL 9 dengan NetworkManager aktif, akses `sudo`, dan akses konsol hypervisor.

## Tujuan dan persiapan

Tujuan latihan adalah membuat profil Ethernet statis dengan alamat, gateway, DNS, dan rute tambahan, mengaktifkannya, memverifikasi hasil di kernel, lalu menghapus profil uji. Catat keadaan awal:

```bash
nmcli device status
nmcli connection show --active
ip -br addr
ip route
cat /etc/resolv.conf
```

Contoh memakai perangkat `ens192`, PROFIL AKTIF `ens192-auto`, dan alamat dokumentasi `192.0.2.50/24`. Sesuaikan nama perangkat, nama profil, gateway, dan DNS dengan lab Anda. Jangan memberi nama yang sama dengan profil aktif.

> [!WARNING]
> Mengaktifkan profil baru pada antarmuka yang sama dapat memutus sesi SSH. Lakukan dari konsol hypervisor atau sesi cadangan.

## Langkah 1: Buat profil tanpa mengaktifkannya

```bash
sudo nmcli connection add type ethernet con-name lab-static ifname ens192 \
  ipv4.method manual ipv4.addresses 192.0.2.50/24 \
  ipv4.gateway 192.0.2.1 ipv4.dns "192.0.2.1 1.1.1.1" \
  ipv4.routes "198.51.100.0/24 192.0.2.1" \
  connection.autoconnect no
```

Periksa isinya sebelum aktivasi:

```bash
nmcli -f ipv4.method,ipv4.addresses,ipv4.gateway,ipv4.dns,ipv4.routes,connection.autoconnect connection show lab-static
```

Contoh output (nilai dapat berbeda):

```text
ipv4.method:                            manual
ipv4.addresses:                         192.0.2.50/24
ipv4.gateway:                           192.0.2.1
ipv4.dns:                               192.0.2.1,1.1.1.1
ipv4.routes:                            { ip = 198.51.100.0/24, nh = 192.0.2.1 }
connection.autoconnect:                 no
```

## Langkah 2: Aktifkan dan verifikasi

Dari konsol atau sesi cadangan, aktifkan profil:

```bash
sudo nmcli connection up lab-static
ip -br addr
ip route
ip route get 198.51.100.1
cat /etc/resolv.conf
```

Pastikan alamat `192.0.2.50/24` muncul, rute default dan rute `198.51.100.0/24` ada, dan DNS tercantum di `/etc/resolv.conf`.

## Langkah 3: Pulihkan profil asli dan hapus profil uji

```bash
sudo nmcli connection up ens192-auto
ip -br addr
ip route
sudo nmcli connection delete lab-static
nmcli connection show
```

Alamat, rute, dan DNS harus kembali sesuai catatan awal, dan `lab-static` tidak lagi muncul.

## Kriteria verifikasi

- Profil `lab-static` memiliki alamat statis, gateway, dua DNS, rute `198.51.100.0/24`, dan `autoconnect no`.
- Saat aktif, `ip -br addr`, `ip route`, dan `/etc/resolv.conf` menunjukkan nilai yang diminta.
- Setelah pemulihan, profil asli kembali aktif dan konektivitas ke gateway berhasil.
- `lab-static` sudah dihapus.

## Pembersihan dan pemulihan

Jika sesi SSH terputus, masuk lewat konsol hypervisor lalu jalankan `sudo nmcli connection up ens192-auto`. Hapus profil uji hanya setelah profil asli aktif dan terverifikasi:

```bash
sudo nmcli connection delete lab-static
```

Jangan menghapus profil asli. Jika VM ingin dikembalikan bersih, kembalikan snapshot sebelum latihan.

Pelajaran terkait: [Mengonfigurasi Jaringan dari Command Line](/system-administration/086-mengonfigurasi-jaringan-dari-command-line) dan [Mengedit File Konfigurasi Jaringan](/system-administration/088-mengedit-file-konfigurasi-jaringan).
