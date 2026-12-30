# Peta bab 8 dan manajemen paket

Bab 8 adalah bagian terbesar buku LFS 12.4. Di dalam chroot, Anda membangun ulang toolchain, library, utilitas, bahasa, jaringan, dan komponen boot menjadi sistem final. Bab ini menjelaskan cara membaca urutannya, lalu membahas pandangan buku tentang manajemen paket.

## Skala dan pengelompokan bab 8

Bab 8 berisi sekitar delapan puluh paket. Urutannya bukan acak; setiap paket disusun agar dependensi build tersedia lebih dulu. Secara garis besar kelompoknya:

- **Dokumentasi dan data dasar.** Man-pages, Iana-Etc.
- **Library inti dan kompresi.** Glibc, Zlib, Bzip2, Xz, Lz4, Zstd, File, Readline.
- **Alat build dan runtime.** M4, Bc, Flex, Tcl, Expect, DejaGNU, Pkgconf.
- **Toolchain final.** Binutils, GMP, MPFR, MPC, GCC.
- **Keamanan dan akun.** Attr, Acl, Libcap, Libxcrypt, Shadow.
- **Core userland.** Ncurses, Sed, Psmisc, Gettext, Bison, Grep, Bash, Libtool, GDBM, Gperf, Expat, Inetutils, Less, Perl, XML::Parser, Intltool, Autoconf, Automake.
- **Kriptografi, Python, dan mesin build.** OpenSSL, Libelf, Libffi, Python, Flit-Core, Packaging, Wheel, Setuptools, Ninja, Meson, Kmod.
- **Utilitas inti dan sistem.** Coreutils, Diffutils, Gawk, Findutils, Groff, GRUB, Gzip, IPRoute2, Kbd, Libpipeline, Make, Patch, Tar, Texinfo, Vim, MarkupSafe, Jinja2, Udev, Man-DB, Procps-ng, Util-linux, E2fsprogs, Sysklogd, SysVinit.
- **Pembersihan akhir.** Simbol debug, stripping, dan cleanup.

Buku membangun ulang banyak paket yang sudah ada di bab 5-7. Versi final menimpa file sementara dan menambahkan fitur yang sebelumnya dimatikan, seperti dukungan NLS, shared library, PAM (jika ada di BLFS), dan test suite.

## Aturan versi dan optimasi

Buku LFS 12.4 memberi panduan penting:

- Gunakan versi paket yang ditentukan buku. Jangan mengganti versi tanpa erratum atau security advisory.
- Jangan memakai optimasi kustom seperti `-march` atau `-mtune` yang tidak diuji. Buku memilih konfigurasi default yang sudah diuji maintainer.
- Optimasi default paket seperti `-O2` atau `-O3` tetap dipakai. Build LFS tidak membutuhkan optimasi tambahan.
- Jangan membuat static library kecuali diminta. Banyak halaman memakai `--disable-static`. Library statis menyulitkan pembaruan keamanan karena setiap program yang menautkannya harus dibangun ulang.
- Glibc dan GCC tetap membutuhkan static library untuk proses build tertentu.

## Tidak ada package manager bawaan

Buku LFS sengaja tidak memilih package manager tertentu. Bab 8.2 membahas beberapa teknik yang biasa dipakai komunitas:

- **Mengandalkan ingatan.** Cocok hanya jika Anda membangun ulang seluruh sistem setiap kali berubah atau benar-benar hafal file tiap paket.
- **Install ke direktori terpisah.** Setiap versi paket dipasang di `/opt/foo-1.1`, lalu symlink generik `foo` diarahkan ke versi aktif. Teknik ini dipakai BLFS untuk paket besar, tetapi tidak praktis untuk seluruh sistem.
- **Symlink style.** Paket dipasang di direktori terpisah lalu setiap file di-symlink ke `/usr`. Contoh tool: Stow, Epkg, Graft, Depot.
- **Package manager berbasis database.** Mencatat daftar file tiap paket, biasanya dengan menambahkan hook ke `make install` atau memindai filesystem sebelum dan sesudah instalasi. Ini pendekatan yang dipakai RPM, dpkg, dan sejenisnya.
- **Snapshot berkala.** Mencatat daftar file atau mengambil snapshot filesystem untuk membandingkan perubahan.

Tidak ada teknik yang sempurna. Yang penting: Anda tahu file apa yang dimiliki setiap paket dan versi apa yang terpasang. Bab perawatan di course ini membahas cara membuat catatan sederhana.

## Masalah upgrade yang perlu diketahui

Buku 8.2.1 merangkum jebakan saat memperbarui paket di sistem yang sudah berjalan:

- **Upgrade kernel** tidak memerlukan rebuild paket userspace. Antarmuka kernel dan userspace stabil; cukup reboot ke kernel baru. Header API Linux tidak harus ikut diperbarui.
- **Upgrade Glibc** membutuhkan langkah khusus. Ikuti halaman Glibc di buku dan jangan menimpa library loader secara asal.
- **Nama shared library berubah**, misalnya `libfoo.so.1` menjadi `libfoo.so.2`. Semua paket yang tertaut ke versi lama harus dibangun ulang. Jangan menghapus library lama sebelum semua dependensi selesai dibangun ulang.
- **Nama library sama tetapi file versinya menurun**, misalnya `libfoo.so.1.25` menjadi `libfoo.so.1.24`. Hapus file versi lama sebelum menjalankan `ldconfig`, karena `ldconfig` cenderung memilih nomor versi file yang lebih besar.
- **Pembaruan keamanan pada shared library** membutuhkan restart proses yang masih memakai library lama. Buku memberi perintah untuk mencari proses dengan library terhapus:

```bash
grep -l 'libfoo.*deleted' /proc/*/maps | tr -cd 0-9\\n | xargs -r ps u
```

- **Menimpa biner atau library yang sedang dipakai** bisa membuat proses crash. `install` dari Coreutils menghapus file lama sebelum memasang yang baru, sehingga aman. Beberapa paket lain hanya menimpa, jadi tutup proses yang tidak perlu sebelum update.

Topik ini akan muncul lagi di bab perawatan setelah sistem bisa boot.

## Cara mengerjakan bab 8

1. Pastikan berada di dalam chroot sebagai root.
2. Ikuti urutan paket buku. Jangan melompati atau menukar paket tanpa alasan.
3. Untuk setiap paket, baca deskripsi, opsi konfigurasi, dan daftar file sebelum menjalankan perintah.
4. Simpan log build paket yang penting.
5. Jalankan test suite yang diminta buku, terutama untuk Glibc, Binutils, dan GCC.
6. Setelah paket selesai, hapus direktori build agar ruang tidak habis.
7. Buat snapshot VM atau backup setelah milestone penting seperti setelah GCC final atau setelah seluruh paket selesai.

## Ringkasan

Bab 8 membangun sistem final di dalam chroot dengan urutan yang sudah dirancang. Tidak ada package manager bawaan, jadi pelacakan file dan versi menjadi tanggung jawab Anda. Hindari optimasi kustom, pahami masalah upgrade shared library, dan ikuti halaman paket satu per satu.

Daftar periksa singkat:

- [ ] Saya berada di dalam chroot dan memahami kelompok paket bab 8.
- [ ] Saya tidak menambah optimasi compiler di luar buku.
- [ ] Saya paham pentingnya versi shared library dan dependensi saat upgrade.
- [ ] Saya tahu LFS tidak menyertakan package manager.
- [ ] Saya membaca bagian 8.2 sebelum memutuskan cara mencatat paket.
