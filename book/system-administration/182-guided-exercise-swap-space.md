# Guided Exercise: Swap Space

Latihan ini membuat swap file baru, mengaktifkannya, mendaftarkannya agar tetap aktif setelah boot, lalu menghapusnya kembali. Semua perubahan dilakukan di VM lab RHEL 9.

## Tujuan dan persiapan

Anda akan memakai `fallocate`, `mkswap`, `swapon`, `swapoff`, dan `/etc/fstab`. Periksa kondisi awal dan pastikan `/swapfile-lab` belum ada:

```bash
swapon --show
free -h
ls -l /swapfile-lab
```

Jika `ls -l` menampilkan file, hentikan dan pilih nama lain atau pindahkan file itu lebih dulu. Siapkan akses `sudo`.

## Langkah 1: Buat dan aktifkan swap file

```bash
sudo fallocate -l 512M /swapfile-lab
sudo mkswap /swapfile-lab
sudo chmod 600 /swapfile-lab
sudo swapon /swapfile-lab
swapon --show
free -h
```

Contoh output (nilai dapat berbeda):

```text
$ swapon --show
NAME          TYPE SIZE USED PRIO
/swapfile-lab file 512M   0B   -2
```

Pastikan izin file `600` dengan `ls -l /swapfile-lab`.

## Langkah 2: Daftarkan di fstab

Cadangkan fstab, lalu tambahkan entri swap:

```bash
sudo cp /etc/fstab /etc/fstab.bak
echo "/swapfile-lab none swap defaults 0 0" | sudo tee -a /etc/fstab
```

Uji entri dengan menonaktifkan lalu mengaktifkan kembali swap file:

```bash
sudo swapoff /swapfile-lab
sudo swapon -a
swapon --show
```

`swapon --show` harus kembali menampilkan `/swapfile-lab`.

## Langkah 3: Verifikasi

```bash
ls -l /swapfile-lab
grep swapfile-lab /etc/fstab
swapon --show
free -h
sudo findmnt --verify
```

`findmnt --verify` memeriksa fstab dan tidak boleh melaporkan error. Catat ukuran swap sebelum dan sesudah latihan.

## Kriteria verifikasi

- `/swapfile-lab` berukuran sekitar 512M dan memiliki izin `600`.
- `swapon --show` menampilkan `/swapfile-lab` sebelum dan sesudah `swapon -a`.
- Entri `/swapfile-lab none swap defaults 0 0` ada di `/etc/fstab`.
- `sudo findmnt --verify` selesai tanpa error.
- `free -h` menunjukkan total swap bertambah.

## Pembersihan dan pemulihan

Nonaktifkan swap file, pulihkan fstab, dan hapus file:

```bash
sudo swapoff /swapfile-lab
sudo cp /etc/fstab.bak /etc/fstab
sudo rm -f /swapfile-lab
sudo rm -f /etc/fstab.bak
swapon --show
sudo findmnt --verify
```

Setelah cleanup, `swapon --show` tidak boleh menampilkan `/swapfile-lab`. Jika `swapoff` gagal karena swap sedang terpakai, periksa `free -h` dan jangan menghapus file sebelum `swapoff` berhasil.

> [!WARNING]
> Jangan menghapus `/swapfile-lab` saat masih aktif. `swapoff` memindahkan data swap kembali ke RAM; pada sistem dengan memori ketat, lakukan saat beban rendah.

Pelajaran terkait: [Mengelola Swap Space](/system-administration/181-mengelola-swap-space), [Lab: Mengelola Storage Dasar](/system-administration/183-lab-mengelola-storage-dasar), dan [Menambahkan Partisi, Filesystem, dan Mount Persisten](/system-administration/179-menambahkan-partisi-filesystem-dan-mount-persisten).
