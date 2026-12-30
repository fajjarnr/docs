# Man-DB, Util-linux, E2fsprogs, dan SysVinit

Paket terakhir bab 8 menyelesaikan sistem dasar: dokumentasi manual, pemantau proses, filesystem, logging, dan init. Setelah SysVinit terpasang, sistem memiliki semua komponen userspace yang dibutuhkan untuk boot.

## Man-DB 2.13.1

Man-DB menyediakan perintah `man`. Paket ini membutuhkan Libpipeline yang sudah dibangun.

```bash
./configure --prefix=/usr                         \
            --docdir=/usr/share/doc/man-db-2.13.1 \
            --sysconfdir=/etc                     \
            --disable-setuid                      \
            --enable-cache-owner=bin              \
            --with-browser=/usr/bin/lynx          \
            --with-vgrind=/usr/bin/vgrind         \
            --with-grap=/usr/bin/grap             \
            --with-systemdtmpfilesdir=            \
            --with-systemdsystemunitdir=
make
make install
```

Opsi penting:

- `--disable-setuid` menghindari binary setuid.
- `--enable-cache-owner=bin` memilih pemilik cache database manual.
- Opsi browser, vgrind, dan grap menentukan program eksternal yang dipakai `man`; Lynx belum tentu terpasang, tetapi nilainya tetap bisa diisi.
- Opsi systemd dikosongkan karena LFS tidak memakai systemd.

Setelah instalasi, database manual bisa dibangun dengan `mandb`.

## Procps-ng 4.0.5

Procps-ng menyediakan `ps`, `top`, `free`, `pgrep`, `pkill`, dan alat pemantauan proses lain. Paket ini sebelumnya juga terpasang di bab 6; sekarang versi lengkapnya dibangun. Instalasi memakai `configure` standar dan `make install`, ditambah pemasangan halaman manual dan pembersihan library statis.

## Util-linux 2.41.1 final

Versi final dibangun ulang dengan lebih banyak fitur daripada versi sementara di bab 7.

```bash
./configure --bindir=/usr/bin     \
            --libdir=/usr/lib     \
            --runstatedir=/run    \
            --sbindir=/usr/sbin   \
            --disable-chfn-chsh   \
            --disable-login       \
            --disable-nologin     \
            --disable-su          \
            --disable-setpriv     \
            --disable-runuser     \
            --disable-pylibmount  \
            --disable-liblastlog2 \
            --disable-static      \
            --without-python      \
            --without-systemd     \
            --without-systemdsystemunitdir        \
            ADJTIME_PATH=/var/lib/hwclock/adjtime \
            --docdir=/usr/share/doc/util-linux-2.41.1
make
make install
```

Banyak komponen login dan autentikasi dimatikan karena belum ada PAM atau sistem login penuh; komponen tersebut bisa ditambahkan lewat BLFS. `ADJTIME_PATH` menjaga lokasi file jam sesuai FHS. Pastikan direktori `/var/lib/hwclock` sudah ada dari bab 7.

## E2fsprogs 1.47.3

E2fsprogs menyediakan `mke2fs`, `e2fsck`, `tune2fs`, dan alat filesystem ext2/ext3/ext4. Paket ini penting karena LFS memakai ext4.

```bash
mkdir -v build
cd build

../configure --prefix=/usr       \
             --sysconfdir=/etc   \
             --enable-elf-shlibs \
             --disable-libblkid  \
             --disable-libuuid   \
             --disable-uuidd     \
             --disable-fsck

make
make check
make install
```

Penjelasan:

- `--enable-elf-shlibs` membangun shared library internal e2fsprogs.
- `--disable-libblkid`, `--disable-libuuid`, dan `--disable-uuidd` karena komponen tersebut sudah disediakan Util-linux.
- `--disable-fsck` mencegah konflik dengan mount dan fsck sistem.
- Buku menyalin halaman manual ke `/usr/share/man` dan menjalankan penyesuaian dokumentasi.

## Sysklogd 2.7.2

Sysklogd menyediakan daemon syslog untuk mencatat pesan sistem. Konfigurasi default ada di `/etc/syslog.conf`. Periksa isinya sesuai halaman buku agar log masuk ke `/var/log/messages` dan file yang diharapkan.

## SysVinit 3.14

SysVinit adalah init system yang dipakai LFS classic. Paket ini menyediakan `/sbin/init`, `shutdown`, `reboot`, `halt`, dan `runlevel`.

```bash
patch -Np1 -i ../sysvinit-3.14-consolidated-1.patch
make
make install
```

Paket ini tidak memiliki test suite. Patch wajib diterapkan sebelum build. Setelah instalasi, `/sbin/init` tersedia, tetapi skrip boot dan konfigurasi `/etc/inittab` baru dibuat di bab 9.

## Ringkasan

Kelompok terakhir bab 8 memasang `man`, alat proses, util-linux final, e2fsprogs, syslog, dan SysVinit. Setelah SysVinit selesai, seluruh komponen dasar sistem sudah ada. Pekerjaan berikutnya adalah membersihkan simbol debug dan file sementara sebelum masuk ke penulisan konfigurasi boot.

Daftar periksa singkat:

- [ ] Man-DB 2.13.1 terpasang; `mandb` bisa dijalankan.
- [ ] Procps-ng 4.0.5 dan Util-linux 2.41.1 final terpasang.
- [ ] E2fsprogs 1.47.3 terpasang termasuk `mke2fs` dan `e2fsck`.
- [ ] Sysklogd 2.7.2 terpasang dengan `/etc/syslog.conf`.
- [ ] SysVinit 3.14 terpasang dengan patch wajib dan `/sbin/init` tersedia.
