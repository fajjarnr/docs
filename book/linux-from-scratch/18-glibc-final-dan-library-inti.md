# Glibc final dan library inti

Kelompok paket pertama di bab 8 membangun fondasi userland final: data sistem, Glibc, library kompresi, file, readline, dan alat build. Setelah kelompok ini selesai, sistem memiliki library C final dan perkakas dasar untuk paket berikutnya.

## Man-pages dan data Iana

**Man-pages 6.15** memasang halaman manual. Buku menghapus halaman `man3/crypt*` karena API kriptografi lama tidak disediakan. Instalasi memakai:

```bash
make -R GIT=false prefix=/usr install
```

**Iana-Etc 20250807** menyediakan database nama layanan, protokol, dan nomor port. Instalasi menyalin file ke `/etc`:

```bash
cp services protocols /etc
```

File ini dipakai aplikasi jaringan agar nomor layanan seperti `80` bisa dipetakan ke nama `http`.

## Glibc 2.42 final

Glibc final dibangun ulang di chroot dengan fitur lengkap. Langkah penting dari buku:

1. Terapkan patch FHS `glibc-2.42-fhs-1.patch`.
2. Terapkan penyesuaian source untuk mencegah masalah Valgrind di BLFS.
3. Buat direktori build dan file `configparms` berisi `rootsbindir=/usr/sbin`.
4. Konfigurasi:

```bash
echo "rootsbindir=/usr/sbin" > configparms

../configure --prefix=/usr                   \
             --disable-werror                \
             --disable-nscd                  \
             libc_cv_slibdir=/usr/lib        \
             --enable-stack-protector=strong \
             --enable-kernel=5.4

make
```

Opsi penting:

- `--enable-stack-protector=strong` menambah pemeriksaan stack overflow. Glibc mengesampingkan default GCC, jadi opsi ini tetap perlu.
- `--enable-kernel=5.4` membuang workaround untuk kernel lebih lama.
- `--disable-nscd` tidak membangun name service cache daemon yang sudah tidak dipakai.
- `libc_cv_slibdir=/usr/lib` menjaga library tetap di `/usr/lib`, bukan `/usr/lib64`.
- `--disable-werror` mencegah peringatan compiler menggagalkan build dan test suite.

Test suite Glibc dianggap kritis dan tidak boleh dilewati:

```bash
make check
```

Buku mencatat beberapa kegagalan yang diketahui, misalnya `io/tst-lchmod` di chroot atau beberapa test `preadv2` pada kernel host tertentu. Bandingkan jumlah dan nama kegagalan dengan log build resmi LFS 12.4. Setelah itu jalankan `make install`.

### Konfigurasi NSS dan timezone

Setelah Glibc terpasang, buku membuat:

- `/etc/nsswitch.conf` agar pencarian passwd, group, shadow, hosts, dan layanan memakai file lokal dan DNS.
- Data zona waktu dengan `zic` ke `/usr/share/zoneinfo`, termasuk direktori `posix` dan `right`.
- Symlink `/etc/localtime` ke zona waktu yang dipilih, misalnya `Asia/Jakarta`.
- `/etc/ld.so.conf` yang berisi `include /etc/ld.so.conf.d/*.conf`, lalu membuat `/etc/ld.so.conf.d`.
- Menjalankan `ldconfig` untuk memperbarui cache library.

Contoh isi `/etc/nsswitch.conf`:

```ini
# Begin /etc/nsswitch.conf
passwd: files
group: files
shadow: files

hosts: files dns
networks: files

protocols: files
services: files
ethers: files
rpc: files
# End /etc/nsswitch.conf
```

## Library kompresi dan file

Paket-paket berikut menyediakan library yang dibutuhkan banyak program:

- **Zlib 1.3.1,** kompresi deflate/gzip.
- **Bzip2 1.0.8,** kompresi bzip2. Menerapkan patch dokumentasi Bzip2.
- **Xz 5.8.1,** kompresi xz/lzma.
- **Lz4 1.10.0,** kompresi cepat.
- **Zstd 1.5.7,** kompresi zstandard.
- **File 5.46,** mendeteksi tipe file berdasarkan isi.

Setiap paket memiliki opsi `configure` yang mematikan static library dan mengatur lokasi dokumentasi. Ikuti halaman paket.

## Readline, M4, Bc, Flex, Tcl, Expect, DejaGNU, Pkgconf

Kelompok ini menyediakan alat pembantu build dan runtime:

- **Readline 8.3** memberi fitur editing baris perintah, dipakai Bash dan aplikasi lain.
- **M4 1.4.20** adalah makro prosesor untuk `configure`.
- **Bc 7.0.3** adalah kalkulator presisi arbitrer dan alat skrip.
- **Flex 2.6.4** adalah generator lexical analyzer.
- **Tcl 8.6.16** adalah bahasa skrip yang juga dibutuhkan Expect.
- **Expect 5.45.4** menjalankan program interaktif secara otomatis; dipakai test suite beberapa paket. Menerapkan patch GCC 15.
- **DejaGnu 1.6.3** adalah framework test suite GNU, dipakai GCC dan lain-lain.
- **Pkgconf 2.5.1** menggantikan `pkg-config` untuk memberi informasi kompilasi library.

Meskipun tampaknya banyak, paket-paket ini kecil dan dibutuhkan untuk menjalankan test suite serta membangun paket berikutnya. Jangan melewatinya.

## Ringkasan

Kelompok pertama bab 8 memasang data sistem, Glibc final, library kompresi, dan alat build. Test suite Glibc wajib dijalankan, lalu `/etc/nsswitch.conf`, timezone, dan konfigurasi loader dibuat. Setelah kelompok ini selesai, sistem memiliki library C final yang menjadi dasar toolchain dan userland selanjutnya.

Daftar periksa singkat:

- [ ] Man-pages, Iana-Etc, dan Glibc final terpasang.
- [ ] Test suite Glibc dijalankan dan kegagalannya dibandingkan dengan log resmi.
- [ ] `/etc/nsswitch.conf`, `/etc/localtime`, `/etc/ld.so.conf`, dan cache `ldconfig` sudah dibuat.
- [ ] Library kompresi dan File final terpasang.
- [ ] Readline, M4, Bc, Flex, Tcl, Expect, DejaGNU, dan Pkgconf terpasang.
