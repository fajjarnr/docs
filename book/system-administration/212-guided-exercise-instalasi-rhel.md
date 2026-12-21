# Guided Exercise: Instalasi RHEL

Latihan ini memasang ulang satu VM lab dengan instalasi minimal RHEL 9 sampai sistem mencapai prompt login dan lolos pemeriksaan dasar. Siapkan VM kosong dengan RAM minimal 2 GiB, disk 20 GiB, ISO RHEL 9, akses konsol, dan snapshot sebelum mulai. Di lingkungan kelas, jalankan `lab start installing-install` dari `workstation`.

## Tujuan dan persiapan

Setelah latihan ini Anda dapat menyelesaikan Anaconda, mengatur hostname, jaringan, user administratif, dan storage LVM, lalu memverifikasi hasil instalasi. Dasar langkah installer ada di [Menginstal Red Hat Enterprise Linux](/system-administration/211-menginstal-red-hat-enterprise-linux).

Catat alamat IP VM yang akan dipakai, misalnya `192.0.2.10/24` dengan gateway `192.0.2.1`, dan hostname `servera.lab.example.com`. Sesuaikan dengan jaringan lab Anda.

## Langkah 1: Boot media instalasi

Buka konsol VM, kirim Ctrl + Alt + Del untuk reboot, lalu pilih `Install Red Hat Enterprise Linux 9` pada menu boot loader. Pertahankan bahasa yang sudah dipilih dan klik Continue.

## Langkah 2: Isi ringkasan instalasi

Di Installation Summary, atur:

1. **Network & Host Name**: isi `servera.lab.example.com` lalu Apply. Klik Configure, buka tab IPv4 Settings, dan isi alamat `192.0.2.10`, netmask `24`, gateway `192.0.2.1`, serta server DNS `192.0.2.1`. Klik Save lalu Done. Nilai-nilai ini sudah terisi bila RHEL memang terpasang sebelumnya; pada server bersih semua kolom harus diisi manual.
2. **Installation Source**: pilih opsi On the network dan masukkan lokasi repositori instalasi, misalnya `content.example.com/rhel9.3/x86_64/dvd`. Bila media DVD lokal terdeteksi, biarkan pilihan tersebut.
3. **Software Selection**: pilih `Minimal Install` dari daftar lingkungan dasar.
4. **Installation Destination**: pilih disk VM, misalnya `vda`, lalu Done. Klik Reclaim space, pilih Delete all, lalu Reclaim space lagi untuk menghapus partisi dan filesystem dari instalasi sebelumnya.
5. **Time & Date**: pilih `Asia/Jakarta`.
6. **Root Password**: atur kata sandi root yang kuat.
7. **User Creation**: buat user `labadmin`, centang Make this user administrator agar masuk grup `wheel`.

Anaconda mungkin meminta Done dua kali untuk kata sandi yang dianggap terlalu mudah berdasarkan kamus, baik untuk root maupun user. Itu bukan kegagalan, melainkan konfirmasi tambahan.

> [!CAUTION]
> Automatic partitioning memformat seluruh disk yang dipilih. Pastikan disk tersebut milik VM lab, bukan disk host atau disk berisi data.

## Langkah 3: Mulai instalasi

Pastikan tidak ada ikon peringatan, klik **Begin Installation**, lalu tunggu sampai selesai. Klik **Reboot System** dan lepaskan ISO dari virtual drive.

## Langkah 4: Login dan verifikasi

Login sebagai `labadmin` di konsol, lalu jalankan pemeriksaan:

```bash
hostnamectl --static
ip -br addr show
id labadmin
getenforce
sudo firewall-cmd --list-services
sudo systemctl --failed
```

Contoh output (nilai dapat berbeda):

```text
$ hostnamectl --static
servera.lab.example.com
$ ip -br addr show
lo     UNKNOWN  127.0.0.1/8 ::1/128
enp1s0 UP       192.0.2.10/24 fe80::5054:ff:fe12:3456/64
$ id labadmin
uid=1001(labadmin) gid=1001(labadmin) groups=1001(labadmin),10(wheel)
$ getenforce
Enforcing
$ sudo firewall-cmd --list-services
cockpit dhcpv6-client ssh
```

## Kriteria verifikasi

- Sistem mencapai prompt login tanpa error.
- Hostname bernilai `servera.lab.example.com` dan alamat `192.0.2.10/24` terpasang.
- `id labadmin` menunjukkan grup `wheel`, dan `sudo` berfungsi.
- `getenforce` bernilai `Enforcing`.
- `systemctl --failed` tidak menampilkan unit gagal.

## Pembersihan dan pemulihan

Latihan ini tidak mengubah host, hanya VM lab. Jika ingin mengulang dari awal, matikan VM lalu kembalikan ke snapshot sebelum instalasi. Di lingkungan kelas, reset VM dari halaman web lingkungan latihan setelah hasil diverifikasi, lalu jalankan `lab finish installing-install` dari direktori rumah `student` di `workstation` agar resource tidak mengganggu latihan berikutnya. Jangan menghapus VM jika hasilnya dipakai di [Lab: Menginstal RHEL](/system-administration/217-lab-menginstal-rhel).

Pelajaran terkait: [Menginstal Red Hat Enterprise Linux](/system-administration/211-menginstal-red-hat-enterprise-linux), [Menginstal dan Mengonfigurasi Virtual Machine](/system-administration/215-menginstal-dan-mengonfigurasi-virtual-machine), dan [Lab: Menginstal RHEL](/system-administration/217-lab-menginstal-rhel).
