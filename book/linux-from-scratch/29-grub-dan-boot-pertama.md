# GRUB dan boot pertama

Kernel sudah ada, tetapi komputer belum tahu cara memuatnya. Bab ini memasang GRUB, membuat konfigurasi boot, dan melakukan reboot pertama ke sistem LFS.

## Memasang GRUB untuk BIOS

Buku LFS 12.4 membahas jalur boot BIOS/GPT atau MBR secara detail. Untuk boot UEFI, Anda perlu paket dan langkah tambahan dari BLFS; bab 10 hanya menyinggung bahwa `grub-install` dari host UEFI mencoba target `x86_64-efi` yang belum terpasang.

Peringatan keras: `grub-install` menimpa bootloader saat ini. Pastikan Anda punya media boot cadangan atau sistem host yang bisa dipakai memulihkan.

Perintah utama di buku:

```bash
grub-install /dev/sda
```

Ganti `/dev/sda` dengan disk target yang benar, bukan partisi. Jika host Anda boot lewat UEFI tetapi ingin memasang target BIOS, tambahkan `--target=i386-pc`:

```bash
grub-install --target=i386-pc /dev/sda
```

GRUB membutuhkan partisi BIOS Boot 1 MB pada disk GPT jika firmware-nya BIOS. Partisi ini tidak diformat dan sudah dibuat di bab 2.

## Membuat `/boot/grub/grub.cfg`

Buku membuat file konfigurasi manual agar entri boot jelas:

```bash
cat > /boot/grub/grub.cfg << "EOF"
# Begin /boot/grub/grub.cfg
set default=0
set timeout=5

insmod part_gpt
insmod ext2
set root=(hd0,2)
set gfxpayload=1024x768x32

menuentry "GNU/Linux, Linux 6.16.1-lfs-12.4" {
        linux   /boot/vmlinuz-6.16.1-lfs-12.4 root=/dev/sda2 ro
}
EOF
```

Sesuaikan:

- `(hd0,2)` adalah partisi root dalam penomoran GRUB. Nomor disk mulai 0, nomor partisi mulai 1. Jika ragu, gunakan UUID agar tidak bergantung penomoran.
- `/boot/vmlinuz-6.16.1-lfs-12.4` adalah path kernel relatif terhadap partisi root atau partisi `/boot` jika terpisah.
- `root=/dev/sda2` adalah parameter kernel yang menunjuk partisi root. Jika memakai UUID, gunakan `root=UUID=<uuid>`.
- `ro` membuat root awalnya di-mount read-only sampai init melakukan fsck dan remount.

Versi berbasis UUID lebih tahan terhadap perubahan urutan disk:

```text
search --set=root --fs-uuid <uuid-filesystem-tempat-kernel>
linux /boot/vmlinuz-6.16.1-lfs-12.4 root=UUID=<uuid-root> ro
```

`insmod part_gpt` dan `insmod ext2` memuat modul GRUB untuk tabel partisi GPT dan filesystem ext. Meski namanya `ext2`, modul ini mendukung ext2, ext3, dan ext4. `set gfxpayload=1024x768x32` mengatur resolusi framebuffer VESA untuk driver SimpleDRM.

Jika `/boot` adalah partisi terpisah, hapus `/boot` dari path `linux` dan arahkan `set root` ke partisi `/boot`. Jangan lupa mencadangkan `grub.cfg` jika akan mengubahnya lagi.

## Periksa sebelum reboot

Bab 11 buku LFS meminta pemeriksaan berikut sebelum reboot:

- Pastikan password root sudah diset (`passwd root` sudah dijalankan di bab 8 Shadow).
- Periksa `/etc/fstab`.
- Periksa `/etc/hosts`, `/etc/resolv.conf`, `/etc/hostname`.
- Periksa `/etc/inputrc`, `/etc/profile`, `/etc/shells`.
- Periksa `/etc/vimrc` bila Vim dipakai.
- Periksa `/etc/sysconfig/ifconfig.<antarmuka>`.
- Pastikan firmware perangkat yang dibutuhkan sudah ada.

## Keluar dari chroot dan reboot

Keluar dari chroot:

```bash
logout
```

Kembali sebagai root di host, unmount virtual filesystem dan partisi target dengan urutan aman:

```bash
umount -v "$LFS/dev/pts"
mountpoint -q "$LFS/dev/shm" && umount -v "$LFS/dev/shm"
umount -v "$LFS/dev"
umount -v "$LFS/run"
umount -v "$LFS/proc"
umount -v "$LFS/sys"

# Jika ada partisi terpisah:
umount -v "$LFS/home"

umount -v "$LFS"
```

Jika muncul pesan `target is busy`, kemungkinan masih ada shell atau proses yang memakai chroot. Tutup sesi chroot lain dan coba lagi. Setelah unmount bersih, reboot komputer dan pilih entri GRUB untuk LFS.

## Memeriksa boot pertama

Jika boot berhasil, Anda akan melihat pesan kernel, bootscript berjalan, lalu login prompt di tty1. Login sebagai root memakai password yang sudah diset.

Periksa sistem yang baru menyala:

```bash
mount
df -h
ip link
ip addr
cat /proc/cmdline
dmesg | tail -50
```

Jika network script berjalan, cek alamat IP dan gateway. Jika ada layanan yang gagal, periksa `/var/log/boot.log` atau output konsol.

Masalah umum:

- **GRUB tidak menemukan kernel.** Periksa `root=` dan path kernel di `grub.cfg`.
- **Kernel panic `VFS: Unable to mount root fs`.** Driver disk atau filesystem root tidak built-in; perbaiki konfigurasi kernel.
- **Kernel panic `No working init found`.** Pastikan `/sbin/init` ada dan executable.
- **Boot berhenti setelah init.** Periksa `/etc/inittab`, bootscript, dan pesan error di konsol.
- **Login gagal.** Pastikan `/etc/passwd`, `/etc/shadow`, dan password root benar.

Jika boot gagal, boot kembali ke host atau media pemulihan, mount ulang `$LFS`, mount virtual filesystem, masuk chroot, lalu perbaiki konfigurasi.

## Ringkasan

GRUB memuat kernel sesuai konfigurasi di `/boot/grub/grub.cfg`. Sebelum reboot, periksa file konfigurasi kritis, keluar dari chroot, dan unmount virtual filesystem. Boot pertama yang berhasil adalah tonggak LFS: sistem yang Anda rakit dari kode sumber berjalan mandiri.

Daftar periksa singkat:

- [ ] GRUB terpasang ke disk target yang benar, bukan partisi.
- [ ] `/boot/grub/grub.cfg` menunjuk kernel dan root filesystem yang benar.
- [ ] Password root dan file konfigurasi penting sudah diperiksa.
- [ ] Semua virtual filesystem dan partisi target sudah di-unmount bersih.
- [ ] Sistem berhasil boot sampai login prompt dan perintah dasar berfungsi.
