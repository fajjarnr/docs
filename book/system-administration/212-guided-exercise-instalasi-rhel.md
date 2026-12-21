# Guided Exercise: Instalasi RHEL

Latihan ini menjalankan instalasi interaktif RHEL 9 di VM lab sampai sistem bisa login dan lolos pemeriksaan dasar. Siapkan VM kosong dengan RAM minimal 2 GiB, disk 20 GiB, ISO RHEL 9, akses konsol, dan snapshot sebelum mulai.

## Tujuan dan persiapan

Setelah latihan ini Anda dapat menyelesaikan Anaconda, mengatur hostname, jaringan, user administratif, dan storage LVM, lalu memverifikasi hasil instalasi. Dasar langkah installer ada di [Menginstal Red Hat Enterprise Linux](/system-administration/211-menginstal-red-hat-enterprise-linux).

Catat alamat IP VM yang akan dipakai, misalnya `192.0.2.10/24` dengan gateway `192.0.2.1`, dan hostname `servera.lab.example.com`. Sesuaikan dengan jaringan lab Anda.

## Langkah 1: Boot media instalasi

Pasang ISO RHEL 9 ke virtual drive VM, nyalakan VM, dan pilih `Install Red Hat Enterprise Linux 9` pada menu boot. Pilih bahasa `English` dan layout keyboard yang sesuai.

## Langkah 2: Isi ringkasan instalasi

Kembali ke Installation Summary dan atur:

1. **Time & Date**: pilih `Asia/Jakarta`.
2. **Installation Source**: pastikan media lokal terdeteksi.
3. **Software Selection**: pilih `Minimal Install`.
4. **Installation Destination**: pilih disk VM, biarkan automatic partitioning dengan LVM dan XFS.
5. **Network & Hostname**: aktifkan antarmuka, isi `servera.lab.example.com`, lalu atur IPv4 statis `192.0.2.10/24` dan gateway `192.0.2.1`.
6. **Root Password**: atur password root yang kuat.
7. **User Creation**: buat user `labadmin`, centang agar masuk grup `wheel`.

> [!CAUTION]
> Automatic partitioning memformat seluruh disk yang dipilih. Pastikan disk tersebut milik VM lab, bukan disk host atau disk berisi data.

## Langkah 3: Mulai instalasi

Pastikan tidak ada ikon peringatan, tekan **Begin Installation**, lalu tunggu sampai selesai. Tekan **Reboot System** dan lepaskan ISO dari virtual drive.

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

Latihan ini tidak mengubah host, hanya VM lab. Jika ingin mengulang dari awal, matikan VM lalu kembalikan ke snapshot sebelum instalasi. Jangan menghapus VM jika hasilnya dipakai di [Lab: Menginstal RHEL](/system-administration/217-lab-menginstal-rhel).

Pelajaran terkait: [Menginstal Red Hat Enterprise Linux](/system-administration/211-menginstal-red-hat-enterprise-linux), [Menginstal dan Mengonfigurasi Virtual Machine](/system-administration/215-menginstal-dan-mengonfigurasi-virtual-machine), dan [Lab: Menginstal RHEL](/system-administration/217-lab-menginstal-rhel).
