# Ringkasan

Bab ini membahas berbagi direktori dengan NFS dan pemasangan share secara otomatis dengan autofs. NFSv4.2 adalah default RHEL 9, hanya memakai TCP, dan ekspornya bisa dijelajahi dengan memasang akar pohon ekspor. NFSv3 masih memakai `rpcbind` pada port 111 serta `showmount` untuk mencari ekspor.

Untuk firewall, NFSv4 cukup memakai layanan `nfs` (port 2049). `showmount` dan NFSv3 memerlukan `rpc-bind` dan `mountd` di server. Di klien, `showmount -e`, `mount -t nfs`, `findmnt`, dan `umount` dipakai untuk mengelola share dari baris perintah. Entri `/etc/fstab` membuat share terpasang saat boot dan harus diuji dengan `sudo mount -a` sebelum reboot; gunakan `_netdev` agar mount menunggu jaringan.

Autofs memasang share saat path diakses dan melepasnya setelah idle. Direct map memetakan ekspor ke path absolut yang tetap, sedangkan indirect map menentukan mount point saat akses terjadi dan bisa memakai wildcard. Konfigurasi terdiri dari drop-in master map di `/etc/auto.master.d/`, file map turunan, dan `sudo systemctl reload autofs`. Verifikasi dengan mengakses path, memeriksa `findmnt`, menunggu timeout, lalu memastikan mount hilang. Sebagai alternatif, `x-systemd.automount` di fstab menghasilkan unit automount systemd untuk path absolut.

## Checklist

- [ ] Ekspor NFS dibatasi subnet, memakai `root_squash`, dan diterapkan dengan `exportfs -rv`.
- [ ] firewalld membuka `nfs`; `rpc-bind` dan `mountd` dibuka hanya untuk NFSv3 atau `showmount`.
- [ ] Mount dan unmount klien berhasil, tulis teruji, dan kepemilikan file dipahami.
- [ ] Entri fstab diuji dengan `mount -a` dan memakai `_netdev`.
- [ ] Autofs memakai master map serta map yang benar, dan mount terlepas setelah idle.
- [ ] Semua konfigurasi sementara sudah dibersihkan atau dikembalikan ke snapshot.

Pelajaran terkait: [Mengelola Network-Attached Storage dengan NFS](/system-administration/191-mengelola-network-attached-storage-dengan-nfs), [Automount Network-Attached Storage](/system-administration/193-automount-network-attached-storage), dan [Lab: Mengakses Network-Attached Storage](/system-administration/195-lab-mengakses-network-attached-storage).
