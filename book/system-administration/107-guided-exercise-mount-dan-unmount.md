# Guided Exercise: Mount dan Unmount

Latihan ini memakai file image sebagai loop device agar aman dilakukan di VM mana pun. Anda akan memformat loop device dengan ext4, memasangnya sementara, menambahkan entri `/etc/fstab` berbasis UUID, memvalidasinya dengan `mount -a`, lalu membersihkan semuanya.

## Tujuan dan persiapan

Setelah latihan ini Anda dapat memasang dan melepas filesystem, membaca UUID, serta menulis entri fstab yang benar. Pahami konsepnya di [Mount dan Unmount Filesystem](/system-administration/106-mount-dan-unmount-filesystem) dan [Mengidentifikasi Filesystem dan Perangkat](/system-administration/104-mengidentifikasi-filesystem-dan-perangkat).

Siapkan VM RHEL 9 dengan akses `sudo` dan ruang kosong minimal 500 MB di `/var/tmp`. Jalankan blok perintah dalam terminal yang sama agar variabel `LOOP` dan `UUID` tetap tersedia:

```bash
lsblk -f
df -hT /var/tmp
```

## Langkah 1: Buat file image dan loop device

```bash
sudo fallocate -l 200M /var/tmp/disk-lab.img
LOOP=$(sudo losetup -f --show /var/tmp/disk-lab.img)
echo "$LOOP"
```

Catat path yang dicetak, misalnya `/dev/loop0`. Jika `fallocate` tidak tersedia, buat file dengan `sudo dd if=/dev/zero of=/var/tmp/disk-lab.img bs=1M count=200`.

## Langkah 2: Format dan baca UUID

```bash
sudo mkfs.ext4 "$LOOP"
UUID=$(sudo blkid -s UUID -o value "$LOOP")
echo "$UUID"
```

> [!CAUTION]
> `mkfs.ext4 "$LOOP"` menimpa isi loop device. Pastikan `losetup -a` menunjukkan file image lab yang benar dan jangan pernah menjalankannya pada perangkat sistem.

Jika `mkfs.ext4` belum tersedia, pasang paket `e2fsprogs` lebih dulu dengan `sudo dnf install e2fsprogs`.

## Langkah 3: Pasang sementara

```bash
sudo mkdir -p /mnt/data-lab
sudo mount "$LOOP" /mnt/data-lab
findmnt /mnt/data-lab
df -hT /mnt/data-lab
```

Pastikan tipe `ext4` dan ukuran sekitar 200 MB tampil.

## Langkah 4: Tambahkan entri fstab dan uji

```bash
sudo umount /mnt/data-lab
sudo cp /etc/fstab /etc/fstab.bak
printf 'UUID=%s /mnt/data-lab ext4 defaults,nodev,nosuid 0 2\n' "$UUID" | sudo tee -a /etc/fstab >/dev/null
sudo findmnt --verify
sudo mount -a
findmnt -o TARGET,SOURCE,UUID,OPTIONS /mnt/data-lab
```

`findmnt --verify` tidak boleh melaporkan error. `mount -a` harus memasang kembali entri baru, dan `findmnt -o` menampilkan UUID serta opsi `nodev,nosuid`.

## Langkah 5: Lepas dan bersihkan

```bash
sudo umount /mnt/data-lab
sudo cp /etc/fstab.bak /etc/fstab
sudo losetup -d "$LOOP"
sudo rm /var/tmp/disk-lab.img
sudo rmdir /mnt/data-lab
```

Entri fstab dihapus kembali karena loop device tidak otomatis ada setelah reboot. Jangan reboot dengan entri loop di fstab.

## Kriteria verifikasi

- `blkid "$LOOP"` sebelum mount menunjukkan filesystem `ext4`.
- `findmnt -o TARGET,SOURCE,UUID,OPTIONS /mnt/data-lab` menampilkan sumber, UUID, dan opsi `nodev,nosuid` setelah `mount -a`.
- `findmnt --verify` selesai tanpa error.
- Setelah pembersihan, `losetup -a` tidak mencantumkan image lab dan `findmnt /mnt/data-lab` tidak menampilkan mount.

## Pembersihan dan pemulihan

Jika `losetup -d` menolak karena perangkat sibuk, pastikan mount sudah dilepas dengan `findmnt /mnt/data-lab` lalu ulangi. Jika fstab sempat rusak, pulihkan dengan `sudo cp /etc/fstab.bak /etc/fstab` dan jangan reboot sebelum memeriksa isinya.

Pelajaran terkait: [Mount dan Unmount Filesystem](/system-administration/106-mount-dan-unmount-filesystem), [Mengidentifikasi Filesystem dan Perangkat](/system-administration/104-mengidentifikasi-filesystem-dan-perangkat), dan [Lab: Mengakses Filesystem Linux](/system-administration/110-lab-mengakses-filesystem-linux).
