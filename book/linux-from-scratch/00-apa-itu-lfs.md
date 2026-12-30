# Apa itu Linux From Scratch

Linux From Scratch (LFS) adalah buku yang menunjukkan cara merakit sistem Linux dari kode sumber. Anda mulai dari distribusi Linux yang sudah berjalan sebagai host, mengunduh paket sumber dengan versi yang ditentukan buku, lalu mengompilasi dan memasang semuanya ke partisi target. Hasil akhirnya adalah sistem yang bisa menyala sendiri, tanpa menyalin biner dari distribusi lain.

Panduan ini memakai edisi stabil LFS 12.4, terbit 1 September 2025. Setiap bab di course ini merangkum tahap dan alasan di baliknya. Perintah lengkap, angka versi, dan patch tetap merujuk ke buku resmi LFS 12.4. Buku adalah sumber kebenaran untuk urutan build dan detail perintah.

## Yang LFS ajarkan

Membangun LFS memaksa Anda memahami bagaimana sebuah distribusi Linux disusun dari bawah ke atas:

- **Toolchain.** Binutils, GCC, dan Glibc dikompilasi bertahap agar sistem target tidak bergantung pada compiler atau library host.
- **Urutan dependensi.** Paket harus dibangun dalam urutan tertentu karena skrip konfigurasi dan program awal membutuhkan utilitas yang sudah terpasang.
- **Filesystem Hierarchy Standard.** Direktori, symlink `/bin` ke `/usr/bin`, dan lokasi library mengikuti konvensi yang dipahami tools.
- **Kernel dan userspace.** Kernel, modul, init, bootscript, dan bootloader harus cocok satu sama lain agar sistem bisa boot.
- **Kontrol manual.** Anda memilih opsi build, mencatat file, dan memahami setiap langkah.

## Yang LFS bukan

LFS bukan distribusi siap pakai dan bukan jalan pintas menuju sistem yang otomatis lebih cepat atau lebih aman.

- Buku LFS tidak menyertakan manajemen paket, repositori keamanan otomatis, atau dukungan komersial.
- Setelah sistem jadi, Anda bertanggung jawab melacak versi, membaca advisory, dan memperbarui paket.
- Perintah di buku LFS tidak dimaksudkan sebagai tutorial umum membuat cross-toolchain. Jangan memakai potongan perintahnya di luar konteks membangun LFS kecuali Anda paham risikonya.
- Sistem yang lebih ramping bukan berarti bebas dari kerentanan. Hardening tetap tugas terpisah.

## Edisi stabil dan versi paket

Buku stabil saat panduan ini ditulis adalah LFS 12.4. Komponen utama yang dipakai edisi ini antara lain:

| Komponen | Versi LFS 12.4 |
| --- | --- |
| Binutils | 2.45 |
| GCC | 15.2.0 |
| Glibc | 2.42 |
| Linux kernel | 6.16.1 |
| Bash | 5.3 |
| Coreutils | 9.7 |
| SysVinit | 3.14 |
| GRUB | 2.12 |

Angka versi dan instruksi bisa berubah antar rilis buku. Jangan mencampur langkah dari versi buku berbeda: paket dan opsi build dirancang untuk kombinasi versi tertentu. Periksa juga security advisories LFS sebelum mengunduh, karena edisi buku bisa direvisi saat ada perbaikan keamanan.

## Alur build dari awal sampai boot

Buku LFS membagi pekerjaan menjadi beberapa bagian besar:

1. **Persiapan host.** Memeriksa syarat host, menyiapkan partisi, filesystem, dan variabel `$LFS`.
2. **Paket dan patch.** Mengunduh seluruh sumber, memverifikasi checksum, dan menyiapkan user `lfs`.
3. **Toolchain silang.** Membangun Binutils, GCC, header kernel, Glibc, dan Libstdc++ sementara di `$LFS/tools` (bab 5).
4. **Temporary tools.** Mengompilasi utilitas dasar dengan cross-toolchain agar bisa dipakai di dalam chroot (bab 6).
5. **Chroot.** Mengubah kepemilikan file, me-mount virtual filesystem, masuk chroot, dan menyelesaikan alat tambahan (bab 7).
6. **Sistem dasar.** Membangun paket-paket utama LFS di chroot (bab 8).
7. **Konfigurasi.** Bootscript, jaringan, locale, dan file konfigurasi sistem (bab 9).
8. **Bootable system.** `fstab`, kernel, GRUB, lalu boot pertama (bab 10 dan 11).

Setiap tahap bergantung pada tahap sebelumnya. Melewati satu langkah biasanya tidak langsung terlihat salah, tetapi memunculkan kegagalan aneh di tengah build atau saat boot.

## Peringatan sebelum mulai

Build LFS menulis partisi, filesystem, dan bootloader. Salah ketik pada perintah partisi, `mkfs`, atau `grub-install` dapat menghapus data yang tidak bisa dipulihkan.

- Gunakan mesin virtual khusus LFS. Ini pilihan paling aman karena isolasinya penuh dan mudah di-snapshot.
- Jika memakai komputer fisik, siapkan partisi kosong khusus dan pastikan Anda mengenali nama perangkatnya dengan `lsblk` dan `blkid` sebelum menjalankan perintah destruktif.
- Jangan melakukan build pada partisi host yang Anda pakai sehari-hari.

## Ringkasan

LFS adalah latihan membangun sistem Linux utuh dari kode sumber. Buku LFS 12.4 menetapkan versi paket dan urutan langkah; Anda menyediakan host, partisi target, disiplin membaca, dan waktu untuk menelusuri kegagalan. Course ini membantu Anda memahami setiap tahap, tetapi buku resmi tetap pegangan utama.

Daftar periksa singkat:

- [ ] Anda memakai satu edisi buku LFS, yaitu 12.4, untuk seluruh build.
- [ ] Build dilakukan di VM atau partisi khusus, bukan partisi host sehari-hari.
- [ ] Anda memahami bahwa LFS tidak menyertakan manajemen paket dan pembaruan otomatis.
- [ ] Anda siap membaca security advisories buku sebelum mengunduh sumber.
