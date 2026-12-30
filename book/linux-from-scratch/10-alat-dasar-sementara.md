# Cross-compiling temporary tools dasar

Bab 6 buku LFS mengompilasi utilitas dasar memakai cross-toolchain hasil bab 5. Utilitas ini dipasang ke lokasi final di `$LFS/usr`, tetapi belum bisa dipakai untuk bekerja sampai Anda masuk ke chroot. Meski begitu, library yang dihasilkan sudah dipakai saat menautkan paket berikutnya.

## Paket gelombang pertama

Bagian awal bab 6 mencakup:

- M4 1.4.20
- Ncurses 6.5-20250809
- Bash 5.3
- Coreutils 9.7
- Diffutils 3.12
- File 5.46
- Findutils 4.10.0
- Gawk 5.3.2
- Grep 3.12
- Gzip 1.14

Semua dibangun sebagai user `lfs` dengan environment bab 4. Jangan menjalankan test suite di tahap ini.

## Pola build

Hampir semua paket mengikuti pola yang sama:

```bash
# Contoh pola umum, bukan untuk menggantikan halaman paket
./configure --prefix=/usr   \
            --host="$LFS_TGT" \
            --build="$(build-aux/config.guess)"
make
make DESTDIR="$LFS" install
```

Perhatikan bahwa `$LFS_TGT` dipakai sebagai `--host`, sedangkan mesin build dideteksi dengan `config.guess` milik paket. Hasil instalasi masuk ke `$LFS/usr`, bukan `/usr` host, berkat `DESTDIR`.

## Contoh: M4 dan Bash

M4 adalah makro prosesor yang dibutuhkan banyak `configure`. Contoh konfigurasi M4:

```bash
./configure --prefix=/usr   \
            --host="$LFS_TGT" \
            --build="$(build-aux/config.guess)"
make
make DESTDIR="$LFS" install
```

Bash memakai opsi tambahan:

```bash
./configure --prefix=/usr                      \
            --build="$(sh support/config.guess)" \
            --host="$LFS_TGT"                    \
            --without-bash-malloc
make
make DESTDIR="$LFS" install

ln -sv bash "$LFS/bin/sh"
```

Arti opsi khusus Bash:

- `--without-bash-malloc` memakai alokator memori sistem daripada alokator internal Bash. Ini menghindari masalah pada build sistem baru.
- Symlink `$LFS/bin/sh` ke `bash` menyediakan shell POSIX yang dibutuhkan skrip build.

## Contoh: Ncurses dan Coreutils

Ncurses membangun library terminal. Konfigurasinya mematikan beberapa format library yang tidak diperlukan:

```bash
./configure --prefix=/usr                \
            --host="$LFS_TGT"              \
            --build="$(./config.guess)"    \
            --without-normal               \
            --without-debug                \
            --without-ada                  \
            --enable-widec                 \
            --disable-stripping
```

Coreutils menyediakan utilitas dasar seperti `ls`, `cp`, `mv`, dan `cat`. Buku meminta dua program tambahan diaktifkan:

```bash
./configure --prefix=/usr                     \
            --host="$LFS_TGT"                  \
            --build="$(build-aux/config.guess)" \
            --enable-install-program=hostname  \
            --enable-no-install-program=kill,uptime
```

Setelah instalasi, buku memindahkan `chroot` ke `/usr/sbin` dan menyesuaikan halaman manualnya karena beberapa program menyimpan path lokasi tertentu. Ikuti langkah tersebut persis seperti di halaman paket.

## Yang perlu diperhatikan

- **Jangan pakai hasilnya dulu.** Program di `$LFS/usr/bin` belum dijalankan langsung. Tugas harian masih memakai utilitas host.
- **Jangan lewati paket.** Urutan paket saling membutuhkan. Misalnya Bash membutuhkan Ncurses, dan paket berikutnya membutuhkan Bash atau Coreutils.
- **Perhatikan opsi khusus.** Beberapa paket memakai `sed` untuk menyesuaikan Makefile, atau mengatur path manual. Jangan hanya menyalin pola umum.
- **Ekstrak ke direktori bersih.** Setelah paket selesai, kembali ke `$LFS/sources` dan hapus direktori sumber yang sudah diekstrak.
- **Jangan jalankan sebagai root.** Tetap di shell `lfs`.

## Ringkasan

Gelombang pertama bab 6 membangun tool dasar yang nantinya membuat chroot bisa bekerja: pemroses makro, library terminal, shell, utilitas file, dan alat teks. Semuanya di-cross-compile untuk target LFS dan dipasang ke `$LFS/usr` dengan `DESTDIR`. Setelah kelompok ini selesai, lanjutkan dengan alat build dan pass kedua Binutils serta GCC.

Daftar periksa singkat:

- [ ] Semua paket gelombang pertama selesai dibangun sebagai user `lfs`.
- [ ] Instalasi memakai `DESTDIR=$LFS` dan masuk ke `$LFS/usr`.
- [ ] Symlink `$LFS/bin/sh` menunjuk ke Bash.
- [ ] Saya tidak menjalankan test suite atau memakai utilitas target di host.
- [ ] Direktori sumber sementara sudah dibersihkan setelah setiap paket.
