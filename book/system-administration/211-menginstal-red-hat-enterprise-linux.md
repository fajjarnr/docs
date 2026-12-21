# Menginstal Red Hat Enterprise Linux

Instalasi RHEL 9 dilakukan dengan Anaconda, installer yang sama untuk instalasi interaktif, instalasi teks, dan instalasi otomatis dengan Kickstart. Pelajaran ini membahas perencanaan, langkah Anaconda, pemilihan storage, konfigurasi jaringan dan akun, serta pemeriksaan setelah reboot.

## Merencanakan sebelum memulai

Tentukan kebutuhan CPU, RAM, disk, alamat IP, dan hostname FQDN sebelum media dinyalakan. Untuk VM lab, siapkan disk kosong dan snapshot. Verifikasi checksum ISO sebelum dipakai:

```bash
sha256sum rhel-9.x-x86_64-dvd.iso
```

Bandingkan hasilnya dengan nilai yang diumumkan Red Hat. Saat menulis ISO ke USB, identifikasi perangkat target dengan `lsblk` lalu gunakan `dd`. Perintah `dd` menimpa seluruh isi perangkat, jadi pastikan `/dev/sdX` adalah USB yang benar.

## Alur Anaconda

Anaconda menampilkan ringkasan instalasi (Installation Summary) yang bisa diubah dalam urutan bebas:

1. Pilih bahasa dan layout keyboard.
2. Atur Time & Date, termasuk zona waktu `Asia/Jakarta`.
3. Pilih Installation Source, misalnya media DVD lokal atau URL repositori.
4. Pilih Software Selection, misalnya `Minimal Install` untuk server atau `Server` bila butuh layanan tambahan.
5. Atur Installation Destination dan layout storage.
6. Atur Network & Hostname.
7. Buat root password dan minimal satu user administratif.
8. Tekan Begin Installation setelah semua ikon peringatan hilang.

Jangan memulai instalasi selama masih ada ikon peringatan. Ikon tersebut menandakan ada pilihan wajib yang belum selesai, misalnya disk tujuan belum dipilih atau root password belum diatur.

## Mengatur storage

Mode otomatis memakai LVM dan XFS sebagai filesystem default. Untuk server yang menyimpan log, basis data, atau data pengguna, pilih `Custom` dan pertimbangkan logical volume terpisah untuk `/var`, `/home`, dan `/var/log`. Rencana umum:

- `/boot` sekitar 1 GiB.
- Partisi EFI sekitar 600 MiB pada firmware UEFI.
- `swap` sesuai kebutuhan; tanpa hibernasi, ukuran kecil sampai sedang cukup.
- `/` dengan sisa ruang, atau logical volume terpisah untuk direktori data.

XFS tidak dapat diperkecil, jadi tentukan ukuran dengan benar sejak awal. Periksa ringkasan perubahan sebelum menerima, karena installer akan memformat disk yang dipilih.

> [!CAUTION]
> Anaconda memformat dan menghapus data pada disk yang dipilih di Installation Destination. Pastikan target adalah disk kosong atau VM lab yang sudah di-snapshot, bukan disk yang masih berisi data. Dasar partisi dan LVM ada di [Menambahkan Partisi, Filesystem, dan Mount Persisten](/system-administration/179-menambahkan-partisi-filesystem-dan-mount-persisten) dan [Membuat dan Memperluas Logical Volume](/system-administration/185-membuat-dan-memperluas-logical-volume).

## Jaringan, hostname, dan akun

Di Network & Hostname, aktifkan antarmuka, isi hostname FQDN seperti `servera.lab.example.com`, dan atur alamat statis bila server tidak memakai DHCP. Buat user administratif di grup `wheel`, lalu batasi login langsung root. Setelah reboot, verifikasi:

```bash
hostnamectl status
nmcli device status
ip -br addr
id labadmin
getenforce
sudo firewall-cmd --list-services
```

Contoh output (nilai dapat berbeda):

```text
$ hostnamectl --static
servera.lab.example.com
$ id labadmin
uid=1001(labadmin) gid=1001(labadmin) groups=1001(labadmin),10(wheel)
$ getenforce
Enforcing
```

SELinux harus `Enforcing` dan firewalld harus aktif. Jika keduanya dimatikan saat instalasi, nyalakan kembali sebelum server dipakai.

## Registrasi dan pembaruan

RHEL 9 memakai Simple Content Access (SCA) secara default. Daftarkan sistem agar repositori resmi tersedia:

```bash
sudo subscription-manager register --username <user> --password
sudo subscription-manager status
sudo dnf update
```

Dengan SCA, `subscription-manager status` menampilkan `Overall Status: Disabled` dan pesan bahwa content access mode adalah Simple Content Access. Itu normal dan bukan tanda registrasi gagal. Tanpa registrasi, `dnf` tidak dapat mengambil pembaruan dari repositori resmi. Detailnya ada di [Mendaftarkan Sistem untuk Dukungan Red Hat](/system-administration/094-mendaftarkan-sistem-untuk-dukungan-red-hat) dan [Memasang dan Memperbarui Paket dengan DNF](/system-administration/098-memasang-dan-memperbarui-paket-dengan-dnf).

## Checklist

- [ ] Kebutuhan CPU, RAM, disk, IP, dan hostname sudah ditentukan.
- [ ] Checksum ISO sudah diverifikasi sebelum dipakai.
- [ ] Software Selection dan layout storage sesuai peran server.
- [ ] User administratif ada di grup `wheel` dan login root langsung dibatasi.
- [ ] Setelah reboot, hostname, jaringan, SELinux, dan firewall terverifikasi.

Pelajaran terkait: [Guided Exercise: Instalasi RHEL](/system-administration/212-guided-exercise-instalasi-rhel), [Mengotomasi Instalasi dengan Kickstart](/system-administration/213-mengotomasi-instalasi-dengan-kickstart), dan [Menginstal dan Mengonfigurasi Virtual Machine](/system-administration/215-menginstal-dan-mengonfigurasi-virtual-machine).
