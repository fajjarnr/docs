# Lab: Mengakses Filesystem Linux

Anda diminta menyiapkan filesystem data tambahan di server lab, memasangnya secara permanen dengan UUID dan opsi aman, lalu membuktikan bahwa file dapat ditemukan dan ditulis. Lab ini menggabungkan identifikasi perangkat, mount, `/etc/fstab`, dan pencarian file dengan `find`.

## Tujuan

- Mengidentifikasi disk kosong dan membuat filesystem XFS.
- Memasang filesystem ke `/srv/data` lewat UUID di `/etc/fstab`.
- Membuktikan mount bertahan setelah `umount` dan `mount -a`.
- Menulis file dan menemukannya dengan `find`.
- Menyiapkan langkah rollback yang aman.

## Persiapan

Gunakan VM lab RHEL 9 dengan akses `sudo` dan satu disk kosong tambahan, biasanya `/dev/vdb` pada VM virtio. Disk ini akan diformat, jadi pastikan bukan disk sistem. Ambil snapshot VM bernama `sebelum-lab-filesystem` dan siapkan akses konsol.

```bash
lsblk -f
sudo blkid
df -hT
```

Pastikan `/dev/vdb` tidak memiliki mount point dan tidak menopang `/`, `/boot`, atau `/var`.

> [!CAUTION]
> `mkfs.xfs /dev/vdb` menghapus semua data pada seluruh disk tersebut. Jika nama disk berbeda, sesuaikan perintah setelah memastikan targetnya dengan `lsblk`. Jangan memformat partisi yang sedang terpasang.

## Langkah 1: Buat filesystem dan baca UUID

```bash
sudo mkfs.xfs /dev/vdb
UUID=$(sudo blkid -s UUID -o value /dev/vdb)
echo "$UUID"
sudo blkid /dev/vdb
```

Jalankan perintah dalam terminal yang sama agar variabel `UUID` tersedia pada langkah berikut.

## Langkah 2: Tambahkan entri fstab

```bash
sudo mkdir -p /srv/data
sudo cp /etc/fstab /etc/fstab.bak
printf 'UUID=%s /srv/data xfs defaults,nodev,nosuid,noexec 0 0\n' "$UUID" | sudo tee -a /etc/fstab >/dev/null
sudo findmnt --verify
sudo mount -a
findmnt -o TARGET,SOURCE,UUID,OPTIONS /srv/data
df -hT /srv/data
```

`findmnt --verify` harus selesai tanpa error. `mount -a` memasang filesystem, dan `findmnt -o` harus menampilkan UUID serta opsi `nodev,nosuid,noexec`.

## Langkah 3: Atur kepemilikan dan uji pencarian

```bash
sudo chown "$USER": /srv/data
printf 'catatan data lab\n' | tee /srv/data/catatan.txt
mkdir -p /srv/data/arsip
printf 'laporan\n' | tee /srv/data/arsip/laporan.txt
find /srv/data -type f -name "*.txt"
find /srv/data -type f -size -1M
```

Kedua perintah `find` harus menemukan `catatan.txt` dan `arsip/laporan.txt`.

## Langkah 4: Uji opsi keamanan dan siklus remount

```bash
printf '#!/bin/bash\necho uji\n' | tee /srv/data/uji.sh >/dev/null
chmod +x /srv/data/uji.sh
/srv/data/uji.sh || echo "eksekusi ditolak seperti yang diharapkan"
sudo umount /srv/data
sudo mount -a
findmnt /srv/data
```

Eksekusi skrip ditolak karena opsi `noexec`. Setelah `umount` dan `mount -a`, filesystem harus kembali terpasang. Jika memungkinkan di VM lab, reboot dan verifikasi lagi dengan `findmnt /srv/data`.

## Kriteria verifikasi

- `sudo blkid /dev/vdb` menunjukkan `TYPE="xfs"` dan UUID yang sama dengan entri fstab.
- `findmnt -o TARGET,SOURCE,UUID,OPTIONS /srv/data` menampilkan opsi `nodev,nosuid,noexec`.
- `find /srv/data -type f -name "*.txt"` menemukan kedua file.
- `/srv/data/uji.sh` gagal dieksekusi dengan pesan izin.
- `findmnt --verify` tanpa error dan filesystem tetap terpasang setelah `mount -a`.

## Pembersihan dan pemulihan

Jika data lab tidak diperlukan lagi, lepas mount dan pulihkan fstab:

```bash
sudo umount /srv/data
sudo cp /etc/fstab.bak /etc/fstab
sudo systemctl daemon-reload
sudo rmdir /srv/data
```

Menghapus `/srv/data` saat masih terpasang akan menghapus isi filesystem. Jika ingin mengembalikan disk ke kondisi kosong, `sudo wipefs -a /dev/vdb` menghapus signature XFS secara permanen. Cara paling aman adalah memulihkan snapshot `sebelum-lab-filesystem`.

Pelajaran terkait: [Mengidentifikasi Filesystem dan Perangkat](/system-administration/104-mengidentifikasi-filesystem-dan-perangkat), [Mount dan Unmount Filesystem](/system-administration/106-mount-dan-unmount-filesystem), dan [Menemukan File di Sistem](/system-administration/108-menemukan-file-di-sistem).
