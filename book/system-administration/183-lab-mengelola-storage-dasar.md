# Lab: Mengelola Storage Dasar

Server lab membutuhkan ruang data dan swap tambahan pada disk kosong `/dev/vdb`. Anda harus membuat partisi, memformat filesystem, mengaktifkan swap, mendaftarkan keduanya secara permanen, lalu membuktikan hasilnya tetap ada setelah reboot.

## Tujuan

- Membuat dua partisi GPT pada disk kosong untuk data XFS dan swap.
- Memasang `/srv/data` secara permanen dengan opsi `nodev,nosuid`.
- Mengaktifkan swap partisi secara permanen dan memverifikasi fstab.
- Menyiapkan langkah pembersihan dan rollback.

## Persiapan

Gunakan VM lab RHEL 9 dengan snapshot, akses `sudo`, dan akses konsol. Pastikan `/dev/vdb` adalah disk kosong berukuran minimal 4 GiB, bukan disk sistem:

```bash
lsblk -f /dev/vdb
sudo blkid /dev/vdb
sudo parted -s /dev/vdb unit MiB print 2>/dev/null || true
```

Jika partisi atau filesystem sudah ada di `/dev/vdb`, hentikan dan pilih disk kosong lain. Jangan menyentuh `/dev/sda` dan perangkat yang menopang `/`, `/boot`, atau `/var`.

> [!CAUTION]
> `parted`, `mkfs`, `mkswap`, dan `wipefs` menghapus data secara permanen. Pastikan targetnya `/dev/vdb` yang kosong dan sudah ada snapshot sebelum melanjutkan.

## Langkah 1: Buat partisi GPT

```bash
sudo parted -s /dev/vdb mklabel gpt
sudo parted -s /dev/vdb mkpart data xfs 1MiB 2GiB
sudo parted -s /dev/vdb mkpart swap linux-swap 2GiB 3GiB
sudo partprobe /dev/vdb
sudo udevadm settle
lsblk -f /dev/vdb
```

Hasil yang diharapkan: `vdb1` sekitar 2 GiB dan `vdb2` sekitar 1 GiB, belum berisi filesystem.

## Langkah 2: Format dan aktifkan

```bash
sudo mkfs.xfs /dev/vdb1
sudo mkswap /dev/vdb2
sudo blkid /dev/vdb1 /dev/vdb2
sudo mkdir -p /srv/data
sudo mount /dev/vdb1 /srv/data
sudo swapon /dev/vdb2
echo "data awal" | sudo tee /srv/data/uji.txt > /dev/null
findmnt /srv/data
swapon --show
```

Catat UUID kedua perangkat dari `blkid`. Jangan menyalin UUID dari ingatan.

## Langkah 3: Daftarkan mount dan swap secara permanen

Cadangkan `/etc/fstab`, lalu tambahkan kedua entri dengan UUID:

```bash
sudo cp /etc/fstab /etc/fstab.bak
data_uuid=$(sudo blkid -s UUID -o value /dev/vdb1)
swap_uuid=$(sudo blkid -s UUID -o value /dev/vdb2)
printf 'UUID=%s /srv/data xfs defaults,nodev,nosuid 0 0\nUUID=%s none swap defaults 0 0\n' \
  "$data_uuid" "$swap_uuid" | sudo tee -a /etc/fstab
```

Validasi dan uji ulang sebelum reboot:

```bash
sudo findmnt --verify
sudo systemctl daemon-reload
sudo umount /srv/data
sudo swapoff /dev/vdb2
sudo mount -a
sudo swapon -a
findmnt -o TARGET,SOURCE,FSTYPE,OPTIONS /srv/data
swapon --show
```

Jika `mount -a` atau `swapon -a` gagal, jangan reboot; perbaiki fstab lebih dulu.

## Langkah 4: Uji persistensi setelah reboot

Jika VM lab memiliki snapshot dan konsol, reboot lalu jalankan:

```bash
findmnt -o TARGET,SOURCE,FSTYPE,OPTIONS /srv/data
df -hT /srv/data
swapon --show
cat /srv/data/uji.txt
sudo findmnt --verify
```

Contoh output (nilai dapat berbeda):

```text
TARGET    SOURCE    FSTYPE OPTIONS
/srv/data /dev/vdb1 xfs    rw,relatime,seclabel,nodev,nosuid
NAME      TYPE      SIZE USED PRIO
/dev/vdb2 partition   1G   0B   -2
data awal
Success, no errors or warnings detected.
```

## Kriteria verifikasi

- `lsblk -f /dev/vdb` menunjukkan `vdb1` bertipe `xfs` dan `vdb2` bertipe `swap`.
- `findmnt -o TARGET,SOURCE,FSTYPE,OPTIONS /srv/data` menampilkan XFS dengan `nodev,nosuid`.
- `swapon --show` menampilkan `/dev/vdb2` sekitar 1 GiB.
- `/etc/fstab` memakai UUID untuk data dan swap.
- `sudo findmnt --verify` tidak melaporkan error dan `uji.txt` masih terbaca setelah reboot.

## Pembersihan dan pemulihan

Setelah dinilai, lepas mount dan swap, pulihkan fstab, lalu hapus partisi lab:

```bash
sudo umount /srv/data
sudo swapoff /dev/vdb2
sudo cp /etc/fstab.bak /etc/fstab
sudo systemctl daemon-reload
sudo rm -f /etc/fstab.bak
sudo rm -rf /srv/data
sudo wipefs -a /dev/vdb1 /dev/vdb2
sudo parted -s /dev/vdb rm 2 rm 1
lsblk -f /dev/vdb
sudo findmnt --verify
```

> [!WARNING]
> `wipefs` dan `parted rm` menghapus seluruh data di partisi lab. Jika VM akan dipakai untuk latihan lain atau ragu, kembalikan VM dari snapshot daripada menghapus manual.

Pelajaran terkait: [Menambahkan Partisi, Filesystem, dan Mount Persisten](/system-administration/179-menambahkan-partisi-filesystem-dan-mount-persisten), [Mengelola Swap Space](/system-administration/181-mengelola-swap-space), dan [Membuat dan Memperluas Logical Volume](/system-administration/185-membuat-dan-memperluas-logical-volume).
