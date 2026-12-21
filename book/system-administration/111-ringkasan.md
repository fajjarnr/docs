# Ringkasan

Bab ini membahas cara mengakses filesystem pada penyimpanan yang terpasang di RHEL 9. Perangkat penyimpanan diwakili oleh berkas berjenis block device, dan `lsblk` menampilkan rinciannya seperti ukuran serta UUID. `df` melaporkan total, terpakai, dan bebas pada filesystem yang terpasang, sedangkan `du` merunut pemakaian di dalam satu pohon direktori.

Root dapat memasang filesystem secara manual dengan `mount`, baik lewat nama perangkat maupun UUID. Supaya mount tidak hilang setelah reboot, entri ditulis di `/etc/fstab` memakai UUID dan diuji dengan `findmnt --verify` serta `mount -a`. Unmount hanya berhasil setelah semua proses berhenti mengakses mount point. Di lingkungan grafis, media lepas pasang dipasang otomatis di bawah `/run/media`.

Untuk mencari berkas, `find` menelusuri filesystem secara langsung dengan kriteria nama, tipe, ukuran, waktu, pemilik, dan izin, sedangkan `locate` membaca database yang diperbarui berkala. Keduanya dipakai bersama: `locate` memberi dugaan cepat, `find` memberi kepastian saat itu juga.

## Checklist

- [ ] Perangkat dan filesystem dikenali dengan `lsblk`, `blkid`, dan `findmnt`.
- [ ] Mount permanen memakai UUID di `/etc/fstab` dan telah diuji dengan `mount -a`.
- [ ] Filesystem sibuk ditelusuri sebelum `umount`.
- [ ] Opsi mount dipilih sesuai fungsi direktori.
- [ ] `find` dan `locate` dipakai sesuai kekuatan dan batasnya.

Pelajaran terkait: [Mengidentifikasi Filesystem dan Perangkat](/system-administration/104-mengidentifikasi-filesystem-dan-perangkat), [Mount dan Unmount Filesystem](/system-administration/106-mount-dan-unmount-filesystem), [Menemukan File di Sistem](/system-administration/108-menemukan-file-di-sistem), dan [Menambahkan Partisi, Filesystem, dan Mount Persisten](/system-administration/179-menambahkan-partisi-filesystem-dan-mount-persisten).
