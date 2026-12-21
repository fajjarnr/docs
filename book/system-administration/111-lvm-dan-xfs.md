# LVM dan XFS

LVM memberi fleksibilitas ruang di atas disk fisik, sedangkan XFS adalah filesystem default RHEL 9. Kombinasi keduanya memudahkan perluasan volume tanpa memindahkan data. Pelajaran ini membahas pembuatan PV, VG, LV, filesystem XFS, perluasan online, dan entri `/etc/fstab` yang aman.

## Tiga lapisan LVM

LVM menyusun storage dalam tiga tingkat:

- Physical volume (PV): partisi atau disk yang diserahkan ke LVM.
- Volume group (VG): kumpulan PV yang menjadi satu kolam ruang.
- Logical volume (LV): potongan ruang dari VG yang diformat dan di-mount.

Alur pembuatan storage dari disk kosong sampai ter-mount:

```mermaid
flowchart LR
    A[Disk /dev/vdb] --> B[Partisi /dev/vdb1]
    B --> C[PV pvcreate]
    C --> D[VG vgdata]
    D --> E[LV lvdata]
    E --> F[XFS mkfs.xfs]
    F --> G[Mount /data]
```

Dengan lapisan ini, ruang dapat ditambah dari disk baru tanpa memformat ulang filesystem. Persiapan partisi dan swap dibahas di [Partisi Disk dan Swap](/system-administration/110-partisi-disk-dan-swap). Periksa perangkat sebelum membuat PV:

```bash
lsblk -f /dev/vdb
sudo pvcreate /dev/vdb1
sudo vgcreate vgdata /dev/vdb1
sudo lvcreate -L 10G -n lvdata vgdata
```

Periksa hasilnya dengan `pvs`, `vgs`, dan `lvs`. Nama VG dan LV akan muncul sebagai `/dev/vgdata/lvdata`.

```bash
sudo pvs
sudo vgs vgdata
sudo lvs vgdata
```

Contoh output (nilai dapat berbeda):

```text
$ sudo pvs
  PV         VG     Fmt  Attr PSize   PFree
  /dev/vdb1  vgdata lvm2 a--  <20.00g <10.00g
$ sudo vgs vgdata
  VG     #PV #LV #SN Attr   VSize   VFree
  vgdata   1   1   0 wz--n- <20.00g <10.00g
$ sudo lvs vgdata
  LV     VG     Attr       LSize  Pool Origin Data%  Meta%  Move Log Cpy%Sync Convert
  lvdata vgdata -wi-ao---- 10.00g
```

`PFree` di VG adalah ruang yang dapat dialokasikan ke LV baru atau perluasan. Jika ruang kurang, tambahkan PV baru ke VG:

```bash
sudo pvcreate /dev/vdc1
sudo vgextend vgdata /dev/vdc1
sudo vgs vgdata
```

`pvmove` dapat memindahkan isi satu PV ke PV lain sebelum PV dilepas. Proses ini berjalan bertahap dan tidak boleh terputus, jadi jangan cabut disk selama berlangsung. Detail snapshot dan migrasi PV ada di [Snapshot LVM dan Migrasi Volume](/system-administration/112-snapshot-lvm-dan-migrasi).

> [!WARNING]
> Jangan menjalankan `pvmove`, `vgextend`, atau operasi LVM lain pada VG yang sama secara bersamaan. Hentikan proses yang tidak selesai dengan benar sebelum mencabut disk.

## Membuat XFS dan mount

RHEL 9 memakai XFS sebagai filesystem default. Buat filesystem pada logical volume:

```bash
sudo mkfs.xfs /dev/vgdata/lvdata
sudo mkdir -p /data
sudo mount /dev/vgdata/lvdata /data
df -h /data
```

Contoh output (nilai dapat berbeda):

