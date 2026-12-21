# Guided Exercise: Swap Space

Latihan ini mencakup dua bentuk swap. Pertama, swap file dibuat, diaktifkan, didaftarkan, lalu dihapus. Kedua, partisi linux-swap dibuat pada disk yang sudah berisi partisi data, ditandai dengan `mkswap`, dan dibuktikan tetap aktif setelah reboot.

## Tujuan dan persiapan

Anda akan memakai `fallocate`, `mkswap`, `swapon`, `swapoff`, `parted`, `lsblk --fs`, dan `/etc/fstab`. Periksa kondisi awal dan pastikan `/swapfile-lab` belum ada:

```bash
swapon --show
free -h
ls -l /swapfile-lab
```

Jika `ls -l` menampilkan file, hentikan dan pilih nama lain atau pindahkan file itu lebih dulu. Siapkan akses `sudo` dan snapshot VM.

Bagian B memakai `/dev/vdb` yang sudah berisi satu partisi data. Siapkan disk itu sendiri pada VM kosong:

```bash
sudo parted -s /dev/vdb mklabel gpt
sudo parted -s /dev/vdb mkpart data xfs 1MiB 1001MB
sudo udevadm settle
sudo parted /dev/vdb print
```

> [!CAUTION]
> Perintah di atas menulis ulang tabel partisi `/dev/vdb`. Jalankan hanya pada disk kosong yang memang dipakai untuk latihan ini.

## Bagian A: Swap file

### Langkah 1: Buat dan aktifkan

```bash
sudo fallocate -l 512M /swapfile-lab
sudo mkswap /swapfile-lab
sudo chmod 600 /swapfile-lab
sudo swapon /swapfile-lab
swapon --show
free -h
```

```text
NAME          TYPE SIZE USED PRIO
/swapfile-lab file 512M   0B   -2
```

Pastikan izin file `600` dengan `ls -l /swapfile-lab`.

### Langkah 2: Daftarkan di fstab dan uji

Cadangkan fstab, lalu tambahkan entri swap:

```bash
sudo cp /etc/fstab /etc/fstab.bak
echo "/swapfile-lab none swap defaults 0 0" | sudo tee -a /etc/fstab
sudo systemctl daemon-reload
sudo swapoff /swapfile-lab
sudo swapon -a
swapon --show
sudo findmnt --verify
```

`swapon --show` harus kembali menampilkan `/swapfile-lab`, dan `findmnt --verify` tidak melaporkan error.

## Bagian B: Swap partisi

### Langkah 3: Periksa disk yang sudah terpakai

Partisi data yang dibuat di bagian persiapan kini tampil sebagai:

```bash
sudo parted /dev/vdb print
```

```text
Model: Virtio Block Device (virtblk)
Disk /dev/vdb: 5369MB
Sector size (logical/physical): 512B/512B
Partition Table: gpt
Disk Flags:
Number  Start   End     Size    File system  Name  Flags
 1      1049kB  1001MB  1000MB               data
```

### Langkah 4: Tambah partisi linux-swap 500 MB

Karena disk memakai GPT, setiap partisi harus diberi nama. Titik awalnya `1001MB`, bertepatan dengan ujung partisi pertama, dan titik akhirnya `1501MB` supaya kapasitasnya mendekati `500MB`:

```bash
sudo parted /dev/vdb mkpart myswap linux-swap 1001MB 1501MB
sudo parted /dev/vdb print
sudo udevadm settle
```

```text
Number  Start   End     Size    File system  Name   Flags
 1      1049kB  1001MB  1000MB               data
 2      1001MB  1501MB  499MB                myswap swap
```

Yang membuat ukurannya tidak persis `500MB` adalah penyelarasan partisi yang dilakukan `parted` terhadap tata letak disk.

### Langkah 5: Inisialisasi dan uji aktifasi

Sebelum diaktifkan, `swapon --show` belum menampilkan partisi baru:

```bash
swapon --show
sudo mkswap /dev/vdb2
sudo swapon /dev/vdb2
swapon --show
sudo swapoff /dev/vdb2
swapon --show
```

```text
Setting up swapspace version 1, size = 476 MiB (499118080 bytes)
no label, UUID=cb7f71ca-ee82-430e-ad4b-7dda12632328
NAME      TYPE      SIZE USED PRIO
/dev/vdb2 partition 476M   0B   -2
```

Membuat dan menandai partisi tidak otomatis mengaktifkannya; `swapon` yang melakukan itu.

### Langkah 6: Daftarkan partisi dan uji setelah reboot

```bash
sudo lsblk --fs /dev/vdb2
echo "UUID=762735cb-a52a-4345-9ed0-e3a68aa8bb97 swap swap defaults 0 0" | sudo tee -a /etc/fstab
sudo systemctl daemon-reload
sudo swapon -a
swapon --show
sudo systemctl reboot
```

Ganti UUID dengan nilai yang benar-benar muncul di mesin Anda. Setelah login lagi:

```bash
swapon --show
findmnt --verify
```

`/dev/vdb2` harus tampil dengan prioritas `-2` tanpa menjalankan `swapon` manual.

## Kriteria verifikasi

- `/swapfile-lab` berukuran sekitar `512M` dan memiliki izin `600`.
- `swapon --show` menampilkan `/swapfile-lab` sebelum dan sesudah `swapon -a`.
- `parted /dev/vdb print` menampilkan `myswap` bertipe `linux-swap` dengan ukuran sekitar `499MB`.
- `mkswap` menghasilkan UUID yang dipakai di `/etc/fstab`.
- `swapon --show` menampilkan `/dev/vdb2` setelah `swapon -a` dan setelah reboot.
- `sudo findmnt --verify` selesai tanpa error.

## Pembersihan dan pemulihan

Nonaktifkan swap, pulihkan fstab, dan hapus file serta partisi latihan:

```bash
sudo swapoff /swapfile-lab
sudo swapoff /dev/vdb2
sudo cp /etc/fstab.bak /etc/fstab
sudo rm -f /swapfile-lab
sudo rm -f /etc/fstab.bak
swapon --show
sudo findmnt --verify
sudo parted -s /dev/vdb rm 2
sudo parted -s /dev/vdb rm 1
sudo udevadm settle
```

Setelah cleanup, `swapon --show` tidak boleh menampilkan `/swapfile-lab` maupun `/dev/vdb2`. Bila `swapoff` gagal karena swap sedang terpakai, periksa `free -h` dan jangan menghapus file sebelum `swapoff` berhasil.

> [!WARNING]
> Jangan menghapus file swap saat masih aktif. `swapoff` memindahkan data kembali ke RAM; pada sistem dengan memori ketat, lakukan saat beban rendah. `parted rm` juga menghapus partisi secara permanen.

Pelajaran terkait: [Mengelola Swap Space](/system-administration/181-mengelola-swap-space), [Lab: Mengelola Storage Dasar](/system-administration/183-lab-mengelola-storage-dasar), dan [Menambahkan Partisi, Filesystem, dan Mount Persisten](/system-administration/179-menambahkan-partisi-filesystem-dan-mount-persisten).
