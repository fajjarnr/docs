# Lab 01: Menyiapkan Lab RHEL

Lab ini menyiapkan mesin virtual sebagai lingkungan kerja yang tercatat. Anda menentukan sendiri langkah pengumpulan data, tetapi hasilnya harus bisa dipahami orang lain tanpa bertanya.

## Tujuan dan sumber daya

Siapkan VM RHEL 9, Rocky Linux 9, atau AlmaLinux 9 dengan minimal 2 CPU virtual, memori 2 sampai 4 GB, dan ruang disk 20 GB. Pastikan Anda memiliki akses konsol hypervisor serta user biasa yang dapat memakai `sudo`.

Lakukan seluruh lab di VM lab. Jangan mengganti nama host mesin kerja atau server bersama. Buat snapshot bernama `lab01-awal` sebelum mengubah konfigurasi, dan pastikan snapshot itu selesai dibuat.

## Tugas

1. Kumpulkan kondisi awal VM: versi sistem dan kernel, jumlah CPU, memori, daftar disk, ruang filesystem, alamat IP, status waktu, dan unit systemd yang gagal. Anda boleh menggabungkan output ke satu file, misalnya `~/lab01/baseline.txt`, tetapi pisahkan data yang sensitif.
2. Ganti nama host menjadi `lab01.lab.example.com` menggunakan `hostnamectl`. Catat nama host lama sebelum mengubahnya. Jangan mengubah konfigurasi jaringan, DNS, atau `/etc/hosts` kecuali benar-benar diperlukan. Pastikan Anda masih bisa login setelah perubahan.
3. Periksa sumber paket tanpa mengubahnya. Di RHEL, periksa status langganan dan repositori aktif. Di Rocky atau AlmaLinux, periksa repositori aktif dan file di `/etc/yum.repos.d/`. Identifikasi setidaknya satu repo BaseOS dan satu AppStream. Jangan mendaftarkan sistem baru, menonaktifkan repo, atau menambah repo pihak ketiga.
4. Buat catatan `~/lab01/catatan-lab01.txt` berisi: tanggal, nama host lama dan baru, versi OS, alokasi CPU dan memori, sisa ruang akar, daftar repo aktif, nama snapshot, unit yang gagal jika ada, dan satu langkah berikutnya yang Anda rencanakan. Cantumkan perintah pembalik nama host.

Contoh kerangka pencatatan:

```bash
mkdir -p ~/lab01
printf 'Tanggal: %s\nHost baru: %s\n' "$(date -Iseconds)" "$(hostnamectl --static)" \
  > ~/lab01/catatan-lab01.txt
```

Lengkapi file itu dengan editor atau tambahkan output perintah dengan `>>`. Jangan menyalin password atau token.

## Kriteria verifikasi

Lab dianggap selesai jika:

- snapshot `lab01-awal` ada dan dapat dipulihkan;
- `hostnamectl --static` menampilkan `lab01.lab.example.com`;
- `dnf repolist --enabled` berjalan dan repo BaseOS serta AppStream tercatat;
- catatan tidak kosong, memuat seluruh butir tugas, dan menyebut cara mengembalikan nama host;
- tidak ada repositori atau langganan yang diubah.

Periksa dengan:

```bash
hostnamectl --static
test -s ~/lab01/catatan-lab01.txt && echo "catatan ada"
sudo systemctl --failed
```

Contoh output (nilai dapat berbeda):

```text
lab01.lab.example.com
catatan ada
 0 loaded units listed.
```

Jika `dnf repolist --enabled` belum menampilkan repo BaseOS dan AppStream, periksa langkah di [Registrasi, Subscription, dan Repositori](/system-administration/006-registrasi-dan-repositori) sebelum mengulang lab.

> [!WARNING]
> Buat snapshot `lab01-awal` dan pastikan pembuatannya selesai sebelum mengganti nama host atau menyentuh konfigurasi. Jangan melepas langganan pada lab ini karena VM dipakai untuk latihan berikutnya.

Jika ada unit gagal sebelum lab dimulai, catat dan jangan dianggap sebagai kesalahan lab.

## Pembersihan dan pemulihan

Biarkan snapshot tetap ada sampai Anda yakin nama host tidak mengganggu akses. Untuk mengembalikan nama host lama tanpa snapshot, jalankan `sudo hostnamectl set-hostname <nama-host-lama>` lalu verifikasi dengan `hostnamectl`. Jika perubahan membuat akses bermasalah, pulihkan snapshot di hypervisor. Jangan melepas langganan pada lab ini karena VM masih dipakai untuk latihan berikutnya.

Pelajaran terkait: [Guided Exercise 01: Orientasi RHEL](/system-administration/003-guided-exercise-01-orientasi-rhel), [Lab 02: Registrasi dan Verifikasi Repositori](/system-administration/009-lab-02-registrasi-sistem), dan [Kebiasaan Kerja dan Pencatatan di Lab RHEL](/system-administration/002-kebiasaan-kerja-di-lab).
