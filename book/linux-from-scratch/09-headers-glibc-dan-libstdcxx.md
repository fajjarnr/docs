# Header Linux, Glibc, dan Libstdc++

Setelah compiler minimal siap, bab 5 melanjutkan dengan header API kernel, Glibc 2.42, dan Libstdc++ dari GCC 15.2.0. Ketiganya menjadi fondasi library C dan C++ yang dipakai seluruh sistem.

## Header API Linux 6.16.1

Header kernel berisi deklarasi antarmuka sistem yang dipakai Glibc dan program lain. Header ini harus cocok dengan ABI kernel target, tetapi tidak perlu menunggu kernel dikompilasi.

Langkah dari buku:

```bash
make mrproper
make headers
find usr/include -type f ! -name '*.h' -delete
cp -rv usr/include "$LFS/usr"
```

Penjelasan:

- `make mrproper` membersihkan hasil build sebelumnya agar header yang dihasilkan bersih.
- `make headers` menghasilkan header userspace.
- `find ... ! -name '*.h' -delete` membuang file non-header yang ikut dihasilkan.
- `cp -rv usr/include $LFS/usr` memasang header ke lokasi final.

Header dipasang ke `$LFS/usr/include` karena nantinya dipakai compiler di dalam sistem target.

## Glibc 2.42

Glibc adalah library C standar sekaligus loader dinamis. Ini paket paling sensitif di bab 5 karena menentukan antarmuka sistem terhadap kernel dan cara program ditautkan.

Sebelum build, buku membuat symlink loader untuk arsitektur tertentu. Pada x86_64:

```bash
ln -sfv ../lib/ld-linux-x86-64.so.2 "$LFS/lib64"
ln -sfv ../lib/ld-linux-x86-64.so.2 "$LFS/lib64/ld-lsb-x86-64.so.3"
```

Lalu menerapkan patch FHS Glibc, yang menyesuaikan tata letak dengan konvensi `/usr`:

```bash
patch -Np1 -i ../glibc-2.42-fhs-1.patch

mkdir -v build
cd build

echo "rootsbindir=/usr/sbin" > configparms

../configure                             \
      --prefix=/usr                      \
      --host="$LFS_TGT"                  \
      --build="$(../scripts/config.guess)" \
      --disable-nscd                     \
      libc_cv_slibdir=/usr/lib           \
      --enable-kernel=5.4

make
make DESTDIR="$LFS" install
```

Opsi penting:

- `--prefix=/usr` dan `libc_cv_slibdir=/usr/lib` menempatkan library di lokasi final.
- `--host=$LFS_TGT` menandai build untuk target LFS.
- `--build=$(../scripts/config.guess)` menyatakan mesin build.
- `--enable-kernel=5.4` membuang dukungan kernel lama agar Glibc lebih kecil dan cepat.
- `--disable-nscd` mematikan name service caching daemon yang tidak dipakai LFS dasar.
- `rootsbindir=/usr/sbin` menyesuaikan lokasi program biner sistem.
- `make DESTDIR=$LFS install` memasang ke partisi target, bukan host.

Peringatan `configure` tentang `msgfmt` yang tidak tersedia saat build Glibc adalah hal normal. Beberapa fitur terjemahan belum diaktifkan di tahap ini.

Setelah instalasi, buku menyesuaikan skrip `ldd` agar tidak mencari loader di path host:

```bash
sed '/RTLDLIST=/s@/usr@@g' -i "$LFS/usr/bin/ldd"
```

## Verifikasi Glibc

Buku meminta pemeriksaan bahwa program yang dikompilasi dengan `$LFS_TGT-gcc` memakai loader dan library target, bukan host. Contoh inti:

```bash
echo 'int main(){}' | "$LFS_TGT-gcc" -x c - -v -Wl,--verbose &> dummy.log
readelf -l a.out | grep ': /lib'
grep -E -o "$LFS/lib.*/S?crt[1in].*succeeded" dummy.log
grep -B3 "^ $LFS/usr/include" dummy.log
grep "/lib.*/libc.so.6 " dummy.log
grep found dummy.log
rm -v a.out dummy.log
```

Yang diperiksa:

- Interpreter program harus loader di bawah `/lib` atau `/lib64` target.
- File startup C seperti `Scrt1.o`, `crti.o`, dan `crtn.o` harus ditemukan di `$LFS`.
- Pencarian header harus mencakup `$LFS/usr/include`.
- `libc.so.6` harus ditemukan di `$LFS/usr/lib`, bukan host.
- Loader dinamis harus ditemukan di target.

Jika salah satu pemeriksaan menunjukkan path host, jangan lanjut. Periksa ulang `--with-sysroot`, `$LFS_TGT`, dan konfigurasi Glibc.

## Libstdc++ dari GCC 15.2.0

GCC pass 1 tidak membangun library C++ karena belum ada library C target. Setelah Glibc terpasang, Libstdc++ bisa dibangun dari sumber GCC yang sama.

```bash
mkdir -v build
cd build

../libstdc++-v3/configure          \
    --host="$LFS_TGT"              \
    --build="$(../config.guess)"   \
    --prefix=/usr                  \
    --disable-multilib             \
    --disable-nls                  \
    --disable-libstdcxx-pch        \
    --with-gxx-include-dir="/tools/$LFS_TGT/include/c++/15.2.0"

make
make DESTDIR="$LFS" install
```

Catatan:

- `--with-gxx-include-dir` menunjuk lokasi header C++ sementara di `$LFS/tools`.
- `--disable-libstdcxx-pch` tidak membangun precompiled header.
- Setelah instalasi, buku menghapus file `.la` Libstdc++ agar tidak terbawa ke sistem final:

```bash
rm -v "$LFS/usr/lib/lib"{stdc++{,exp,fs},supc++}.la
```

## Ringkasan

Header kernel menyediakan deklarasi API, Glibc menyediakan library C dan loader, dan Libstdc++ menyediakan library C++ di atas Glibc. Ketiganya dipasang ke lokasi final melalui `DESTDIR=$LFS`, sementara compiler-nya tetap berada di `$LFS/tools`. Verifikasi Glibc adalah gerbang penting sebelum bab 6.

Daftar periksa singkat:

- [ ] Header Linux 6.16.1 terpasang di `$LFS/usr/include`.
- [ ] Glibc 2.42 terpasang dan `ldd` sudah disesuaikan.
- [ ] Pemeriksaan `readelf`, header, `libc.so.6`, dan loader semuanya menunjuk ke `$LFS`.
- [ ] Libstdc++ terpasang dan file `.la`-nya dihapus.
- [ ] Build dijalankan sebagai user `lfs`.
