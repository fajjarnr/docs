# Simbol debug, stripping, dan pembersihan

Setelah semua paket bab 8 terpasang, sistem masih menyimpan simbol debug dan sisa build. Bagian akhir bab 8 menjelaskan cara mengurangi ukuran sistem dan membersihkan file yang tidak lagi dibutuhkan.

## Simbol debug

Program yang dikompilasi dengan opsi default GCC biasanya membawa simbol debug. Simbol ini menyimpan nama fungsi dan variabel untuk debugger. Ukurannya besar; dua contoh dari buku:

- Biner `bash` dengan simbol debug sekitar 1200 KB, tanpa simbol sekitar 480 KB (sekitar 60% lebih kecil).
- File Glibc dan GCC di `/lib` dan `/usr/lib` dengan simbol sekitar 87 MB, tanpa simbol sekitar 16 MB (sekitar 82% lebih kecil).

Stripping bersifat opsional. Jika Anda tidak berencana melakukan debugging sistem, stripping dapat menghemat sekitar 2 GB ruang disk. Jika Anda ingin bisa men-debug kernel atau program sistem, lewati langkah ini atau simpan simbol debug terpisah.

## Perbedaan `--strip-unneeded` dan `--strip-debug`

- `--strip-debug` hanya menghapus simbol debug.
- `--strip-unneeded` menghapus simbol debug sekaligus entri symbol table yang tidak dibutuhkan linker atau dynamic linker.

Perbedaannya kadang kecil untuk library tertentu, tetapi `--strip-unneeded` menghapus lebih banyak data yang tidak diperlukan saat runtime. Buku memakai `--strip-unneeded` untuk sebagian besar biner dan library.

Stripping menimpa file di tempat. Jika file yang sama sedang dipakai proses yang berjalan, proses bisa crash atau file rusak. Karena itu buku menyalin library/biner tertentu ke `/tmp`, menjalankan `strip` di salinan, lalu memasang kembali salinan hasil strip dengan `install`.

## Library yang harus disimpan

Buku menyimpan beberapa library penting tanpa di-strip langsung, termasuk:

- `ld-linux-x86-64.so.2` atau loader sesuai arsitektur.
- `libc.so.6`.
- `libthread_db.so.1`.
- `libquadmath.so.0.0.0`.
- `libstdc++.so.6.0.34`.
- `libitm.so.1.0.0`.
- `libatomic.so.1.2.0`.

Nama file library bisa berbeda jika versi paket berbeda dari buku. Jika Anda mengganti versi paket, sesuaikan daftar `save_usrlib` di skrip buku.

Struktur skrip buku secara garis besar:

```bash
save_usrlib="$(cd /usr/lib; ls ld-linux*[^g])
             libc.so.6
             libthread_db.so.1
             libquadmath.so.0.0.0
             libstdc++.so.6.0.34
             libitm.so.1.0.0
             libatomic.so.1.2.0"

cd /usr/lib
for LIB in $save_usrlib; do
  objcopy --only-keep-debug "$LIB" "$LIB.debug"
  cp "$LIB" "/tmp/$LIB"
  strip --strip-unneeded "/tmp/$LIB"
  install -vm755 "/tmp/$LIB" "/usr/lib/$LIB"
done
```

Untuk library dan biner lain, buku memakai `find` dan memeriksa setiap file dengan `file` sebelum menjalankan `strip`. Jangan men-strip file non-ELF, skrip, atau file di `/boot`. Simpan `*.debug` di lokasi yang ditentukan buku jika Anda ingin simbol debug tetap tersedia.

Stripping yang salah bisa membuat sistem tidak bisa boot. Buat backup atau snapshot VM sebelum menjalankannya.

## Pembersihan akhir

Setelah stripping, bersihkan sisa build dan file sementara:

```bash
rm -rf /tmp/{*,.*}
find /usr/lib /usr/libexec -name \*.la -delete
find /usr -depth -name "$(uname -m)-lfs-linux-gnu"* | xargs rm -rf
userdel -r tester
```

Penjelasan:

- `/tmp` dibersihkan dari file sementara build dan hasil strip.
- File `.la` libtool dihapus; library LFS tidak memakainya dan file ini bisa mengganggu build BLFS.
- File compiler temporary berprefix `x86_64-lfs-linux-gnu` dihapus. Compiler final sudah ada di `/usr/bin/gcc`.
- User `tester` dihapus beserta home directory-nya.

Periksa apakah masih ada file `.lfs` atau sisa temporary lain:

```bash
find /usr -name "*-lfs-linux-gnu*"
```

Tidak perlu ada output. Jika masih ada, hapus sesuai daftar buku.

## Pemeriksaan sebelum bab 9

Sistem sekarang sudah lengkap sebagai base system. Sebelum masuk bab 9:

1. Pastikan berada di chroot.
2. Cek ruang disk.
3. Pastikan `gcc`, `bash`, `make`, dan `man` berjalan.
4. Pertimbangkan backup atau snapshot.

```bash
df -h /
gcc --version
make --version
ls /sbin/init
```

## Ringkasan

Stripping mengurangi ukuran sistem secara signifikan, tetapi harus dilakukan hati-hati dengan menyalin file ke `/tmp` sebelum di-strip dan memasangnya kembali. Pembersihan akhir menghapus file `.la`, compiler temporary, `/tmp`, dan user `tester`. Setelah tahap ini, sistem siap dikonfigurasi untuk boot.

Daftar periksa singkat:

- [ ] Backup atau snapshot tersedia sebelum stripping.
- [ ] Library penting dan loader disimpan dengan benar.
- [ ] File `.debug` tersimpan bila diperlukan untuk debugging.
- [ ] File `.la`, compiler temporary, isi `/tmp`, dan user `tester` sudah dihapus.
- [ ] `gcc`, `make`, `bash`, `man`, dan `/sbin/init` berfungsi.
