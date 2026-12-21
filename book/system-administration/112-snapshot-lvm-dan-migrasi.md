# Snapshot LVM dan Migrasi Volume

Snapshot LVM memberi salinan sesaat logical volume tanpa menyalin seluruh data di awal. Fitur ini berguna sebelum perubahan berisiko dan untuk mengambil cadangan konsisten, tetapi bukan pengganti backup. Pelajaran ini membahas pembuatan, pemantauan, penghapusan snapshot, serta memindahkan PV dengan `pvmove`.

## Kapan snapshot berguna

Snapshot menyimpan kondisi volume pada satu titik waktu. Saat data asli berubah, blok lama disalin ke ruang snapshot sehingga snapshot tetap berisi keadaan awal. Gunakan untuk:

- Mengambil cadangan file yang konsisten saat aplikasi sedang menulis.
- Menguji perubahan konfigurasi atau pembaruan dengan jalur kembali cepat.
- Menyalin data ke mount sementara tanpa menghentikan layanan utama.

Snapshot berada di volume group yang sama dengan volume asli. Jika VG atau disk fisik rusak, snapshot ikut hilang. Untuk melindungi dari kegagalan disk atau penghapusan tidak sengaja, tetap buat backup di media lain.

Alur snapshot dan migrasi PV:

```mermaid
flowchart TD
    A[Volume asli lvdata] --> B[lvcreate -s snapshot]
    B --> C[Backup atau uji perubahan]
    C --> D[Verifikasi selesai]
    D --> E[lvremove snapshot]
    F[PV lama vdb1] --> G[pvmove ke PV tujuan vdc1]
    G --> H[vgreduce vgdata vdb1]
    H --> I[pvremove vdb1]
```

## Membuat dan memeriksa snapshot

Pastikan VG punya ruang bebas yang cukup:

```bash
sudo vgs vgdata
sudo lvs /dev/vgdata
sudo lvcreate -L 2G -s -n lvdata_snap /dev/vgdata/lvdata
sudo lvs -o lv_name,lv_size,lv_attr,data_percent /dev/vgdata
```

Contoh output (nilai dapat berbeda):

```text
$ sudo lvs -o lv_name,lv_size,lv_attr,data_percent /dev/vgdata
  LV          LSize  Attr        Data%
  lvdata      10.00g -wi-ao----
  lvdata_snap  2.00g swi-a-s---  0.01
```

Snapshot XFS mewarisi UUID yang sama dengan volume asli. Agar dapat di-mount, gunakan opsi `nouuid` dan mode baca saja:

```bash
sudo mkdir -p /mnt/snap
sudo mount -o ro,nouuid /dev/vgdata/lvdata_snap /mnt/snap
ls /mnt/snap
sudo umount /mnt/snap
```

Jangan menulis ke snapshot XFS yang di-mount dengan `nouuid`, karena keduanya memakai UUID sama dan dapat membingungkan alat pemulihan.

## Kapasitas snapshot dan risiko penuh

Ukuran snapshot adalah batas ruang untuk perubahan, bukan ukuran data awal. Jika volume asli banyak berubah dan snapshot habis, snapshot menjadi tidak dapat dipakai. Pantau pemakaiannya:

```bash
sudo lvs -o lv_name,data_percent,lv_attr /dev/vgdata
```

Nilai `data_percent` mendekati 100 berarti snapshot hampir penuh. Hapus snapshot segera setelah selesai:

```bash
sudo lvremove /dev/vgdata/lvdata_snap
sudo lvs /dev/vgdata
```

> [!CAUTION]
> `lvremove` menghapus logical volume beserta datanya tanpa dapat dibatalkan. Pastikan nama snapshot benar dan backup sudah terverifikasi sebelum menjalankannya; jangan gunakan wildcard untuk menghapus volume.

Perkirakan perubahan selama snapshot hidup. Untuk volume yang ramai menulis, beri ukuran lebih besar atau hidupkan snapshot sesingkat mungkin. Jangan menghapus snapshot sebelum memastikan backup atau verifikasi selesai. Dasar LVM, PV, VG, dan perluasan XFS dibahas di [LVM dan XFS](/system-administration/111-lvm-dan-xfs).

> [!TIP]
> Pantau snapshot secara berkala dengan `watch sudo lvs -o lv_name,data_percent /dev/vgdata`. Snapshot yang penuh tidak lagi melindungi keadaan awal dan dapat mengganggu mount.

## Memindahkan PV dengan pvmove

Saat satu disk akan diganti, pindahkan extents ke PV lain di VG yang sama. `pvmove` berjalan online dan menyalin data bertahap:

```bash
sudo pvs
sudo pvmove /dev/vdb1 /dev/vdc1
sudo vgreduce vgdata /dev/vdb1
sudo pvremove /dev/vdb1
```

Contoh output (nilai dapat berbeda):

```text
$ sudo pvmove /dev/vdb1 /dev/vdc1
  /dev/vdb1: Moved: 12.5%
  /dev/vdb1: Moved: 100.0%
$ sudo pvs
  PV         VG     Fmt  Attr PSize   PFree
  /dev/vdb1         lvm2 ---  <20.00g <20.00g
  /dev/vdc1  vgdata lvm2 a--  <20.00g <20.00g
```

> [!WARNING]
> Jangan mencabut disk sumber, menjalankan operasi LVM lain pada VG yang sama, atau mematikan server selama `pvmove` berjalan. Jika proses terputus, periksa status dengan `lvs -a` dan pertimbangkan `pvmove --abort` sebelum mengulang setelah memahami kondisi VG.

Sebelum migrasi, pastikan PV tujuan punya ruang cukup, backup terbaru tersedia, dan tidak ada operasi lain pada VG selama proses berjalan. Catat kapasitas serta lokasi extents sebelum memindahkan data agar kondisi setelah `vgreduce` dapat diverifikasi. Jangan cabut disk sumber sebelum `pvmove` selesai. Setelah `vgreduce`, periksa kembali `pvs` dan `vgs` agar tidak ada PV hilang atau extents tersisa. Untuk perluasan volume setelah migrasi, lihat [Lab 23: Ekspansi Storage Server](/system-administration/114-lab-23-ekspansi-storage). Persiapan partisi pada disk pengganti dibahas di [Partisi Disk dan Swap](/system-administration/110-partisi-disk-dan-swap).

## Ringkasan

- Snapshot LVM adalah titik pemulihan cepat, bukan backup.
- Buat dengan `lvcreate -s`, pantau `data_percent`, dan hapus dengan `lvremove`.
- Mount snapshot XFS secara read-only dengan `nouuid`.
- `pvmove` memindahkan data antar PV secara online; jangan mengganggu prosesnya.

Pelajaran terkait: [LVM dan XFS](/system-administration/111-lvm-dan-xfs), [Guided Exercise 23: LVM dan XFS](/system-administration/113-guided-exercise-23-storage), dan [Lab 23: Ekspansi Storage Server](/system-administration/114-lab-23-ekspansi-storage).
