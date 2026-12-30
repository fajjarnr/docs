# Catatan teknis cross-toolchain

Bab 5 dan 6 buku LFS membangun toolchain dan utilitas sementara dengan teknik cross-compilation. Anda tidak perlu langsung memahami semua detailnya, tetapi konsep build, host, target, sysroot, dan `$LFS_TGT` menjelaskan mengapa perintah di buku terlihat berbelit.

## Istilah build, host, dan target

Dalam catatan toolchain LFS, istilah berikut punya arti khusus:

| Istilah | Arti |
| --- | --- |
| **Build** | Mesin tempat program dikompilasi |
| **Host** | Mesin tempat program hasil kompilasi akan berjalan |
| **Target** | Mesin tujuan kode yang dihasilkan compiler; hanya dipakai untuk compiler |

Host yang menjalankan build LFS disebut host di bagian lain buku, tetapi dalam catatan toolchain ini istilah host berarti mesin tujuan program. Jangan bingung dengan istilah umum tersebut.

Contoh tiga tahap cross-compiler:

1. Kompiler awal di mesin A membangun compiler yang berjalan di A dan menghasilkan kode untuk B.
2. Compiler tadi membangun compiler yang berjalan di B dan menghasilkan kode untuk C.
3. Di mesin B, compiler tahap kedua membangun compiler yang berjalan dan menghasilkan kode untuk C.

Pada LFS, mesin build dan mesin target sebenarnya sama. Meski begitu, LFS memakai "cross-compilation palsu": target triple dibuat non-standar, yaitu `$LFS_TGT` yang bernilai `<arsitektur>-lfs-linux-gnu`. Dengan cara ini, skrip konfigurasi menganggap build sebagai cross-compile dan tidak dengan mudah mengambil header atau library dari host.

## Mengapa tidak memakai compiler host saja

Jika paket final dikompilasi langsung dengan compiler host, hasilnya bisa tertaut ke header, library, atau path host yang tidak ada di sistem LFS. Gejala baru muncul saat program dijalankan atau sistem di-boot.

Cross-compilation memberi keuntungan utama: **apa pun yang di-cross-compile tidak bisa bergantung pada environment host**. Compiler mencari header dan library melalui sysroot `$LFS`, bukan `/usr/include` dan `/usr/lib` milik host. Ini yang membuat sistem target mandiri.

## Pemisahan direktori pada bab 5 dan 6

Bab 5 membangun cross-toolchain:

- Program seperti `$LFS_TGT-gcc`, `$LFS_TGT-ld`, dan tool pendukung dipasang ke `$LFS/tools/bin`.
- Library dan header yang menjadi bagian sistem target, seperti header Linux API dan Glibc, dipasang ke lokasi final di `$LFS/usr`.

Bab 6 menggunakan cross-toolchain itu untuk mengompilasi utilitas dasar. Hasilnya dipasang ke lokasi final di `$LFS/usr` dengan `DESTDIR=$LFS`, tetapi belum dipakai untuk bekerja. Tugas dasar masih memakai tool host. Library hasil bab 6 sudah dipakai saat menautkan paket berikutnya.

Mengapa program sementara dipisah di `$LFS/tools`? Agar saat bab 8 membangun versi final, program sementara bisa ditimpa dan `$LFS/tools` bisa dihapus tanpa mengganggu sistem host atau sistem target.

## Konsekuensi praktis saat mengikuti bab 4 dan 5

- `PATH` menempatkan `$LFS/tools/bin` di depan agar compiler cross yang dipakai, bukan `/usr/bin/gcc`.
- `$LFS_TGT` menentukan prefix compiler cross, misalnya `x86_64-lfs-linux-gnu-gcc`.
- `--with-sysroot=$LFS` memberi tahu compiler di mana mencari header dan library target.
- `DESTDIR=$LFS` pada `make install` mengarahkan pemasangan ke partisi target, bukan ke root host.
- Jangan menambah `CFLAGS` atau optimasi sendiri di luar buku. Opsi `-march` atau `-mtune` yang tidak diuji bisa merusak toolchain.

## Peringatan dari buku

- Buku LFS bukan tutorial umum membuat cross-toolchain. Jangan memakai perintah bab 5 untuk tujuan lain kecuali Anda benar-benar paham.
- GCC pass 2 memang membuat cross-toolchain tidak bisa dipakai untuk cross-compile paket berikutnya. Ini bukan bug, karena pass 2 adalah paket terakhir yang di-cross-compile. Paket setelah itu dibangun di dalam chroot.
- `/usr/lib64` sengaja tidak dipakai. Jika direktori itu muncul karena kesalahan langkah atau paket biner dari luar, sistem bisa rusak.

## Pola perintah paket di bab 5 dan 6

Sebagian besar paket di bab 6 mengikuti pola:

```bash
./configure --prefix=/usr   \
            --host=$LFS_TGT \
            --build=$(build-aux/config.guess)
make
make DESTDIR=$LFS install
```

Arti bagian penting:

- `--host=$LFS_TGT` meminta build menghasilkan program untuk target LFS.
- `--build=$(build-aux/config.guess)` menyatakan bahwa mesin build adalah host Anda saat ini.
- `--prefix=/usr` adalah lokasi di dalam sistem target, bukan path host.
- `make DESTDIR=$LFS install` menambahkan prefix sementara `$LFS` saat pemasangan.

Beberapa paket menambah opsi khusus, misalnya `--without-bash-malloc` untuk Bash atau `--disable-nls`. Baca penjelasan di halaman paket sebelum menjalankan.

## Ringkasan

Cross-toolchain LFS adalah cara mengisolasi build dari host. Compiler dan program sementara tinggal di `$LFS/tools`, sedangkan header, library, dan utilitas hasil cross-compile masuk ke lokasi final di `$LFS` melalui `sysroot` dan `DESTDIR`. Pahami alur ini agar tidak bingung saat melihat `$LFS_TGT`, `--host`, dan `--build` di setiap paket.

Daftar periksa singkat:

- [ ] Saya memahami perbedaan build, host, dan target pada catatan toolchain.
- [ ] Saya tahu program sementara ada di `$LFS/tools` dan library target ada di `$LFS/usr`.
- [ ] Saya tidak menambahkan optimasi compiler di luar buku.
- [ ] Saya menjalankan bab 5 dan 6 sebagai user `lfs` dengan environment bab 4.
- [ ] Saya tidak membuat atau memakai `/usr/lib64`.
