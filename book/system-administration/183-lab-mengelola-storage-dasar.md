# Lab: Mengelola Storage Dasar

Satu disk kosong harus melayani dua kebutuhan sekaligus: ruang data yang terpasang permanen dan dua area swap dengan prioritas berbeda. Anda harus memilih disk yang tepat, membuat tiga partisi GPT, mencatat UUID, lalu membuktikan semuanya bertahan setelah reboot.

Di lingkungan kelas RH134, jalankan `lab start storage-review`, lalu `lab grade storage-review` dan `lab finish storage-review` setelah pekerjaan selesai. Di VM mandiri, gunakan prosedur verifikasi manual di bawah.

## Tujuan

- Mengenali disk yang belum terpakai dan menulis label GPT.
- Membuat partisi XFS dan dua partisi linux-swap.
- Mendaftarkan mount dengan UUID serta opsi `nodev,nosuid`.
- Mengatur prioritas swap melalui `pri` di `/etc/fstab`.
- Menyiapkan pembersihan dan rollback.

## Persiapan

Gunakan VM RHEL 9 dengan snapshot, akses `sudo`, dan akses konsol. Periksa daftar disk terlebih dahulu:

```bash
lsblk
```

```text
NAME   MAJ:MIN RM  SIZE RO TYPE MOUNTPOINTS
vda    252:0    0   10G  0 disk
├─vda1 252:1    0    1M  0 part
├─vda2 252:2    0  200M  0 part /boot/efi
├─vda3 252:3    0  500M  0 part /boot
└─vda4 252:4    0  9.3G  0 part /
vdb    252:16   0    5G  0 disk
vdc    252:32   0    5G  0 disk
vdd    252:48   0    5G  0 disk
```

Disk pertama yang belum terpakai adalah `/dev/vdb`. Pastikan labelnya belum dikenal:

```bash
sudo parted /dev/vdb print
```

```text
Error: /dev/vdb: unrecognised disk label
Partition Table: unknown
```

Jangan menyentuh `/dev/vda` dan perangkat yang menopang `/`, `/boot`, atau `/var`.

> [!CAUTION]
> `parted`, `mkfs`, `mkswap`, dan `wipefs` menghapus data secara permanen. Pastikan targetnya `/dev/vdb` yang kosong dan snapshot sudah tersedia sebelum melanjutkan.

## Langkah 1: Tulis GPT dan buat partisi data

Ukuran antara `1,8 GB` dan `2,2 GB` masih diterima untuk partisi data:

```bash
sudo parted -s /dev/vdb mklabel gpt
sudo parted -s /dev/vdb mkpart backup xfs 2048s 2GB
sudo parted -s /dev/vdb print
sudo udevadm settle
```

```text
Number  Start   End     Size    File system  Name    Flags
 1      1049kB  2000MB  1999MB               backup
```

Jenis filesystem yang disebut saat `mkpart` hanya label; filesystem sesungguhnya dibuat oleh `mkfs`.

## Langkah 2: Format XFS dan pasang sementara

```bash
sudo mkfs.xfs /dev/vdb1
sudo mkdir -p /srv/data
sudo blkid /dev/vdb1
sudo mount /dev/vdb1 /srv/data
echo "data awal" | sudo tee /srv/data/uji.txt > /dev/null
findmnt /srv/data
```

UUID juga bisa diambil dengan `lsblk --fs /dev/vdb1`. Catat nilai itu untuk fstab.

## Langkah 3: Buat dua partisi swap

Baca posisi akhir partisi pertama dari `parted /dev/vdb print`, lalu pakai sebagai awal `swap1`. Ukuran antara `460 MB` dan `564 MB` masih diterima:

```bash
sudo parted -s /dev/vdb mkpart swap1 linux-swap 2000M 2512M
sudo parted -s /dev/vdb mkpart swap2 linux-swap 2512M 3024M
sudo parted -s /dev/vdb print
sudo udevadm settle
```

```text
Number  Start   End     Size    File system  Name    Flags
 1      1049kB  2000MB  1999MB               backup
 2      2000MB  2512MB  513MB                swap1   swap
 3      2512MB  3024MB  512MB                swap2   swap
```

`swap1` dimulai di `2000MB` dan diakhiri `2512MB`; `swap2` melanjutkannya sampai `3024MB`.

## Langkah 4: Inisialisasi dan utamakan swap2

`512 MB` kira-kira setara `488 MiB`. Beri `swap2` prioritas lebih tinggi agar kernel memakainya lebih dulu:

