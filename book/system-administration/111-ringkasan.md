# Ringkasan

Bab ini membahas cara mengakses filesystem Linux di RHEL 9. Perangkat blok, partisi, dan filesystem diidentifikasi dengan `lsblk -f`, `blkid`, `findmnt`, `df -hT`, dan `df -i`. Filesystem dipasang dengan `mount` ke mount point, dilepas dengan `umount` setelah memastikan tidak ada proses yang memakai direktori, dan dibuat permanen lewat `/etc/fstab` memakai UUID. Opsi `nodev,nosuid,noexec` membatasi filesystem data, sedangkan `findmnt --verify` dan `mount -a` memvalidasi fstab sebelum reboot. File dicari dengan `find` berdasarkan nama, tipe, ukuran, waktu, atau aksi `-exec`; `locate` dari paket `plocate` memberi pencarian cepat berbasis database yang perlu diverifikasi karena bisa tertinggal.

## Checklist

- [ ] Perangkat dan filesystem dikenali dengan `lsblk`, `blkid`, dan `findmnt`.
- [ ] Mount permanen memakai UUID di `/etc/fstab` dan telah diuji dengan `mount -a`.
- [ ] Filesystem sibuk ditelusuri sebelum `umount`.
- [ ] Opsi mount dipilih sesuai fungsi direktori.
- [ ] `find` dan `locate` dipakai sesuai kekuatan dan batasnya.

Pelajaran terkait: [Mengidentifikasi Filesystem dan Perangkat](/system-administration/104-mengidentifikasi-filesystem-dan-perangkat), [Mount dan Unmount Filesystem](/system-administration/106-mount-dan-unmount-filesystem), [Menemukan File di Sistem](/system-administration/108-menemukan-file-di-sistem), dan [Menambahkan Partisi, Filesystem, dan Mount Persisten](/system-administration/179-menambahkan-partisi-filesystem-dan-mount-persisten).
