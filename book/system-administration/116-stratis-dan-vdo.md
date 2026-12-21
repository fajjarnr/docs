# Stratis dan VDO

Storage di RHEL 9 dapat dikelola dengan lapisan yang lebih tinggi dari LVM biasa. Stratis menyederhanakan pool, filesystem tipis, dan snapshot, sedangkan VDO menghemat kapasitas dengan deduplikasi dan kompresi. Pelajaran ini membahas kapan keduanya berguna, cara dasar mengelolanya, dan batasannya.

## Memilih lapisan

LUKS mengenkripsi di level blok, LVM mengatur alokasi ruang, Stratis membungkus LVM dan XFS menjadi antarmuka pool, dan VDO menyisipkan kompresi serta deduplikasi. Keduanya tidak saling menggantikan:

- Stratis cocok saat Anda ingin pool, filesystem tipis, dan snapshot tanpa mengurus LVM manual.
- VDO cocok saat kapasitas fisik terbatas dan data banyak berulang, misalnya image VM atau arsip.
- LUKS tetap dipakai bila data harus terlindungi saat disk dicuri.

Jangan menumpuk lapisan tanpa alasan jelas dan tanpa mencatat urutannya. Panduan memilih lapisan:

```mermaid
flowchart TD
    A[Kebutuhan storage] --> B{Data harus terlindungi saat disk dicuri}
    B -- Ya --> C[LUKS di lapisan blok]
    B -- Tidak --> D{Apa tujuan utama}
    C --> D
    D -- Pool tipis dan snapshot --> E[Stratis]
    D -- Hemat kapasitas data berulang --> F[VDO]
    D -- Kontrol manual penuh --> G[LVM dan XFS]
    E --> H[stratisd pool filesystem snapshot]
    F --> I[LVM-VDO deduplikasi kompresi]
    G --> J[PV VG LV XFS]
```

Dasar LVM dan XFS untuk opsi manual ada di [LVM dan XFS](/system-administration/111-lvm-dan-xfs), sedangkan enkripsi lapisan blok dibahas di [Enkripsi Storage dengan LUKS](/system-administration/115-enkripsi-luks).

## Stratis: pool, filesystem, dan snapshot

Instal paket dan aktifkan layanan lebih dulu:

```bash
sudo dnf install stratisd stratis-cli
sudo systemctl enable --now stratisd
```

Buat pool dari satu atau beberapa perangkat:

```bash
sudo stratis pool create pool1 /dev/vdb
sudo stratis pool list
```

Contoh output (nilai dapat berbeda):

```text
$ sudo stratis pool list
Name    Total Physical   Properties
pool1   20 GiB / 20 GiB   ~Ca, ~Cr
```

> [!CAUTION]
> `stratis pool create` memakai perangkat yang diberikan dan dapat menimpa isi lama. Pastikan perangkat kosong, tidak ter-mount, dan tidak dipakai LVM atau filesystem lain.

Buat filesystem di dalam pool, lalu mount:

```bash
sudo stratis filesystem create pool1 fs1
sudo mkdir -p /srv/data
sudo mount /dev/stratis/pool1/fs1 /srv/data
```

Filesystem Stratis bersifat tipis, jadi ruang dialokasikan saat data ditulis. Pantau ruang pool agar tidak penuh tiba-tiba. Untuk fstab, gunakan opsi `x-systemd.requires=stratisd.service` agar mount menunggu layanan siap.

Snapshot dapat dibuat cepat karena filesystem bersifat copy-on-write:

```bash
sudo stratis filesystem snapshot pool1 fs1 snap1
sudo stratis filesystem list pool1
```

Snapshot berguna untuk mencadangkan kondisi sebelum perubahan berisiko atau menguji pembaruan. Snapshot bukan pengganti backup: jika pool atau perangkat fisik rusak, snapshot ikut hilang. Hapus snapshot lama agar ruang pool tidak habis.

## VDO: deduplikasi dan kompresi

Di RHEL 9, VDO tidak lagi dikelola lewat subperintah `vdo create`, melainkan terintegrasi langsung ke LVM (LVM-VDO). Instal paket yang diperlukan, lalu buat PV, VG, dan logical volume bertipe `vdo`:

```bash
sudo dnf install lvm2 vdo kmod-kvdo
sudo pvcreate /dev/vdb
sudo vgcreate vg_vdo /dev/vdb
sudo lvcreate --type vdo --name vdo1 --size 20G --virtualsize 100G vg_vdo
sudo lvs -o name,size,data_percent,vdo_saving_percent vg_vdo
sudo vdostats --human-readable
```

Contoh output (nilai dapat berbeda):

```text
$ sudo lvs -o name,size,data_percent,vdo_saving_percent vg_vdo
  LV   LSize    Data%  Saving%
  vdo1 100.00g  12.34    45.67
$ sudo vdostats --human-readable
Device                   Size    Used   Available  Use%  Space saving%
/dev/mapper/vg_vdo-vdo1  20.00G  2.40G  17.60G     12%   45%
```

Ukuran logis (`--virtualsize`) boleh lebih besar dari kapasitas fisik (`--size`) selama rasio penghematan mencukupi. Perangkat hasilnya adalah `/dev/vg_vdo/vdo1`, lalu format dengan opsi `-K` agar `mkfs.xfs` tidak mengirim discard awal ke blok kosong:

```bash
sudo mkfs.xfs -K /dev/vg_vdo/vdo1
sudo mkdir -p /data
sudo mount /dev/vg_vdo/vdo1 /data
```

VDO menambah beban CPU dan memori. Penghematan baru terlihat setelah data ditulis dan diproses, bukan sejak awal. VDO juga tidak menambah keandalan: jika perangkat fisik gagal, data hilang. Padukan dengan RAID atau replikasi.

> [!WARNING]
> Jangan mengandalkan `--virtualsize` yang jauh melebihi kapasitas fisik tanpa data yang benar-benar berulang. Jika rasio penghematan tidak tercapai, volume VDO dapat kehabisan ruang fisik dan menolak penulisan.

## Peringatan operasional

- Cadangkan data sebelum membuat ulang pool, header, atau filesystem.
- Pantau ruang pool Stratis dan `vdostats`; kapasitas tipis bisa penuh mendadak.
- Uji mount dan fstab sebelum reboot.
- Jangan menjadikan snapshot satu-satunya cadangan.
- Catat lapisan yang dipakai dan cara memulihkannya.

> [!TIP]
> Pantau ruang pool Stratis dan `vdostats` secara berkala. Untuk prosedur perawatan, pencadangan header LUKS, dan pemulihan bertahap, lihat [Perawatan dan Pemulihan Storage Berlapis](/system-administration/117-perawatan-storage-berlapis).

## Ringkasan

Stratis menyediakan pool, filesystem tipis, dan snapshot melalui `stratisd`. VDO menghemat ruang dengan deduplikasi dan kompresi tetapi butuh CPU dan tetap memerlukan backup. Pilih teknologi sesuai kebutuhan, dan uji setiap perubahan pada sistem yang bisa di-reboot.

Pelajaran terkait: [LVM dan XFS](/system-administration/111-lvm-dan-xfs), [Enkripsi Storage dengan LUKS](/system-administration/115-enkripsi-luks), dan [Perawatan dan Pemulihan Storage Berlapis](/system-administration/117-perawatan-storage-berlapis).
