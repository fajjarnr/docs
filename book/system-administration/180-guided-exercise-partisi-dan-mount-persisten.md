# Guided Exercise: Partisi dan Mount Persisten

Latihan ini membuat partisi GPT pada disk data, memformatnya XFS, memasangnya sementara, lalu mendaftarkan mount permanen berbasis UUID di `/etc/fstab`. Gunakan VM lab RHEL 9 dengan snapshot dan disk kosong `/dev/vdb`.

## Tujuan dan persiapan

Anda akan memakai `parted`, `mkfs.xfs`, `blkid`, `mount`, dan `/etc/fstab`. Pastikan `/dev/vdb` kosong dan tidak sedang dipakai:

```bash
lsblk -f /dev/vdb
sudo blkid /dev/vdb
sudo fdisk -l /dev/vdb
```

Jika ada filesystem atau partisi di `/dev/vdb`, hentikan dan pilih disk lain. Jangan memakai `/dev/sda` atau disk yang menopang sistem.

> [!CAUTION]
> Langkah di latihan ini menghapus isi `/dev/vdb`. Pastikan nama perangkat dan isinya sebelum menjalankan `parted` atau `mkfs`.

## Langkah 1: Buat tabel GPT dan partisi

```bash
sudo parted -s /dev/vdb mklabel gpt
sudo parted -s /dev/vdb mkpart data xfs 1MiB 2GiB
sudo partprobe /dev/vdb
sudo udevadm settle
lsblk -f /dev/vdb
```

Contoh output (nilai dapat berbeda):

```text
NAME   FSTYPE FSVER LABEL UUID                                 FSAVAIL FSUSE% MOUNTPOINTS
vdb
└─vdb1
```

## Langkah 2: Format XFS dan catat UUID

```bash
sudo mkfs.xfs /dev/vdb1
sudo blkid /dev/vdb1
```

Contoh output (nilai dapat berbeda):

```text
/dev/vdb1: UUID="1b2c3d4e-5f60-4718-9a0b-1c2d3e4f5a6b" BLOCK_SIZE="4096" TYPE="xfs"
```

## Langkah 3: Pasang sementara dan uji tulis

```bash
sudo mkdir -p /mnt/data
sudo mount /dev/vdb1 /mnt/data
sudo tee /mnt/data/uji.txt > /dev/null <<'EOF'
uji mount persisten
EOF
findmnt /mnt/data
cat /mnt/data/uji.txt
```

Pastikan `findmnt` menampilkan `/dev/vdb1`, tipe `xfs`, dan mount point `/mnt/data`.

## Langkah 4: Tambahkan entri fstab dan uji

Cadangkan fstab, ambil UUID, lalu tambahkan entri. Jalankan blok berikut dalam satu sesi agar `uuid` tersedia:

```bash
sudo cp /etc/fstab /etc/fstab.bak
uuid=$(sudo blkid -s UUID -o value /dev/vdb1)
echo "UUID=$uuid /mnt/data xfs defaults,nodev,nosuid 0 0" | sudo tee -a /etc/fstab
sudo findmnt --verify
sudo systemctl daemon-reload
sudo umount /mnt/data
sudo mount -a
findmnt -o TARGET,SOURCE,UUID,OPTIONS /mnt/data
```

Pastikan `findmnt` menampilkan UUID, `nodev,nosuid`, dan sumber `/dev/vdb1`.

## Kriteria verifikasi

- `lsblk -f /dev/vdb` menunjukkan partisi `vdb1` dengan tipe `xfs`.
- `sudo blkid /dev/vdb1` menampilkan UUID yang juga ada di `/etc/fstab`.
- `findmnt -o TARGET,SOURCE,UUID,OPTIONS /mnt/data` menampilkan sumber, UUID, dan opsi `nodev,nosuid`.
- `sudo findmnt --verify` tidak melaporkan error.
- File `uji.txt` masih ada setelah `umount` dan `mount -a`.

## Pembersihan dan pemulihan

Lepas mount, pulihkan fstab dari cadangan, dan hapus mount point:

```bash
sudo umount /mnt/data
sudo cp /etc/fstab.bak /etc/fstab
sudo systemctl daemon-reload
sudo rm -rf /mnt/data
sudo rm -f /etc/fstab.bak
sudo findmnt --verify
```

Untuk mengosongkan disk, hapus partisi setelah mount dilepas:

```bash
sudo wipefs -a /dev/vdb1
sudo parted -s /dev/vdb rm 1
lsblk -f /dev/vdb
```

> [!WARNING]
> `wipefs` dan `parted rm` menghapus partisi dan datanya secara permanen; jalankan hanya pada `/dev/vdb` latihan ini.

Pelajaran terkait: [Menambahkan Partisi, Filesystem, dan Mount Persisten](/system-administration/179-menambahkan-partisi-filesystem-dan-mount-persisten), [Mengelola Swap Space](/system-administration/181-mengelola-swap-space), dan [Lab: Mengelola Storage Dasar](/system-administration/183-lab-mengelola-storage-dasar).
