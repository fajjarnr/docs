# Guided Exercise 01: Orientasi RHEL

Latihan ini memeriksa identitas dan kondisi awal sistem sebelum ada perubahan. Semua perintah bersifat membaca. Lakukan di mesin virtual RHEL 9, Rocky Linux 9, atau AlmaLinux 9.

## Tujuan dan Persiapan

Setelah latihan, Anda bisa menjelaskan versi sistem, nama host, user yang aktif, susunan filesystem akar, status repositori, dan cara mencari dokumentasi dengan `man`. Pastikan Anda bisa login sebagai user biasa dan menjalankan `sudo`. Siapkan juga akses konsol VM, meskipun latihan ini tidak mengubah konfigurasi.

## Langkah 1: periksa identitas dan filesystem

Jalankan:

```bash
cat /etc/os-release
uname -r
hostnamectl
whoami
id
```

Periksa baris `NAME` dan `VERSION_ID`. Di RHEL 9 nilainya menunjukkan keluarga 9, misalnya `9.5`. `uname -r` menampilkan versi kernel, sedangkan `hostnamectl` menampilkan nama host statis. Pastikan `whoami` bukan `root`; `id` memperlihatkan grup user. Jika belum yakin `sudo` berfungsi, jalankan `sudo -v` lalu masukkan kata sandi user Anda.

Untuk filesystem akar, jalankan:

```bash
pwd
findmnt /
df -hT /
lsblk -f
```

`findmnt /` menunjukkan perangkat dan tipe filesystem untuk direktori akar. Di RHEL 9, filesystem akar umumnya XFS, tetapi bisa berada di partisi langsung atau volume LVM. `df -hT` memperlihatkan kapasitas dan sisa ruang. `lsblk -f` memperlihatkan disk, partisi, dan filesystem yang diketahui. Catat nama perangkat akar dan sisa ruangnya.

## Langkah 2: periksa langganan dan repositori

Di RHEL yang terdaftar:

```bash
sudo subscription-manager status
sudo subscription-manager repos --list-enabled
dnf repolist --enabled
```

Status harus menunjukkan sistem terdaftar dan langganan aktif. `dnf repolist --enabled` harus memuat repositori BaseOS dan AppStream. Nama repo dapat berbeda, misalnya mengandung `baseos-rpms` dan `appstream-rpms`.

Jika `subscription-manager` tidak ditemukan, kemungkinan Anda memakai Rocky Linux atau AlmaLinux 9. Itu normal. Lewati perintah langganan, lalu periksa:

```bash
ls /etc/yum.repos.d/
dnf repolist --enabled
```

Jangan menambahkan repositori pihak ketiga dalam latihan ini. Cukup catat repositori yang sudah aktif.

## Langkah 3: gunakan man page

Halaman manual dibagi menjadi beberapa bagian. Angka bagian penting saat nama yang sama muncul lebih dari sekali. Coba:

```bash
man -f passwd
man 5 passwd
man hostnamectl
```

`man -f passwd` menunjukkan bahwa `passwd` punya halaman di bagian 1 untuk perintah dan bagian 5 untuk format file. Di dalam `man`, ketik `/EXAMPLES` lalu Enter untuk mencari contoh, `n` untuk hasil berikutnya, dan `q` untuk keluar. Buka `man 5 os-release` untuk memahami asal data versi yang Anda baca sebelumnya.

## Verifikasi dan troubleshooting

Pastikan keempat pemeriksaan sudah menghasilkan bukti: versi 9 terbaca, nama host dan user jelas, filesystem akar teridentifikasi, repositori aktif terdaftar, dan minimal dua halaman manual berhasil dibuka. Perintah berikut membantu mengecek halaman manual:

```bash
man -w os-release
man -w hostnamectl
```

Jika `man -k` tidak menemukan apa pun, basis data halaman manual mungkin belum dibangun. Jalankan `sudo mandb`, lalu coba lagi. Jika `sudo` ditolak, gunakan akun lab yang termasuk grup administrator. Jika repositori kosong, jangan lanjut memasang paket; catat statusnya dan perbaiki langganan lebih dahulu.
