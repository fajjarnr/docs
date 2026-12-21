# Menginstal Red Hat Enterprise Linux

Anaconda adalah satu program installer yang dipakai untuk instalasi grafis, instalasi teks, maupun instalasi otomatis lewat Kickstart. Sebelum media dinyalakan, ada baiknya memilih bentuk media dan menyiapkan kebutuhan mesin, karena kesalahan di awal biasanya baru terasa setelah installer berjalan.

## Media instalasi dan dukungan arsitektur

Red Hat menyediakan beberapa bentuk media yang diunduh dari Customer Portal dengan langganan aktif:

- Image biner ISO 9660 berisi Anaconda serta repositori BaseOS dan AppStream. Kedua repositori ini memuat seluruh paket yang diperlukan, sehingga instalasi tidak bergantung repositori tambahan.
- Boot ISO yang lebih kecil. Anaconda ada di dalamnya, tetapi repositori paket diambil dari jaringan lewat HTTP, FTP, atau NFS, jadi koneksi harus sudah siap.
- Image QCOW2 berisi disk sistem yang sudah dibangun, siap dipakai sebagai VM di lingkungan cloud atau enterprise. QCOW2 adalah format standar Red Hat untuk virtualisasi berbasis KVM.
- Source code dalam bentuk DVD sumber tanpa dokumentasi, berguna untuk mengompilasi atau mengembangkan perangkat lunak sesuai versi RHEL.

RHEL 9 mendukung arsitektur AMD dan Intel 64-bit (`x86-64-v2`), ARM 64-bit (`ARMv8.0-A`), IBM Z 64-bit (`z14`), serta IBM Power Systems Little Endian (`POWER9`).

Untuk image yang disesuaikan, tersedia Red Hat Image Builder. Alat ini menghasilkan image sistem untuk platform cloud seperti AWS dan Azure, atau untuk lingkungan virtual seperti OpenStack dan VMware. Aksesnya lewat perintah `composer-cli` maupun web console.

## Kebutuhan disk dan memori

RHEL 9 memerlukan minimal 10 GiB ruang pada partisi tempat sistem dipasang. Kebutuhan RAM bergantung pada cara instalasi:

| Cara instalasi | RAM minimum yang disarankan |
| --- | --- |
| Media lokal, USB atau DVD | 1,5 GiB untuk `x86-64-v2`, `ARMv8.0-A`, dan `z14`; 3 GiB untuk `POWER9` |
| Instalasi jaringan NFS | 1,5 GiB untuk `x86-64-v2`, `ARMv8.0-A`, dan `z14`; 3 GiB untuk `POWER9` |
| Instalasi jaringan HTTP, HTTPS, atau FTP | 3 GiB untuk `x86-64-v2` dan `z14`; 4 GiB untuk `ARMv8.0-A` dan `POWER9` |

Sebelum menulis ISO ke USB, cocokkan checksum dengan nilai resmi dan pastikan nama perangkat tujuan sudah benar:

```bash
sha256sum rhel-9.x-x86_64-dvd.iso
lsblk
```

Perintah `dd` menimpa seluruh isi perangkat, jadi hanya jalankan setelah `/dev/sdX` dipastikan sebagai USB yang dimaksud.

## Alur Anaconda

Dengan binary DVD atau boot ISO, Anaconda memasang RHEL pada server fisik maupun VM. Ada dua cara: manual, ketika installer menanyakan setiap keputusan kepada pengguna, dan otomatis, ketika file Kickstart yang memberi jawabannya.

Saat boot dari media, layar WELCOME TO RED HAT ENTERPRISE LINUX 9 meminta bahasa, lalu Continue. Selanjutnya muncul INSTALLATION SUMMARY, pusat pengaturan sebelum instalasi dimulai. Ikon dapat diisi dalam urutan bebas dan tombol Done kembali ke ringkasan. Item wajib ditandai segitiga peringatan, sementara bilah status oranye di bawah mengingatkan pengaturan yang belum selesai. Setelah instalasi, setiap pengguna dapat memilih bahasa yang disukainya.

