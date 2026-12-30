# Environment build, SBU, dan test suite

Bab 4 buku LFS menutup persiapan dengan tiga hal: file startup shell untuk user `lfs`, penjelasan satuan waktu SBU, dan panduan test suite. Ketiganya memengaruhi apakah build berjalan dengan toolchain yang benar dan apakah kegagalan bisa dibedakan dari bug paket.

## File startup user `lfs`

Saat login sebagai `lfs`, Bash membaca `.bash_profile`. Buku membuat file itu agar shell login diganti dengan shell bersih yang hanya membawa variabel penting:

```bash
cat > ~/.bash_profile << "EOF"
exec env -i HOME=$HOME TERM=$TERM PS1='\u:\w\$ ' /bin/bash
EOF
```

Perintah `env -i` membersihkan seluruh environment host. Variabel yang tersisa hanya `HOME`, `TERM`, dan `PS1`. Shell baru yang dijalankan adalah non-login shell, sehingga membaca `~/.bashrc`.

Buat `~/.bashrc` dengan isi pokok berikut (sesuaikan `LFS` bila mount point Anda berbeda):

```bash
cat > ~/.bashrc << "EOF"
set +h
umask 022
LFS=/mnt/lfs
LC_ALL=POSIX
LFS_TGT=$(uname -m)-lfs-linux-gnu
PATH=/usr/bin
if [ ! -L /bin ]; then PATH=/bin:$PATH; fi
PATH=$LFS/tools/bin:$PATH
CONFIG_SITE=$LFS/usr/share/config.site
export LFS LC_ALL LFS_TGT PATH CONFIG_SITE
EOF
```

Arti setiap pengaturan:

- **`set +h`** mematikan hash pencarian perintah Bash. Tanpa ini, Bash bisa mengingat path lama dari host dan tidak memakai compiler baru di `$LFS/tools/bin`. Mematikan hash memaksa pencarian ulang di `PATH`.
- **`umask 022`** menjaga izin file baru tetap aman dan konsisten.
- **`LFS=/mnt/lfs`** menunjuk mount point target.
- **`LC_ALL=POSIX`** menyeragamkan locale ke POSIX/C agar output dan pengurutan berbasis teks tidak bergantung locale host.
- **`LFS_TGT=$(uname -m)-lfs-linux-gnu`** menjadi target triple untuk cross-toolchain LFS. Nilainya misalnya `x86_64-lfs-linux-gnu`.
- **`PATH=/usr/bin`** menjadi dasar, ditambah `/bin` jika `/bin` bukan symlink, lalu `$LFS/tools/bin` diletakkan paling depan agar compiler dan linker hasil build sendiri dipakai lebih dulu.
- **`CONFIG_SITE=$LFS/usr/share/config.site`** memberi lokasi cache konfigurasi paket bila ada.

Verifikasi environment sebelum melanjutkan:

```bash
echo "$LFS"
echo "$LFS_TGT"
echo "$LC_ALL"
echo "$PATH"
which gcc
gcc --version
```

Jika `which gcc` masih menunjuk ke `/usr/bin/gcc` padahal Anda sudah berada di `$LFS/tools/bin` path, periksa apakah `.bashrc` dimuat. Kesalahan environment seperti ini biasanya baru ketahuan setelah build gagal.

## Standard Build Unit (SBU)

SBU adalah satuan waktu relatif. Satu SBU sama dengan waktu kompilasi **Binutils pass 1** di bab 5 dengan satu core. Semua perkiraan waktu paket lain dibandingkan dengan angka ini.

Contoh:

- Jika Binutils pass 1 butuh 4 menit, paket dengan perkiraan 4,5 SBU butuh sekitar 18 menit di mesin yang sama.
- Angka di bab 8 umumnya dihitung memakai `-j4` dan sudah termasuk waktu test suite, kecuali disebut lain.
- SBU tidak akurat sempurna karena versi GCC host, manajemen daya CPU, dan beban sistem memengaruhi hasil.

Pada beberapa laptop atau server, profil daya host bisa diatur ke performa maksimum untuk mengurangi variasi. Selain itu, saat mengukur atau membandingkan waktu, hindari menjalankan proses berat lain di host.

## Kapan test suite dijalankan

Buku LFS menyarankan menjalankan test suite untuk memeriksa apakah paket terkompilasi dengan benar.

- **Bab 5 dan 6:** jangan jalankan test suite. Program uji dikompilasi dengan cross-compiler dan kemungkinan tidak bisa berjalan di host.
- **Binutils, GCC, dan Glibc di bab 8:** test suite sangat penting karena perannya inti. Waktu ujinya bisa lama, tetapi sangat disarankan.
- **Paket lain:** ikuti perintah `make check` di halaman paket bila ada.

Kegagalan test suite tidak otomatis berarti build rusak. Beberapa paket memang memiliki kegagalan yang diketahui. Situs build logs LFS 12.4 menyimpan log resmi yang bisa dibandingkan. Jika jumlah atau jenis kegagalan berbeda jauh, periksa log detail dan lingkungan PTY host.

Masalah umum: test suite Binutils dan GCC gagal massal karena host kehabisan pseudo terminal (PTY). Pastikan `devpts` ter-mount dengan benar di `/dev/pts`.

## Ringkasan perintah kompilasi umum

Bagian General Compilation Instructions merangkum pola kerja setiap paket:

1. Semua sumber dan patch ada di `$LFS/sources`.
2. Masuk ke `$LFS/sources` dan ekstrak arsip memakai `tar`. Jangan memakai `cp -R` untuk menyalin source tree, karena timestamp bisa berubah dan build bergantung padanya.
3. Masuk ke direktori hasil ekstrak, ikuti halaman paket, lalu kembali ke direktori sumber.
4. Hapus direktori hasil ekstrak setelah paket selesai, kecuali buku meminta lain.
5. Di bab 5 dan 6, lakukan semuanya sebagai user `lfs`.
6. Periksa `echo $LFS` sebelum mulai. Jangan mencampur edisi buku.

Peringatan compiler seperti `deprecated` atau `warning` umum muncul dan biasanya aman diabaikan. Yang penting adalah error sungguhan, perintah yang gagal, atau patch yang gagal diterapkan.

## Ringkasan

Environment yang bersih memastikan compiler, linker, dan path yang dipakai adalah hasil build LFS, bukan milik host. SBU hanya perkiraan waktu, bukan patokan ketat. Test suite adalah pemeriksaan kesehatan paket, terutama untuk toolchain. Pola kerja paket selalu sama: ekstrak, build di direktori bersih, pasang, lalu bersihkan.

Daftar periksa singkat:

- [ ] `~/.bash_profile` dan `~/.bashrc` untuk `lfs` sudah dibuat sesuai bab 4.4.
- [ ] `PATH` menempatkan `$LFS/tools/bin` sebelum `/usr/bin`.
- [ ] `$LFS_TGT` dan `LC_ALL=POSIX` sudah ter-export.
- [ ] Saya tahu kapan test suite perlu dijalankan dan ke mana harus membandingkan kegagalannya.
- [ ] Saya selalu mengekstrak paket dengan `tar` di direktori bersih dan menghapusnya setelah selesai.
- [ ] Saya tidak menjalankan perintah bab 5 dan 6 sebagai root.
