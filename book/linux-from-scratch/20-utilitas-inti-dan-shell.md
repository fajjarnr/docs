# Utilitas inti, shell, dan alat build

Setelah toolchain final, bab 8 masuk ke userland: terminal, editor teks, shell, alat pemrosesan teks, dan alat pembangun. Paket-paket ini terasa biasa setelah diinstal, tetapi banyak skrip build dan test suite bergantung padanya.

## Ncurses 6.5-20250809

Ncurses menyediakan library terminal untuk aplikasi layar penuh seperti `vim`, `less`, dan `top`. Konfigurasi LFS membangun versi wide-character dan shared library:

```bash
./configure --prefix=/usr           \
            --mandir=/usr/share/man \
            --with-shared           \
            --without-debug         \
            --without-normal        \
            --with-cxx-shared       \
            --enable-pc-files       \
            --with-pkg-config-libdir=/usr/lib/pkgconfig
make
make DESTDIR=$PWD/dest install
install -vm755 dest/usr/lib/libncursesw.so.6.5 /usr/lib
rm -v dest/usr/lib/libncursesw.so.6.5
sed -e 's/^#if.*XOPEN.*$/#if 1/' -i dest/usr/include/curses.h
cp -av dest/* /

for lib in ncurses form panel menu ; do
  ln -sfv "lib${lib}w.so" "/usr/lib/lib${lib}.so"
  ln -sfv "${lib}w.pc" "/usr/lib/pkgconfig/${lib}.pc"
done
ln -sfv libncursesw.so /usr/lib/libcurses.so
```

Buku memakai instalasi lewat `DESTDIR` agar `libncursesw.so.6.5` yang sedang dipakai shell tidak tertimpa di tempat. Setelah itu `curses.h` disesuaikan untuk ABI wide-character dan symlink dibuat agar program yang mencari `-lncurses` tetap bisa menaut. Ikuti halaman paket; jangan hanya menjalankan `make install` biasa.

## Sed, Psmisc, Gettext, Bison, Grep

- **Sed 4.9** adalah editor stream yang dipakai hampir semua skrip build.
- **Psmisc 23.7** menyediakan `killall`, `fuser`, `pstree`, dan sejenisnya.
- **Gettext 0.26** adalah versi lengkap dengan library dan alat terjemahan.
- **Bison 3.8.2** parser generator; menyediakan `yacc` kompatibel.
- **Grep 3.12** pencari teks dengan regex.

Paket-paket ini umumnya memakai `configure` standar dengan `--prefix=/usr` dan `--disable-static` bila tersedia. Gettext dan Bison punya langkah instalasi dokumentasi yang perlu diikuti.

## Bash 5.3

Bash final dibangun dengan Readline sistem:

```bash
./configure --prefix=/usr             \
            --without-bash-malloc     \
            --with-installed-readline \
            --docdir=/usr/share/doc/bash-5.3
make
```

Test suite Bash dijalankan sebagai user `tester`:

```bash
chown -Rv tester .
su tester -c "PATH=$PATH make tests"
```

Setelah `make install`, pastikan `/bin/sh` menunjuk ke Bash. Buku biasanya menjalankan shell baru dengan `exec /usr/bin/bash --login` agar sesi aktif memakai Bash baru.

## Libtool, GDBM, Gperf, Expat, Inetutils, Less

- **Libtool 2.5.4** menyediakan skrip pembungkus `libtool` untuk kompilasi portabel. File `.la` yang dihasilkan nanti dibersihkan.
- **GDBM 1.26** adalah library database berbasis hash.
- **Gperf 3.3** menghasilkan fungsi hash sempurna dari set kata kunci.
- **Expat 2.7.1** adalah parser XML berbasis C.
- **Inetutils 2.6** menyediakan utilitas jaringan dasar seperti `ping`, `telnet`, `ftp`, dan `hostname`. Beberapa program mungkin tidak dipasang sesuai konfigurasi.
- **Less 679** adalah pager untuk membaca file teks.

## Perl 5.42.0, XML::Parser, Intltool

- **Perl 5.42.0** dibangun ulang lengkap dengan modul inti.
- **XML::Parser 2.47** adalah modul Perl untuk parsing XML.
- **Intltool 0.51.0** adalah alat bantu internasionalisasi untuk proyek yang memakai gettext.

Instalasi modul Perl biasanya memakai `perl Makefile.PL` lalu `make` dan `make install`. Ikuti halaman buku untuk opsi `INSTALL_BASE` atau `PREFIX`.

## Autoconf 2.72 dan Automake 1.18.1

Keduanya membangkitkan skrip `configure` dan `Makefile.in`. Paket build kadang membutuhkannya saat source harus diregenerasi.

```bash
./configure --prefix=/usr --docdir=/usr/share/doc/autoconf-2.72
make
make check
make install
```

Automake memakai konfigurasi serupa dengan `--docdir`. Test suite autoconf dan automake bisa lama; jangan lewati kecuali Anda sudah membandingkan hasilnya dengan log LFS dan yakin aman.

## Ringkasan

Kelompok ini mengisi userland dengan terminal, shell, pager, parser, perl, dan alat build. Banyak paket memakai `configure` standar, tetapi Ncurses, Bash, dan paket Python/Perl memiliki langkah khusus. Setelah kelompok ini selesai, sistem siap menerima OpenSSL, Python, dan paket build seperti Ninja dan Meson.

Daftar periksa singkat:

- [ ] Ncurses, Sed, Psmisc, Gettext, Bison, dan Grep final terpasang.
- [ ] Bash 5.3 terpasang; `/bin/sh` menunjuk ke Bash.
- [ ] Libtool, GDBM, Gperf, Expat, Inetutils, dan Less terpasang.
- [ ] Perl 5.42, XML::Parser, dan Intltool terpasang.
- [ ] Autoconf dan Automake terpasang beserta dokumentasinya.
