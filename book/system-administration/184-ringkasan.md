# Ringkasan

Storage dasar dikelola dengan memetakan perangkat menggunakan `lsblk` dan `blkid`, membuat partisi GPT dengan `parted` atau `fdisk`, lalu memformatnya dengan `mkfs.xfs` atau `mkfs.ext4`. XFS adalah default RHEL 9 dan dapat diperbesar saat mounted, tetapi tidak dapat diperkecil. Selalu gunakan UUID dari `blkid` di `/etc/fstab`, cadangkan fstab, dan uji dengan `findmnt --verify` serta `mount -a` sebelum reboot.

Swap dapat berupa partisi atau file. Swap file dibuat dengan `fallocate`, diformat dengan `mkswap`, diberi izin `600`, lalu diaktifkan dengan `swapon` dan didaftarkan di `/etc/fstab`. Swap partisi memakai `mkswap` dan UUID di fstab. Periksa dengan `swapon --show` dan `free -h`; `vm.swappiness` diatur melalui `/etc/sysctl.d/` dan bukan pengganti RAM. Semua operasi partisi, `mkfs`, `mkswap`, dan `wipefs` bersifat merusak dan harus dijalankan pada perangkat yang sudah diverifikasi.

## Checklist

- [ ] Perangkat, partisi, dan filesystem diverifikasi sebelum perubahan.
- [ ] Mount permanen memakai UUID dan lolos `findmnt --verify`.
- [ ] Swap aktif, berizin `600` bila berupa file, dan terdaftar di fstab.
- [ ] Ada rencana rollback atau snapshot sebelum operasi merusak.

Pelajaran terkait: [Menambahkan Partisi, Filesystem, dan Mount Persisten](/system-administration/179-menambahkan-partisi-filesystem-dan-mount-persisten), [Mengelola Swap Space](/system-administration/181-mengelola-swap-space), dan [Lab: Mengelola Storage Dasar](/system-administration/183-lab-mengelola-storage-dasar).
