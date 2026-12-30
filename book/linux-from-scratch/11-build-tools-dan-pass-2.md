# Alat build dan pass kedua Binutils serta GCC

Gelombang kedua bab 6 melengkapi utilitas build dan membangun ulang Binutils serta GCC. Setelah tahap ini, cross-toolchain tidak dipakai lagi untuk cross-compile; paket berikutnya dibangun di dalam chroot.

## Paket gelombang kedua

Setelah kelompok pertama, bab 6 membangun:

- Make 4.4.1
- Patch 2.8
- Sed 4.9
- Tar 1.35
- Xz 5.8.1
- Binutils 2.45 pass 2
- GCC 15.2.0 pass 2

Make, Patch, Sed, Tar, dan Xz memakai pola cross-compile yang sama: `--prefix=/usr`, `--host=$LFS_TGT`, `--build` dari `config.guess`, lalu `make` dan `make DESTDIR=$LFS install`.

## Binutils 2.45 pass 2

Pass 1 memasang Binutils ke `$LFS/tools`. Pass 2 membangunnya lagi memakai cross-toolchain dan memasangnya ke lokasi final.

```bash
mkdir -v build
cd build

../configure                   \
    --prefix=/usr              \
    --build="$(../config.guess)" \
    --host="$LFS_TGT"          \
    --disable-nls              \
    --enable-shared            \
    --enable-gprofng=no        \
    --disable-werror           \
    --enable-64-bit-bfd        \
    --enable-new-dtags         \
    --enable-default-hash-style=gnu
make
make DESTDIR="$LFS" install
```

Perbedaan penting dibanding pass 1:

- `--prefix=/usr` memasang ke lokasi final.
- `--host=$LFS_TGT` membuat build berjalan sebagai cross-compile dengan library target.
- `--enable-shared` membangun library bersama yang dibutuhkan sistem final.
- `--enable-64-bit-bfd` mengaktifkan dukungan BFD 64-bit.

## GCC 15.2.0 pass 2

GCC pass 2 membangun compiler dan library runtime final untuk target, termasuk `libgcc` dan `libstdc++`. Buku mengekstrak GMP, MPFR, dan MPC seperti pass 1, lalu melakukan penyesuaian `sed` untuk x86_64 dan header thread.

```bash
mkdir -v build
cd build

../configure                   \
    --build="$(../config.guess)" \
    --host="$LFS_TGT"          \
    --target="$LFS_TGT"        \
    --prefix=/usr              \
    --with-build-sysroot="$LFS" \
    --enable-default-pie       \
    --enable-default-ssp       \
    --disable-nls              \
    --disable-multilib         \
    --disable-libatomic        \
    --disable-libgomp          \
    --disable-libquadmath      \
    --disable-libsanitizer     \
    --disable-libssp           \
    --disable-libvtv           \
    --enable-languages=c,c++   \
    LDFLAGS_FOR_TARGET="-L$PWD/$LFS_TGT/libgcc"
make
make DESTDIR="$LFS" install

ln -sv gcc "$LFS/usr/bin/cc"
```

Opsi yang perlu dipahami:

- `--with-build-sysroot=$LFS` membuat alat bantu build GCC mencari file di partisi target, bukan host.
- `--target=$LFS_TGT` memastikan library target dibangun oleh compiler yang benar.
- `LDFLAGS_FOR_TARGET` membuat Libstdc++ memakai `libgcc` yang sedang dibangun di pass ini, bukan versi pass 1 yang belum mendukung exception C++ dengan benar.
- `--disable-libsanitizer` mematikan runtime sanitizer yang tidak diperlukan.
- Symlink `cc` ke `gcc` melengkapi konvensi banyak skrip build.

Setelah GCC pass 2 selesai, buku menyatakan cross-toolchain tidak lagi dipakai untuk cross-compile. Ini bukan masalah karena paket sesudahnya dibangun di dalam chroot.

## Catatan kegagalan test suite

Jangan menjalankan test suite di bab 6. Program uji hasil cross-compile belum bisa berjalan di host. Jika Anda menjalankannya, kegagalan bukan indikasi build rusak.

Jika build itu sendiri gagal, periksa:

1. `echo $LFS` dan `echo $LFS_TGT`.
2. `which gcc` dan `echo $PATH`.
3. Isi log build untuk error pertama.
4. Apakah paket prasyarat sudah terpasang di `$LFS/usr`.
5. Apakah direktori build bersih dan arsip diekstrak ulang.

## Ringkasan

Pass kedua Binutils dan GCC menghasilkan tool build final yang ditautkan dengan Glibc target. Hasilnya dipasang di `$LFS/usr` bersama Make, Patch, Sed, Tar, dan Xz. Setelah bab 6 selesai, semua alat yang dibutuhkan untuk masuk chroot sudah tersedia.

Daftar periksa singkat:

- [ ] Make, Patch, Sed, Tar, dan Xz terpasang di `$LFS/usr`.
- [ ] Binutils 2.45 pass 2 dan GCC 15.2.0 pass 2 selesai tanpa error.
- [ ] Symlink `$LFS/usr/bin/cc` menunjuk ke `gcc`.
- [ ] Build dijalankan sebagai user `lfs` dengan environment bab 4.
- [ ] Saya tidak menjalankan test suite di bab 6.
