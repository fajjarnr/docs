# Memilih Media dan Memulai Instalasi

Instalasi yang rapi dimulai jauh sebelum media dinyalakan. Pelajaran ini membahas perencanaan server, menyiapkan ISO dan media boot, menjalankan Anaconda, memilih layout storage, serta mengatur jaringan, hostname, dan user. Registrasi langganan dan Kickstart dibahas di pelajaran berikutnya.

## Merencanakan sebelum menyentuh media

Jawab dulu pertanyaan dasar: server ini fisik atau virtual, berapa CPU, RAM, dan disk yang tersedia, apakah butuh partisi terpisah untuk `/var` atau `/home`, serta bagaimana alamat IP dan hostname-nya. Tentukan juga apakah sistem akan memakai langganan Red Hat langsung atau server manajemen lokal, karena itu memengaruhi ketersediaan repositori setelah boot.

Unduh ISO resmi RHEL 9 dan verifikasi checksum sebelum dipakai:

```bash
sha256sum rhel-9.x-x86_64-dvd.iso
```

Bandingkan hasilnya dengan nilai yang diumumkan Red Hat. Jika membuat USB boot, identifikasi perangkat yang benar dengan `lsblk` dan ingat perangkat itu akan tertimpa seluruhnya:

```bash
# PERINGATAN: menimpa seluruh isi /dev/sdX
sudo dd if=rhel-9.iso of=/dev/sdX bs=4M status=progress conv=fsync
```

Untuk VM, cukup lampirkan ISO ke virtual drive. Di firmware UEFI, pastikan mode boot media sesuai dengan mode yang diinginkan.

## Alur Anaconda

Anaconda adalah installer RHEL 9. Alurnya berurutan, tetapi Anda bisa kembali ke menu sebelumnya:

1. Pilih bahasa dan lokasi keyboard.
2. Pada Installation Destination, pilih disk target dan layout storage.
3. Tentukan Software Selection, misalnya Minimal Install atau Server.
4. Atur Network and Hostname.
5. Atur root password dan buat user administrator.
6. Mulai instalasi, lalu reboot.

Jangan menekan Begin Installation sebelum semua ikon peringatan hilang. Ikon tersebut menandakan ada pilihan wajib yang belum selesai, misalnya belum ada disk tujuan atau password root belum diatur.

## Memilih layout storage

Untuk server sederhana, automatic partitioning dengan LVM biasanya memadai. Untuk server yang menyimpan log, basis data, atau data pengguna, pertimbangkan partisi terpisah agar filesystem yang penuh tidak menjatuhkan seluruh sistem. Rencana umum:

- `/boot` sekitar 1 GiB, XFS atau ext4.
- Partisi EFI System Partition sekitar 600 MiB pada UEFI.
- `swap` sesuai pola penggunaan; tanpa hibernasi, ukuran kecil sampai sedang sering cukup.
- `/` dengan sisa ruang, atau logical volume LVM terpisah untuk `/var`, `/home`, dan `/var/log`.

XFS adalah default RHEL 9 dan tidak bisa diperkecil, jadi perencanaan ukuran lebih penting daripada mengandalkan penyusutan. Pilih "I will configure partitioning" jika ingin kontrol manual. Periksa ringkasan sebelum menerima perubahan, karena installer akan memformat disk yang dipilih.

## Jaringan, hostname, dan user

Di layar Network and Hostname, aktifkan antarmuka dan isi hostname FQDN, misalnya `app01.example.com`. Untuk server, alamat statis lebih mudah diprediksi. Alamat bisa diatur di installer atau setelah boot dengan `nmcli`. Periksa ringkasan setelah instalasi:

```bash
hostnamectl status
nmcli device status
nmcli connection show
ip -br addr
```

Buat setidaknya satu user administratif di grup `wheel`, lalu atur root password yang kuat. Login langsung sebagai root sebaiknya dibatasi; gunakan `sudo` dari user tersebut.

## Checklist pra-instalasi

- [ ] Kebutuhan CPU, RAM, disk, dan partisi sudah ditentukan.
- [ ] Checksum ISO sudah diverifikasi.
- [ ] Media boot ditulis ke perangkat yang benar.
- [ ] Mode firmware UEFI atau BIOS konsisten dengan rencana.
- [ ] Semua ikon peringatan di Anaconda sudah selesai sebelum instalasi dimulai.
