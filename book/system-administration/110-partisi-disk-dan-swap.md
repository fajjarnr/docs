# Partisi Disk dan Swap

Hampir semua tugas administrator pada akhirnya menyentuh disk: menyiapkan partisi, membuat swap, atau menambah ruang. Operasi partisi bersifat merusak jika perangkat yang dipilih salah. Pelajaran ini membahas cara memetakan disk, membuat partisi GPT, dan menyiapkan swap dengan aman di RHEL 9.

## Memetakan disk sebelum mengubah

Sebelum menulis apa pun, petakan perangkat yang ada. `lsblk` menampilkan pohon disk, partisi, dan mount point:

```bash
lsblk -f
sudo blkid
sudo fdisk -l /dev/vdb
```

Contoh output (nilai dapat berbeda):

```text
$ lsblk -f /dev/vdb
NAME   FSTYPE FSVER LABEL UUID                                 FSAVAIL FSUSE% MOUNTPOINTS
vdb
├─vdb1 xfs               6f1c2a9e-1b2c-4d5e-8f90-123456789abc
└─vdb2 swap              0f1e2d3c-4b5a-6978-8796-a5b4c3d2e1f0                [SWAP]
```

`lsblk -f` memperlihatkan filesystem, label, dan UUID, sedangkan `blkid` menampilkan atribut yang dibaca dari perangkat. Perhatikan nama perangkat seperti `/dev/vdb` pada VM atau `/dev/sdb` pada server fisik. Cocokkan ukuran dan model sebelum menulis ke disk. Konsep partisi dan filesystem dasar dibahas di [Partisi dan Filesystem](/system-administration/065-partisi-dan-filesystem).

> [!CAUTION]
> Menulis tabel partisi baru dengan `mklabel`, `mkpart`, atau perintah `w` di `fdisk` akan menghapus definisi partisi dan data lama di disk. Pastikan perangkat tidak ter-mount dan sudah ada cadangan sebelum menulis.

Jika disk masih dipakai layanan, VM lain, atau sedang di-mount, hentikan aksesnya lebih dulu. Menulis tabel partisi baru akan merusak data di dalamnya.

## Membuat partisi GPT

Disk modern memakai tabel partisi GPT. Dengan `parted`:

```bash
sudo parted /dev/vdb mklabel gpt
sudo parted -a optimal /dev/vdb mkpart primary xfs 1MiB 100%
sudo partprobe /dev/vdb
lsblk /dev/vdb
sudo parted /dev/vdb unit MiB print
```

Contoh output (nilai dapat berbeda):

```text
$ sudo parted /dev/vdb unit MiB print
Model: Virtio Block Device (virtblk)
Disk /dev/vdb: 30720MiB
Partition Table: gpt
Number  Start    End       Size      File system  Name     Flags
 1      1.00MiB  30719MiB  30718MiB               primary
```

Opsi `-a optimal` menyelaraskan partisi ke batas yang efisien. Untuk ukuran tertentu, ganti `100%` dengan misalnya `50%` atau `20GiB`. `partprobe` memberi tahu kernel agar membaca ulang tabel partisi.

Alternatif interaktif adalah `fdisk`:

```bash
sudo fdisk /dev/vdb
```

Di dalam `fdisk`, tekan `g` untuk membuat tabel GPT, `n` untuk partisi baru, terima nilai default, lalu `w` untuk menulis. Perubahan baru tersimpan setelah `w`. Pastikan nama perangkat benar sebelum menekan `w`.

Contoh output (nilai dapat berbeda):

```text
$ sudo fdisk /dev/vdb
Welcome to fdisk (util-linux 2.37.4).
Command (m for help): g
Created a new GPT disklabel (GUID: 3F2A6C1E-8B4D-4E7A-9C21-5D6E7F8A9B0C).
Command (m for help): n
Partition number (1-128, default 1): 1
First sector (2048-62914560, default 2048):
Last sector, +/-sectors or +/-size{K,M,G,T,P} (2048-62914560, default 62914559): +4G
Command (m for help): w
The partition table has been altered.
```

Perintah `w` langsung mengubah tabel di disk. Periksa ulang nama perangkat, ukuran, dan tipe partisi sebelum menekannya.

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

Contoh output (nilai dapat berbeda):

```text
$ swapon --show
NAME      TYPE      SIZE USED PRIO
/dev/vdb2 partition   4G   0B   -2
$ free -h
              total        used        free      shared  buff/cache   available
Mem:           7.6Gi       2.1Gi       3.2Gi        45Mi       2.3Gi       5.1Gi
Swap:          4.0Gi          0B       4.0Gi
```

> [!WARNING]
> `mkswap` menulis signature swap dan menimpa data di awal area yang dipilih. Pastikan perangkat dan ukuran partisi benar sebelum menjalankannya.

Untuk membuat swap file, gunakan langkah khusus di [Swap dan Opsi Mount Aman](/system-administration/067-swap-dan-opsi-mount-aman). Untuk membuat logical volume sebagai swap, lihat [LVM dan XFS](/system-administration/111-lvm-dan-xfs).

Ukuran swap bergantung pada beban dan kebutuhan memori. Swap terlalu kecil dapat memicu kegagalan alokasi saat lonjakan, sedangkan swap berlebihan tidak otomatis mempercepat sistem.

## Entri permanen dan pemeriksaan

Swap yang diaktifkan manual hilang setelah reboot. Daftarkan partisi swap di `/etc/fstab` memakai UUID:

```text
UUID=abcdef01-2345-6789-abcd-ef0123456789  none  swap  defaults  0 0
```

Ambil UUID dengan `sudo blkid /dev/vdb2`, lalu uji sebelum reboot:

```bash
sudo swapoff -a
sudo swapon -a
swapon --show
```

Jika `swapon -a` gagal, perbaiki entri sebelum reboot. Kesalahan pada `/etc/fstab` dapat membuat boot tertahan.

> [!TIP]
> Uji entri fstab dengan `sudo swapon -a` dan `sudo findmnt --verify` sebelum reboot. Simpan cadangan `/etc/fstab` sebelum mengedit.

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

## Checklist

- [ ] `lsblk -f` dan `blkid` menunjukkan disk target dengan benar sebelum partisi diubah.
- [ ] Tabel GPT dan partisi swap hanya dibuat pada disk lab yang tidak terpakai.
- [ ] `mkswap` dijalankan pada UUID atau partisi yang benar dan `swapon --show` melihatnya.
- [ ] Entri `/etc/fstab` diuji dengan `swapon -a` sebelum reboot.

Pelajaran terkait: [Partisi dan Filesystem](/system-administration/065-partisi-dan-filesystem), [Swap dan Opsi Mount Aman](/system-administration/067-swap-dan-opsi-mount-aman), dan [LVM dan XFS](/system-administration/111-lvm-dan-xfs).
