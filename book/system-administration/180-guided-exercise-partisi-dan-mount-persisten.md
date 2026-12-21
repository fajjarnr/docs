# Guided Exercise: Partisi dan Mount Persisten

Latihan ini mengubah disk kosong menjadi filesystem yang terpasang otomatis setelah boot. Urutannya: pastikan target benar, tulis label, buat partisi sejajar, format XFS, pasang sementara, lalu daftarkan UUID di `/etc/fstab` dan uji sebelum reboot.

Di lingkungan kelas RH134, jalankan `lab start storage-partitions` lebih dulu dan `lab finish storage-partitions` setelah selesai. Di VM mandiri, kedua perintah itu digantikan pemeriksaan disk manual.

## Tujuan dan persiapan

Anda akan memakai `parted`, `udevadm settle`, `mkfs.xfs`, `blkid`, `mount`, dan `/etc/fstab`. Pastikan disk data kosong dan tidak sedang dipakai:

```bash
lsblk -f /dev/vdb
sudo blkid /dev/vdb
sudo fdisk -l /dev/vdb
```

Jika ada filesystem atau partisi di `/dev/vdb`, hentikan dan pilih disk lain. Jangan memakai `/dev/sda` atau disk yang menopang sistem.

> [!CAUTION]
> Langkah di latihan ini menulis ulang tabel partisi dan menghapus isi `/dev/vdb`. Periksa nama perangkat serta isinya sebelum menjalankan `parted` atau `mkfs`.

## Langkah 1: Tulis label dan buat partisi

Latihan memakai skema GPT. Awali partisi pada sektor `2048` agar sejajar dengan struktur disk:

```bash
sudo parted -s /dev/vdb mklabel gpt
sudo parted -s /dev/vdb mkpart data xfs 1MiB 2GiB
sudo partprobe /dev/vdb
sudo udevadm settle
lsblk -f /dev/vdb
```

```text
NAME   FSTYPE FSVER LABEL UUID                                 FSAVAIL FSUSE% MOUNTPOINTS
vdb
└─vdb1
```

`partprobe` meminta kernel membaca ulang tabel partisi, sedangkan `udevadm settle` menunggu perangkat dan symlink selesai dibuat.

> [!TIP]
> Varian yang memakai MBR memulai dengan `parted /dev/vdb mklabel msdos`, lalu `parted /dev/vdb mkpart primary xfs 2048s 1001MB`. Karena partisi mulai pada sektor `2048`, batas akhir `1001MB` menghasilkan ukuran `1000MB`. Verifikasi dengan `parted /dev/vdb print`, lalu jalankan `udevadm settle`. Pendekatan interaktifnya: `(parted) mkpart`, pilih `primary`, ketik `xfs`, `2048s`, dan `1001MB`.

## Langkah 2: Format XFS dan catat UUID

```bash
sudo mkfs.xfs /dev/vdb1
sudo blkid /dev/vdb1
```

```text
/dev/vdb1: UUID="1b2c3d4e-5f60-4718-9a0b-1c2d3e4f5a6b" BLOCK_SIZE="4096" TYPE="xfs"
```

`mount` manual dipakai untuk memastikan perangkat terbaca sebelum entri fstab dibuat. UUID juga bisa diambil dengan `lsblk --fs /dev/vdb`.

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

Pastikan `findmnt` menampilkan `/dev/vdb1`, tipe `xfs`, dan mount point `/mnt/data`. Di referensi latihan, mount point yang dipakai adalah `/archive`; perintahnya `mkdir /archive`, entri fstab memakai UUID yang sama, lalu `mount /archive` dan `mount | grep /archive`.

## Langkah 4: Tambahkan entri fstab dan uji

Cadangkan fstab, ambil UUID, lalu tambahkan entri. Jalankan blok berikut dalam satu sesi agar variabel `uuid` tersedia:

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

Pastikan `findmnt` menampilkan UUID, `nodev,nosuid`, dan sumber `/dev/vdb1`. Bila memakai varian `/archive`, baris fstabnya berbentuk `UUID=<uuid> /archive xfs defaults 0 0` dan diverifikasi dengan `mount | grep /archive`.

## Langkah 5: Buktikan setelah reboot

Bila VM memiliki konsol dan snapshot, reboot lalu ulangi pemeriksaan:

```bash
sudo systemctl reboot
```

Setelah masuk kembali:

```bash
findmnt -o TARGET,SOURCE,FSTYPE,OPTIONS /mnt/data
mount | grep /mnt/data
cat /mnt/data/uji.txt
```

Mount harus muncul lagi tanpa perintah `mount` manual, dan berkas uji tetap terbaca.

## Kriteria verifikasi

- `lsblk -f /dev/vdb` menunjukkan partisi `vdb1` dengan tipe `xfs`.
- `sudo blkid /dev/vdb1` menampilkan UUID yang juga ada di `/etc/fstab`.
- `findmnt -o TARGET,SOURCE,UUID,OPTIONS /mnt/data` menampilkan sumber, UUID, dan opsi `nodev,nosuid`.
- `sudo findmnt --verify` tidak melaporkan error.
- Berkas `uji.txt` masih ada setelah `umount` dan `mount -a`.
- Mount muncul kembali setelah reboot.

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
> `wipefs` dan `parted rm` menghapus partisi beserta datanya secara permanen. Jalankan hanya pada `/dev/vdb` latihan ini.

Pelajaran terkait: [Menambahkan Partisi, Filesystem, dan Mount Persisten](/system-administration/179-menambahkan-partisi-filesystem-dan-mount-persisten), [Mengelola Swap Space](/system-administration/181-mengelola-swap-space), dan [Lab: Mengelola Storage Dasar](/system-administration/183-lab-mengelola-storage-dasar).
