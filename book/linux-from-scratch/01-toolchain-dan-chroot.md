# Toolchain sementara dan chroot

Setelah lingkungan build siap, langkah berikutnya adalah membangun toolchain sementara. Toolchain ini adalah compiler, linker, dan library C yang dipakai untuk mengompilasi seluruh paket inti sistem final. Tujuannya agar sistem yang Anda bangun tidak bergantung pada compiler atau glibc dari host.

## Mengapa perlu toolchain sementara

Host memiliki kompilator dan library sendiri, tetapi sistem target harus mandiri. Jika Anda mengompilasi paket final langsung dengan toolchain host, hasilnya bisa tertaut ke path, header, atau versi library host yang tidak ada di sistem target. Gejalanya baru terlihat saat boot atau saat sistem target menjalankan biner tertentu.

Solusinya membangun toolchain minimal di `$LFS/tools`, lalu memakainya untuk membangun toolchain kedua yang dipasang ke lokasi final di `$LFS/usr`. Setelah itu, toolchain sementara dimungkinkan untuk dilepas, dan paket selanjutnya dikompilasi memakai toolchain final yang berada di dalam `$LFS`.

Komponen kunci yang dibangun berulang adalah:

- **Binutils**: linker (`ld`), assembler (`as`), arsip (`ar`), dan utilitas objek lain.
- **GCC**: kompiler C dan C++. Tahap awal cukup dengan dukungan dasar, tahap akhir mengaktifkan fitur yang dibutuhkan sistem final seperti dukungan bahasa dan thread.
- **Glibc**: library C standar dan loader dinamis (`ld-linux`). Ini komponen paling sensitif karena menentukan antarmuka sistem ke kernel.
- **Linux API headers**: header yang diekspor kernel agar glibc dan program bisa memakai syscall.

## Konsep pass 1 dan pass 2

Buku LFS membagi build toolchain menjadi beberapa tahap yang sering disebut pass 1 dan pass 2. Konsepnya bukan sekadar mengulang perintah yang sama.

Pada pass pertama, binutils dan GCC dibangun memakai toolchain host, lalu dipasang ke `$LFS/tools`. Konfigurasi sengaja dibatasi agar tidak mencari header atau library host di lokasi yang salah. GCC tahap ini biasanya dibangun tanpa dukungan bahasa yang belum diperlukan dan tanpa shared library C++ untuk mengurangi ketergantungan.

Setelah glibc sementara terpasang di `$LFS/tools`, GCC dibangun ulang. Pass kedua ini penting: GCC dikompilasi ulang dengan memakai library C yang baru saja dibangun, bukan glibc host. Dengan begitu kompilator di `$LFS/tools` sudah sepenuhnya memakai toolchain hasil sendiri. Hasil tahap kedua dipakai untuk membangun binutils, glibc, dan GCC final yang dipasang ke `$LFS/usr`.

Detail urutan, opsi `--target`, `--prefix`, dan patch untuk setiap tahap berbeda antar versi buku. Ikuti buku LFS resmi untuk perintah persisnya. Jangan mengira semua komponen dibangun dengan opsi yang sama; setiap tahap punya alasan konfigurasi sendiri.

## Mengatur environment

Agar shell `lfs` selalu memakai toolchain sementara dan tidak menimpa konfigurasi host, atur environment sebelum mulai. Variabel kunci antara lain:

```bash
export LFS=/mnt/lfs
export LC_ALL=POSIX
export PATH="$LFS/tools/bin:/usr/bin:/bin"
```

Beberapa konfigurasi, misalnya `CONFIG_SITE` atau variabel GCC, diatur oleh buku tergantung skema. Pastikan `PATH` menempatkan `$LFS/tools/bin` di depan `/usr/bin` agar `gcc` dan `ld` yang terpanggil adalah versi tools, bukan host. Verifikasi:

```bash
which gcc
gcc --version
echo "$PATH"
```

Jika `which gcc` masih menunjuk ke `/usr/bin/gcc`, perbaiki `PATH` sebelum menjalankan langkah build. Kesalahan ini sering terjadi ketika membuka shell baru atau memakai `su` tanpa login shell yang memuat profil.

