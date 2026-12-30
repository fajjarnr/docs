# Binutils dan GCC final, keamanan akun

Kelompok berikutnya di bab 8 melengkapi toolchain final, library matematika, atribut file, capability, kriptografi password, dan akun pengguna. Setelah GCC final selesai, sistem memiliki compiler lengkap yang berjalan di dalam chroot.

## Binutils 2.45 final

Binutils final dibangun dengan shared library dan test suite. Halaman paket menjalankan:

```bash
mkdir -v build
cd build

../configure --prefix=/usr       \
             --sysconfdir=/etc   \
             --enable-ld=default \
             --enable-plugins    \
             --enable-shared     \
             --disable-werror    \
             --enable-64-bit-bfd \
             --enable-new-dtags  \
             --with-system-zlib  \
             --enable-default-hash-style=gnu

make tooldir=/usr
make -k check
make tooldir=/usr install

rm -rfv /usr/lib/lib{bfd,ctf,ctf-nobfd,gprofng,opcodes,sframe}.a \
        /usr/share/doc/gprofng/
```

Opsi `tooldir=/usr` ditempatkan agar tool terpasang di `/usr/bin`, bukan direktori target arsitektur. Test suite Binutils penting; jalankan `make -k check` agar semua hasil tetap terkumpul meski ada yang gagal, lalu periksa kegagalan dengan `grep '^FAIL:' $(find -name '*.log')` dan bandingkan dengan log build resmi LFS 12.4. Setelah instalasi, static library yang tidak dipakai dihapus seperti perintah di atas.

## Library matematika dan atribut

- **GMP 6.3.0**, **MPFR 4.2.2**, dan **MPC 1.3.1** menyediakan aritmetika presisi tinggi yang dibutuhkan GCC.
- **Attr 2.5.2** menyediakan utilitas manipulasi extended attribute.
- **Acl 2.3.2** menyediakan access control list dan tool `getfacl`/`setfacl`.
- **Libcap 2.76** menyediakan antarmuka Linux capabilities.
- **Libxcrypt 4.4.38** menyediakan fungsi hashing password modern.

Paket-paket ini umumnya memakai `--disable-static` dan instalasi standar. Pastikan opsi `--libdir=/usr/lib` atau konfigurasi serupa sesuai buku agar tidak ada file yang masuk ke `/usr/lib64`.

## Shadow 4.18.0

Shadow menyediakan tools akun dan password: `useradd`, `userdel`, `passwd`, `su`, `pwconv`, `chage`, dan lain-lain. Ada beberapa penyesuaian sebelum build:

- Matikan instalasi program `groups` karena Coreutils sudah menyediakannya.
- Hapus halaman manual yang sudah dipasang Man-pages.
- Ubah metode enkripsi password di `/etc/login.defs` menjadi `YESCRYPT`.
- Ubah lokasi mailbox dari `/var/spool/mail` ke `/var/mail`.
- Buang `/bin` dan `/sbin` dari `PATH` di `login.defs`, karena keduanya hanya symlink ke `/usr`.
- Konfigurasi:

```bash
touch /usr/bin/passwd
./configure --sysconfdir=/etc   \
            --disable-static    \
            --with-{b,yes}crypt \
            --without-libbsd    \
            --with-group-name-max-length=32

make
make exec_prefix=/usr install
make -C man install-man
pwconv
```

Setelah itu buku menyesuaikan `/etc/default/useradd` agar tidak membuat mailbox otomatis, lalu meminta Anda mengatur password root:

```bash
passwd root
```

Password root yang diset di sini dipakai untuk login pertama setelah boot.

## GCC 15.2.0 final

GCC final dibangun dengan dukungan penuh untuk C dan C++ serta menggunakan Zlib sistem.

```bash
case $(uname -m) in
  x86_64)
    sed -e '/m64=/s/lib64/lib/' \
        -i.orig gcc/config/i386/t-linux64
  ;;
esac

mkdir -v build
cd build

../configure --prefix=/usr            \
             LD=ld                    \
             --enable-languages=c,c++ \
             --enable-default-pie     \
             --enable-default-ssp     \
             --enable-host-pie        \
             --disable-multilib       \
             --disable-bootstrap      \
             --disable-fixincludes    \
             --with-system-zlib

make
```

Opsi penting:

- `--enable-languages=c,c++` membatasi bahasa ke C dan C++.
- `--enable-default-pie` dan `--enable-default-ssp` mengaktifkan PIE dan stack protector sebagai default.
- `--enable-host-pie` membangun compiler sebagai PIE.
- `--disable-multilib` tidak membangun library 32-bit.
- `--disable-bootstrap` tidak menjalankan bootstrap tiga tahap; LFS sudah punya compiler yang berfungsi.
- `--disable-fixincludes` tidak memasang skrip perbaikan header sistem.
- `--with-system-zlib` memakai Zlib yang sudah terpasang.

Test suite GCC membutuhkan stack limit besar dan user `tester`:

```bash
ulimit -s -H unlimited
sed -e '/cpython/d' -i ../gcc/testsuite/gcc.dg/plugin/plugin.exp
su tester -c "PATH=$PATH make -k check"
```

Banyak kegagalan test bisa berasal dari perbedaan versi atau lingkungan, jadi bandingkan dengan log resmi LFS 12.4. Setelah test, jalankan `make install` dan lengkapi symlink yang diminta buku:

```bash
ln -svr /usr/bin/cpp /usr/lib
ln -sv gcc.1 /usr/share/man/man1/cc.1
ln -sfv ../../libexec/gcc/$(gcc -dumpmachine)/15.2.0/liblto_plugin.so \
        /usr/lib/bfd-plugins/
```

Periksa bahwa compiler berjalan:

```bash
gcc --version
gcc -dumpmachine
```

## Ringkasan

Kelompok ini menghasilkan Binutils dan GCC final, library matematika, dukungan atribut dan capability, serta tools akun dengan enkripsi YESCRYPT. Test suite Binutils dan GCC sebaiknya dijalankan dan hasilnya dibandingkan dengan log resmi. Setelah GCC final, toolchain sistem sudah lengkap dan paket userland berikutnya bisa dibangun.

Daftar periksa singkat:

- [ ] Binutils final dan test suite selesai; symlink linker sesuai buku.
- [ ] GMP, MPFR, MPC, Attr, Acl, Libcap, dan Libxcrypt terpasang.
- [ ] Shadow terpasang dengan YESCRYPT dan password root sudah diatur.
- [ ] GCC final terpasang; `gcc --version` menunjukkan 15.2.0.
- [ ] Symlink `cpp`, halaman manual `cc.1`, dan `liblto_plugin.so` sudah dibuat.
