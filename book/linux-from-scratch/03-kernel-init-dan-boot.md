# Kernel, init, dan boot

Sampai tahap ini sistem punya userland, tetapi belum ada kernel yang menyala atau proses init yang menjalankan layanan. Bab ini membahas konsep mengonfigurasi dan mengompilasi kernel, memasang bootloader, menyiapkan `fstab`, memilih init, dan memverifikasi boot pertama.

## Mengonfigurasi dan mengompilasi kernel

Kernel adalah komponen yang menghubungkan userland dengan perangkat keras. Buku LFS menyediakan konfigurasi dasar yang bisa dijadikan titik awal, lalu Anda menyesuaikannya dengan mesin target. Konsep yang penting:

- **Konfigurasi.** Kernel dikonfigurasi melalui antarmuka `make menuconfig`, `make nconfig`, atau `make olddefconfig` dengan file konfigurasi awal. Buku LFS biasanya menyertakan file konfigurasi yang bisa diimpor, lalu Anda menambahkan dukungan untuk driver disk, filesystem root, dan perangkat jaringan target.
- **Driver yang harus built-in.** Driver untuk filesystem root, misalnya ext4, dan driver pengontrol disk yang dipakai target sebaiknya dikompilasi langsung ke kernel atau tersedia di initramfs. Jika tidak, kernel tidak bisa membaca partisi root saat boot.
- **Modul.** Fitur yang jarang dipakai dapat dikompilasi sebagai modul (`=m`) yang dimuat dinamis. Modul harus tersedia di `/lib/modules/<versi-kernel>` dan dapat di-load oleh proses boot atau udev. Untuk driver yang dibutuhkan sebelum userspace berjalan, pilih built-in (`=y`).
- **Firmware.** Beberapa perangkat membutuhkan firmware pada `linux-firmware`. Jika tidak disertakan, perangkat tertentu seperti kartu jaringan atau GPU tidak akan berfungsi.

Urutan kasar kompilasi kernel:

```bash
# dari direktori sumber kernel di $LFS/sources atau build
make mrproper            # PERINGATAN: menghapus konfigurasi dan hasil build lama
make menuconfig          # atau salin konfigurasi dasar buku lalu make olddefconfig
make -j$(nproc)          # sesuaikan jumlah job dengan RAM
make modules_install
make install
```

`make modules_install` memasang modul ke `/lib/modules`. `make install` menyalin kernel ke `/boot`. Nama file kernel dan lokasi pemasangan bisa disesuaikan lewat `INSTALL_PATH` atau dokumen buku. Simpan juga `System.map` dan file konfigurasi kernel ke `/boot` agar mudah didiagnosis.

Jangan menjalankan `make mrproper` setelah Anda mengonfigurasi kernel tanpa menyimpan konfigurasi, karena perintah ini menghapus `.config`.

## Bootloader

Bootloader memuat kernel dari disk dan menyerahkannya ke CPU. Dua pilihan umum adalah GRUB dan bootloader lain yang kompatibel. GRUB adalah yang paling banyak dibahas buku LFS karena mendukung banyak filesystem dan mudah dikonfigurasi.

Langkah penting saat memasang GRUB:

- Pastikan partisi target dan lokasi instalasi benar. GRUB untuk BIOS dan UEFI punya langkah berbeda.
- Untuk UEFI, partisi EFI System harus ada dan ter-mount.
- Jangan menjalankan `grub-install` pada disk host yang salah.

Contoh ilustratif untuk instalasi GRUB ke disk tertentu (sesuaikan dengan firmware target):

```bash
# PERINGATAN: perintah ini menulis ke MBR/EFI. Pastikan <disk-target> benar.
grub-install --target=i386-pc --boot-directory=/boot /dev/<disk-target>
```

Konfigurasi GRUB biasanya dihasilkan dari `/etc/default/grub` dan file di `/etc/grub.d` menggunakan `grub-mkconfig`:

```bash
grub-mkconfig -o /boot/grub/grub.cfg
```

Pastikan parameter kernel yang penting, seperti root filesystem, sudah tepat. Setelah mengubah konfigurasi kernel atau entri boot, regenerasi `grub.cfg` dan periksa outputnya.

## fstab dan identitas partisi

