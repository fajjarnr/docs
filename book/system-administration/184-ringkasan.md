# Ringkasan

`parted` menambah, mengubah, dan menghapus partisi pada disk dengan skema MBR maupun GPT. `mkfs.xfs` membuat filesystem XFS pada partisi, dan XFS menjadi default RHEL 9 karena dapat diperbesar saat terpasang, meski tidak dapat diperkecil. Perangkat yang harus terpasang otomatis dicantumkan di `/etc/fstab`; gunakan UUID dari `blkid`, cadangkan berkasnya, dan uji dengan `findmnt --verify` serta `mount -a` sebelum reboot.

Swap dapat berupa partisi, logical volume, atau file. `mkswap` menginisialisasi area swap; untuk file, siapkan dengan `fallocate`, beri izin `600`, lalu aktifkan dengan `swapon` dan daftarkan di fstab. Periksa hasil dengan `swapon --show` dan `free -h`. Opsi `pri` menentukan urutan pemakaian, sedangkan `vm.swappiness` diatur lewat `/etc/sysctl.d/` dan bukan pengganti RAM.

Operasi `parted`, `mkfs`, `mkswap`, dan `wipefs` bersifat merusak. Jalankan hanya pada perangkat yang sudah diverifikasi dan siapkan snapshot atau rencana rollback.

## Checklist

- [ ] Perangkat, partisi, dan filesystem diverifikasi sebelum perubahan.
- [ ] Mount permanen memakai UUID dan lolos `findmnt --verify`.
- [ ] Swap aktif, berizin `600` bila berupa file, dan terdaftar di fstab.
- [ ] Ada rencana rollback atau snapshot sebelum operasi merusak.

Pelajaran terkait: [Menambahkan Partisi, Filesystem, dan Mount Persisten](/system-administration/179-menambahkan-partisi-filesystem-dan-mount-persisten), [Mengelola Swap Space](/system-administration/181-mengelola-swap-space), dan [Lab: Mengelola Storage Dasar](/system-administration/183-lab-mengelola-storage-dasar).
