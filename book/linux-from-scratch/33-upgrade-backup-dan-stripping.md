# Upgrade, backup, dan stripping yang aman

Pembaruan di LFS tidak otomatis. Setiap perubahan adalah keputusan manual yang harus direncanakan, diuji, dan dicatat. Bab ini merangkum alur upgrade yang aman, strategi backup dan rollback, serta penggunaan stripping untuk menghemat ruang.

## Prinsip upgrade

Sebelum memperbarui paket, lakukan hal berikut:

1. **Periksa advisory dan catatan rilis.** Pastikan versi baru memperbaiki masalah yang relevan dan tidak membawa perubahan besar yang belum siap.
2. **Catat versi lama dan konfigurasi.** Simpan daftar file, opsi configure, dan patch yang dipakai.
3. **Backup atau snapshot.** Untuk paket inti, snapshot VM adalah cara paling aman.
4. **Baca instruksi paket di buku yang sesuai.** Buku LFS dan BLFS memuat langkah khusus untuk upgrade, terutama Glibc dan GCC.
5. **Bangun di direktori bersih.** Jangan menimpa direktori source lama.
6. **Uji di VM atau sistem terpisah bila memungkinkan.**
7. **Pasang, jalankan `ldconfig`, restart layanan, dan verifikasi.**
8. **Perbarui catatan paket.**

## Paket yang berbeda risikonya

- **Kernel.** Upgrade kernel tidak memerlukan rebuild paket userspace. Simpan kernel lama di `/boot` dan entri GRUB cadangan. Reboot untuk mencoba kernel baru. Header API kernel tidak harus ikut diperbarui hanya karena kernel berubah.
- **Glibc.** Upgrade Glibc berisiko tinggi. Loader dan library inti dipakai hampir semua program. Ikuti halaman Glibc di buku LFS/BLFS, siapkan akses pemulihan, dan uji di VM. Jangan menimpa loader dengan file yang salah.
- **Shared library dengan soname berubah.** Semua paket yang tertaut ke versi lama harus dibangun ulang. Jangan menghapus library lama sampai proses selesai.
- **Paket dengan layanan berjalan.** Restart layanan setelah update. Jika library keamanan diperbarui, proses lama mungkin masih memakai versi lama di memori.
- **Paket dengan konfigurasi di `/etc`.** LFS tidak punya mekanisme `dpkg` untuk menggabungkan konfigurasi. Bandingkan file konfigurasi lama dan baru secara manual, gabungkan perubahan yang relevan, jangan menimpa konfigurasi kustom tanpa backup.

## Alur upgrade dari kode sumber

Secara umum:

```bash
cd /usr/src
# unduh arsip resmi dan patch
sha256sum <arsip>
tar -xf <arsip>
cd <direktori-sumber>
# terapkan patch dan ikuti instruksi buku
./configure ...
make
make check
make install
ldconfig
```

Jika memakai catatan file, jalankan penanda atau snapshot sebelum `make install`. Setelah selesai, bersihkan direktori build dan perbarui metadata paket.

## Backup dan rollback

Pilihan backup dari paling aman:

1. **Snapshot VM.** Cepat dikembalikan, mencakup seluruh sistem dan bootloader.
2. **Arsip sistem.** `tar` seluruh `/` atau partisi penting ke media lain. Untuk sistem yang bisa boot, buat dari sistem yang di-mount atau dari live environment agar file konsisten.
3. **Backup selektif.** Simpan `/etc`, `/home`, `/var/lib/lfs-packages`, dan daftar paket. Ini tidak cukup untuk rollback biner, tetapi membantu memulihkan konfigurasi.
4. **Kernel cadangan.** Simpan setidaknya satu kernel lama dan entrinya di GRUB.

Sebelum upgrade besar:

```bash
cp -a /boot/vmlinuz-$(uname -r) /boot/vmlinuz-backup
cp -a /boot/System.map-$(uname -r) /boot/System.map-backup
cp -a /boot/config-$(uname -r) /boot/config-backup
```

Pastikan entri GRUB untuk kernel cadangan bisa dipilih saat boot. Jika sistem gagal boot, boot ke kernel lama lalu perbaiki.

## Stripping dan simbol debug

Stripping mengurangi ukuran biner dan library dengan menghapus simbol debug. Di sistem produksi, ini bisa menghemat sekitar 2 GB. Namun, stripping benar-benar merusak kemampuan debug jika simbol hilang.

Jika ingin menyimpan simbol debug untuk crash analysis:

```bash
objcopy --only-keep-debug /usr/bin/<program> /usr/lib/debug/usr/bin/<program>.debug
strip --strip-unneeded /usr/bin/<program>
objcopy --add-gnu-debuglink=/usr/lib/debug/usr/bin/<program>.debug /usr/bin/<program>
```

Aturan keselamatan:

- Jangan menjalankan `strip` pada file yang sedang dipakai proses berjalan secara in-place. Salin ke `/tmp`, strip salinan, lalu `install` kembali.
- Jangan men-strip loader dinamis, `libc.so.6`, atau library yang belum Anda pahami efeknya tanpa mengikuti daftar buku.
- Jangan men-strip skrip, file konfigurasi, atau file non-ELF.
- Backup sebelum stripping massal.
- Jika ragu, lewati stripping. Ruang disk lebih murah daripada sistem yang tidak bisa di-debug atau tidak bisa boot.

## Setelah upgrade

Verifikasi:

```bash
ldconfig -p | grep <library>
ldd /usr/bin/<program>
<program> --version
systemctl status <service>     # jika memakai systemd dari BLFS
/etc/rc.d/init.d/<service> status  # jika memakai SysVinit
```

Periksa log sistem dan port yang mendengarkan dengan `ss -tulpn`. Jika ada masalah, kembali ke backup sebelum perubahan lain.

## Ringkasan

Upgrade LFS adalah disiplin manual: catat, backup, baca instruksi, bangun di direktori bersih, pasang, verifikasi, dan perbarui catatan. Kernel dan Glibc punya risiko berbeda. Stripping aman dilakukan bila file disalin dulu dan simbol debug disimpan bila perlu.

Daftar periksa singkat:

- [ ] Setiap upgrade dimulai dengan catatan versi lama dan backup atau snapshot.
- [ ] Saya membaca instruksi buku untuk paket yang di-upgrade.
- [ ] Saya memahami risiko Glibc dan perubahan soname shared library.
- [ ] Saya menyimpan kernel cadangan dan entri GRUB sebelum upgrade kernel.
- [ ] Saya menyalin file ke `/tmp` sebelum stripping dan menyimpan debug symbol bila perlu.
- [ ] Setelah upgrade, saya menjalankan `ldconfig`, restart layanan, dan memeriksa log.
