# Spesialisasi dan langkah lanjut

Sistem LFS yang sudah berjalan dan terawat adalah fondasi. Setelah itu Anda bisa memilih arah yang paling relevan dengan tujuan belajar atau pekerjaan. Bab ini merangkum jalur lanjutan dan cara memilihnya tanpa tersesat.

## Beyond Linux From Scratch (BLFS)

BLFS adalah kelanjutan langsung LFS. Buku ini berisi instruksi memasang aplikasi dan layanan tambahan: package management, jaringan lanjutan, web server, database, SSH, desktop, dan alat pengembangan.

Gunakan versi BLFS yang sesuai dengan LFS 12.4. Baca bagian "Getting Started" BLFS untuk konvensi direktori, konfigurasi, dan cara mengelola dependensi. Jangan mencampur instruksi dari versi BLFS yang berbeda.

## Jalur server

Jika sistem ditujukan untuk server:

- Pasang layanan yang benar-benar dibutuhkan, misalnya SSH, web server, atau database.
- Konfigurasikan syslog, rotasi log, dan pemantauan dasar.
- Terapkan least privilege dan firewall.
- Siapkan backup rutin dan prosedur pemulihan.
- Pelajari layanan sebagai daemon: skrip init, user layanan, dan izin file.

Server yang baik bukan server dengan banyak layanan, melainkan server yang hanya menjalankan yang diperlukan secara andal.

## Jalur workstation

Workstation membutuhkan lebih banyak paket: driver grafis, Xorg atau Wayland, desktop environment, browser, font, dan aplikasi. BLFS menyediakan urutan dependensi yang diuji. Siapkan ruang disk dan waktu lebih banyak, dan bangun bertahap.

## Init system dan manajemen layanan

LFS classic memakai SysVinit. Anda bisa mempelajari lebih dalam cara kerja `/etc/inittab`, skrip `rc`, symlink runlevel, dan menulis skrip layanan sendiri.

Alternatifnya, bangun LFS dengan systemd melalui BLFS atau pelajari unit systemd di sistem lain. Memahami dua model init memberi gambaran lebih luas tentang cara sistem Linux mengelola layanan, socket, dependency, dan logging.

## Kernel, modul, dan firmware

Pelajari cara:

- Menyesuaikan konfigurasi kernel dan memangkas driver yang tidak dipakai.
- Mengelola modul dengan `modprobe`, `modinfo`, dan `/etc/modprobe.d`.
- Membaca log kernel dengan `dmesg`.
- Memasang firmware yang dibutuhkan perangkat.
- Menguji kernel baru dengan entri GRUB cadangan.

Pemahaman kernel membantu debugging perangkat keras, container, dan masalah boot.

## Manajemen paket dan reproducible build

Beberapa jalur yang memperluas pemahaman:

- Terapkan skema pencatatan paket sendiri atau package manager ringan.
- Pelajari cara kerja package manager distribusi besar.
- Pelajari Nix dan build reproducible untuk memahami isolasi dependensi dan hasil yang dapat diulang.
- Dokumentasikan opsi build dan patch setiap paket agar sistem bisa dibangun ulang.

## Container dan sistem minimal

Root filesystem LFS yang kecil cocok untuk memahami komponen container: namespace, cgroup, filesystem terisolasi, dan init di dalam container. Anda bisa memakai sistem LFS sebagai rootfs eksperimen atau mempelajari bagaimana container image disusun.

## Sistem tertanam dan cross-compilation

Jika tertarik perangkat keras terbatas, pelajari LFS Embedded, cross-compilation, bootloader untuk board, dan penyesuaian kernel. Ini membutuhkan pemahaman toolchain yang lebih dalam, termasuk topik yang sengaja dihindari LFS dasar.

## Keamanan lanjutan

Pelajari SELinux atau AppArmor, audit sistem, manajemen patch yang lebih terstruktur, dan praktik hardening untuk layanan yang terpapar jaringan. Pasang hanya setelah sistem dasar stabil dan punya backup.

## Memilih jalur

Jangan mencoba semua jalur sekaligus. Pilih satu tujuan yang jelas, selesaikan sampai sistem bisa dipakai untuk tujuan itu, lalu dokumentasikan. Pengetahuan tentang sistem yang Anda bangun sendiri adalah aset terbesar.

Contoh urutan yang masuk akal:

1. Selesaikan LFS dan pastikan boot, jaringan, dan login stabil.
2. Terapkan pencatatan paket dan backup.
3. Pasang BLFS tahap dasar: package management, SSH, dan alat yang dibutuhkan.
4. Pilih server atau workstation, lalu bangun layanan yang relevan.
5. Baru setelah itu eksplorasi kernel, container, embedded, atau reproducible build.

## Ringkasan

LFS adalah titik awal yang membuka banyak jalur: BLFS, server, workstation, init system, kernel, reproducible build, container, embedded, dan keamanan lanjutan. Pilih satu jalur, selesaikan, dan dokumentasikan. Yang membuat sistem Anda bernilai bukan jumlah paket, melainkan pemahaman tentang cara semuanya bekerja.

Daftar periksa singkat:

- [ ] Saya memilih satu jalur lanjutan yang jelas.
- [ ] Saya memakai versi BLFS yang sesuai dengan LFS 12.4.
- [ ] Sistem punya pencatatan paket dan backup sebelum menambah layanan.
- [ ] Saya mendokumentasikan setiap perubahan besar.
- [ ] Saya menyelesaikan satu tujuan sebelum memulai eksperimen berikutnya.
