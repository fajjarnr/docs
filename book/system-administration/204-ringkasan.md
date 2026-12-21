# Ringkasan

Bab ini membahas pengendalian proses boot RHEL 9. Target systemd menentukan tingkat fungsi sistem. Gunakan `systemctl get-default` untuk melihat target default, `systemctl set-default multi-user.target` untuk mengubah target boot berikutnya, dan `systemctl isolate <target>` untuk berpindah target saat berjalan. `rescue.target` memberi root read-write dengan layanan dasar tanpa jaringan, sedangkan `emergency.target` memberi lingkungan minimal dengan root read-only. Parameter `systemd.unit=` di menu GRUB hanya berlaku untuk satu boot.

Jika password root terlupa, tambahkan `rd.break` pada baris `linux` di GRUB, lalu jalankan `mount -o remount,rw /sysroot`, `chroot /sysroot`, `passwd root`, dan `touch /.autorelabel`. Relabel SELinux wajib ditunggu sampai selesai.

Masalah boot akibat fstab atau filesystem rusak ditangani dari emergency shell: remount root read-write, periksa `journalctl -xb` dan `systemctl --failed`, perbaiki fstab, lalu uji dengan `mount -a`. Perbaikan XFS memakai `xfs_repair` hanya pada filesystem yang tidak terpasang; ext4 memakai `e2fsck -f`. Parameter kernel permanen diubah dengan `grubby`.

## Checklist

- [ ] Target default dan cara berpindah target dipahami.
- [ ] Prosedur `rd.break` dan `touch /.autorelabel` dijalankan dengan benar.
- [ ] Entri fstab diverifikasi dengan `blkid` dan `mount -a`.
- [ ] `xfs_repair` atau `e2fsck` hanya dijalankan pada filesystem yang tidak terpasang.
- [ ] Perubahan boot diuji di VM dengan snapshot dan akses konsol.

Pelajaran terkait: [Memilih Target Boot](/system-administration/197-memilih-target-boot), [Mereset Password Root](/system-administration/199-mereset-password-root), dan [Memperbaiki Masalah Filesystem saat Boot](/system-administration/201-memperbaiki-masalah-filesystem-saat-boot).