```bash
sudo mkswap /dev/vdb2
sudo mkswap /dev/vdb3
sudo lsblk --fs /dev/vdb2 /dev/vdb3
```

```text
Setting up swapspace version 1, size = 489 MiB (512749568 bytes)
no label, UUID=87976166-4697-47b7-86d1-73a02f0fc803
Setting up swapspace version 1, size = 488 MiB (511700992 bytes)
no label, UUID=4d9b847b-98e0-4d4e-9ef7-dfaaf736b942
```

## Langkah 5: Daftarkan semua entri di fstab

Cadangkan `/etc/fstab`, lalu tulis tiga entri memakai UUID hasil pengukuran. Gunakan `pri=10` untuk `swap1` dan `pri=20` untuk `swap2`:

```bash
sudo cp /etc/fstab /etc/fstab.bak
data_uuid=$(sudo blkid -s UUID -o value /dev/vdb1)
swap1_uuid=$(sudo blkid -s UUID -o value /dev/vdb2)
swap2_uuid=$(sudo blkid -s UUID -o value /dev/vdb3)
printf 'UUID=%s /srv/data xfs defaults,nodev,nosuid 0 0\nUUID=%s none swap pri=10 0 0\nUUID=%s none swap pri=20 0 0\n' \
  "$data_uuid" "$swap1_uuid" "$swap2_uuid" | sudo tee -a /etc/fstab
```

Validasi dan uji ulang sebelum reboot:

```bash
sudo findmnt --verify
sudo systemctl daemon-reload
sudo umount /srv/data
sudo swapoff /dev/vdb2
sudo swapoff /dev/vdb3
sudo mount -a
sudo swapon -a
findmnt -o TARGET,SOURCE,FSTYPE,OPTIONS /srv/data
swapon --show
```

```text
NAME      TYPE      SIZE USED PRIO
/dev/vdb2 partition 489M   0B  10
/dev/vdb3 partition 488M   0B  20
```

Bila `mount -a` atau `swapon -a` gagal, jangan reboot; perbaiki fstab lebih dulu.

## Langkah 6: Uji persistensi setelah reboot

```bash
sudo systemctl reboot
```

Setelah masuk lagi:

```bash
findmnt -o TARGET,SOURCE,FSTYPE,OPTIONS /srv/data
df -hT /srv/data
swapon --show
cat /srv/data/uji.txt
sudo findmnt --verify
```

Mount XFS dengan opsi `nodev,nosuid`, kedua swap aktif dengan prioritas `10` dan `20`, serta berkas uji masih terbaca.

## Kriteria verifikasi

- `lsblk -f /dev/vdb` menunjukkan `vdb1` bertipe `xfs`, `vdb2` dan `vdb3` bertipe `swap`.
- `findmnt -o TARGET,SOURCE,FSTYPE,OPTIONS /srv/data` menampilkan XFS dengan `nodev,nosuid`.
- `swapon --show` menampilkan kedua partisi dengan prioritas `10` dan `20`.
- `/etc/fstab` memakai UUID untuk ketiga entri.
- `sudo findmnt --verify` tidak melaporkan error dan `uji.txt` tetap terbaca setelah reboot.

## Pembersihan dan pemulihan

Lepas mount dan swap, pulihkan fstab, lalu hapus partisi lab:

```bash
sudo umount /srv/data
sudo swapoff /dev/vdb2
sudo swapoff /dev/vdb3
sudo cp /etc/fstab.bak /etc/fstab
sudo systemctl daemon-reload
sudo rm -f /etc/fstab.bak
sudo rm -rf /srv/data
sudo wipefs -a /dev/vdb1 /dev/vdb2 /dev/vdb3
sudo parted -s /dev/vdb rm 3 rm 2 rm 1
lsblk -f /dev/vdb
sudo findmnt --verify
```

> [!WARNING]
> `wipefs` dan `parted rm` menghapus seluruh data di partisi lab. Bila VM akan dipakai untuk latihan lain atau ada keraguan, kembalikan dari snapshot daripada menghapus manual.

Pelajaran terkait: [Menambahkan Partisi, Filesystem, dan Mount Persisten](/system-administration/179-menambahkan-partisi-filesystem-dan-mount-persisten), [Mengelola Swap Space](/system-administration/181-mengelola-swap-space), dan [Membuat dan Memperluas Logical Volume](/system-administration/185-membuat-dan-memperluas-logical-volume).