```text
$ sudo mkfs.xfs /dev/vgdata/lvdata
meta-data=/dev/vgdata/lvdata  isize=512  agcount=4, agsize=655360 blks
         =                      sectsz=512   attr=2, projid32bit=1
data     =                      bsize=4096   blocks=2621440, imaxpct=25
realtime =none                   extsz=4096   blocks=0, rtextents=0
$ df -h /data
Filesystem               Size  Used Avail Use% Mounted on
/dev/mapper/vgdata-lvdata  10G  104M   10G   2% /data
```

`mkfs.xfs` menolak jika menemukan filesystem, tetapi opsi paksa dapat menghapusnya. Periksa `blkid` dan `lsblk -f` sebelum menjalankan perintah format. Jangan memformat ulang perangkat yang berisi data.

> [!CAUTION]
> `mkfs.xfs` dan opsi `-f` menulis ulang struktur filesystem dan menghapus data lama. Pastikan perangkat benar, tidak ter-mount, dan sudah dicadangkan sebelum memformat.

## Memperluas volume

Salah satu keuntungan LVM adalah perluasan online. Setelah ada ruang bebas di VG, perbesar LV dan filesystem sekaligus:

```bash
sudo lvextend -r -L +5G /dev/vgdata/lvdata
df -h /data
```

Contoh output (nilai dapat berbeda):

```text
$ sudo lvextend -r -L +5G /dev/vgdata/lvdata
  Size of logical volume vgdata/lvdata changed from 10.00 GiB (2560 extents) to 15.00 GiB (3840 extents).
  Logical volume vgdata/lvdata successfully resized.
meta-data=/dev/mapper/vgdata-lvdata isize=512 agcount=4, agsize=983040 blks
data     =                       bsize=4096 blocks=3932160, imaxpct=25
```

Opsi `-r` memanggil `fsadm` untuk memperbesar filesystem yang sudah di-mount. Jika ingin langkah manual:

```bash
sudo lvextend -L +5G /dev/vgdata/lvdata
sudo xfs_growfs /data
```

XFS hanya dapat diperbesar, tidak dapat diperkecil. Jika butuh volume lebih kecil, siapkan filesystem baru dan salin data, jangan mengecilkan volume berisi data penting. Perbedaan online dan offline perlu dipahami: memperbesar XFS pada mount point yang aktif berjalan online, sedangkan filesystem yang tidak ter-mount harus di-mount lebih dulu atau ditangani dengan hati-hati. Jangan menjalankan `xfs_growfs` pada path yang salah; periksa `findmnt /data` sebelum memperluas.

> [!CAUTION]
> Jangan menggunakan `lvreduce` atau `lvremove` pada volume berisi data tanpa backup teruji. XFS tidak mendukung pengecilan, dan `lvremove` menghapus logical volume beserta isinya secara permanen.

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

Jika `mount -a` gagal, jangan reboot. Perbaiki entri sampai bersih. Kesalahan pada `/etc/fstab` dapat membuat sistem gagal boot. Opsi mount dan pemeriksaan fstab lanjutan ada di [Mount, fstab, dan Ruang Disk](/system-administration/066-mount-fstab-dan-ruang-disk).

> [!TIP]
> Cadangkan `/etc/fstab` sebelum mengedit dan jalankan `sudo findmnt --verify`. Jika Anda memakai path `/dev/vgdata/lvdata` alih-alih UUID, pastikan nama VG dan LV tidak berubah.

## Ringkasan

- Buat PV, VG, dan LV dengan `pvcreate`, `vgcreate`, dan `lvcreate`.
- Periksa dengan `pvs`, `vgs`, `lvs`, dan `lsblk -f`.
- Format dengan `mkfs.xfs`, mount, lalu catat UUID di `/etc/fstab`.
- Perluas dengan `lvextend -r` atau `xfs_growfs`.
- Uji `mount -a` sebelum reboot.

Pelajaran terkait: [Partisi Disk dan Swap](/system-administration/110-partisi-disk-dan-swap), [Snapshot LVM dan Migrasi Volume](/system-administration/112-snapshot-lvm-dan-migrasi), dan [Lab 23: Ekspansi Storage Server](/system-administration/114-lab-23-ekspansi-storage).
