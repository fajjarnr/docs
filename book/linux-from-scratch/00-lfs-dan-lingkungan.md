# Apa itu LFS dan menyiapkan lingkungan build

Linux From Scratch (LFS) adalah proyek yang memberi panduan langkah demi langkah untuk merakit sebuah sistem Linux dari kode sumber. Anda tidak menyalin biner dari distribusi lain; Anda mengonfigurasi, mengompilasi, dan memasang setiap komponen dasar ke sebuah direktori target, lalu membangun userland dan bootloader di atasnya. Hasil akhirnya adalah sistem yang bisa menyala sendiri, dengan komponen dan opsi build yang Anda pilih sendiri.

## Apa yang LFS lakukan dan tidak lakukan

LFS mengajarkan bagaimana sebuah distribusi Linux disusun dari bawah ke atas: toolchain sementara, glibc, compiler, utilitas inti, kernel, init, dan bootloader. Panduannya menekankan pemahaman melalui proses manual, bukan melalui paket manajer yang menyembunyikan detail.

Yang perlu dipahami, LFS bukan distribusi siap pakai. Buku LFS tidak menyertakan sistem manajemen paket, repositori keamanan otomatis, atau lapisan dukungan komersial. Setelah sistem jadi, Anda bertanggung jawab melacak file, memperbarui paket, dan menanggapi advisory. Buku LFS resmi adalah sumber kebenaran untuk urutan build, versi paket, dan patch. Selalu ikuti versi buku yang Anda pakai karena angka versi dan instruksi dapat berubah antar rilis. Jangan mencampur langkah dari buku versi berbeda.

LFS juga bukan jalan pintas untuk mendapatkan sistem "lebih cepat" atau "lebih aman" secara otomatis. Anda mendapat kendali penuh, dan bersamaan dengan itu tanggung jawab penuh.

## Kebutuhan host

Anda membutuhkan host Linux yang sudah berjalan untuk memulai. Host ini hanya alat, sistem hasilnya akan menjadi sistem target. Kebutuhan minimum yang umum disebut buku LFS meliputi:

- Utilitas dasar seperti shell, `make`, `gcc`, `binutils`, `gawk`, `bison`, `patch`, `tar`, serta tools untuk mengompresi sumber.
- Ruang disk yang cukup untuk lima hal: sumber, direktori build sementara, toolchain, `/usr`, dan file sistem final. Sediakan ruang berlebih karena satu build ulang bisa menghabiskan beberapa gigabyte.
- RAM yang memadai untuk kompilasi paralel. Jika memakai `make -j`, ingat setiap job dapat mengonsumsi memori signifikan.
- `bash`, `perl`, dan `python` sering dibutuhkan oleh skrip konfigurasi paket.
- Mount point `/tools` dan partisi target yang nanti dipakai untuk sistem final.

Periksa versi host dengan perintah sederhana sebelum mulai:

```bash
bash --version
gcc --version
make --version
ld --version
df -h
```

Buku LFS mencantumkan versi minimum host tertentu. Jika host terlalu lama, naikkan atau sesuaikan. Mengandalkan host yang hampir memenuhi syarat sering menghasilkan kegagalan yang membingungkan di tengah build.

## Peringatan: gunakan VM atau partisi khusus

Ini peringatan keras. Sistem yang dibangun di LFS menjadi target dengan partisi dan bootloader sendiri. Jangan melakukan build pada partisi host yang Anda pakai sehari-hari. Salah ketik pada perintah partisi, `mkfs`, atau `grub-install` bisa menghapus data yang tidak bisa dipulihkan.

Gunakan salah satu dari dua pendekatan:

1. Mesin virtual (VM) yang dikhususkan untuk LFS. Ini pilihan paling aman karena isolasi penuh dan mudah di-snapshot.
2. Komputer fisik dengan partisi kosong yang memang disiapkan untuk target LFS.

Sebelum menjalankan perintah destruktif seperti memformat partisi:

