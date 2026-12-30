# OpenSSL, Python, dan mesin build

Kelompok ini menyediakan kriptografi TLS, library pendukung, Python beserta paket build-nya, serta Ninja, Meson, dan Kmod. Udev dan beberapa paket lain di bab 8 bergantung pada mesin build Python.

## OpenSSL 3.5.2

OpenSSL menyediakan library kriptografi dan tool `openssl`. Build memakai skrip `config` khusus:

```bash
./config --prefix=/usr         \
         --openssldir=/etc/ssl \
         --libdir=lib          \
         shared                \
         zlib-dynamic
make
HARNESS_JOBS=$(nproc) make test
sed -i '/INSTALL_LIBS/s/libcrypto.a libssl.a//' Makefile
make MANSUFFIX=ssl install
```

Penjelasan:

- `--openssldir=/etc/ssl` menempatkan konfigurasi dan direktori sertifikat di lokasi standar.
- `--libdir=lib` mencegah library masuk ke `lib64`.
- `shared` membangun shared library.
- `zlib-dynamic` memakai Zlib sistem secara dinamis.
- Test suite dijalankan dengan `HARNESS_JOBS` agar paralel.
- Baris `sed` mencegah pemasangan static library.

Paket ini tidak menyertakan sertifikat root CA. Jika sistem perlu memverifikasi sertifikat TLS, sertifikat CA ditambahkan lewat prosedur BLFS.

## Libelf dan Libffi

- **Libelf dari Elfutils 0.193** menyediakan library manipulasi file ELF. Dibutuhkan untuk build dengan dukungan LTO dan beberapa alat lain.
- **Libffi 3.5.2** menyediakan antarmuka Foreign Function Interface yang dipakai Python dan banyak library.

Keduanya memakai `configure` standar dengan `--disable-static`.

## Python 3.13.7 final

Python final dibangun dengan optimasi dan system Expat:

```bash
./configure --prefix=/usr          \
            --enable-shared        \
            --with-system-expat    \
            --enable-optimizations \
            --without-static-libpython
make
```

Test suite Python bisa memakan waktu lama. Buku menyarankan:

```bash
make test TESTOPTS="--timeout 120"
```

Jika semua test penting lulus, lanjutkan:

```bash
make install
```

Buku juga membuat `/etc/pip.conf` agar `pip` tidak mengeluh saat dijalankan sebagai root dan mematikan pemeriksaan versi:

```ini
[global]
root-user-action = ignore
disable-pip-version-check = true
```

Dokumentasi HTML Python opsional; jika ingin, ekstrak arsip dokumentasi ke `/usr/share/doc/python-3.13.7/html` sesuai halaman buku.

## Paket Python untuk build: Flit-Core, Packaging, Wheel, Setuptools

Empat paket ini adalah backend dan alat build Python:

- **Flit-Core 3.12.0** untuk proyek Python berbasis `pyproject.toml` sederhana.
- **Packaging 25.0** untuk parsing dan perbandingan versi.
- **Wheel 0.46.1** untuk format distribusi wheel.
- **Setuptools 80.9.0** untuk proyek Python tradisional.

Buku memasangnya memakai `pip3 install` dengan opsi yang membatasi ke direktori target, misalnya `--root=/ --no-deps --no-build-isolation`. Ikuti perintah persis di halaman paket agar file tidak salah lokasi. Jangan menambahkan dependensi dari internet di luar daftar buku.

## Ninja 1.13.1, Meson 1.8.3, dan Kmod 34.2

- **Ninja 1.13.1** adalah sistem build cepat. Bisa dibangun dengan `configure.py` atau `cmake` sesuai buku; hasilnya biner `ninja`.
- **Meson 1.8.3** adalah sistem build berbasis Python yang menghasilkan file Ninja. Dipasang lewat backend Python.
- **Kmod 34.2** menyediakan `modprobe`, `insmod`, dan alat modul kernel. Dibangun dengan Meson:

```bash
mkdir -p build
cd build

meson setup --prefix=/usr ..    \
            --buildtype=release \
            -D manpages=false
ninja
ninja install
```

Kmod dibutuhkan bootscript dan udev untuk memuat modul kernel saat boot. Meson dan Ninja juga dipakai untuk membangun Udev nanti.

## Ringkasan

OpenSSL memberi sistem kriptografi modern, Python memberi runtime dan alat build, sedangkan Ninja, Meson, dan Kmod menyiapkan build paket berbasis Meson dan pengelolaan modul kernel. Pastikan library tidak masuk ke `/usr/lib64`, test suite penting dijalankan, dan paket Python dipasang dengan opsi dari buku.

Daftar periksa singkat:

- [ ] OpenSSL 3.5.2 terpasang dengan shared library dan test suite dijalankan.
- [ ] Libelf dan Libffi terpasang.
- [ ] Python 3.13.7 terpasang dan `/etc/pip.conf` sudah dibuat.
- [ ] Flit-Core, Packaging, Wheel, dan Setuptools terpasang.
- [ ] Ninja, Meson, dan Kmod terpasang.
