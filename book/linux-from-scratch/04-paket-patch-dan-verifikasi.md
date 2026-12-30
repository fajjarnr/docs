# Paket, patch, dan verifikasi sumber

Buku LFS 12.4 mencantumkan sekitar delapan puluh paket dan tujuh patch wajib. Semua harus diunduh ke lokasi yang bisa diakses sepanjang build, biasanya `$LFS/sources`. Bab ini membahas cara mendapatkan daftar resminya, mengapa versi harus tepat, dan cara memverifikasi arsip sebelum dipakai.

## Memilih versi yang tepat

Bab 3 buku LFS memuat daftar lengkap paket beserta versi, URL, dan checksum MD5. Edisi 12.4 memakai kombinasi seperti Binutils 2.45, GCC 15.2.0, Glibc 2.42, Linux 6.16.1, Bash 5.3, dan Coreutils 9.7.

Aturan penting:

- Gunakan versi yang ditulis buku kecuali ada erratum atau security advisory yang menggantinya.
- Unduh **release tarball**, bukan snapshot repositori Git atau SVN. Meski namanya mirip, snapshot bisa tidak menyertakan file penting seperti `configure` hasil autoconf.
- Jangan mencampur daftar paket dari edisi LFS lain.
- Sebelum mengunduh, baca security advisories LFS. Terkadang versi paket di buku sudah diperbarui karena kerentanan, dan halaman advisory menjelaskan penggantinya.

## Mendapatkan daftar unduhan

Ada beberapa cara mendapatkan semua arsip:

1. **Tarball lengkap.** Halaman mirror LFS menyediakan paket berisi semua sumber dan patch untuk edisi stabil.
2. **Daftar `wget-list-sysv`.** Unduh file daftar dari situs LFS, lalu jalankan `wget` dengan daftar tersebut.
3. **Unduh satu per satu.** Ikuti URL dan checksum di bab 3 buku.

Contoh pemakaian daftar unduhan, dijalankan sebagai root setelah `$LFS` diset:

```bash
mkdir -v "$LFS/sources"
chmod -v a+wt "$LFS/sources"
cd "$LFS/sources"
wget --input-file=wget-list-sysv --continue --directory-prefix="$LFS/sources"
```

Direktori `$LFS/sources` dibuat dapat ditulis siapa pun tetapi memakai sticky bit. Sticky bit membuat hanya pemilik file yang bisa menghapus file di dalam direktori bersama. Ini berguna karena arsip diunduh sebagai root, tetapi nanti dibaca dan diekstrak oleh user `lfs`.

## Memverifikasi checksum

Situs LFS juga menyediakan file `md5sums`. Letakkan di `$LFS/sources` dan verifikasi semua arsip sekaligus:

```bash
pushd "$LFS/sources"
md5sum -c md5sums
popd
```

Baris yang gagal harus ditindaklanjuti. Unduhan terpotong atau arsip yang salah akan menghasilkan error membingungkan saat build. Jika checksum gagal, unduh ulang dari lokasi resmi atau mirror LFS. Jangan mengabaikan kegagalan checksum.

Jika arsip diunduh sebagai user biasa, pemiliknya adalah UID user host yang belum tentu ada di sistem LFS nanti. Buku menyarankan mengubah kepemilikan file sumber menjadi root sebelum lanjut:

```bash
chown root:root "$LFS/sources"/*
```

## Patch yang dibutuhkan

Selain paket, LFS 12.4 memerlukan tujuh patch wajib (total sekitar 194 KB):

- Patch dokumentasi Bzip2.
- Patch perbaikan upstream Coreutils.
- Patch perbaikan internasionalisasi Coreutils.
- Patch Expect untuk GCC 15.
- Patch Glibc untuk kepatuhan FHS.
- Patch Kbd untuk tombol Backspace/Delete.
- Patch gabungan SysVinit.

Patch ini memperbaiki bug atau menyesuaikan paket agar cocok dengan tata letak dan toolchain LFS. Patch yang sama bisa dipakai di beberapa tahap build. Jika sebuah paket dibangun lebih dari sekali, patch mungkin tidak langsung dipakai di tahap pertama. Itu normal; ikuti urutan buku, jangan mengira patch terlewat.

Saat menerapkan patch, peringatan seperti `Hunk succeeded at ... with offset` atau `fuzz` masih bisa muncul. Patch tetap diterapkan selama tidak ada pesan `FAILED`. Jika muncul `FAILED`, periksa versi arsip dan patch. Jangan memaksa patch pada file yang salah.

Ada juga patch opsional dari komunitas di basis data patch LFS. Untuk build pertama, lewati patch opsional agar variabelnya lebih sedikit. Tambahkan hanya jika Anda memahami perubahan yang dilakukan.

## Menyimpan arsip setelah unduhan

Jaga `$LFS/sources` tetap rapi. Jangan mengekstrak arsip langsung di direktori itu tanpa membersihkan direktori build. Buku biasanya mengekstrak ke direktori sumber saat dibutuhkan, lalu menghapusnya setelah paket terpasang. Jika Anda ingin menyimpan arsip untuk build ulang, cukup simpan file `.tar.*` dan patch.

Periksa ruang disk setelah mengunduh:

```bash
du -sh "$LFS/sources"
df -h "$LFS"
```

Ruang yang tersisa harus cukup untuk mengekstrak paket terbesar dan menjalankan build beserta test suite.

## Ringkasan

Paket dan patch adalah bahan baku yang harus tepat versi. Unduh dari daftar resmi LFS 12.4, verifikasi dengan `md5sums`, simpan di `$LFS/sources` dengan izin yang benar, dan pahami patch mana yang wajib. Jangan mencampur versi atau snapshot repositori.

Daftar periksa singkat:

- [ ] Daftar paket diambil dari edisi LFS 12.4 dan sudah memeriksa security advisories.
- [ ] Semua arsip adalah release tarball, bukan snapshot repositori.
- [ ] `md5sum -c md5sums` melaporkan semua file OK.
- [ ] Tujuh patch wajib sudah diunduh ke `$LFS/sources`.
- [ ] File sumber dimiliki root atau UID yang akan ada di sistem LFS.