- **Keyboard**: menambah layout keyboard.
- **Language Support**: memilih bahasa tambahan yang dipasang.
- **Time & Date**: memilih kota lokasi lewat peta interaktif atau daftar. Tetapkan zona waktu lokal walaupun memakai Network Time Protocol (NTP).
- **Connect to Red Hat**: mendaftarkan sistem ke akun Red Hat dan memilih system purpose. Fitur ini membuat registrasi otomatis memilih langganan yang paling sesuai. Jaringan harus diaktifkan lebih dulu lewat Network & Host Name.
- **Installation Source**: menentukan lokasi paket. Dengan binary DVD, kolom ini sudah menunjuk ke DVD.
- **Software Selection**: memilih lingkungan dasar dan add-on. `Minimal Install` hanya memasang paket inti yang diperlukan RHEL.
- **Installation Destination**: memilih dan mempartisi disk. Administrator perlu memahami skema partisi dan kriteria pemilihan filesystem. Pilihan automatic partitioning default memakai seluruh ruang yang tersedia.
- **KDUMP**: fitur crash dump kernel yang mengumpulkan keadaan memori saat kernel crash. Red Hat menganalisis berkas kdump untuk mencari penyebab crash. Panel KDUMP dipakai untuk mengaktifkan atau menonaktifkan kdump.
- **Network & Host Name**: koneksi yang terdeteksi tampil di sisi kiri. Anaconda mengaktifkan jaringan secara otomatis; tombol Configure membuka pengaturannya.
- **Security Profile**: menerapkan pembatasan dan rekomendasi sesuai profil yang dipilih saat instalasi.
- **Root Password**: instalasi tidak dilanjutkan sebelum kata sandi root ditetapkan. RHEL 9 menyediakan opsi mengunci akses root sekaligus mengizinkan login SSH berbasis kata sandi untuk root.
- **User Creation**: membuat akun non-root opsional. Membuat akun lokal untuk penggunaan umum dianjurkan, dan akun juga bisa dibuat setelah instalasi.

Setelah semua peringatan selesai, klik Begin Installation. Tombol Quit membatalkan instalasi tanpa menerapkan perubahan apa pun. Saat selesai, klik Reboot. Pada instalasi desktop grafis muncul layar Initial Setup untuk menerima lisensi dan, opsional, mendaftarkan sistem; pendaftaran boleh ditunda.

## Merencanakan storage

Mode otomatis memakai LVM dan XFS sebagai filesystem default. Untuk server yang menyimpan log, basis data, atau data pengguna, pilih `Custom` dan pertimbangkan logical volume terpisah untuk `/var`, `/home`, dan `/var/log`. Rencana umum:

- `/boot` sekitar 1 GiB.
- Partisi EFI sekitar 600 MiB pada firmware UEFI.
- `swap` sesuai kebutuhan; tanpa hibernasi, ukuran kecil sampai sedang cukup.
- `/` dengan sisa ruang, atau logical volume terpisah untuk direktori data.

XFS tidak dapat diperkecil, jadi tentukan ukuran sejak awal. Periksa ringkasan perubahan sebelum menerima, karena installer akan memformat disk yang dipilih.

> [!CAUTION]
> Anaconda memformat dan menghapus data pada disk yang dipilih di Installation Destination. Pastikan target adalah disk kosong atau VM lab yang sudah di-snapshot, bukan disk yang masih berisi data. Dasar partisi dan LVM ada di [Menambahkan Partisi, Filesystem, dan Mount Persisten](/system-administration/179-menambahkan-partisi-filesystem-dan-mount-persisten) dan [Membuat dan Memperluas Logical Volume](/system-administration/185-membuat-dan-memperluas-logical-volume).

## Jaringan, hostname, dan akun

Di Network & Host Name, aktifkan antarmuka, isi hostname FQDN seperti `servera.lab.example.com`, dan atur alamat statis bila server tidak memakai DHCP. Buat user administratif di grup `wheel`, lalu batasi login langsung root. Setelah reboot, verifikasi:

```bash
hostnamectl status
nmcli device status
ip -br addr
id labadmin
getenforce
sudo firewall-cmd --list-services
```

Contoh keluaran (nilai dapat berbeda):

```text
$ hostnamectl --static
servera.lab.example.com
$ id labadmin
uid=1001(labadmin) gid=1001(labadmin) groups=1001(labadmin),10(wheel)
$ getenforce
Enforcing
```