Gunakan user `lfs` untuk build, bukan root. Buku LFS hanya meminta root untuk langkah yang benar-benar perlu, misalnya membuat node perangkat atau memasang ke lokasi tertentu. Tetap waspada saat berpindah ke root.

## chroot dan virtual filesystem

Setelah toolchain dan paket awal di `/usr` selesai, Anda akan masuk ke lingkungan `chroot` agar semua perintah dijalankan dengan root filesystem `$LFS`. `chroot` mengubah direktori akar yang terlihat oleh proses. Ini penting karena konfigurasi paket mencari header, library, dan data di `/usr` sistem target, bukan host.

Namun, `chroot` saja tidak cukup. Proses di dalam chroot masih membutuhkan akses ke virtual filesystem kernel agar tools dan skrip build berfungsi:

- `/dev`: perangkat seperti `/dev/null`, `/dev/zero`, `/dev/console`, dan pseudo-terminal. Tanpa `/dev/null`, banyak skrip gagal.
- `/proc`: informasi proses dan opsi kernel. Banyak tools membaca `/proc` untuk CPU, memori, dan mount.
- `/sys`: informasi perangkat dan driver. Sebagian tools memerlukan ini untuk mendeteksi perangkat atau fitur.
- `/run` dan `/dev/pts`: dipakai oleh beberapa utilitas dan sesi terminal.

Skenario umum sebelum chroot:

```bash
# PERINGATAN: perintah mount dan chroot harus dijalankan dengan hati-hati sebagai root.
mount --bind /dev "$LFS/dev"
mount -t devpts devpts "$LFS/dev/pts" -o gid=5,mode=620
mount -t proc proc "$LFS/proc"
mount -t sysfs sysfs "$LFS/sys"
mount --bind /run "$LFS/run"
```

Setelah mount siap, masuk dengan:

```bash
chroot "$LFS" /usr/bin/env -i \
  HOME=/root \
  TERM="$TERM" \
  PS1='(lfs chroot) \u:\w\$ ' \
  PATH=/usr/bin:/usr/sbin \
  /bin/bash --login
```

Perhatikan `-i` dan `env` yang membuang environment host agar tidak bocor ke dalam chroot. Di dalam chroot, path `/tools` mungkin masih ada jika Anda memilih menyertakannya, tetapi sistem final harus bisa berjalan tanpanya. Beberapa buku menyarankan bind mount `/tools` di dalam chroot lalu menghapusnya setelah toolchain final siap.

## Jebakan yang sering terjadi

1. **Lupa mount ulang setelah reboot.** Mount `/dev`, `/proc`, `/sys` hilang setelah VM reboot. Periksa dengan `mount | grep "$LFS"` sebelum chroot.
2. **Environment host terbawa.** Membuka shell root lalu `export LFS` dengan PATH yang salah membuat `gcc` host terpakai tanpa disadari.
3. **Membersihkan direktori yang salah.** Jangan menghapus `$LFS/tools` sebelum toolchain final terpasang dan diverifikasi. Ada urutan pelepasan yang dijelaskan buku.
4. **Menjalankan `ldconfig` atau memodifikasi cache host.** Pastikan perintah yang dijalankan di chroot hanya menyentuh `$LFS`.

## Ringkasan

Toolchain sementara adalah fondasi agar sistem target tidak bergantung pada host. Pahami alasan di balik pass 1 dan pass 2, jaga environment tetap bersih, dan siapkan virtual filesystem sebelum masuk chroot. Jika toolchain final sudah terbukti memakai library sendiri, langkah berikutnya adalah membangun paket inti userland.

Daftar periksa singkat:

- [ ] `PATH` menempatkan `$LFS/tools/bin` sebelum `/usr/bin`.
- [ ] `/dev`, `/proc`, `/sys`, dan `/run` ter-mount di `$LFS` sebelum chroot.
- [ ] Environment host tidak bocor ke dalam chroot.
- [ ] Toolchain final diverifikasi sebelum `$LFS/tools` dilepas.
