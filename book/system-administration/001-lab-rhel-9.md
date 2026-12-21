# Menyiapkan Lab RHEL 9

Pelajaran ini membahas cara menyiapkan lingkungan latihan sebelum mulai bekerja. Lab yang rapi menghemat waktu ketika Anda salah konfigurasi, dan memberi tempat aman untuk mencoba perintah yang berisiko.

## Pilihan lab

Ada dua jalur yang umum dipakai. Pertama, RHEL 9 dengan Developer Subscription. Ini pilihan paling dekat dengan produksi karena Anda mendapat repositori resmi dan dapat menjalankan semua contoh kursus. Daftar melalui situs Red Hat, lalu daftarkan sistem dengan `subscription-manager`. Jumlah sistem yang bisa didaftarkan terbatas, jadi catat setiap mesin yang Anda pakai.

Kedua, Rocky Linux 9 atau AlmaLinux 9. Keduanya dibangun dari kode sumber yang sama dengan RHEL dan berfokus pada kompatibilitas biner. Perintah, lokasi konfigurasi, dan perilaku intinya sama. Nama repositori dan beberapa paket khusus Red Hat bisa berbeda, termasuk perintah `subscription-manager` yang tidak ada. Jika Anda memakai jalur ini, lewati langkah langganan dan sesuaikan nama paketnya.

## Menyiapkan mesin virtual dan snapshot

Gunakan mesin virtual di laptop atau server lab, atau instance cloud jika tersedia. Beri alokasi yang cukup untuk latihan administrasi: dua CPU virtual, memori 2 sampai 4 GB, dan disk minimal 20 GB. Untuk latihan storage, siapkan disk tambahan agar Anda tidak merusak disk sistem.

Buat snapshot sebelum perubahan berisiko, seperti mengubah partisi, bootloader, firewall, atau repositori. Beri nama snapshot yang menjelaskan kondisi, misalnya `bersih-sebelum-paket`. Jika sistem gagal boot, Anda bisa kembali dalam hitungan menit. Perhatikan bahwa snapshot bukan backup: data di dalam guest tetap bisa hilang jika Anda menghapus disk virtual.

## Konvensi dan akses

Biasakan bekerja sebagai user biasa dan memakai `sudo` untuk tugas administratif. Hindari login langsung sebagai root, terutama melalui jaringan. Untuk akses jarak jauh, aktifkan SSH dan uji koneksi dari komputer Anda:

```bash
ssh user@lab01.lab.example.com
```

Gunakan satu nama host yang konsisten, misalnya `lab01.lab.example.com`, dan samakan di dokumentasi lab Anda. Semua nama host lab dalam kursus memakai akhiran `.lab.example.com` (RFC 2606); `example.com` hanya muncul sebagai target uji DNS publik.

Alamat contoh memakai blok dokumentasi RFC 5737 `192.0.2.0/24`: gateway `192.0.2.1`, server `192.0.2.10`, dan klien atau admin `192.0.2.50`. Jika VM Anda memakai NAT default libvirt `192.0.2.0/24`, sesuaikan alamat contoh dengan subnet lab tersebut.

## Verifikasi awal

Sebelum mulai, periksa identitas sistem dan status langganan. Di RHEL dengan langganan aktif:

```bash
cat /etc/os-release
sudo subscription-manager status
sudo subscription-manager repos --list-enabled
```

`/etc/os-release` menunjukkan nama distribusi dan versi. Di Rocky atau AlmaLinux, status langganan tidak tersedia; fokus pada baris `NAME` dan `VERSION_ID` yang harus menunjukkan versi 9.

Untuk memastikan sistem siap menerima paket, jalankan:

```bash
sudo dnf repolist
timedatectl status
ip -br address
```

`dnf repolist` harus menampilkan repositori aktif. `timedatectl` memastikan jam benar, karena repositori dan TLS dapat gagal bila waktu meleset. `ip -br address` menunjukkan alamat IP lab Anda.

Contoh output (nilai dapat berbeda):

```text
NAME="Red Hat Enterprise Linux"
VERSION="9.5 (Plow)"
ID="rhel"
VERSION_ID="9.5"
```

```text
Overall Status: Current
```

```text
lo               UNKNOWN        127.0.0.1/8 ::1/128
enp1s0           UP             192.0.2.10/24 fe80::a00:27ff:fe4e:66a1/64
```

Jika `subscription-manager status` tidak ditemukan di Rocky Linux atau AlmaLinux 9, itu normal. Pelajari alur langganan di [Registrasi, Subscription, dan Repositori](/system-administration/006-registrasi-dan-repositori) dan pilihan edisi di [Memilih Edisi dan Merencanakan Dukungan RHEL](/system-administration/007-edisi-dan-dukungan-rhel).

> [!TIP]
> Buat snapshot awal VM sebelum mengubah nama host, repositori, atau konfigurasi jaringan. Beri nama snapshot yang menjelaskan kondisinya, misalnya `lab01-awal`.

## Checklist lab

- [ ] Pilih RHEL 9 berlangganan atau Rocky/AlmaLinux 9 dan catat pilihan Anda.
- [ ] Buat snapshot awal sebelum menyentuh konfigurasi apa pun.
- [ ] Pastikan Anda bisa login sebagai user biasa dan menjalankan `sudo`.
- [ ] Periksa versi, repositori, waktu sistem, dan alamat IP sebelum lanjut.

Pelajaran terkait: [Kebiasaan Kerja dan Pencatatan di Lab RHEL](/system-administration/002-kebiasaan-kerja-di-lab), [Guided Exercise 01: Orientasi RHEL](/system-administration/003-guided-exercise-01-orientasi-rhel), dan [Lab 01: Menyiapkan Lab RHEL](/system-administration/004-lab-01-menyiapkan-lab).