SELinux harus `Enforcing` dan firewalld harus aktif. Jika keduanya dimatikan saat instalasi, nyalakan kembali sebelum server dipakai.

## Memecahkan masalah saat instalasi

Anaconda menyediakan dua konsol virtual. Konsol pertama memuat lima jendela dari `tmux` dan diakses dengan Ctrl + Alt + F1. Jendela kedua di konsol pertama memberi prompt shell untuk memeriksa dan memecahkan masalah ketika instalasi tetap berjalan; jendela lain menampilkan pesan diagnostik dan log. Konsol kedua menampilkan antarmuka grafis dan diakses dengan Ctrl + Alt + F6.

| Kombinasi tombol | Isi |
| --- | --- |
| Ctrl + Alt + F1 | Membuka terminal multiplexer `tmux`. |
| Ctrl + B lalu 1 | Halaman informasi utama proses instalasi. |
| Ctrl + B lalu 2 | Shell root. Anaconda menyimpan log instalasi di `/tmp`. |
| Ctrl + B lalu 3 | Isi `/tmp/anaconda.log`. |
| Ctrl + B lalu 4 | Isi `/tmp/storage.log`. |
| Ctrl + B lalu 5 | Isi `/tmp/program.log`. |
| Ctrl + Alt + F6 | Antarmuka grafis Anaconda. |

Pada `tmux`, tekan dan lepas Ctrl + B lebih dulu, lalu tekan nomor jendela. Alt + Tab juga dapat memindahkan fokus antarjendela. Untuk kompatibilitas dengan versi RHEL sebelumnya, Ctrl + Alt + F2 sampai F5 juga menyajikan shell root selama instalasi.

## Registrasi dan pembaruan

RHEL 9 memakai Simple Content Access (SCA) secara default. Daftarkan sistem agar repositori resmi tersedia:

```bash
sudo subscription-manager register --username <user> --password
sudo subscription-manager status
sudo dnf update
```

Dengan SCA, `subscription-manager status` menampilkan `Overall Status: Disabled` dan keterangan content access mode Simple Content Access. Itu normal dan bukan tanda registrasi gagal. Tanpa registrasi, `dnf` tidak dapat mengambil pembaruan dari repositori resmi. Detailnya ada di [Mendaftarkan Sistem untuk Dukungan Red Hat](/system-administration/094-mendaftarkan-sistem-untuk-dukungan-red-hat) dan [Memasang dan Memperbarui Paket dengan DNF](/system-administration/098-memasang-dan-memperbarui-paket-dengan-dnf).

Referensi lanjutan: [Understanding the Various RHEL.iso Files](https://access.redhat.com/solutions/104063), [Creating a Bootable Installation Medium for RHEL](https://access.redhat.com/documentation/en-us/red_hat_enterprise_linux/9/html-single/performing_a_standard_rhel_9_installation/index#assembly_creating-a-bootable-installation-medium_assembly_preparing-for-your-installation), [Performing a Standard RHEL 9 Installation](https://access.redhat.com/documentation/en-us/red_hat_enterprise_linux/9/html-single/performing_a_standard_rhel_9_installation/index), dan [Composing a Customized RHEL System Image](https://access.redhat.com/documentation/en-us/red_hat_enterprise_linux/9/html-single/composing_a_customized_rhel_system_image/index).

## Checklist

- [ ] Kebutuhan CPU, RAM, disk, IP, dan hostname sudah ditentukan.
- [ ] Checksum ISO sudah diverifikasi sebelum dipakai.
- [ ] Software Selection dan layout storage sesuai peran server.
- [ ] User administratif ada di grup `wheel` dan login root langsung dibatasi.
- [ ] Setelah reboot, hostname, jaringan, SELinux, dan firewall terverifikasi.

Pelajaran terkait: [Guided Exercise: Instalasi RHEL](/system-administration/212-guided-exercise-instalasi-rhel), [Mengotomasi Instalasi dengan Kickstart](/system-administration/213-mengotomasi-instalasi-dengan-kickstart), dan [Menginstal dan Mengonfigurasi Virtual Machine](/system-administration/215-menginstal-dan-mengonfigurasi-virtual-machine).
