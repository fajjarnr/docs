# Paket inti dan filesystem hierarchy

Dengan toolchain final yang sudah berfungsi, tahap berikutnya adalah membangun paket inti yang membentuk userland. Setelah tahap ini, sistem sudah punya shell, utilitas dasar, dan struktur direktori yang benar. Paket-paket ini dikompilasi di dalam chroot memakai toolchain yang baru dibangun, bukan toolchain host.

## Paket inti: apa yang masuk

Buku LFS membagi paket menjadi beberapa kelompok besar. Rincian daftar dan urutannya ada di buku resmi, tetapi gambaran kelompoknya penting agar Anda memahami mengapa tiap paket ada.

- **Shell dan utilitas dasar**: `bash` sebagai shell, `coreutils` untuk `ls`, `cp`, `mv`, `cat`, `chmod`, dan lainnya, serta `util-linux` untuk tools seperti `mount`, `blkid`, `fdisk`, dan `login`.
- **Teks dan pemrosesan**: `sed`, `grep`, `gawk`, `diffutils`, `findutils`, dan `patch`. Banyak skrip build bergantung pada tools ini.
- **Arsip dan kompresi**: `tar`, `gzip`, `bzip2`, `xz`, dan `zstd` jika dipakai buku Anda.
- **Build dan runtime**: `make`, `pkgconf` atau `pkg-config`, `perl`, `python` bila diperlukan, dan `m4`.
- **Sistem dan administrasi**: `procps` untuk `ps`/`top`, `psmisc`, `e2fsprogs`, `shadow` untuk manajemen password, `iana-etc`, serta `tzdata`.
- **Dokumentasi dan locale**: `man-pages`, `man-db`, `gettext`, dan paket locale yang dipilih.

Paket-paket awal bersifat saling tergantung. `bash` butuh glibc dan readline; beberapa tools butuh `grep` atau `sed` yang sudah terpasang; skrip instalasi sering memanggil `make`, `install`, dan `cp`. Karena itu, setelah setiap tahap, pastikan paket yang baru dipasang benar-benar bisa dijalankan.

## Filesystem Hierarchy Standard

LFS mengikuti Filesystem Hierarchy Standard (FHS) agar sistem konsisten dan tools bisa menemukan file di lokasi yang diharapkan. Pemahaman direktori utama:

- `/` adalah akar sistem.
- `/usr` berisi hampir seluruh userland: biner, library, header, dan data baca-saja. `/usr/bin`, `/usr/lib`, `/usr/share`, `/usr/include` adalah lokasi utama.
- `/etc` berisi konfigurasi spesifik host, seperti `/etc/passwd`, `/etc/fstab`, `/etc/profile`, dan konfigurasi jaringan.
- `/var` berisi data yang berubah: log di `/var/log`, cache, dan antrean.
- `/tmp` untuk file sementara, `/run` untuk data runtime.
- `/home` untuk direktori pengguna, `/root` untuk home root.
- `/dev`, `/proc`, `/sys` adalah virtual filesystem yang disediakan kernel.
- `/boot` berisi kernel dan file bootloader.
- `/opt`, `/srv`, `/mnt`, `/media` untuk paket opsional, layanan, serta mount point sementara.

Sistem modern yang mengikuti LFS sering menyatukan `/bin`, `/sbin`, dan `/lib` ke dalam `/usr` melalui symlink:

```bash
ln -sv usr/bin /bin
ln -sv usr/sbin /sbin
ln -sv usr/lib /lib
```

Perhatikan bahwa urutan pembuatan symlink ini dapat memengaruhi langkah build. Jangan membuat symlink sebelum direktori `/usr` final siap, karena tools yang mencari file di `/bin` harus menemukannya lewat symlink tersebut. Buku LFS menjelaskan titik waktu yang tepat untuk langkah ini.

## Konfigurasi dasar

Setelah paket inti terpasang, sistem membutuhkan file konfigurasi minimal sebelum bisa boot dan login:

