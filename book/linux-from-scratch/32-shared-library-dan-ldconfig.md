# Shared library dan loader dinamis

Hampir semua program Linux ditautkan secara dinamis ke library bersama. Saat program dijalankan, kernel memanggil loader dinamis yang mencari library di lokasi yang tepat. Memahami proses ini penting untuk memperbarui library, menghapus versi lama, dan memecahkan error `library not found`.

## Peran loader dinamis

Saat program ELF dijalankan, kernel membaca interpreter yang tercantum di header ELF. Pada x86_64, interpreter biasanya `/lib64/ld-linux-x86-64.so.2`. Loader ini memuat library yang dibutuhkan program, lalu menyerahkan kendali ke program.

Urutan pencarian library kira-kira:

1. `DT_RPATH` di biner, jika tidak ada `DT_RUNPATH`.
2. Variabel `LD_LIBRARY_PATH`.
3. `DT_RUNPATH` di biner.
4. Cache `/etc/ld.so.cache`.
5. Direktori default `/lib`, `/usr/lib`, dan varian arsitektur.

Cache adalah daftar library yang sudah dipetakan, bukan hasil pencarian langsung setiap proses. Cache dibangun oleh `ldconfig`.

## `ldconfig` dan `/etc/ld.so.conf`

`ldconfig` memindai direktori di `/etc/ld.so.conf` dan file `*.conf` di `/etc/ld.so.conf.d/`, lalu memperbarui `/etc/ld.so.cache` dan symlink nama library.

Jalankan `ldconfig` setelah memasang atau menghapus shared library di lokasi standar:

```bash
ldconfig
ldconfig -p | grep <nama-library>
```

Periksa konfigurasi direktori pencarian:

```bash
cat /etc/ld.so.conf
ls /etc/ld.so.conf.d/
```

Jangan menjalankan `ldconfig` untuk sistem target dari host tanpa chroot, karena hasilnya bisa mengubah cache library host. Selalu jalankan di dalam chroot atau sistem LFS yang sedang aktif.

## Nama file library

Shared library biasanya memiliki tiga nama:

- **Nama nyata**: `libfoo.so.1.2.3`, file berisi kode library.
- **Soname**: `libfoo.so.1`, symlink yang dicatat di header ELF sebagai `DT_SONAME`. Ini yang dicari saat runtime.
- **Nama link**: `libfoo.so`, symlink untuk kompilasi. Biasanya disediakan paket pengembangan.

Saat library diperbarui tanpa mengubah ABI, nama soname tetap `libfoo.so.1`, sedangkan file nyatanya bisa naik menjadi `libfoo.so.1.2.4`. Saat ABI berubah, soname naik menjadi `libfoo.so.2`.

Nama file versi yang menurun, misalnya `libfoo.so.1.25` diganti `libfoo.so.1.24`, bisa membuat `ldconfig` mengarahkan symlink ke file lama karena dianggap lebih baru. Hapus file lama sebelum menjalankan `ldconfig` untuk kasus seperti ini.

## Memeriksa dependensi

Perintah umum:

```bash
ldd /usr/bin/<program>
readelf -d /usr/bin/<program>
objdump -p /usr/bin/<program>
```

- `ldd` menampilkan library yang ditemukan dan path asalnya. Jika ada `not found`, library belum ada, tidak ada di cache, atau arsitekturnya salah.
- `readelf -d` menampilkan `NEEDED`, `RPATH`, `RUNPATH`, dan `SONAME` tanpa menjalankan program.
- Untuk biner yang tidak dipercaya, `readelf` atau `objdump` lebih aman daripada `ldd`.

Contoh membaca output `readelf`:

```bash
readelf -d /usr/bin/openssl | grep -E 'NEEDED|RPATH|RUNPATH|SONAME'
```

## Variabel runtime dan jebakannya

`LD_LIBRARY_PATH` menambahkan lokasi pencarian library. Ini berguna untuk pengujian, tetapi berbahaya bila dipakai permanen karena bisa membuat program memuat library yang salah.

`LD_DEBUG=libs` membantu melihat keputusan loader:

```bash
LD_DEBUG=libs /usr/bin/<program> 2>&1 | grep 'search path'
```

`RPATH` dan `RUNPATH` disimpan di biner. `RPATH` sulit ditimpa dan sering dianggap tidak aman; `RUNPATH` lebih fleksibel. Buku LFS memakai `--enable-new-dtags` agar linker memakai `RUNPATH`, bukan `RPATH`.

## Library lama dan proses yang masih memakai

Setelah memperbarui library, program yang sudah berjalan masih memakai versi lama yang sudah dihapus dari disk. Gejalanya bisa berupa crash atau perilaku aneh. Cari proses yang masih memakai library terhapus:

```bash
grep -l 'libfoo.*deleted' /proc/*/maps | tr -cd 0-9\\n | xargs -r ps u
```

Restart layanan atau program yang terdampak. Jika SSH terhubung ke library yang diperbarui, restart `sshd`, logout, login lagi, dan jalankan pemeriksaan sekali lagi.

Jangan menghapus library lama sebelum semua paket yang tertaut selesai dibangun ulang. Untuk mencari biner yang masih menyebut library lama:

```bash
grep -rl 'libfoo.so.1' /usr/bin /usr/sbin /usr/lib 2>/dev/null
```

Cara yang lebih tepat adalah memeriksa `readelf -d` pada biner.

## File `.la`

Libtool menghasilkan file `.la` yang berisi metadata library. Di sistem modern, file ini hanya berguna untuk `libltdl`. File `.la` sering menyebabkan masalah build BLFS, sehingga buku LFS menghapusnya:

```bash
find /usr/lib /usr/libexec -name '*.la' -delete
```

Jangan menghapus file `.la` sembarangan sebelum yakin tidak ada paket yang membutuhkannya; di LFS dasar file tersebut sudah dibersihkan di akhir bab 8.

## Ringkasan

Loader dinamis menemukan library melalui RPATH/RUNPATH, `LD_LIBRARY_PATH`, cache `ld.so.cache`, dan direktori default. `ldconfig` memperbarui cache setelah library berubah. Pahami soname dan nama file library, periksa dependensi dengan `readelf`, dan restart proses yang masih memakai library lama.

Daftar periksa singkat:

- [ ] Saya menjalankan `ldconfig` di sistem target setelah perubahan library.
- [ ] Saya bisa membaca `NEEDED`, `SONAME`, dan `RUNPATH` dengan `readelf -d`.
- [ ] Saya tidak menghapus library lama sebelum dependensinya dibangun ulang.
- [ ] Saya memeriksa proses yang masih memakai library terhapus setelah update.
- [ ] Saya memahami risiko `LD_LIBRARY_PATH` dan `RPATH`.
