# Cara membaca buku LFS

Buku LFS panjang dan detail. Sebagian besar kegagalan build terjadi karena pembaca melewatkan satu kalimat, menjalankan perintah sebagai user yang salah, atau mencampur instruksi dari edisi berbeda. Bab ini menjelaskan struktur buku, siapa yang menjalankan perintah di tiap bagian, dan kebiasaan yang membuat proses lebih terkendali.

## Struktur buku LFS 12.4

Buku dibagi menjadi beberapa bagian:

- **Preface.** Penjelasan audiens, arsitektur target, standar, alasan pemilihan paket, dan typography.
- **Bagian I, Introduction (bab 1).** Gambaran proses dan sumber daya.
- **Bagian II, Preparing for the Build (bab 2-4).** Host, partisi, daftar paket, patch, user `lfs`, dan environment.
- **Bagian III, Building the LFS Cross Toolchain and Temporary Tools (bab 5-7).** Materi pendahuluan, cross-toolchain, temporary tools, dan chroot.
- **Bagian IV, Building the LFS System (bab 8-11).** Sistem dasar, konfigurasi, kernel, bootloader, dan reboot.
- **Appendices.** Daftar akronim, dependensi, skrip boot bawaan, aturan udev, dan lisensi.

Bagian awal Bagian III memuat dua materi yang sering dilewati: **Toolchain Technical Notes** dan **General Compilation Instructions**. Keduanya menjelaskan mengapa cross-compilation dipakai dan pola menjalankan perintah paket. Baca keduanya sebelum bab 5, lalu kembali lagi saat mulai memahami alurnya.

## Siapa yang menjalankan perintah

Buku memakai konvensi prompt untuk membedakan user. User yang menjalankan perintah sangat penting karena salah user bisa merusak sistem host.

| Rentang bab | User | Catatan |
| --- | --- | --- |
| Bab 1-4 | `root` di host | Setelah bagian partisi, pastikan `$LFS` di-set untuk root |
| Bab 5-6 | `lfs` di host | Jangan pernah menjalankan bab ini sebagai root |
| Bab 7 awal | `root` di host | Mengubah kepemilikan dan me-mount virtual filesystem |
| Bab 7 setelah chroot | `root` di dalam chroot | Semua akses dibatasi ke `$LFS` |
| Bab 8-10 | `root` di dalam chroot | Perintah tetap berjalan di dalam chroot |

Pada bab 5 dan 6, build dijalankan sebagai user `lfs` dengan environment yang diatur di bab 4. Memasang paket ke `$LFS` sebagai root berisiko tinggi karena skrip build bisa menulis ke lokasi host. Di bab 7, setelah masuk chroot, `root` aman dipakai karena root filesystem prosesnya adalah `$LFS`, bukan sistem host.

## Pola halaman paket

Halaman setiap paket di bab 5-8 mengikuti urutan yang sama:

1. **Deskripsi singkat** isi paket dan fungsinya.
2. **Perkiraan waktu build (SBU)** dan ruang disk yang dibutuhkan.
3. **Instruksi pemasangan.** Blok perintah dijalankan berurutan.
4. **Penjelasan opsi.** Alasan setiap opsi `configure` atau patch.
5. **Daftar file terpasang.** Program dan library yang dihasilkan, kadang dengan deskripsi singkat.

Jangan menjalankan blok perintah lalu langsung menutup halaman. Baca dulu bagian penjelasan opsi dan daftar file. Jika ada langkah yang tidak jelas, berhenti dan baca ulang. Menebak opsi konfigurasi lebih mahal daripada membaca satu halaman.

## Melanjutkan build setelah reboot atau jeda

LFS dirancang dibangun dalam satu sesi, tetapi Anda tidak harus duduk terus-menerus. Saat melanjutkan, periksa hal berikut berdasarkan posisi bab:

