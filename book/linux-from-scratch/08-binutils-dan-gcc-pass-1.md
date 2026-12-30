# Binutils dan GCC pass 1

Bab 5 dimulai dengan dua paket inti: Binutils 2.45 pass 1 dan GCC 15.2.0 pass 1. Keduanya membangun alat dasar untuk mengompilasi dan menautkan program, tetapi masih berupa versi awal yang sengaja dibatasi.

## Binutils 2.45 pass 1

Binutils menyediakan linker `ld`, assembler `as`, arsip `ar`, dan utilitas objek lain. Tahap pertama memasangnya ke `$LFS/tools`.

Langkah ringkas dari buku:

```bash
mkdir -v build
cd build

../configure --prefix="$LFS/tools"  \
             --with-sysroot="$LFS"  \
             --target="$LFS_TGT"    \
             --disable-nls          \
             --enable-gprofng=no    \
             --disable-werror       \
             --enable-new-dtags     \
             --enable-default-hash-style=gnu

make
make install
```

Opsi penting:

- `--prefix=$LFS/tools` memisahkan tool sementara dari sistem final.
- `--with-sysroot=$LFS` mengarahkan pencarian library target ke partisi LFS.
- `--target=$LFS_TGT` membangun Binutils yang menghasilkan kode untuk target LFS.
- `--disable-nls` mengurangi dependensi terjemahan yang belum dibutuhkan.
- `--enable-gprofng=no` mematikan komponen profiling yang tidak diperlukan di tahap awal.
- `--disable-werror` mencegah peringatan compiler berubah menjadi error.
- `--enable-new-dtags` dan `--enable-default-hash-style=gnu` menentukan format metadata linker agar kompatibel dengan sistem modern.

Jika perintah selesai tanpa error, `$LFS/tools/bin` berisi tool berprefix `$LFS_TGT`.

## GCC 15.2.0 pass 1

GCC membutuhkan tiga library matematika: MPFR 4.2.2, GMP 6.3.0, dan MPC 1.3.1. Buku mengekstrak ketiganya ke dalam direktori sumber GCC agar ikut terbangun.

Sebelum konfigurasi, ada penyesuaian pada x86_64 agar GCC tidak memakai `lib64`:

```bash
case $(uname -m) in
  x86_64)
    sed -e '/m64=/s/lib64/lib/' \
        -i.orig gcc/config/i386/t-linux64
  ;;
esac
```

Lalu konfigurasi dan build:

```bash
mkdir -v build
cd build

../configure                  \
    --target="$LFS_TGT"       \
    --prefix="$LFS/tools"     \
    --with-glibc-version=2.42 \
    --with-sysroot="$LFS"     \
    --with-newlib             \
    --without-headers         \
    --enable-default-pie      \
    --enable-default-ssp      \
    --disable-nls             \
    --disable-shared          \
    --disable-multilib        \
    --disable-threads         \
    --disable-libatomic       \
    --disable-libgomp         \
    --disable-libquadmath     \
    --disable-libssp          \
    --disable-libvtv          \
    --disable-libstdcxx       \
    --enable-languages=c,c++

make
make install
```

Mengapa banyak fitur dimatikan? Karena pass 1 belum memiliki Glibc target yang lengkap. GCC hanya perlu cukup berfungsi untuk mengompilasi Glibc dan Libstdc++ berikutnya.

- `--with-newlib` dan `--without-headers` menandai bahwa library C target belum tersedia.
- `--disable-shared`, `--disable-threads`, dan `--disable-libstdcxx` menghindari build library yang belum bisa ditautkan dengan benar.
- `--enable-languages=c,c++` membatasi bahasa yang dibangun.
- `--with-glibc-version=2.42` memberi tahu GCC versi Glibc yang akan dipakai.
- `--enable-default-pie` dan `--enable-default-ssp` mengaktifkan PIE dan stack protector secara default.

Setelah `make install`, buku menyalin `limits.h` gabungan ke direktori include GCC:

```bash
cd ..
cat gcc/limitx.h gcc/glimits.h gcc/limity.h > \
  "$(dirname "$("$LFS_TGT-gcc" -print-libgcc-file-name)")/include/limits.h"
```

## Pemeriksaan sederhana

Di shell `lfs`, cek bahwa compiler cross tersedia:

```bash
which "$LFS_TGT-gcc"
"$LFS_TGT-gcc" --version
"$LFS_TGT-ld" --version
```

Jangan menjalankan test suite GCC atau Binutils di tahap ini. Program uji yang dihasilkan untuk target belum bisa dijalankan di host, dan buku memang tidak meminta test suite sampai bab 8.

## Jebakan yang perlu dihindari

1. **Menjalankan sebagai root.** Bab 5 harus dijalankan sebagai `lfs`. Root bisa menulis ke lokasi host.
2. **Memakai compiler host tanpa sadar.** Pastikan `PATH` memuat `$LFS/tools/bin` di depan dan `set +h` aktif.
3. **Menambah optimasi.** Jangan menambahkan `-march`, `-mtune`, atau `CFLAGS` sendiri.
4. **Salah arsitektur.** Pastikan `$LFS_TGT` sesuai `uname -m`, misalnya `x86_64-lfs-linux-gnu`.
5. **Melompati `limits.h`.** Langkah penggabungan header kecil tetapi diperlukan agar header C++ dan C konsisten.

## Ringkasan

Binutils pass 1 menyediakan linker dan assembler untuk target LFS. GCC pass 1 menyediakan compiler minimal yang cukup untuk membangun Glibc dan Libstdc++. Keduanya dipasang ke `$LFS/tools`, memakai sysroot `$LFS`, dan sengaja membatasi fitur. Setelah keduanya selesai, langkah berikutnya adalah header kernel, Glibc, dan Libstdc++.

Daftar periksa singkat:

- [ ] Binutils 2.45 pass 1 terpasang di `$LFS/tools`.
- [ ] GCC 15.2.0 pass 1 terpasang dengan prefix `$LFS/tools`.
- [ ] `$LFS_TGT-gcc --version` berjalan dari shell `lfs`.
- [ ] Saya tidak menjalankan test suite di bab 5.
- [ ] Saya tidak menambahkan opsi optimasi di luar buku.
