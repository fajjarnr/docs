# Guided Exercise: Konfigurasi Jaringan

Latihan ini mengubah pengaturan jaringan dari DHCP menjadi statis dengan `nmcli`, memeriksa isi profil sebelum dan sesudah aktivasi, memastikan profil baru dipakai setelah reboot, lalu mengembalikan sistem ke keadaan semula. Anda memerlukan VM RHEL 9 dengan NetworkManager aktif, akses `sudo`, dan akses konsol hypervisor.

## Tujuan dan persiapan

Tujuan latihan adalah membuat profil Ethernet statis dengan alamat, gateway, DNS, dan rute tambahan, mengaktifkannya, memverifikasi hasil di kernel, mengatur profil baru agar dipakai saat boot, lalu menghapus profil uji. Catat keadaan awal:

```bash
nmcli device status
nmcli connection show --active
ip -br addr
ip route
cat /etc/resolv.conf
```

Contoh memakai perangkat `ens192`, profil aktif `ens192-auto`, dan alamat dokumentasi `192.0.2.50/24`. Sesuaikan nama perangkat, nama profil, gateway, dan DNS dengan lab Anda. Jangan memberi nama yang sama dengan profil aktif.

> [!WARNING]
> Mengaktifkan profil baru pada antarmuka yang sama dapat memutus sesi SSH. Nilai yang salah pada alamat atau gateway bahkan bisa membuat mesin tidak terjangkau. Kerjakan dari konsol hypervisor atau sesi cadangan, dan gunakan tombol reset VM bila perlu.

## Langkah 1: Petakan perangkat dan profil aktif

Nama antarmuka ditentukan oleh jenis bus dan urutan deteksi saat boot, sehingga bisa berbeda antar platform. `ip link` menampilkan alamat hardware dan kemungkinan altname seperti `enp0s3` atau `ens3`. Temukan antarmuka yang memakai alamat `52:54:00:00:fa:0a`, lalu pakai nama itu pada langkah berikutnya.

```bash
ip link
nmcli device status
nmcli connection show --active
nmcli device show ens192
```

`nmcli device show` memperlihatkan nilai aktif perangkat, seperti `GENERAL.HWADDR`, `GENERAL.MTU`, `GENERAL.STATE`, `WIRED-PROPERTIES.CARRIER`, `IP4.ADDRESS[1]`, `IP4.GATEWAY`, `IP4.ROUTE[1]`, dan daftar `IP4.DNS` serta `IP4.SEARCHES`. Di sisi profil, `nmcli connection show ens192-auto` menampilkan properti statis huruf kecil di sebelah nilai aktif huruf kapital seperti `GENERAL.STATE` dan `GENERAL.DEFAULT`.

## Langkah 2: Buat profil tanpa mengaktifkannya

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

## Langkah 3: Aktifkan dan verifikasi

Dari konsol atau sesi cadangan, aktifkan profil:

```bash
sudo nmcli connection up lab-static
nmcli connection show --active
ip -br addr
ip route
ip route get 198.51.100.1
cat /etc/resolv.conf
```

Pastikan alamat `192.0.2.50/24` muncul, rute default dan rute `198.51.100.0/24` ada, dan DNS tercantum di `/etc/resolv.conf`. Kolom `DEVICE` pada `nmcli connection show --active` harus menunjukkan bahwa `lab-static` menguasai antarmuka, menggantikan profil lama.

## Langkah 4: Uji profil saat boot

Agar profil baru dipakai setelah reboot, matikan autoconnect pada profil lama:

```bash
sudo nmcli connection modify ens192-auto connection.autoconnect no
nmcli -f NAME,DEVICE connection show --active
```

Setelah sistem di-reboot dari konsol, login kembali dan jalankan `nmcli connection show --active` serta `ip -br addr`. Profil `lab-static` yang harus muncul sebagai koneksi aktif pada antarmuka, bukan profil lama. Uji konektivitas dengan `ping -c 3 192.0.2.1` dan periksa rute default beserta metric-nya.

## Langkah 5: Pulihkan profil asli dan hapus profil uji

```bash
sudo nmcli connection modify ens192-auto connection.autoconnect yes
sudo nmcli connection up ens192-auto
ip -br addr
ip route
sudo nmcli connection delete lab-static
nmcli connection show
```

Alamat, rute, dan DNS harus kembali sesuai catatan awal, dan `lab-static` tidak lagi muncul.

## Kriteria verifikasi

- Profil `lab-static` memiliki alamat statis, gateway, dua DNS, rute `198.51.100.0/24`, dan `autoconnect no`.
- Saat aktif, `nmcli connection show --active`, `ip -br addr`, `ip route`, dan `/etc/resolv.conf` menunjukkan nilai yang diminta.
- Setelah reboot, profil statis menjadi koneksi aktif karena autoconnect profil lama dimatikan.
- Setelah pemulihan, profil asli aktif kembali, autoconnect-nya menyala, dan konektivitas ke gateway berhasil.
- `lab-static` sudah dihapus.

## Pembersihan dan pemulihan

Jika sesi SSH terputus, masuk lewat konsol hypervisor lalu jalankan `sudo nmcli connection up ens192-auto`. Hapus profil uji hanya setelah profil asli aktif dan terverifikasi:

```bash
sudo nmcli connection delete lab-static
```

Jangan menghapus profil asli. Bila VM ingin dikembalikan bersih, kembalikan snapshot sebelum latihan.

Pelajaran terkait: [Mengonfigurasi Jaringan dari Command Line](/system-administration/086-mengonfigurasi-jaringan-dari-command-line) dan [Mengedit File Konfigurasi Jaringan](/system-administration/088-mengedit-file-konfigurasi-jaringan).
