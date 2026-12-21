# Package tracking dan shared library

Setelah sistem bisa boot, tidak ada lagi buku yang memberi urutan perintah untuk setiap perubahan. LFS tidak menyertakan manajemen paket, jadi Anda perlu cara untuk mencatat file yang terpasang, memahami ketergantungan library, dan merencanakan pembaruan.

## Mencatat file yang terpasang

Tanpa pencatatan, sistem akan berubah menjadi kumpulan file tanpa asal-usul. Ketika memperbarui paket, Anda tidak tahu file mana yang harus diganti atau dihapus. Setidaknya ada dua cara sederhana:

1. **Snapshot filesystem.** Sebelum dan sesudah memasang paket, ambil daftar file.
2. **Log instalasi.** Jalankan `make install` dengan cara yang mencatat setiap file yang dibuat.

Contoh snapshot:

```bash
# sebelum build/install
find /usr /etc /var -xdev -printf '%p\n' | sort > /tmp/files-before.txt
make install
find /usr /etc /var -xdev -printf '%p\n' | sort > /tmp/files-after.txt
diff -u /tmp/files-before.txt /tmp/files-after.txt > /var/log/<nama-paket>.files
```

Perintah ini memindai sistem setiap kali, jadi untuk paket besar atau sering, lebih baik memakai pendekatan yang lebih terarah. Beberapa proyek pendamping LFS, seperti skrip manajemen paket sederhana, memakai database teks di `/var/lib/<nama-db>/` dengan satu file per paket berisi daftar path. Edit database itu saat paket dipasang atau dihapus.

Yang penting, catat juga versi paket dan tanggal build:

```text
nama=contoh-paket
versi=<versi-paket>
dibangun=2026-01-01
files:
/usr/bin/contoh
/usr/lib/libcontoh.so
```

Jangan mengandalkan ingatan atau direktori build. Direktori build sebaiknya dihapus setelah instalasi untuk menghemat ruang, jadi catatan paket adalah sumber utama.

## Shared library dan loader dinamis

Hampir semua program di sistem modern ditautkan secara dinamis ke library bersama seperti `libc.so`. Saat biner dijalankan, kernel memanggil loader dinamis (`ld-linux`), yang mencari library di lokasi standar dan cache.

Hal yang perlu dipahami:

- **Lokasi standar.** `/lib` dan `/usr/lib` (atau varian arsitektur seperti `/usr/lib/<triplet>`) adalah lokasi utama.
- **Cache loader.** `ldconfig` memindai direktori dan memperbarui `/etc/ld.so.cache`. Setelah memasang library baru di lokasi standar, jalankan `ldconfig`.
- **Konfigurasi tambahan.** `/etc/ld.so.conf` dan `/etc/ld.so.conf.d/*.conf` menambahkan direktori pencarian.
- **Variabel runtime.** `LD_LIBRARY_PATH` menambah lokasi pencarian, tetapi penggunaannya untuk sistem produksi perlu hati-hati karena bisa mengubah library yang dipakai biner lain.
- **RPATH/RUNPATH.** Biner dapat menyimpan path pencarian internal. Ini berguna untuk aplikasi mandiri, tetapi bisa membuat biner memakai library lama setelah pembaruan.

Periksa library yang dibutuhkan sebuah biner dengan:

```bash
ldd /usr/bin/<program>
```

`ldd` menunjukkan library yang ditemukan dan path asalnya. Jika muncul `not found`, berarti library belum ada, tidak ada di cache, atau arsitekturnya salah. Untuk biner yang dicurigai tidak ingin menjalankan kode apa pun, ada baiknya memeriksa dengan `readelf -d` atau `objdump -p` untuk melihat dependensi `NEEDED` dan `RPATH`, karena `ldd` pada beberapa implementasi dapat memengaruhi proses loader.

Untuk library yang baru dipasang, perbarui cache:

```bash
ldconfig
ldconfig -p | grep <nama-library>
```

Pastikan `ldconfig` dijalankan di dalam chroot atau sistem target, bukan host. Kesalahan menjalankannya di host bisa mengubah cache library host.