```bash
# PERINGATAN: memformat partisi target. Pastikan <device> benar.
lsblk
# mkfs -t ext4 /dev/<partisi-target>
```

Jangan pernah menjalankan `mkfs` atau `fdisk` pada perangkat yang belum Anda identifikasi dengan `lsblk` dan `blkid`.

## User `lfs` dan layout `$LFS`

Buku LFS menyarankan membuat user non-root bernama `lfs` untuk menjalankan sebagian besar build. Alasannya, kompilasi sebagai root berisiko: satu salah ketik pada skrip paket bisa mengubah file host. User `lfs` bekerja di direktori target yang secara sengaja dimiliki olehnya atau dengan izin yang diatur.

```bash
# sebagai root
useradd -m -s /bin/bash lfs
passwd lfs
```

Direktori kerja utama:

- `$LFS` menunjuk ke mount point partisi target, misalnya `/mnt/lfs`.
- `$LFS/sources` menyimpan arsip sumber, patch, dan checksum.
- `$LFS/tools` menjadi lokasi toolchain sementara yang nanti dipasang.
- `$LFS/usr`, `$LFS/etc`, `$LFS/boot` dan seterusnya menjadi bagian sistem final.

Tambahkan variabel ke profil shell user `lfs` agar konsisten:

```bash
export LFS=/mnt/lfs
```

Pastikan mount target tersedia dan hanya berisi data LFS:

```bash
mount | grep "$LFS"
df -h "$LFS"
```

## Mengunduh dan memverifikasi sumber

Unduh arsip sumber dan patch sesuai daftar buku LFS ke `$LFS/sources`. Simpan juga file checksum yang disediakan. Verifikasi integritas setiap arsip sebelum ekstrak:

```bash
cd "$LFS/sources"
sha256sum -c <nama-file>.sha256
```

Untuk paket yang memiliki tanda tangan GPG, verifikasi dengan keyring yang sesuai jika tersedia. Jangan mengabaikan kegagalan checksum: unduhan yang terpotong atau dimodifikasi akan menyebabkan error aneh saat build. Jika checksum gagal, unduh ulang dari lokasi resmi.

Gunakan snapshot atau catat daftar file agar bisa mengulang. Saat mengekstrak, lakukan di direktori kerja terpisah, misalnya `$LFS/build`, dan hapus hanya direktori build tersebut setelah paket terpasang.

## Pola pikir build

LFS menuntut disiplin, bukan kecepatan. Tiga kebiasaan yang menyelamatkan banyak waktu:

1. Baca seluruh bagian paket sebelum menjalankan perintah. Pahami apa yang dikonfigurasi dan ke mana hasilnya dipasang.
2. Jalankan langkah dari buku secara berurutan. Urutan penting karena paket saling membutuhkan header, library, dan toolchain yang tepat.
3. Simpan log setiap build. Jika gagal, log menunjukkan perintah pertama yang error, bukan error terakhir.

```bash
# contoh mencatat log build
make 2>&1 | tee build.log
```

Jika ada langkah yang tidak Anda pahami, berhentilah dan baca dokumentasi paket atau buku LFS. Jangan menebak opsi konfigurasi.

## Ringkasan

LFS adalah latihan membangun sistem Linux yang utuh dengan tangan. Siapkan host yang memenuhi syarat, gunakan VM atau partisi khusus, buat user `lfs`, atur `$LFS`, unduh dan verifikasi sumber, lalu jalankan langkah buku dengan disiplin. Setelah lingkungan siap, langkah berikutnya adalah membangun toolchain sementara.

Daftar praktik singkat:

- [ ] Host memiliki tools, ruang disk, dan RAM yang cukup.
- [ ] Build dilakukan di VM atau partisi khusus, bukan host produksi.
- [ ] User `lfs` dan variabel `$LFS` sudah diatur.
- [ ] Sumber dan patch terverifikasi checksum-nya.
- [ ] Log build disimpan untuk setiap paket.
