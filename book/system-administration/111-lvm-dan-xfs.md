# LVM dan XFS

LVM memberi fleksibilitas ruang di atas disk fisik, sedangkan XFS adalah filesystem default RHEL 9. Kombinasi keduanya memudahkan perluasan volume tanpa memindahkan data. Lesson ini membahas pembuatan PV, VG, LV, filesystem XFS, perluasan online, dan entri `/etc/fstab` yang aman.

## Tiga lapisan LVM

LVM menyusun storage dalam tiga tingkat:

- Physical volume (PV): partisi atau disk yang diserahkan ke LVM.
- Volume group (VG): kumpulan PV yang menjadi satu kolam ruang.
- Logical volume (LV): potongan ruang dari VG yang diformat dan di-mount.

Dengan lapisan ini, ruang dapat ditambah dari disk baru tanpa memformat ulang filesystem. Periksa perangkat sebelum membuat PV:

```bash
lsblk -f /dev/vdb
sudo pvcreate /dev/vdb1
sudo vgcreate vgdata /dev/vdb1
sudo lvcreate -L 10G -n lvdata vgdata
```

Periksa hasilnya dengan `pvs`, `vgs`, dan `lvs`. Nama VG dan LV akan muncul sebagai `/dev/vgdata/lvdata`.

Jika ruang kurang, tambahkan PV baru ke VG:

```bash
sudo pvcreate /dev/vdc1
sudo vgextend vgdata /dev/vdc1
sudo vgs vgdata
```

`pvmove` dapat memindahkan isi satu PV ke PV lain sebelum PV dilepas. Proses ini berjalan bertahap dan tidak boleh terputus, jadi jangan cabut disk selama berlangsung.

## Membuat XFS dan mount

RHEL 9 memakai XFS sebagai filesystem default. Buat filesystem pada logical volume:

```bash
sudo mkfs.xfs /dev/vgdata/lvdata
sudo mkdir -p /data
sudo mount /dev/vgdata/lvdata /data
df -h /data
```

`mkfs.xfs` menolak jika menemukan filesystem, tetapi opsi paksa dapat menghapusnya. Periksa `blkid` dan `lsblk -f` sebelum menjalankan perintah format. Jangan memformat ulang perangkat yang berisi data.

## Memperluas volume

Salah satu keuntungan LVM adalah perluasan online. Setelah ada ruang bebas di VG, perbesar LV dan filesystem sekaligus:

```bash
sudo lvextend -r -L +5G /dev/vgdata/lvdata
df -h /data
```

Opsi `-r` memanggil `fsadm` untuk memperbesar filesystem yang sudah di-mount. Jika ingin langkah manual:

```bash
sudo lvextend -L +5G /dev/vgdata/lvdata
sudo xfs_growfs /data
```

XFS hanya dapat diperbesar, tidak diperkecil. Jika butuh volume lebih kecil, siapkan filesystem baru dan salin data, jangan mengecilkan volume berisi data penting.

## fstab dengan UUID

Mount manual hilang setelah reboot. Daftarkan di `/etc/fstab` memakai UUID agar tidak bergantung pada urutan nama perangkat:

```bash
sudo blkid /dev/vgdata/lvdata
```

```text
UUID=6f1c2a9e-1b2c-4d5e-8f90-123456789abc  /data  xfs  defaults  0 0
```

Uji sebelum reboot:

```bash
sudo mount -a
findmnt /data
```

Jika `mount -a` gagal, jangan reboot. Perbaiki entri sampai bersih. Kesalahan pada `/etc/fstab` dapat membuat sistem gagal boot.

## Ringkasan

- Buat PV, VG, dan LV dengan `pvcreate`, `vgcreate`, dan `lvcreate`.
- Periksa dengan `pvs`, `vgs`, `lvs`, dan `lsblk -f`.
- Format dengan `mkfs.xfs`, mount, lalu catat UUID di `/etc/fstab`.
- Perluas dengan `lvextend -r` atau `xfs_growfs`.
- Uji `mount -a` sebelum reboot.