- `/etc/passwd`, `/etc/group`, `/etc/shadow` untuk akun pengguna, termasuk `root` dan pengguna biasa.
- `/etc/hostname` dan `/etc/hosts` untuk identitas host.
- `/etc/fstab` untuk daftar filesystem yang di-mount saat boot.
- `/etc/profile` dan `/etc/bash.bashrc` atau `/etc/bashrc` untuk environment login.
- `/etc/ld.so.conf` dan cache dinamis untuk pencarian library non-standar.
- Konfigurasi locale dan timezone bila perlu.

Berikut contoh potongan `/etc/fstab` yang perlu disesuaikan dengan partisi nyata:

```ini
# <filesystem>  <mount point>  <type>  <options>         <dump> <pass>
/dev/<partisi-root>  /          ext4    defaults            1      1
/dev/<partisi-boot>  /boot      ext4    defaults            1      2
tmpfs                /tmp       tmpfs   defaults,nosuid     0      0
```

Verifikasi file akun dengan `getent passwd root` dan pastikan shell `root` menunjuk ke `/bin/bash`. Jangan menyalin isi `/etc/shadow` dari host.

## Mengapa urutan build penting

Urutan paket dalam buku LFS bukan kebetulan. Beberapa alasan:

1. **Dependensi biner.** Program yang dikompilasi butuh library dan header dari paket yang harus sudah terpasang lebih dulu.
2. **Skrip build.** Skrip `configure` dan `make install` memanggil utilitas dasar seperti `sed`, `grep`, dan `install`. Jika belum ada, build gagal di tengah.
3. **Toolchain.** Paket sesudah toolchain final harus memakai `/usr/bin/gcc`, bukan `$LFS/tools/bin/gcc`. Pastikan `PATH` sudah benar.
4. **Symlink usr.** Langkah penggabungan `/bin` ke `/usr/bin` ditempatkan pada titik ketika struktur sudah siap.

Jika Anda melompati atau menukar urutan paket, error bisa terlihat tidak berhubungan, misalnya `command not found` untuk tools standar atau gagal menautkan library.

## Troubleshooting build

Saat build gagal, jangan langsung mengubah opsi konfigurasi secara acak. Ikuti alur diagnosis berikut:

1. **Baca error pertama**, bukan baris terakhir. Output panjang sering berakhir dengan ringkasan `make: *** [Makefile:...] Error 1` yang menyembunyikan penyebab.
2. **Simpan log.** Jalankan build dengan `2>&1 | tee build.log`, lalu cari baris pertama yang mengandung `error:` atau `Error`.
3. **Periksa PATH dan toolchain.** `which gcc`, `which ld`, dan `echo "$PATH"` harus menunjukkan direktori yang tepat.
4. **Cek dependensi.** Pastikan paket prasyarat sudah terpasang dan versinya sesuai buku.
5. **Bersihkan direktori build.** Jika build sebelumnya setengah jalan, ekstrak ulang arsip ke direktori bersih sebelum mencoba lagi.
6. **Periksa disk dan memori.** Build paralel bisa kehabisan RAM. Kurangi jumlah job, misalnya `make -j2`.

```bash
# membangun ulang dari direktori bersih
rm -rf build/<nama-paket>
mkdir -p build/<nama-paket>
tar -xf "$LFS/sources/<arsip-sumber>" -C build/<nama-paket> --strip-components=1
cd build/<nama-paket>
```

Jangan menghapus direktori di luar direktori kerja Anda. Jika sebuah paket gagal karena patch tidak cocok, periksa kembali versi arsip dan patch terhadap buku yang dipakai.

## Ringkasan

Paket inti membentuk userland yang membuat sistem bisa dipakai dan di-boot. Ikuti FHS untuk lokasi file, siapkan konfigurasi minimum, dan hormati urutan build. Ketika gagal, baca log dengan tenang dan perbaiki penyebabnya, bukan gejalanya.

Daftar periksa singkat:

- [ ] Paket inti dipasang dalam urutan buku dan memakai toolchain final.
- [ ] Struktur `/usr` dan symlink kompatibilitas FHS sesuai.
- [ ] File konfigurasi dasar sudah dibuat dan diverifikasi.
- [ ] Log build tersimpan dan direktori build dibersihkan setelah selesai.
