# Apa Itu Linux?

Red Hat Enterprise Linux adalah distribusi Linux. Sebelum mengelola layanan dan pengguna, Anda perlu memahami lapisan penyusunnya: mana yang kernel, mana yang userspace, bagian mana yang diatur Red Hat, dan bagaimana identitas RHEL 9 diperiksa dari command line.

## Kernel, userspace, dan distribusi

Linux secara teknis adalah kernel: program inti yang mengelola CPU, memori, disk, jaringan, dan proses. Kernel berjalan dengan hak tertinggi dan menyediakan antarmuka bagi program lain melalui system call. Di atasnya berjalan userspace: pustaka GNU C, shell Bash, utilitas dasar, systemd, dan aplikasi.

Distribusi Linux menggabungkan kernel dengan userspace, paket, repositori, dan mekanisme pembaruan menjadi satu sistem yang dapat dipasang. Perbedaan antar distro sering ada pada versi paket, alat manajemen, kebijakan dukungan, dan default konfigurasi. RHEL memakai kernel Linux, userspace GNU, `systemd` sebagai init, RPM sebagai format paket, dan DNF sebagai manajer paket.

## Lapisan sistem RHEL

Sistem RHEL tersusun dari beberapa lapisan yang saling bergantung:

- Kernel Linux, versi 5.14 pada RHEL 9, menangani perangkat keras dan isolasi proses.
- Userspace dasar: glibc, Bash, coreutils, dan utilitas sistem.
- `systemd` mengelola unit, layanan, target boot, dan log melalui journal.
- Paket RPM menyimpan file dan metadata, sementara DNF mengambil paket dari repositori.
- SELinux dan firewalld menambahkan lapisan keamanan akses dan jaringan.

Repositori RHEL 9 dipisahkan menjadi BaseOS dan AppStream. BaseOS berisi paket sistem operasi inti yang relatif stabil. AppStream berisi paket aplikasi, runtime bahasa, database, dan web server, termasuk beberapa aliran versi (module stream) yang dipilih secara eksplisit.

## Memeriksa identitas sistem

Identitas sistem dapat dibaca dari beberapa sumber. `cat /etc/os-release` membaca metadata rilis, `uname -r` menampilkan versi kernel, dan `rpm -E '%{rhel}'` menanyakan keluarga rilis versi RPM.

```bash
cat /etc/os-release
uname -r
rpm -E '%{rhel}'
hostnamectl status
```

Contoh output (nilai dapat berbeda):

```text
NAME="Red Hat Enterprise Linux"
VERSION="9.5 (Plow)"
ID="rhel"
VERSION_ID="9.5"
5.14.0-503.el9.x86_64
9
Static hostname: servera.lab.example.com
Operating System: Red Hat Enterprise Linux 9.5 (Plow)
Kernel: Linux 5.14.0-503.el9.x86_64
Architecture: x86-64
```

Di Rocky Linux atau AlmaLinux 9, `ID` dan `NAME` berbeda, tetapi `rpm -E '%{rhel}'` tetap `9`. Sebelum menerapkan panduan dari internet, cocokkan versi mayor, versi minor, dan nama paket dengan sistem Anda. Saran untuk RHEL 8 sering tidak cocok di RHEL 9.

## Versi, siklus hidup, dan langganan

RHEL memakai nomor versi mayor dan minor. Versi mayor, misalnya 9, menentukan keluarga dan umur dukungan. Versi minor, misalnya 9.5, adalah rilis kumulatif yang membawa pembaruan keamanan, perbaikan bug, dan fitur yang sudah stabil. RHEL 9 menjalani fase dukungan penuh sekitar lima tahun lalu fase pemeliharaan dengan cakupan lebih terbatas.

RHEL tersedia sebagai Server dan Workstation, serta varian untuk beban kerja tertentu. Edisi memengaruhi cakupan dukungan dan sertifikasi, bukan sintaks perintah dasar. Paket berasal dari repositori resmi yang membutuhkan langganan; untuk belajar, Developer Subscription gratis mencukupi, sedangkan lab dapat memakai Rocky Linux 9 atau AlmaLinux 9 yang kompatibel biner.

```bash
sudo subscription-manager status
sudo dnf repolist
```

Pada langganan RHEL 9 dengan Simple Content Access, `Overall Status: Disabled` adalah normal selama sistem terdaftar dan dapat mengakses repositori. Di Rocky atau AlmaLinux, perintah pertama tidak tersedia dan `dnf repolist` langsung menampilkan repo yang aktif.

> [!TIP]
> Sebelum mengikuti panduan dari internet, jalankan `cat /etc/os-release` dan `rpm -q <paket>` untuk mencocokkan versi. Panduan untuk RHEL 8 belum tentu berlaku di RHEL 9.

## Checklist

- [ ] Anda dapat membedakan kernel, userspace, dan distribusi.
- [ ] Anda mengetahui komponen inti RHEL: kernel, systemd, RPM, DNF, SELinux.
- [ ] Anda dapat memeriksa versi dengan `os-release`, `uname -r`, dan RPM macro.
- [ ] Anda mengetahui perbedaan repositori BaseOS dan AppStream.
- [ ] Anda memahami mengapa versi minor dan masa dukungan penting bagi administrator.

Pelajaran terkait: [Orientasi Lingkungan Kelas](/system-administration/001-orientasi-lingkungan-kelas), [Mengakses Command Line](/system-administration/006-mengakses-command-line), dan [Menjelaskan Konsep Hierarki Filesystem Linux](/system-administration/014-menjelaskan-konsep-hierarki-filesystem-linux).
