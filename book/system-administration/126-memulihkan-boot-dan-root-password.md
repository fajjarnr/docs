# Memulihkan Boot dan Root Password

Ada dua situasi yang hampir selalu membuat admin baru panik: server berhenti di menu GRUB, dan password root terlupa. Keduanya sebenarnya bisa ditangani dari konsol dengan prosedur yang sudah baku. Pelajaran ini melanjutkan alur boot dari pelajaran sebelumnya, lalu membahas reset password root, regenerasi GRUB, dan cara membaca log kegagalan boot.

## Mengakses sistem dengan rd.break

Untuk masuk ke sistem tanpa melewati layanan normal, tambahkan parameter kernel. Reboot, tekan `e` pada menu GRUB, arahkan kursor ke baris `linux`, lalu tambahkan `rd.break` di akhir baris. Tekan `Ctrl+x` untuk melanjutkan boot.

Parameter `rd.break` menghentikan boot di initramfs sebelum `/sysroot` di-remount read-write. Anda akan mendapat shell darurat dengan prompt `switch_root:/#`. Dari sini:

```bash
mount -o remount,rw /sysroot
chroot /sysroot
passwd root
touch /.autorelabel
exit
exit
```

`chroot` membuat Anda berada di sistem sebenarnya, sehingga `passwd` mengubah `/etc/shadow` yang benar. Langkah `touch /.autorelabel` wajib: file password yang diubah dari initramfs belum punya label SELinux yang tepat, dan tanpa penanda ini sistem dengan SELinux enforcing bisa menolak login. Setelah reboot, SELinux akan melabel ulang seluruh filesystem; prosesnya bisa lama, jadi tunggu sampai selesai dan jangan matikan paksa. Untuk alasan yang sama, hindari menonaktifkan SELinux sebagai jalan pintas. Jika hanya ingin mengubah parameter boot lain, ganti `rd.break` dengan `systemd.unit=rescue.target`, yang meminta password root dan membawa Anda ke sistem dengan root read-write.

## Membuat parameter kernel permanen

Jangan mengedit file GRUB langsung untuk sekadar menambah parameter. Gunakan `grubby`, yang memperbarui semua entri kernel sekaligus:

```bash
sudo grubby --update-kernel=ALL --args="quiet"
sudo grubby --update-kernel=ALL --remove-args="quiet"
sudo grubby --default-kernel
sudo grubby --info=ALL
```

Bila perubahan dilakukan di menu GRUB lewat tombol `e`, hasilnya hanya untuk boot saat itu. Untuk membuatnya permanen, `grubby` adalah alat yang tepat karena ia menyesuaikan konfigurasi di BLS dan GRUB sekaligus. Setelah menambah parameter, verifikasi dengan `grubby --info=ALL` sebelum reboot.

## Regenerasi konfigurasi GRUB

Jika Anda mengubah `/etc/default/grub` atau file di `/etc/grub.d/` secara langsung, regenerasi konfigurasi dengan `grub2-mkconfig`. Path keluarannya berbeda antara BIOS dan UEFI:

```bash
# BIOS
sudo grub2-mkconfig -o /boot/grub2/grub.cfg

# UEFI
sudo grub2-mkconfig -o /boot/efi/EFI/redhat/grub.cfg
```

Pastikan mode firmware Anda sebelum menulis. Menulis ke path yang salah membuat perubahan tidak berlaku. Untuk mengetahui mode yang dipakai, periksa apakah `/sys/firmware/efi` ada. Simpan salinan file lama sebelum mengubahnya, misalnya dengan `cp /boot/grub2/grub.cfg /root/grub.cfg.bak`, supaya bisa dikembalikan jika hasilnya tidak diinginkan.

## Mendiagnosis kegagalan boot

Mulai dari gejala yang paling terlihat. Jika layar berhenti di GRUB, boot dari media rescue dan periksa apakah `/boot` masih bisa dibaca. Jika muncul kernel panic, catat pesan terakhirnya; sering kali penyebabnya driver storage atau root filesystem yang tidak ditemukan, misalnya setelah mengubah UUID di `/etc/fstab`.

Dari sistem yang berhasil boot, periksa log boot sebelumnya:

```bash
journalctl -b -1 -p err
systemctl --failed
dmesg | grep -i error
systemd-analyze blame
```

`journalctl -b -1` membaca log boot yang gagal, sedangkan `systemd-analyze blame` menunjukkan unit yang lambat. Untuk layanan tertentu, `systemctl status namalayanan` dan `journalctl -xeu namalayanan` memberi penyebabnya.

## Checklist pemulihan

- [ ] `rd.break` diikuti `remount,rw`, `chroot`, `passwd`, dan `touch /.autorelabel`.
- [ ] Relabel SELinux ditunggu sampai selesai, tidak dilewati.
- [ ] Parameter kernel permanen diubah dengan `grubby`.
- [ ] Regenerasi GRUB memakai path yang sesuai BIOS atau UEFI.
- [ ] Log boot sebelumnya diperiksa sebelum menyimpulkan penyebab.
