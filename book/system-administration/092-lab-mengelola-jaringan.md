# Lab: Mengelola Jaringan

Lab ini membuat profil koneksi statis baru, mengaktifkannya, memverifikasi alamat, rute, DNS, dan hostname, lalu mengembalikan sistem ke profil semula. Mengaktifkan profil baru di antarmuka yang sama dapat memutus SSH, jadi lakukan dari konsol hypervisor atau siapkan snapshot dan akses konsol.

## Tujuan

- Membaca perangkat, profil aktif, dan konfigurasi awal.
- Membuat profil Ethernet statis dengan alamat, gateway, DNS, dan rute tambahan.
- Menerapkan profil serta memverifikasi hasil di kernel dan resolver.
- Mengubah hostname, lalu memulihkan profil dan hostname semula.

## Persiapan

- VM RHEL 9 dengan NetworkManager aktif.
- Akses `sudo` dan akses konsol hypervisor yang sudah diuji.
- Snapshot bernama `sebelum-lab-12` sebelum mulai.
- Pilihan alamat statis yang tidak bentrok dengan VM lain. Contoh memakai `192.0.2.50/24`; sesuaikan dengan subnet lab Anda. Gateway dan DNS harus nilai nyata di lab.

Catat keadaan awal yang akan dipulihkan:

```bash
nmcli device status
nmcli connection show --active
ip -br addr
ip route
cat /etc/resolv.conf
hostnamectl --static
```

## Langkah 1: Buat profil statis tanpa aktivasi

Ganti `ens192` dan `ens192-auto` dengan perangkat serta profil aktif di lab Anda. Jangan memakai nama yang sama dengan profil aktif.

```bash
sudo nmcli connection add type ethernet con-name lab-static ifname ens192 \
  ipv4.method manual ipv4.addresses 192.0.2.50/24 \
  ipv4.gateway 192.0.2.1 ipv4.dns "192.0.2.1 1.1.1.1" \
  ipv4.routes "198.51.100.0/24 192.0.2.1" \
  connection.autoconnect no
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

> [!CAUTION]
> Jangan menghapus profil aktif atau profil asli dengan `nmcli connection delete`. Hapus hanya `lab-static` setelah profil asli kembali aktif dan terverifikasi.

## Langkah 2: Aktifkan dan verifikasi

Dari konsol atau sesi yang siap terputus:

```bash
sudo nmcli connection up lab-static
ip -br addr
ip route
ip route get 198.51.100.1
cat /etc/resolv.conf
nmcli device status
ping -c 3 192.0.2.1
```

Pastikan alamat baru ada, rute default dan rute `198.51.100.0/24` muncul, dan DNS tertulis di `/etc/resolv.conf`. Uji resolusi dengan `getent hosts <nama-di-lab>` atau `dig +short example.com @192.0.2.1` bila jaringan mengizinkan. Jika DNS tidak terjangkau karena lab offline, catat kegagalan pada lapisan DNS dan tetap verifikasi isi konfigurasi resolver.

> [!WARNING]
> Mengaktifkan `lab-static` pada antarmuka yang sama dapat memutus sesi SSH. Lakukan dari konsol hypervisor atau sesi cadangan dan siapkan snapshot `sebelum-lab-12`.

## Langkah 3: Ubah hostname dan hosts

```bash
sudo hostnamectl set-hostname lab-net01.lab.example.com
printf '%s\n' '192.0.2.50 lab-net01.lab.example.com lab-net01' | sudo tee -a /etc/hosts
hostnamectl --static
getent hosts lab-net01.lab.example.com
```

Catat perubahan ini untuk dipulihkan.

## Langkah 4: Pulihkan profil dan hostname

```bash
sudo nmcli connection up ens192-auto
sudo hostnamectl set-hostname <hostname-awal>
sudo sed -i '/lab-net01\.lab\.example\.com/d' /etc/hosts
sudo nmcli connection delete lab-static
nmcli connection show
```

Verifikasi alamat, rute, DNS, dan hostname kembali sesuai catatan Langkah 1. Jika koneksi SSH terputus dan tidak dapat disambung, gunakan konsol hypervisor.

## Kriteria verifikasi

- Keadaan awal tercatat lengkap sebelum perubahan.
- Profil `lab-static` memiliki alamat statis, gateway, dua DNS, rute `198.51.100.0/24`, dan `autoconnect no`.
- Saat aktif, `ip -br addr`, `ip route`, dan `/etc/resolv.conf` menunjukkan nilai yang diminta.
- Hostname berubah dan berhasil dipulihkan.
- Profil asli kembali aktif, konektivitas ke gateway berhasil, dan `lab-static` sudah dihapus.

## Pembersihan dan pemulihan

Jika akses SSH terputus, masuk lewat konsol hypervisor lalu jalankan `sudo nmcli connection up ens192-auto` atau kembalikan snapshot `sebelum-lab-12`. Jangan menghapus profil yang sedang aktif dan hindari restart seluruh NetworkManager sebagai langkah pertama. Pastikan `lab-static` sudah dihapus, hostname awal aktif, dan entri `/etc/hosts` tambahan sudah bersih.

Pelajaran terkait: [Mengonfigurasi Jaringan dari Command Line](/system-administration/086-mengonfigurasi-jaringan-dari-command-line), [Mengedit File Konfigurasi Jaringan](/system-administration/088-mengedit-file-konfigurasi-jaringan), dan [Mengonfigurasi Hostname dan Resolusi Nama](/system-administration/090-mengonfigurasi-hostname-dan-resolusi-nama).
