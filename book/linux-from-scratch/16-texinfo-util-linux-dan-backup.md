# Texinfo, Util-linux, dan backup sistem sementara

Bab 7 ditutup dengan Texinfo, Util-linux, pembersihan toolchain sementara, dan opsional backup. Setelah tahap ini, sistem berisi toolchain lengkap dan siap membangun paket-paket final bab 8.

## Texinfo 7.2

Texinfo menyediakan `makeinfo` dan alat dokumentasi lain yang dipakai banyak skrip build.

```bash
./configure --prefix=/usr
make
make install
```

Paket ini kecil dan buildnya cepat. Versi lengkapnya dibangun lagi di bab 8.

## Util-linux 2.41.1

Util-linux menyediakan utilitas seperti `mount`, `blkid`, `fdisk`, `login`, dan banyak lagi. Beberapa komponennya membutuhkan PAM, Python, atau package lain yang belum ada, jadi opsi tertentu dimatikan untuk sementara.

Buat direktori untuk file `adjtime` sesuai FHS:

```bash
mkdir -pv /var/lib/hwclock
```

Lalu konfigurasi:

```bash
./configure --libdir=/usr/lib     \
            --runstatedir=/run    \
            --disable-chfn-chsh   \
            --disable-login       \
            --disable-nologin     \
            --disable-su          \
            --disable-setpriv     \
            --disable-runuser     \
            --disable-pylibmount  \
            --disable-static      \
            --disable-liblastlog2 \
            --without-python      \
            ADJTIME_PATH=/var/lib/hwclock/adjtime \
            --docdir=/usr/share/doc/util-linux-2.41.1
make
make install
```

Opsi penting:

- `--libdir=/usr/lib` membuat symlink `.so` mengarah langsung ke file library di direktori yang sama.
- `--runstatedir=/run` menempatkan socket runtime di `/run`.
- `--disable-*` mencegah peringatan atau build komponen yang membutuhkan paket di luar LFS.
- `ADJTIME_PATH=/var/lib/hwclock/adjtime` menyimpan data jam perangkat keras di lokasi FHS.
- `--without-python` tidak membangun binding Python yang belum dibutuhkan.

## Membersihkan sistem sementara

Setelah util-linux selesai, lakukan pembersihan di dalam chroot.

Hapus dokumentasi sementara agar tidak terbawa ke sistem final dan menghemat ruang:

```bash
rm -rf /usr/share/{info,man,doc}/*
```

Hapus file libtool `.la` yang dapat mengganggu build BLFS nanti:

```bash
find /usr/{lib,libexec} -name \*.la -delete
```

Hapus toolchain sementara `/tools` yang sudah tidak dibutuhkan:

```bash
rm -rf /tools
```

Periksa ruang disk:

```bash
df -h /
du -sh /usr
```

`/tools` berukuran sekitar 1 GB. Menghapusnya di awal membuat ruang untuk paket-paket bab 8.

## Backup opsional sistem sementara

Sebelum mulai bab 8, buku menyarankan backup karena tahap ini sudah stabil dan melewatkan ulang bab 5-7 akan memakan waktu lama. Backup dilakukan di luar chroot, karena arsip harus disimpan di luar `$LFS`.

Pertama keluar dari chroot:

```bash
exit
```

Sebagai root di host, pastikan `$LFS` diset, lalu lepas virtual filesystem:

```bash
mountpoint -q "$LFS/dev/shm" && umount "$LFS/dev/shm"
umount "$LFS/dev/pts"
umount "$LFS"/{sys,proc,run,dev}
```

Pastikan ada ruang disk minimal sekitar 1 GB di lokasi penyimpanan arsip. Buat arsip terkompresi:

```bash
cd "$LFS"
tar -cJpf "$HOME/lfs-temp-tools-12.4.tar.xz" .
```

Proses kompresi bisa memakan waktu lebih dari sepuluh menit. Jika Anda melanjutkan ke bab 8, mount ulang virtual filesystem dan masuk kembali ke chroot setelah backup selesai.

Untuk restore, lakukan dari host dengan sistem target yang sudah di-mount kosong, ekstrak arsip ke `$LFS` sebagai root. Buku menjelaskan langkah restore lengkap di bagian 7.13.3.

Backup ini tidak wajib, tetapi sangat berguna bila build bab 8 gagal parah. Snapshot VM juga memberi perlindungan yang sama.

## Ringkasan

Texinfo dan Util-linux melengkapi perkakas di dalam chroot. Setelah keduanya selesai, buang dokumentasi sementara, file `.la`, dan direktori `/tools`, lalu pertimbangkan backup. Bab 8 dimulai dari sistem bersih dengan perkakas lengkap dan tanpa cross-toolchain sementara.

Daftar periksa singkat:

- [ ] Texinfo 7.2 dan Util-linux 2.41.1 selesai dibangun dan terpasang.
- [ ] `/var/lib/hwclock` sudah dibuat.
- [ ] Dokumentasi sementara dan file `.la` sudah dihapus.
- [ ] `/tools` sudah dihapus atau dipastikan tidak ada.
- [ ] Backup sistem sementara tersimpan di luar `$LFS` bila diinginkan.
- [ ] Jika keluar chroot, virtual filesystem sudah di-mount ulang dan saya siap masuk kembali.
