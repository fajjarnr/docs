# Pola kompilasi silang dan pemeriksaan akhir bab 6

Sebelum masuk chroot, ada baiknya memeriksa pola yang sama pada semua paket bab 5 dan 6. Kesalahan kecil seperti direktori build yang kotor, opsi yang terlewat, atau environment yang salah bisa membuat paket berikutnya gagal dengan pesan yang membingungkan.

## Alur kerja setiap paket

Buku memakai siklus yang konsisten:

```bash
cd "$LFS/sources"
tar -xf <arsip-sumber>
cd <direktori-hasil-ekstrak>

# Ikuti instruksi halaman paket:
# ./configure ... ; make ; make DESTDIR="$LFS" install

cd "$LFS/sources"
rm -rf <direktori-hasil-ekstrak>
```

Beberapa catatan:

- Jangan memakai `cp -R` untuk menyalin source tree. Timestamp ikut berubah dan build bisa gagal.
- Jangan mengekstrak ulang di atas direktori yang sudah terisi. Hapus atau gunakan direktori bersih.
- Jangan menghapus isi `$LFS/sources` secara keseluruhan. Hanya hapus direktori hasil ekstrak.
- Bila paket meminta patch, terapkan patch dari `$LFS/sources` sesuai urutan di halaman paket.

## Environment yang harus aktif

Di setiap shell `lfs`, pastikan:

```bash
echo "$LFS"
echo "$LFS_TGT"
echo "$PATH"
which gcc
```

- `$LFS` harus `/mnt/lfs` atau mount point pilihan Anda.
- `$LFS_TGT` harus `<arsitektur>-lfs-linux-gnu`.
- `$LFS/tools/bin` harus muncul sebelum `/usr/bin` di `PATH`.
- `which gcc` harus menunjuk ke tool cross yang baru, bukan `/usr/bin/gcc`.

Jika Anda membuka terminal baru atau berpindah user, masuk lagi dengan `su - lfs`.

## Peran `DESTDIR`

`make DESTDIR=$LFS install` menambahkan prefix `$LFS` pada path instalasi. Paket yang dikonfigurasi dengan `--prefix=/usr` akan terpasang ke `$LFS/usr`, bukan `/usr` host.

Di bab 5, program inti dipasang ke `$LFS/tools`, sedangkan Glibc dan header dipasang ke lokasi final lewat `DESTDIR`. Di bab 6, semua utilitas cross-compiled dipasang ke `$LFS/usr` lewat `DESTDIR`.

Jangan menjalankan `make install` tanpa `DESTDIR` di bab 5 dan 6. Itu bisa menimpa sistem host.

## Kapan patch dan opsi khusus diperlukan

Beberapa paket memiliki langkah tambahan:

- Patch wajib seperti Coreutils, Expect, Glibc, Kbd, Bzip2, dan SysVinit.
- `sed` untuk menyesuaikan Makefile atau path `lib64`.
- Perintah `mv` atau `ln` setelah instalasi, misalnya memindahkan `chroot` ke `/usr/sbin` atau membuat symlink `sh` dan `cc`.
- Opsi khusus seperti `--without-bash-malloc` atau `--disable-nls`.

Jangan menganggap semua paket identik. Setiap halaman paket harus dibaca sampai selesai.

## Pemeriksaan setelah bab 6 selesai

Sebelum bab 7, lakukan pemeriksaan ringan sebagai user `lfs`:

```bash
ls -la "$LFS/usr/bin" | head
ls -la "$LFS/usr/lib" | head
ls -la "$LFS/tools/bin" | head
du -sh "$LFS/tools" "$LFS/usr"
```

Yang diharapkan:

- `$LFS/usr/bin` berisi utilitas hasil cross-compile like `bash`, `ls`, `sed`, `tar`.
- `$LFS/usr/lib` berisi library seperti `libc.so.6`, `libstdc++.so`, dan library pendukung.
- `$LFS/tools/bin` berisi compiler cross sementara.
- `$LFS/sources` masih menyimpan arsip yang dibutuhkan bab 7 dan 8.

Jangan mencoba menjalankan `$LFS/usr/bin/bash` dari host. Program itu dirancang untuk berjalan dengan root filesystem target di dalam chroot.

## Troubleshooting singkat

| Gejala | Pemeriksaan |
| --- | --- |
| `command not found` untuk tool cross | Periksa `PATH` dan `su - lfs` |
| Salah host compiler terpakai | `which gcc`, pastikan `$LFS/tools/bin` di depan |
| File terpasang ke `/usr` host | Periksa `DESTDIR=$LFS` dan prefix |
| Build gagal di tengah | Baca error pertama di log, ekstrak ulang ke direktori bersih |
| Patch gagal | Periksa versi arsip dan nama patch |
| Test suite gagal massal | Jangan jalankan test suite di bab 5 dan 6 |

## Ringkasan

Bab 5 dan 6 adalah rangkaian build yang sangat terstruktur. Dengan disiplin pada direktori bersih, user `lfs`, environment, dan `DESTDIR`, Anda akan mencapai akhir bab 6 dengan toolchain sementara dan utilitas dasar yang siap dipakai di chroot. Bab berikutnya mengubah kepemilikan file dan masuk ke lingkungan terisolasi.

Daftar periksa singkat:

- [ ] Semua paket bab 5 dan 6 selesai tanpa error.
- [ ] `$LFS/usr/bin`, `$LFS/usr/lib`, dan `$LFS/tools/bin` berisi file yang diharapkan.
- [ ] Tidak ada paket yang terpasang ke `/usr` host.
- [ ] `$LFS/sources` siap untuk bab 7 dan 8.
- [ ] Tidak ada test suite yang dijalankan di bab 5 atau 6.
