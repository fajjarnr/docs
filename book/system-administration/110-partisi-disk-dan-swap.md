# Partisi Disk dan Swap

Hampir semua tugas administrator pada akhirnya menyentuh disk: menyiapkan partisi, membuat swap, atau menambah ruang. Operasi partisi bersifat merusak jika perangkat yang dipilih salah. Lesson ini membahas cara memetakan disk, membuat partisi GPT, dan menyiapkan swap dengan aman di RHEL 9.

## Memetakan disk sebelum mengubah

Sebelum menulis apa pun, petakan perangkat yang ada. `lsblk` menampilkan pohon disk, partisi, dan mount point:

```bash
lsblk -f
sudo blkid
sudo fdisk -l /dev/vdb
```

`lsblk -f` memperlihatkan filesystem, label, dan UUID, sedangkan `blkid` menampilkan atribut yang dibaca dari perangkat. Perhatikan nama perangkat seperti `/dev/vdb` pada VM atau `/dev/sdb` pada server fisik. Cocokkan ukuran dan model sebelum menulis ke disk.

Jika disk masih dipakai layanan, VM lain, atau sedang di-mount, hentikan aksesnya lebih dulu. Menulis tabel partisi baru akan merusak data di dalamnya.

## Membuat partisi GPT

Disk modern memakai tabel partisi GPT. Dengan `parted`:

```bash
sudo parted /dev/vdb mklabel gpt
sudo parted -a optimal /dev/vdb mkpart primary xfs 1MiB 100%
sudo partprobe /dev/vdb
lsblk /dev/vdb
```

Opsi `-a optimal` menyelaraskan partisi ke batas yang efisien. Untuk ukuran tertentu, ganti `100%` dengan misalnya `50%` atau `20GiB`. `partprobe` memberi tahu kernel agar membaca ulang tabel partisi.

Alternatif interaktif adalah `fdisk`:

```bash
sudo fdisk /dev/vdb
```

Di dalam `fdisk`, tekan `g` untuk membuat tabel GPT, `n` untuk partisi baru, terima nilai default, lalu `w` untuk menulis. Perubahan baru tersimpan setelah `w`. Pastikan nama perangkat benar sebelum menekan `w`.

## Menyiapkan swap

Swap dapat berupa partisi khusus, logical volume, atau file. Partisi swap dibuat dengan tipe yang sesuai:

```bash
sudo parted /dev/vdb mkpart swap linux-swap 20GiB 24GiB
sudo partprobe /dev/vdb
sudo mkswap /dev/vdb2
sudo swapon /dev/vdb2
swapon --show
free -h
```

`mkswap` menulis signature swap dan menghapus data lama di area tersebut, jadi pastikan partisinya benar. Untuk membuat file swap sebagai alternatif:

```bash
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
```

Ukuran swap bergantung pada beban dan kebutuhan memori. Swap terlalu kecil dapat memicu kegagalan alokasi saat lonjakan, sedangkan swap berlebihan tidak otomatis mempercepat sistem.

## Entri permanen dan pemeriksaan

Swap yang diaktifkan manual hilang setelah reboot. Tambahkan ke `/etc/fstab` memakai UUID atau path file:

```text
UUID=abcdef01-2345-6789-abcd-ef0123456789  none  swap  defaults  0 0
/swapfile  none  swap  defaults  0 0
```

Ambil UUID dengan `sudo blkid /dev/vdb2`, lalu uji sebelum reboot:

```bash
sudo swapoff -a
sudo swapon -a
swapon --show
```

Jika `swapon -a` gagal, perbaiki entri sebelum reboot. Kesalahan pada `/etc/fstab` dapat membuat boot tertahan.

## Peringatan dan ringkasan

- Jangan mempartisi disk yang sedang di-mount atau dipakai.
- Jangan memformat ulang perangkat berisi data tanpa cadangan.
- Catat nama perangkat, ukuran, dan UUID sebelum dan sesudah perubahan.
- Gunakan `lsblk` setelah setiap langkah untuk memastikan hasilnya.

- Petakan disk dengan `lsblk -f` dan `blkid` sebelum mengubah.
- Buat tabel GPT dan partisi dengan `parted` atau `fdisk`, lalu `partprobe`.
- Format swap dengan `mkswap`, aktifkan dengan `swapon`.
- Daftarkan swap di `/etc/fstab` dan uji dengan `swapon -a`.
- Periksa ulang perangkat di setiap langkah.
