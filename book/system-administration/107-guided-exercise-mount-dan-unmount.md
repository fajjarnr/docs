# Guided Exercise: Mount dan Unmount

Latihan ini memakai file image sebagai loop device agar aman di VM mana pun. Anda akan memformatnya dengan ext4, memasangnya sementara, menulis file di dalamnya, membuktikan bahwa mount point yang sibuk ditolak, lalu menambahkan entri `/etc/fstab` berbasis UUID dan membersihkan semuanya.

## Tujuan dan persiapan

Setelah latihan ini Anda dapat memasang dan melepas filesystem, membaca UUID, menunjukkan penyebab `target is busy`, serta menulis entri fstab yang valid. Pahami konsepnya di [Mount dan Unmount Filesystem](/system-administration/106-mount-dan-unmount-filesystem) dan [Mengidentifikasi Filesystem dan Perangkat](/system-administration/104-mengidentifikasi-filesystem-dan-perangkat).

Nama perangkat ditentukan oleh jenis bus dan urutan deteksi saat boot. Disk SCSI atau SATA sering bernama `/dev/sda`, sedangkan disk virtio pada KVM umumnya `/dev/vda`. Karena itu, selalu cek `lsblk` alih-alih mengandalkan nama yang diingat.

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

Path yang dicetak biasanya `/dev/loop0`. Jika `fallocate` tidak tersedia, buat file dengan `sudo dd if=/dev/zero of=/var/tmp/disk-lab.img bs=1M count=200`.

## Langkah 2: Format dan baca UUID

```bash
sudo mkfs.ext4 "$LOOP"
UUID=$(sudo blkid -s UUID -o value "$LOOP")
echo "$UUID"
sudo blkid "$LOOP"
```

> [!CAUTION]
> `mkfs.ext4 "$LOOP"` menimpa isi loop device. Pastikan `losetup -a` menunjukkan image lab yang benar dan jangan pernah menjalankannya pada perangkat sistem.

Jika `mkfs.ext4` belum ada, pasang dulu paket `e2fsprogs` dengan `sudo dnf install e2fsprogs`.

## Langkah 3: Pasang sementara dan isi direktori

```bash
sudo mkdir -p /mnt/data-lab
sudo mount "$LOOP" /mnt/data-lab
findmnt /mnt/data-lab
df -hT /mnt/data-lab
cd /mnt/data-lab
sudo mkdir -p testdir
sudo touch testdir/newmount
ls -l testdir
```

Pastikan tipe `ext4` dan ukuran sekitar 200 MB tampil. File `newmount` sengaja dibuat agar ada aktivitas di dalam mount point pada langkah berikutnya.

## Langkah 4: Buktikan mount point yang sibuk

```bash
sudo umount /mnt/data-lab
cd
sudo umount /mnt/data-lab
findmnt /mnt/data-lab || echo "mount sudah dilepas"
```

Karena shell masih berada di `/mnt/data-lab`, perintah pertama menolak dengan pesan `target is busy`. Setelah `cd` kembali ke home, `umount` berhasil. Jika penyebab sibuk bukan shell, gunakan `sudo lsof /mnt/data-lab` atau `sudo fuser -vm /mnt/data-lab` untuk mencari proses yang masih membuka berkas.

## Langkah 5: Tambahkan entri fstab dan uji

```bash
sudo cp /etc/fstab /etc/fstab.bak
printf 'UUID=%s /mnt/data-lab ext4 defaults,nodev,nosuid 0 2\n' "$UUID" | sudo tee -a /etc/fstab >/dev/null
sudo findmnt --verify
sudo mount -a
findmnt -o TARGET,SOURCE,UUID,OPTIONS /mnt/data-lab
```

`findmnt --verify` tidak boleh melaporkan error. `mount -a` memasang kembali entri baru, dan `findmnt -o` menampilkan UUID serta opsi `nodev,nosuid`. Perhatikan bahwa mount manual dari langkah sebelumnya tidak bertahan setelah reboot; entri fstab-lah yang membuatnya muncul setiap boot.

## Langkah 6: Lepas dan bersihkan

```bash
sudo umount /mnt/data-lab
sudo cp /etc/fstab.bak /etc/fstab
sudo losetup -d "$LOOP"
sudo rm /var/tmp/disk-lab.img
sudo rmdir /mnt/data-lab
```

Entri fstab dihapus karena loop device tidak otomatis ada setelah reboot. Jangan reboot dengan entri loop masih tertulis.

## Kriteria verifikasi

- `blkid "$LOOP"` sebelum mount menunjukkan filesystem `ext4`.
- `umount` pertama gagal dengan pesan `target is busy`, lalu berhasil setelah `cd` keluar dari mount point.
- `findmnt -o TARGET,SOURCE,UUID,OPTIONS /mnt/data-lab` menampilkan sumber, UUID, dan opsi `nodev,nosuid` setelah `mount -a`.
- `findmnt --verify` selesai tanpa error.
- Setelah pembersihan, `losetup -a` tidak mencantumkan image lab dan `findmnt /mnt/data-lab` tidak menampilkan mount.

## Pembersihan dan pemulihan

Jika `losetup -d` menolak karena perangkat sibuk, pastikan mount sudah dilepas dengan `findmnt /mnt/data-lab` lalu ulangi. Jika fstab sempat rusak, pulihkan dengan `sudo cp /etc/fstab.bak /etc/fstab` dan jangan reboot sebelum memeriksa isinya.

Pelajaran terkait: [Mount dan Unmount Filesystem](/system-administration/106-mount-dan-unmount-filesystem), [Mengidentifikasi Filesystem dan Perangkat](/system-administration/104-mengidentifikasi-filesystem-dan-perangkat), dan [Lab: Mengakses Filesystem Linux](/system-administration/110-lab-mengakses-filesystem-linux).
