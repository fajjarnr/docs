# Membuat dan Memperluas Logical Volume

LVM menambahkan lapisan abstraksi di atas disk fisik sehingga ruang dapat dialokasikan dan diperluas tanpa memformat ulang filesystem. Pelajaran ini membahas pembuatan physical volume, volume group, logical volume, filesystem XFS, perluasan online, dan pendaftaran mount permanen di RHEL 9.

## Tiga lapisan LVM

LVM menyusun storage dalam tiga tingkat:

- Physical volume (PV): disk atau partisi yang diserahkan ke LVM.
- Volume group (VG): kumpulan PV yang menjadi satu kolam ruang.
- Logical volume (LV): potongan ruang dari VG yang diformat dan di-mount.

Alurnya adalah `disk -> PV -> VG -> LV -> filesystem -> mount point`. Dengan lapisan ini, ruang dari disk baru dapat ditambahkan ke VG lalu dialokasikan ke LV yang sudah ada.

## Membuat PV, VG, dan LV

Periksa perangkat target, lalu buat lapisan LVM:

```bash
lsblk -f /dev/vdb
sudo pvcreate /dev/vdb
sudo vgcreate vgdata /dev/vdb
sudo lvcreate -L 5G -n lvdata vgdata
sudo pvs
sudo vgs vgdata
sudo lvs vgdata
```

Contoh output (nilai dapat berbeda):

```text
$ sudo pvs
  PV         VG     Fmt  Attr PSize   PFree
  /dev/vdb   vgdata lvm2 a--  <20.00g <15.00g
$ sudo lvs vgdata
  LV     VG     Attr       LSize
  lvdata vgdata -wi-a----- 5.00g
```

`PFree` dan `VFree` menunjukkan ruang yang masih dapat dialokasikan. Perangkat LV muncul sebagai `/dev/vgdata/lvdata` dan dapat dilihat di `lsblk`. `pvcreate` dan `vgcreate` menimpa signature pada perangkat target; pastikan disk benar dan tidak berisi data.

## Membuat filesystem dan mount

Format LV dengan XFS, pasang, lalu catat UUID untuk fstab:

```bash
sudo mkfs.xfs /dev/vgdata/lvdata
sudo mkdir -p /data
sudo mount /dev/vgdata/lvdata /data
sudo blkid /dev/vgdata/lvdata
findmnt /data
```

Contoh output (nilai dapat berbeda):

```text
/dev/mapper/vgdata-lvdata: UUID="6f1c2a9e-1b2c-4d5e-8f90-123456789abc" BLOCK_SIZE="4096" TYPE="xfs"
TARGET SOURCE                   FSTYPE OPTIONS
/data  /dev/mapper/vgdata-lvdata xfs   rw,relatime,seclabel,attr2,inode64
```

Untuk mount permanen, cadangkan `/etc/fstab`, tambahkan baris dengan UUID, lalu uji:

```text
UUID=6f1c2a9e-1b2c-4d5e-8f90-123456789abc /data xfs defaults 0 0
```

```bash
sudo findmnt --verify
sudo systemctl daemon-reload
sudo umount /data
sudo mount -a
findmnt /data
```

Jangan reboot sebelum `mount -a` berhasil.

## Memperluas logical volume

Jika VG masih memiliki ruang bebas, perbesar LV dan filesystem dalam satu langkah dengan `-r`:

```bash
sudo lvextend -r -L +2G /dev/vgdata/lvdata
df -hT /data
sudo lvs vgdata
```

Contoh output (nilai dapat berbeda):

```text
  Size of logical volume vgdata/lvdata changed from 5.00 GiB (1280 extents) to 7.00 GiB (1792 extents).
  Logical volume vgdata/lvdata successfully resized.
```

Opsi `-r` memanggil `fsadm` untuk memperbesar filesystem. Jika `lvextend` dijalankan tanpa `-r`, perluas XFS yang sedang ter-mount dengan `sudo xfs_growfs /data`. `xfs_growfs` memakai mount point, bukan nama perangkat.

Jika ruang VG kurang, siapkan PV baru pada disk kosong, tambahkan ke VG, lalu perluas LV:

```bash
sudo pvcreate /dev/vdc
sudo vgextend vgdata /dev/vdc
sudo lvextend -r -L +3G /dev/vgdata/lvdata
df -hT /data
```

> [!CAUTION]
> XFS tidak dapat diperkecil. `lvreduce`, `lvremove`, dan `pvcreate` pada perangkat yang salah dapat menghapus data. Selalu cadangkan data penting, periksa `lsblk`, `pvs`, dan `findmnt`, lalu lakukan perubahan pada disk yang tepat.

`lvextend` dapat dijalankan saat filesystem ter-mount. Jangan menjalankan operasi LVM lain pada VG yang sama secara bersamaan, dan jangan mencabut disk saat proses perluasan belum selesai.

## Checklist

- [ ] Perangkat target diverifikasi sebelum `pvcreate` dan `vgcreate`.
- [ ] `pvs`, `vgs`, dan `lvs` menunjukkan PV, VG, dan LV yang benar.
- [ ] LV diformat XFS dan mount permanen memakai UUID lolos `mount -a`.
- [ ] Ruang VG diperiksa sebelum `lvextend`; `-r` atau `xfs_growfs` dijalankan.
- [ ] Tidak ada operasi `lvreduce` pada XFS berisi data.

Pelajaran terkait: [Guided Exercise: Logical Volume](/system-administration/186-guided-exercise-logical-volume), [Mengelola Storage Berlapis](/system-administration/187-mengelola-storage-berlapis), dan [Menambahkan Partisi, Filesystem, dan Mount Persisten](/system-administration/179-menambahkan-partisi-filesystem-dan-mount-persisten).
