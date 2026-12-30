# Coreutils sampai Vim dan Udev

Kelompok ini berisi utilitas inti, dokumentasi, bootloader, jaringan, udev, dan editor. Banyak paket di sini kecil, tetapi beberapa memiliki langkah khusus atau test suite yang perlu perhatian.

## Coreutils 9.7

Coreutils menyediakan utilitas dasar seperti `ls`, `cp`, `mv`, `cat`, `chmod`, `sort`, dan `install`. Ada dua patch wajib:

- `coreutils-9.7-upstream_fix-1.patch`
- `coreutils-9.7-i18n-1.patch`

Setelah patch, buku meregenerasi skrip build dengan `autoreconf -fv` dan `automake -af`. Lalu konfigurasi dijalankan dengan `FORCE_UNSAFE_CONFIGURE=1`:

```bash
autoreconf -fv
automake -af
FORCE_UNSAFE_CONFIGURE=1 ./configure \
            --prefix=/usr            \
            --enable-no-install-program=kill,uptime
make
```

Test suite Coreutils dijalankan dalam dua bagian, termasuk sebagai root dan user non-root. Buku membuat grup sementara `dummy` dan memakai user `tester`. Ikuti langkah test suite di halaman paket. Setelah instalasi, `chroot` dipindahkan ke `/usr/sbin` sesuai instruksi.

## Diffutils, Gawk, Findutils

- **Diffutils 3.12** menyediakan `diff`, `cmp`, dan `diff3`.
- **Gawk 5.3.2** adalah implementasi AWK GNU.
- **Findutils 4.10.0** menyediakan `find`, `xargs`, dan `locate`.

Ketiganya memakai `configure --prefix=/usr` dan test suite `make check`. Gawk juga memasang `awk`; pastikan symlink `/usr/bin/awk` sesuai.

## Groff 1.23.0

Groff mengolah dokumen roff dan teks halaman manual. Konfigurasinya memakai `PAGE` dan `--docdir`. Halaman manual sistem membutuhkannya agar `man` bisa menampilkan format yang benar.

## GRUB 2.12

GRUB adalah bootloader yang dipakai buku LFS untuk sistem BIOS. Paket ini dibangun sekarang, tetapi konfigurasi boot dilakukan di bab 10.

```bash
unset {C,CPP,CXX,LD}FLAGS
echo depends bli part_gpt > grub-core/extra_deps.lst

./configure --prefix=/usr     \
            --sysconfdir=/etc \
            --disable-efiemu  \
            --disable-werror
make
make install
mv -v /etc/bash_completion.d/grub /usr/share/bash-completion/completions
```

`extra_deps.lst` memastikan modul yang dibutuhkan tersedia. Catatan: GRUB untuk boot UEFI membutuhkan paket dan langkah BLFS tambahan; bab 10 buku hanya membahas jalur BIOS secara detail.

## Gzip, IPRoute2, Kbd, Libpipeline

- **Gzip 1.14** menyediakan kompresi gzip.
- **IPRoute2 6.16.0** menyediakan `ip`, `ss`, dan alat jaringan. Saat build, beberapa direktori dokumentasi perlu dibuat sesuai buku.
- **Kbd 2.8.0** menyediakan alat keyboard dan konsol. Terapkan patch `kbd-2.8.0-backspace-1.patch`.
- **Libpipeline 1.5.8** menyediakan pipeline proses untuk Man-DB.

## Make, Patch, Tar, Texinfo

- **Make 4.4.1** pembangun utama.
- **Patch 2.8** penerap patch.
- **Tar 1.35** pengarsip.
- **Texinfo 7.2** menghasilkan info dan man page.

Beberapa memakai `TESTSUITEFLAGS` untuk test suite paralel:

```bash
make check TESTSUITEFLAGS=-j$(nproc)
```

Pastikan `TESTSUITEFLAGS` tersedia di dalam chroot (biasanya diset saat masuk chroot).

## Vim dan modul Python MarkupSafe serta Jinja2

Vim 9.1.1629 adalah editor teks. Buku memasangnya dengan konfigurasi yang memakai lokasi default dan menjalankan `make` lalu `make install`. Vim menyediakan `vi` dan `vim`.

MarkupSafe 3.0.2 dan Jinja2 3.1.6 adalah modul Python yang dipasang lewat `pip3` dengan opsi target dari buku. Keduanya dibutuhkan paket yang memakai template Python.

## Udev dari Systemd 257.8

Udev membuat node perangkat secara dinamis. Sumbernya diambil dari arsip `systemd-257.8.tar.xz`, tetapi hanya komponen udev yang dibangun.

Buku melakukan beberapa penyesuaian rules:

```bash
sed -e 's/GROUP="render"/GROUP="video"/' \
    -e 's/GROUP="sgx", //'               \
    -i rules.d/50-udev-default.rules.in
sed -i '/systemd-sysctl/s/^/#/' rules.d/99-systemd.rules.in
sed -e '/NETWORK_DIRS/s/systemd/udev/' \
    -i src/libsystemd/sd-network/network-util.h
```

Konfigurasi Meson:

```bash
mkdir -p build
cd build

meson setup ..                  \
      --prefix=/usr             \
      --buildtype=release       \
      -D mode=release           \
      -D dev-kvm-mode=0660      \
      -D link-udev-shared=false \
      -D logind=false           \
      -D vconsole=false
```

Lalu hanya komponen udev yang dibangun dan dipasang. Buku menambahkan paket aturan `udev-lfs-20230818` dan halaman manual `systemd-man-pages-257.8`, membuat symlink `/usr/sbin/udevd` ke `udevadm`, dan membangun database hardware `hwdb.bin`. Langkah-langkah ini penting; ikuti halaman Udev persis.

## Ringkasan

Kelompok ini melengkapi utilitas sistem, GRUB, jaringan, keyboard, udev, dan Vim. Patch Coreutils, Kbd, dan SysVinit wajib diterapkan. Udev memakai Meson dan Ninja dengan opsi khusus untuk instalasi udev saja. Setelah udev selesai, Man-DB dan komponen boot bisa dibangun.

Daftar periksa singkat:

- [ ] Coreutils 9.7 dengan kedua patch dan test suite selesai.
- [ ] Diffutils, Gawk, Findutils, Groff, Gzip, IPRoute2, Kbd, dan Libpipeline terpasang.
- [ ] GRUB 2.12 terpasang untuk persiapan bab 10.
- [ ] Make, Patch, Tar, Texinfo, Vim, MarkupSafe, Jinja2 terpasang.
- [ ] Udev dari Systemd 257.8 terpasang beserta rules dan database hwdb.
