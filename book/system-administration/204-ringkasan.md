# Ringkasan

Bab ini membahas pengendalian proses boot RHEL 9. Firmware, bootloader, kernel, initramfs, dan systemd bekerja berurutan sampai prompt login muncul. `systemctl reboot` me-reboot sistem, sedangkan `systemctl poweroff` mematikan daya; keduanya menghentikan layanan dan melepas filesystem lebih dulu. `halt` hanya membawa sistem ke titik aman untuk dimatikan manual.

Target systemd menentukan tingkat fungsi sistem. `systemctl get-default` menampilkan target default, `systemctl set-default` mengubah target untuk boot berikutnya, dan `systemctl isolate <target>` berpindah target saat berjalan pada target yang mengizinkan isolasi. `rescue.target` memberi root read-write dengan layanan dasar tanpa jaringan, sedangkan `emergency.target` memberi lingkungan minimal dengan root read-only. Parameter `systemd.unit=` di menu GRUB hanya berlaku untuk satu boot.

Bila password root terlupa, pilih entri rescue, hapus opsi `console=`, lalu tambahkan `rd.break` pada baris `linux`. Boot berhenti sebelum initramfs menyerahkan kendali dan root terpasang read-only di `/sysroot`. Jalankan `mount -o remount,rw /sysroot`, `chroot /sysroot`, `passwd root`, dan `touch /.autorelabel`. Relabel SELinux wajib ditunggu sampai selesai.

Emergency target juga dipakai untuk mendiagnosa dan memperbaiki masalah filesystem. Remount root menjadi read-write, baca `journalctl -xb` serta `systemctl --failed`, cocokkan fstab dengan `blkid`, lalu uji dengan `mount -a` setelah `systemctl daemon-reload`. Perbaikan XFS memakai `xfs_repair` hanya pada filesystem yang tidak terpasang; ext4 memakai `e2fsck -f`. Parameter kernel permanen diubah dengan `grubby`, dan initramfs bisa dibuat ulang dengan `dracut`.

## Checklist

- [ ] Perintah reboot, poweroff, dan halt dibedakan dengan benar.
- [ ] Target default dan cara berpindah target dipahami, termasuk batasan `AllowIsolate`.
- [ ] Prosedur `rd.break` dan `touch /.autorelabel` dijalankan dengan benar.
- [ ] Entri fstab diverifikasi dengan `blkid` dan `mount -a`.
- [ ] `xfs_repair` atau `e2fsck` hanya dijalankan pada filesystem yang tidak terpasang.
- [ ] Perubahan boot diuji di VM dengan snapshot dan akses konsol.

Pelajaran terkait: [Memilih Target Boot](/system-administration/197-memilih-target-boot), [Mereset Password Root](/system-administration/199-mereset-password-root), dan [Memperbaiki Masalah Filesystem saat Boot](/system-administration/201-memperbaiki-masalah-filesystem-saat-boot).
