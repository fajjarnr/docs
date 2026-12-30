# Gettext, Bison, Perl, dan Python di chroot

Di dalam chroot, bab 7 membangun beberapa alat yang dibutuhkan paket-paket bab 8: Gettext, Bison, Perl, dan Python. Ini adalah build penuh pertama yang berjalan sepenuhnya dengan sistem target, bukan cross-compile.

## Perbedaan suasana build

Semua perintah di bab ini dijalankan sebagai root di dalam chroot. Tidak ada `--host`, `--build`, atau `DESTDIR=$LFS` karena root filesystem sudah menunjuk ke partisi target. Variabel `$LFS` tidak dipakai. Path `/usr/bin` adalah milik sistem LFS, bukan host.

Pastikan Anda masih di dalam chroot sebelum memulai. Jika keluar, mount ulang virtual filesystem dan masuk kembali lewat perintah chroot di bab 7.

## Gettext 0.26

Gettext menyediakan alat internasionalisasi. Pada tahap ini hanya tiga program yang dibutuhkan, jadi build dibuat tanpa shared library:

```bash
./configure --disable-shared
make
cp -v gettext-tools/src/{msgfmt,msgmerge,xgettext} /usr/bin
```

Tiga program itu:

- `msgfmt` mengubah file terjemahan `.po` menjadi `.mo`.
- `msgmerge` menggabungkan katalog terjemahan.
- `xgettext` mengekstrak string dari source code.

Paket Gettext lengkap dengan library-nya dibangun lagi di bab 8. Di sini cukup alat dasarnya agar paket lain yang butuh gettext bisa dikonfigurasi.

## Bison 3.8.2

Bison adalah parser generator. Beberapa paket membutuhkan `yacc` untuk menghasilkan parser C dari grammar.

```bash
./configure --prefix=/usr \
            --docdir=/usr/share/doc/bison-3.8.2
make
make install
```

Opsi `--docdir` menempatkan dokumentasi di direktori berversi, mengikuti konvensi LFS.

## Perl 5.42.0

Perl dibutuhkan beberapa skrip build dan test suite, termasuk test suite paket lain.

```bash
sh Configure -des                                         \
             -D prefix=/usr                               \
             -D vendorprefix=/usr                         \
             -D useshrplib                                \
             -D privlib=/usr/lib/perl5/5.42/core_perl     \
             -D archlib=/usr/lib/perl5/5.42/core_perl     \
             -D sitelib=/usr/lib/perl5/5.42/site_perl     \
             -D sitearch=/usr/lib/perl5/5.42/site_perl    \
             -D vendorlib=/usr/lib/perl5/5.42/vendor_perl \
             -D vendorarch=/usr/lib/perl5/5.42/vendor_perl
make
make install
```

Penjelasan opsi:

- `-des` memakai default, memastikan semua tugas selesai, dan mengurangi output.
- `-D useshrplib` membangun `libperl` sebagai shared library.
- `-D privlib`, `archlib`, `sitelib`, `sitearch`, `vendorlib`, dan `vendorarch` menempatkan modul di direktori berbasis versi mayor-minor `5.42`. Dengan begitu upgrade patch-level seperti 5.42.1 tidak perlu memasang ulang semua modul.

## Python 3.13.7

Python dibutuhkan beberapa paket build dan meson/ninja di bab 8.

Perhatikan nama arsip: ekstrak `Python-3.13.7.tar.xz` dengan huruf P besar, bukan arsip lain berawalan `python`.

```bash
./configure --prefix=/usr       \
            --enable-shared     \
            --without-ensurepip \
            --without-static-libpython
make
make install
```

Opsi penting:

- `--enable-shared` membangun shared library Python dan menonaktifkan static library default.
- `--without-ensurepip` tidak memasang pip, karena belum dibutuhkan di tahap ini.
- `--without-static-libpython` menghemat waktu dan ruang dengan tidak membangun `libpython.a`.

Saat `make`, mungkin muncul peringatan bahwa modul `ssl` tidak bisa dibangun karena OpenSSL belum ada. Itu normal di bab 7. Pastikan perintah `make` utama tidak gagal. Modul opsional seperti `ssl` akan dibangun ulang di bab 8 setelah OpenSSL terpasang.

## Ringkasan

Gettext, Bison, Perl, dan Python adalah perkakas pendukung yang membuat paket bab 8 bisa dikonfigurasi dan diuji. Build mereka sudah berjalan secara native di dalam chroot, bukan cross-compile. Peringatan modul opsional Python boleh diabaikan selama build utama berhasil.

Daftar periksa singkat:

- [ ] Saya berada di dalam chroot dan tidak memakai `$LFS` atau `DESTDIR`.
- [ ] `msgfmt`, `msgmerge`, dan `xgettext` tersedia di `/usr/bin`.
- [ ] Bison 3.8.2 terpasang dengan `yacc` yang berfungsi.
- [ ] Perl 5.42.0 terpasang dengan `libperl` shared.
- [ ] Python 3.13.7 terpasang; peringatan `ssl` tidak membuat build gagal.