- **Bab 1-4.** Pastikan user `root` memiliki `$LFS` yang benar dan partisi target masih ter-mount.
- **Bab 5-6.** Mount ulang partisi LFS, lalu masuk sebagai user `lfs` dengan `su - lfs` agar environment `.bash_profile` dan `.bashrc` dimuat.
- **Bab 7-10.** Mount ulang partisi LFS, mount ulang virtual filesystem (`/dev`, `/proc`, `/sys`, `/run`, dan `/dev/pts`), lalu masuk kembali ke chroot dengan perintah di bab 7.

Jika Anda memakai VM, snapshot setelah bab 7 selesai sangat berguna. Setelah bab 7, sistem berisi toolchain sementara lengkap dan bisa digunakan untuk kembali bila build bab 8 gagal.

## SBU dan test suite

Waktu build dinyatakan dalam **Standard Build Unit (SBU)**: waktu kompilasi Binutils pass 1 di bab 5 dengan satu core. Angka SBU tergantung host, jadi hanya perkiraan. Setelah itu, sebagian besar Waktu build dihitung memakai `-j4`.

Buku menyarankan menjalankan test suite, terutama untuk GCC, Binutils, dan Glibc. Test suite tidak dijalankan di bab 5 dan 6 karena program uji dikompilasi dengan cross-compiler dan mungkin tidak bisa berjalan di host. Untuk test suite di bab 8, bandingkan kegagalan dengan log build resmi LFS 12.4 agar bisa membedakan kegagalan yang diketahui dan kegagalan nyata.

## Sumber bantuan

Jika macet, gunakan sumber resmi berikut sebelum mengubah perintah:

- **FAQ dan errata.** Baca FAQ LFS dan halaman errata untuk edisi 12.4.
- **Build logs.** Log build resmi LFS 12.4 menunjukkan kegagalan test suite yang memang diharapkan.
- **Security advisories.** Halaman kedaruratan LFS mencantumkan koreksi keamanan untuk edisi yang sudah terbit.
- **Mailing list `lfs-support`.** Sertakan langkah yang sudah dicoba, pesan error pertama, dan versi buku yang dipakai.
- **Toolchain Technical Notes.** Banyak pertanyaan tentang cross-compiler dan path dijawab di bagian ini.

## Disiplin yang menyelamatkan build

Kebiasaan berikut mengurangi kesalahan yang sulit dilacak:

1. Cocokkan setiap perintah dengan edisi buku 12.4. Jangan memakai skrip lama dari edisi sebelumnya tanpa memperbarui seluruh perintah dan opsi.
2. Periksa `echo $LFS`, `which gcc`, dan `echo $PATH` sebelum memulai blok perintah baru.
3. Simpan log build dengan `2>&1 | tee build.log` bila ingin menelusuri error nanti.
4. Baca pesan error pertama, bukan baris terakhir ringkasan `make`.
5. Ekstrak ulang arsip ke direktori bersih bila build gagal, alih-alih menambal direktori setengah jadi.
6. Jangan menghapus direktori di luar sumber, `$LFS/tools`, atau direktori build yang memang Anda buat.

## Ringkasan

Buku LFS adalah instruksi operasional yang mengandalkan urutan, user, dan environment yang tepat. Kenali struktur bab, siapa yang menjalankan perintah, dan langkah yang harus diulang setelah reboot. Dengan membaca halaman paket sebelum mengeksekusi perintah dan menyimpannya di log, kesalahan lebih cepat ditemukan.

Daftar periksa singkat:

- [ ] Buku yang dipakai adalah LFS 12.4 dan tidak dicampur dengan edisi lain.
- [ ] Saya tahu kapan harus menjadi `root`, `lfs`, atau `root` di dalam chroot.
- [ ] Saya bisa menyebut langkah yang harus diulang setelah reboot pada bab tempat saya berada.
- [ ] Saya membaca Toolchain Technical Notes dan General Compilation Instructions sebelum bab 5.
- [ ] Saya menyimpan log build untuk paket yang sedang dikerjakan.
