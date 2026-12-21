# Ringkasan

Bab ini membahas berbagi direktori dengan NFS dan pemasangan share secara otomatis dengan autofs. Di server, `nfs-utils` dan layanan `nfs-server` melayani ekspor yang didefinisikan di `/etc/exports`. Terapkan perubahan dengan `sudo exportfs -rv` dan verifikasi memakai `sudo exportfs -v`. Batasi ekspor ke subnet yang tepat, pertahankan `root_squash`, dan selaraskan UID serta GID karena NFS memetakan identitas berdasarkan angka.

Untuk firewall, NFSv4 cukup memakai layanan `nfs` (port 2049). `showmount` dan NFSv3 memerlukan `rpc-bind` dan `mountd` di server. Di klien, `showmount -e`, `mount -t nfs`, dan `findmnt` membantu verifikasi; entri `/etc/fstab` memakai `_netdev` dan harus diuji dengan `sudo mount -a`.

Autofs memasang share saat path diakses dan melepasnya setelah idle. Konfigurasi terdiri dari drop-in master map di `/etc/auto.master.d/`, file map turunan, dan `sudo systemctl reload autofs`. Verifikasi dengan mengakses path, memeriksa `findmnt`, menunggu timeout, lalu memeriksa bahwa mount hilang.

## Checklist

- [ ] Ekspor NFS dibatasi subnet, memakai `root_squash`, dan diterapkan dengan `exportfs -rv`.
- [ ] firewalld membuka `nfs`; `rpc-bind` dan `mountd` dibuka hanya untuk NFSv3 atau `showmount`.
- [ ] Mount klien berhasil, tulis teruji, dan kepemilikan file dipahami.
- [ ] Autofs memakai master map dan map share yang benar, serta mount terlepas setelah idle.
- [ ] Semua konfigurasi sementara sudah dibersihkan atau dikembalikan ke snapshot.

Pelajaran terkait: [Mengelola Network-Attached Storage dengan NFS](/system-administration/191-mengelola-network-attached-storage-dengan-nfs), [Automount Network-Attached Storage](/system-administration/193-automount-network-attached-storage), dan [Lab: Mengakses Network-Attached Storage](/system-administration/195-lab-mengakses-network-attached-storage).
