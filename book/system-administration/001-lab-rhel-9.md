# Menyiapkan Lab RHEL 9

Pelajaran ini membahas cara menyiapkan lingkungan latihan sebelum mulai bekerja. Lab yang rapi menghemat waktu ketika Anda salah konfigurasi, dan memberi tempat aman untuk mencoba perintah yang berisiko.

## Pilihan Lab

Ada dua jalur yang umum dipakai. Pertama, RHEL 9 dengan Developer Subscription. Ini pilihan paling dekat dengan produksi karena Anda mendapat repositori resmi dan dapat menjalankan semua contoh kursus. Daftar melalui situs Red Hat, lalu daftarkan sistem dengan `subscription-manager`. Jumlah sistem yang bisa didaftarkan terbatas, jadi catat setiap mesin yang Anda pakai.

Kedua, Rocky Linux 9 atau AlmaLinux 9. Keduanya dibangun dari kode sumber yang sama dengan RHEL dan berfokus pada kompatibilitas biner. Perintah, lokasi konfigurasi, dan perilaku intinya sama. Nama repositori dan beberapa paket khusus Red Hat bisa berbeda, termasuk perintah `subscription-manager` yang tidak ada. Jika Anda memakai jalur ini, lewati langkah langganan dan sesuaikan nama paketnya.

## Menyiapkan Mesin Virtual dan Snapshot

Gunakan mesin virtual di laptop atau server lab, atau instance cloud jika tersedia. Beri alokasi yang cukup untuk latihan administrasi: dua CPU virtual, memori 2 sampai 4 GB, dan disk minimal 20 GB. Untuk latihan storage, siapkan disk tambahan agar Anda tidak merusak disk sistem.

Buat snapshot sebelum perubahan berisiko, seperti mengubah partisi, bootloader, firewall, atau repositori. Beri nama snapshot yang menjelaskan kondisi, misalnya `bersih-sebelum-paket`. Jika sistem gagal boot, Anda bisa kembali dalam hitungan menit. Perhatikan bahwa snapshot bukan backup: data di dalam guest tetap bisa hilang jika Anda menghapus disk virtual.

## Konvensi dan Akses

Biasakan bekerja sebagai user biasa dan memakai `sudo` untuk tugas administratif. Hindari login langsung sebagai root, terutama melalui jaringan. Untuk akses jarak jauh, aktifkan SSH dan uji koneksi dari komputer Anda:

```bash
ssh user@lab01.example.com
```

Gunakan satu nama host yang konsisten, misalnya `lab01.example.com`, dan samakan di dokumentasi lab Anda. Nama host yang benar membantu log, sertifikat, dan pekerjaan berikutnya.

## Verifikasi Awal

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

## Checklist Lab

- Pilih RHEL 9 berlangganan atau Rocky/AlmaLinux 9 dan catat pilihan Anda.
- Buat snapshot awal sebelum menyentuh konfigurasi apa pun.
- Pastikan Anda bisa login sebagai user biasa dan menjalankan `sudo`.
- Periksa versi, repositori, waktu sistem, dan alamat IP sebelum lanjut.