## Mengapa library lama tetap ada

Setelah rebuild paket, file library versi lama sering tertinggal di `/usr/lib`. Jika dibiarkan, biner lain mungkin masih tertaut ke versi lama, dan ruang disk terbuang. Sebaliknya, menghapus versi lama tanpa memeriksa siapa yang memakainya bisa merusak program.

Strategi aman:

1. Setelah memasang versi baru, jalankan `ldconfig`.
2. Cari biner yang masih membutuhkan library lama.
3. Uji program utama yang bergantung pada library itu.
4. Hapus library lama hanya jika tidak ada lagi yang merujuk, atau jika Anda akan membangun ulang semua dependensinya.

Untuk menemukan siapa yang memakai sebuah library, Anda bisa memeriksa output `ldd` pada biner di `/usr/bin` dan `/usr/sbin`, atau memakai `grep` pada `readelf -d` untuk daftar yang lebih luas. Tidak ada database dependensi otomatis kecuali Anda membuatnya.

## Stripping dan simbol debug

Biner hasil kompilasi membawa simbol dan informasi debug yang memperbesar ukuran file. Untuk sistem akhir, banyak yang menjalankan `strip` pada biner dan library di `/usr/bin`, `/usr/lib`, dan `/usr/sbin`. Buku LFS menjelaskan opsi dan peringatan untuk langkah ini.

Aturan praktis:

- Jangan menjalankan `strip` pada library yang belum stabil atau pada file yang memang dibutuhkan debug.
- Simpan simbol debug terpisah jika ingin mendiagnosis crash di kemudian hari (`objcopy --only-keep-debug`).
- Beberapa file skrip atau data bukan ELF; `strip` akan mengabaikannya atau error, jadi jangan panik jika ada pesan.
- Jangan men-strip file di `/boot` tanpa memahami dampaknya.

```bash
# contoh ilustratif; jangan dijalankan pada file yang masih dipakai saat build
strip --strip-unneeded /usr/bin/<program>
```

## Strategi rebuild dan upgrade

Pembaruan di LFS tidak otomatis. Ada beberapa prinsip yang membantu:

- **Lacak versi.** Simpan versi setiap paket yang terpasang. Tanpa itu, Anda tidak tahu mana yang perlu diperbarui saat ada advisory.
- **Rencanakan urutan.** Library inti seperti glibc dan GCC memengaruhi hampir semua biner. Memperbarui glibc biasanya berarti membangun ulang paket lain yang tertaut padanya, bukan hanya mengganti file `.so`. Ikuti panduan upgrade yang sesuai dan uji di lingkungan terpisah bila mungkin.
- **Backup sebelum perubahan besar.** Snapshot VM atau arsipkan sistem sebelum memperbarui toolchain. Jika boot gagal, Anda bisa kembali.
- **Bangun di direktori bersih.** Selalu ekstrak sumber baru ke direktori baru. Jangan menimpa direktori build lama.
- **Uji setelah rebuild.** Setelah paket inti diperbarui, verifikasi login, jaringan, dan layanan dasar.

Untuk pembaruan keamanan kecil, langkahnya bisa ringkas: unduh sumber terbaru, verifikasi checksum, build, instal, jalankan `ldconfig`, lalu periksa biner yang tertaut. Untuk lompatan versi besar pada glibc atau GCC, perlakukan sebagai proyek tersendiri dengan rencana rollback.

## Ringkasan

Manajemen paket di LFS adalah disiplin manual. Catat file, pahami loader dinamis dan `ldconfig`, jangan sembarangan menghapus library lama, dan uji setiap pembaruan. Dengan catatan yang rapi, Anda bisa memperbarui sistem tanpa menebak-nebak.

Daftar periksa singkat:

- [ ] Setiap paket punya catatan versi dan daftar file.
- [ ] `ldconfig` dijalankan di target setelah instalasi library.
- [ ] `ldd` memastikan tidak ada library `not found`.
- [ ] Ada rencana backup dan rollback sebelum upgrade besar.