`/etc/fstab` memberitahu init dan tools lain filesystem apa yang harus di-mount saat boot. Bentuk minimalnya:

```ini
# <filesystem>  <mount point>  <type>  <options>  <dump> <pass>
/dev/<partisi-root>  /      ext4  defaults        1  1
/dev/<partisi-boot>  /boot  ext4  defaults        1  2
```

Gunakan UUID alih-alih nama perangkat jika memungkinkan, karena nama seperti `/dev/sda1` bisa berubah antar boot atau saat perangkat ditambah. Ambil UUID dengan `blkid` dan tulis seperti:

```ini
UUID=<uuid-partisi>  /  ext4  defaults  1  1
```

Untuk sistem dengan swap, tambahkan entri `swap`. Setelah `fstab` dibuat, uji mount tanpa reboot dengan `mount -a` di dalam chroot atau dari sistem target. Jika ada entri salah, boot bisa berhenti di mode darurat.

## Init system

Init adalah proses pertama di userspace (PID 1). Tugasnya membawa sistem ke keadaan siap pakai dan menjalankan layanan. Dua pendekatan yang umum dipelajari:

- **SysVinit dan skrip init.** Model klasik dengan direktori `/etc/init.d`, level runlevel, dan skrip `rc`. Sederhana dan transparan, tetapi orkestrasi layanan dan dependensi sebagian besar manual. Buku LFS klasik memakai pendekatan ini dengan skrip boot sederhana atau paket init dari BLFS.
- **systemd.** Init berbasis unit yang mengelola dependensi, socket, dan layanan lewat file `.service`. Lebih kaya fitur, tetapi lebih kompleks dan membutuhkan dukungan build tertentu di toolchain serta userland. Buku LFS punya pendekatan untuk membangun dengan dukungan systemd, dan detailnya ada di buku resmi.

Apa pun pilihan Anda, pastikan hal berikut:

- Init terkait dengan benar di `/sbin/init` atau melalui parameter kernel.
- Layanan penting seperti login, jaringan dasar, dan penanganan sinyal berjalan.
- Ada cara untuk masuk sebagai root, baik konsol maupun login prompt, untuk diagnosis.

Jangan mencampur skrip SysVinit dengan konfigurasi systemd tanpa memahami mana yang aktif.

## Pemeriksaan boot pertama

Setelah semua terpasang, boot sistem target. Jika boot berhasil, Anda akan melihat pesan kernel dan login prompt. Lakukan pemeriksaan bertahap:

1. **Kernel dan root filesystem.** Pastikan kernel menemukan partisi root dan tidak berhenti di `VFS: Cannot open root device` atau panic serupa.
2. **Mount.** Jalankan `mount` dan `df -h`, pastikan `/`, `/boot`, `/proc`, `/sys`, dan `/dev` sesuai `fstab`.
3. **Login.** Coba login sebagai root, lalu buat pengguna biasa bila belum ada.
4. **Jaringan minimal.** Periksa antarmuka dengan `ip link` dan konfigurasi alamat.
5. **Log.** Jika systemd dipakai, periksa `journalctl -b`. Jika SysVinit atau skrip sendiri, periksa `/var/log` atau output konsol.
6. **Layanan.** Pastikan layanan yang diaktifkan berjalan dan tidak gagal berulang.

Jika boot gagal, boot ulang dengan media host lalu mount `$LFS` dan periksa konfigurasi. Kesalahan paling umum adalah driver disk atau filesystem root tidak built-in, entri `fstab` salah, atau bootloader menunjuk kernel yang salah.

## Ringkasan

Kernel, bootloader, `fstab`, dan init harus cocok satu sama lain. Kompilasi kernel dengan driver root yang benar, pasang bootloader ke disk target dengan hati-hati, gunakan UUID di `fstab`, dan pilih init yang dipahami. Uji boot dan periksa tiap lapisan sebelum menyatakan sistem selesai.

Daftar periksa singkat:

- [ ] Driver disk dan filesystem root tersedia saat boot.
- [ ] Kernel, `System.map`, dan konfigurasi tersimpan di `/boot`.
- [ ] Bootloader terpasang ke target yang benar dan `grub.cfg` valid.
- [ ] `fstab` memakai UUID dan lulus `mount -a`.
- [ ] Init berjalan dan login berhasil diverifikasi.
