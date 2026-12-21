# Lab 14: Menyiapkan Filesystem Data

Anda diminta menyiapkan penyimpanan data tambahan di server lab. Penyimpanan bisa berupa disk kedua di VM atau file loopback bila tidak ada disk fisik tambahan. Lab ini menilai kemandirian Anda memilih filesystem, memasang permanen dengan opsi aman, menguji setelah remount, dan menulis rencana rollback.

## Tujuan, skenario, dan prasyarat

Siapkan filesystem data yang:

- Berada di perangkat terpisah dari root, misalnya `/dev/vdb` atau loopback image.
- Dipasang permanen di `/srv/data` melalui UUID di `/etc/fstab`.
- Memakai XFS atau ext4 dengan opsi `nodev,nosuid,noexec` dan tetap dapat ditulis oleh pemilik yang ditentukan.
- Terbukti tetap terpasang setelah `umount` dan `mount -a`, serta memiliki izin yang benar.

Gunakan VM lab RHEL 9. Pastikan Anda punya akses `sudo` dan konsol atau snapshot VM. Sebelum mulai, segarkan konsep [Mount, fstab, dan Ruang Disk](/system-administration/066-mount-fstab-dan-ruang-disk) serta [Swap dan Opsi Mount yang Aman](/system-administration/067-swap-dan-opsi-mount-aman). Periksa perangkat yang tersedia:

```bash
lsblk -f
sudo blkid
findmnt /
```

Jika memakai disk kedua, pastikan disk itu kosong dan benar targetnya. Jika memakai loopback image, ingat bahwa fstab dengan loop device tidak akan berfungsi setelah reboot tanpa mekanisme tambahan; untuk tugas permanen, pilih disk kedua bila tersedia. Jangan menyentuh partisi yang menopang `/`, `/boot`, atau `/var`.

> [!CAUTION]
> Membuat partisi dan menjalankan `mkfs` menghapus data pada perangkat target secara permanen. Di lab ini, pastikan disk yang dipilih bukan disk sistem, dan jangan jalankan `parted`, `fdisk`, atau `mkfs` pada `/dev/sda` atau perangkat yang sedang di-mount.

## Tugas

1. Pilih dan siapkan perangkat. Untuk disk kedua, buat satu partisi atau gunakan seluruh disk sesuai keputusan Anda. Catat alasan memilih XFS atau ext4.

2. Buat filesystem, lalu catat UUID-nya. Jangan menebak UUID.

3. Siapkan mount point `/srv/data`, tambahkan entri `/etc/fstab` dengan UUID, tipe filesystem, opsi `defaults,nodev,nosuid,noexec`, dan nilai dump/pass yang wajar. Backup fstab sebelum mengubahnya.

4. Validasi fstab, pasang, dan atur kepemilikan direktori untuk pengguna atau grup yang Anda tentukan. Buktikan bahwa file bisa dibuat di sana, tetapi biner tidak bisa dieksekusi dari mount tersebut.

Contoh output (nilai dapat berbeda):

```text
$ findmnt /srv/data
TARGET    SOURCE    FSTYPE OPTIONS
/srv/data /dev/vdb1 xfs    rw,relatime,seclabel,nodev,nosuid,noexec
$ df -hT /srv/data
Filesystem     Type  Size  Used Avail Use% Mounted on
/dev/vdb1      xfs    10G  1.1G  8.9G  11% /srv/data
```

5. Uji siklus remount: lepas mount, jalankan `mount -a`, lalu periksa apakah mount kembali dengan opsi yang sama. Jika memungkinkan di VM lab, reboot dan verifikasi setelah boot.

6. Dokumentasikan rollback: cara melepas mount dengan aman, menghapus entri fstab, dan apa yang terjadi pada data bila filesystem diformat ulang.

## Kriteria verifikasi dan deliverable

- `findmnt /srv/data` menunjukkan sumber UUID dan opsi `nodev,nosuid,noexec`.
- `df -hT /srv/data` menunjukkan tipe filesystem yang dipilih.
- Uji tulis berhasil, sedangkan percobaan menjalankan skrip dari `/srv/data` ditolak dengan pesan izin.
- `findmnt --verify` tidak melaporkan error.
- Catatan berisi UUID, perangkat, tipe filesystem, perintah yang dijalankan, hasil verifikasi, dan rencana rollback.

## Cleanup

Jika ini hanya latihan dan perangkat akan dipakai tugas lain, lepas mount, kembalikan `/etc/fstab` dari backup, dan hapus file loopback. Jangan menghapus partisi atau data yang tidak Anda buat sendiri. Untuk tugas ini, dokumentasi rollback lebih penting daripada menghapus hasil.

## Tugas lanjutan

Tambahkan swap file 512 MB di filesystem data tersebut, aktifkan sementara dengan `swapon`, lalu lepas dengan `swapoff` setelah uji. Jelaskan mengapa menaruh swap di filesystem dengan `noexec` tetap bisa berfungsi atau tidak, dan kapan swap file sebaiknya dihindari.

Pelajaran terkait: [Mount, fstab, dan Ruang Disk](/system-administration/066-mount-fstab-dan-ruang-disk), [Swap dan Opsi Mount yang Aman](/system-administration/067-swap-dan-opsi-mount-aman), dan [Partisi Disk dan Swap](/system-administration/110-partisi-disk-dan-swap).
