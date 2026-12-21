# Guided Exercise 14: Mount dan fstab

Latihan ini memakai file loopback sebagai perangkat cadangan agar aman dilakukan di VM mana pun. Anda akan membuat filesystem kecil, memasangnya sementara, menambahkan entri permanen berbasis UUID, menguji dengan `mount -a`, lalu melepasnya kembali dengan rapi. Jangan lakukan langkah `mkfs` pada perangkat yang berisi data.

## Tujuan dan persiapan

Anda akan bisa membaca `lsblk`, `blkid`, dan `df`, memasang filesystem lewat loopback, serta memvalidasi entri `/etc/fstab`. Konsep dasarnya ada di [Partisi dan Filesystem](/system-administration/065-partisi-dan-filesystem) dan [Mount, fstab, dan Ruang Disk](/system-administration/066-mount-fstab-dan-ruang-disk). Siapkan VM RHEL 9 dengan akses `sudo` dan ruang kosong minimal 500 MB di `/var/tmp`.

Periksa kondisi awal:

```bash
lsblk -f
df -hT /var/tmp
blkid
```

Catat perangkat yang sudah ada. Jangan memformat atau melepas perangkat yang sedang dipakai sistem.

## Langkah

1. Buat file image 200 MB dan pasang sebagai loop device.

```bash
sudo fallocate -l 200M /var/tmp/disk-lab.img
sudo losetup -f --show /var/tmp/disk-lab.img
lsblk -f | tail
```

Perintah `losetup` mencetak nama loop, misalnya `/dev/loop0`. Catat nama itu. Jika `fallocate` tidak tersedia, ganti dengan `sudo dd if=/dev/zero of=/var/tmp/disk-lab.img bs=1M count=200`.

2. Format dan baca UUID.

```bash
sudo mkfs.ext4 /dev/loop0
sudo blkid /dev/loop0
```

Ganti `/dev/loop0` dengan loop yang Anda dapat. Salin UUID dari keluaran `blkid`, jangan diketik dari ingatan.

> [!CAUTION]
> `mkfs.ext4 /dev/loop0` menghapus semua isi perangkat yang dituju. Periksa `losetup -a` dan `lsblk` lebih dulu, dan jangan pernah menjalankannya pada perangkat yang sedang dipakai sistem.

3. Pasang sementara dan uji.

```bash
sudo mkdir -p /mnt/data-lab
sudo mount /dev/loop0 /mnt/data-lab
findmnt /mnt/data-lab
df -hT /mnt/data-lab
```

Pastikan tipe `ext4` dan ukuran sekitar 200 MB terlihat.

Contoh output (nilai dapat berbeda):

```text
$ findmnt /mnt/data-lab
TARGET        SOURCE     FSTYPE OPTIONS
/mnt/data-lab /dev/loop0 ext4   rw,relatime,nodev,nosuid
$ df -hT /mnt/data-lab
Filesystem     Type  Size  Used Avail Use% Mounted on
/dev/loop0     ext4  196M  1.6M  180M   1% /mnt/data-lab
```

4. Lepas, lalu tambahkan entri fstab berbasis UUID.

```bash
sudo umount /mnt/data-lab
sudo cp /etc/fstab /etc/fstab.bak
```

Tambahkan satu baris di akhir `/etc/fstab` dengan editor, misalnya:

```text
UUID=<uuid-dari-blkid> /mnt/data-lab ext4 defaults,nodev,nosuid 0 2
```

5. Validasi dan pasang lewat fstab.

```bash
sudo findmnt --verify
sudo mount -a
findmnt /mnt/data-lab
```

`findmnt --verify` tidak boleh melaporkan error. `mount -a` harus memasang entri baru, dan `findmnt` menampilkan opsi `nodev,nosuid`.

6. Lepas dan bersihkan.

```bash
sudo umount /mnt/data-lab
sudo cp /etc/fstab.bak /etc/fstab
sudo losetup -d /dev/loop0
sudo rm /var/tmp/disk-lab.img
```

Entri fstab dihapus kembali karena loop device tidak otomatis ada setelah reboot. Jangan reboot dengan entri loop di fstab.

## Checkpoint dan verifikasi

- `blkid` menunjukkan filesystem `ext4` pada loop device sebelum mount.
- `findmnt /mnt/data-lab` menampilkan sumber UUID dan opsi `nodev,nosuid` setelah `mount -a`.
- `findmnt --verify` selesai tanpa error.
- Setelah cleanup, `findmnt /mnt/data-lab` dan `losetup -a` tidak menunjukkan sisa latihan.

## Jika tersendat

Error `mount -a` biasanya karena UUID salah salin atau opsi tidak valid; periksa baris fstab. Jika `losetup -d` menolak karena perangkat sibuk, pastikan mount sudah dilepas dengan `findmnt /mnt/data-lab`. Bila ragu, restart VM lab setelah fstab dipulihkan dari `/etc/fstab.bak`.

Pelajaran terkait: [Partisi dan Filesystem](/system-administration/065-partisi-dan-filesystem), [Mount, fstab, dan Ruang Disk](/system-administration/066-mount-fstab-dan-ruang-disk), dan [Swap dan Opsi Mount yang Aman](/system-administration/067-swap-dan-opsi-mount-aman).
