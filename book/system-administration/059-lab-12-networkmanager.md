# Lab 12: Konfigurasi Jaringan dengan nmcli

Lab ini membuat profil koneksi statis baru, mengaktifkannya, memverifikasi alamat, rute, DNS, dan hostname, lalu mengembalikan sistem ke profil semula. Mengaktifkan profil baru di antarmuka yang sama dapat memutus SSH, jadi lakukan dari konsol hypervisor atau siapkan snapshot dan akses konsol.

## Tujuan

- Membaca perangkat, profil aktif, dan konfigurasi awal.
- Membuat profil Ethernet statis dengan alamat, gateway, DNS, dan rute tambahan.
- Menerapkan profil serta memverifikasi hasil di kernel dan resolver.
- Mengubah hostname, lalu memulihkan profil dan hostname semula.

## Prasyarat dan kesiapan

- Lab VM RHEL 9 dengan NetworkManager aktif.
- Akses `sudo` dan akses konsol hypervisor yang sudah diuji.
- Snapshot bernama `sebelum-lab-12` sebelum mulai.
- Pilihan alamat statis yang tidak bentrok dengan VM lain. Contoh memakai dokumentasi `192.0.2.50/24`; sesuaikan dengan subnet lab Anda. Gateway dan DNS harus nilai nyata di lab.

Catat keadaan awal yang akan dipulihkan:

```bash
nmcli device status
nmcli connection show --active
ip -br addr
ip route
cat /etc/resolv.conf
hostnamectl --static
```

## Tugas

1. Simpan catatan keadaan awal: nama perangkat, nama profil aktif, alamat/prefix, gateway, DNS, dan hostname.
2. Buat profil baru tanpa mengaktifkannya. Nama profil `lab-static`, terikat pada perangkat lab, metode IPv4 manual, alamat statis pilihan Anda, gateway, dua server DNS, dan `connection.autoconnect no`. Tambahkan rute statis `198.51.100.0/24` melewati gateway melalui properti `ipv4.routes`. Pastikan Anda tidak memberi nama yang sama dengan profil aktif.
3. Periksa profil sebelum aktivasi dengan `nmcli connection show lab-static`. Pastikan `ipv4.method` bernilai `manual`, alamat, gateway, DNS, dan rute terbaca benar.

Contoh output (nilai dapat berbeda):

```text
$ nmcli -f ipv4.method,ipv4.addresses,ipv4.gateway,ipv4.dns,ipv4.routes,connection.autoconnect connection show lab-static
ipv4.method:                            manual
ipv4.addresses:                         192.0.2.50/24
ipv4.gateway:                           192.0.2.1
ipv4.dns:                               192.0.2.1,1.1.1.1
ipv4.routes:                            { ip = 198.51.100.0/24, nh = 192.0.2.1 }
connection.autoconnect:                 no
```

> [!CAUTION]
> Jangan menghapus profil aktif atau profil asli dengan `nmcli connection delete`. Hapus hanya `lab-static` setelah profil asli kembali aktif dan terverifikasi.

4. Aktifkan profil dari konsol atau sesi yang siap terputus:

```bash
sudo nmcli connection up lab-static
```

Jika memakai perangkat yang sama, profil lama akan berhenti dan alamat berubah. Jika VM punya NIC kedua khusus lab, profil lama tetap aktif dan tidak ada gangguan SSH.

> [!WARNING]
> Mengaktifkan `lab-static` pada antarmuka yang sama dapat memutus sesi SSH. Lakukan dari konsol hypervisor atau sesi cadangan dan siapkan snapshot `sebelum-lab-12`.

5. Verifikasi hasil aktivasi:

```bash
ip -br addr
ip route
ip route get 198.51.100.1
cat /etc/resolv.conf
nmcli device status
ping -c 3 <gateway>
```

Pastikan alamat baru ada, rute default dan rute `198.51.100.0/24` muncul, dan DNS tertulis di `/etc/resolv.conf`. Uji resolusi dengan `getent hosts <nama-di-lab>` atau `dig +short example.com @<dns1>` bila jaringan mengizinkan. Jika DNS tidak terjangkau karena lab offline, catat kegagalan pada lapisan DNS dan tetap verifikasi isi konfigurasi resolver.

6. Ubah hostname menjadi `lab-net01.lab.example.com` dengan `hostnamectl set-hostname`, lalu verifikasi dengan `hostnamectl --static`. Tambahkan entri yang sesuai di `/etc/hosts` agar nama baru bisa di-resolve secara lokal dan uji dengan `getent hosts lab-net01.lab.example.com`. Catat perubahan ini untuk dipulihkan.

7. Pulihkan profil asli dengan `nmcli connection up <nama-profil-asli>`, kembalikan hostname semula, dan hapus entri `/etc/hosts` yang ditambahkan. Verifikasi alamat, rute, DNS, dan hostname kembali sesuai catatan langkah 1. Jika koneksi SSH terputus dan tidak bisa disambung, gunakan konsol hypervisor.

8. Bersihkan profil lab dengan `nmcli connection delete lab-static`. Pastikan profil asli tetap `connected` dan `nmcli connection show` tidak lagi memuat `lab-static`.

## Kriteria keberhasilan

- Keadaan awal tercatat lengkap sebelum perubahan.
- Profil `lab-static` memiliki alamat statis, gateway, dua DNS, rute `198.51.100.0/24`, dan `autoconnect no`.
- Saat aktif, `ip -br addr`, `ip route`, dan `/etc/resolv.conf` menunjukkan nilai yang diminta.
- Hostname berubah dan berhasil dipulihkan.
- Profil asli kembali aktif, konektivitas ke gateway berhasil, dan `lab-static` sudah dihapus.

## Rollback

Bila akses SSH terputus, masuk lewat konsol hypervisor lalu aktifkan kembali profil asli dengan `nmcli connection up <nama-profil-asli>` atau kembalikan snapshot `sebelum-lab-12`. Jangan menghapus profil yang sedang aktif dan hindari restart seluruh NetworkManager sebagai langkah pertama; mengaktifkan profil yang benar sudah cukup untuk memulihkan antarmuka. Rujukan perintah profil dan verifikasi alamat ada di [NetworkManager dan nmcli](/system-administration/055-networkmanager-dan-nmcli) serta [IP, Routing, DNS, dan Port](/system-administration/056-ip-routing-dns-dan-port).

Pelajaran terkait: [NetworkManager dan nmcli](/system-administration/055-networkmanager-dan-nmcli) dan [IP, Routing, DNS, dan Port](/system-administration/056-ip-routing-dns-dan-port).
