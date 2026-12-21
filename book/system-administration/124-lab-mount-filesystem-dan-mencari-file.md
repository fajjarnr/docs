# Lab: Mount Filesystem dan Mencari File

Lab ini mensimulasikan penambahan disk data untuk aplikasi internal. Anda membuat partisi, memformatnya dengan XFS, memasangnya secara permanen di `/srv/lab124` melalui `/etc/fstab`, lalu memakai `find` untuk mencari file berdasarkan ukuran, umur, nama, dan permission.

## Tujuan

Membuat partisi dan filesystem XFS, memasang filesystem dengan UUID di `/etc/fstab`, menguji mount dengan `mount -a`, dan menemukan file dengan kriteria `find`.

## Persiapan

Tambahkan satu disk virtual baru pada VM RHEL 9 (misalnya 5 GB) dan ambil snapshot VM. Identifikasi nama disk sebelum membuat partisi:

```bash
lsblk -f
sudo blkid
```

Nama disk dapat berbeda, misalnya `/dev/vdb` atau `/dev/sdb`. Jangan memilih disk yang sudah memiliki partisi atau dipakai sistem. Lab ini memakai placeholder `/dev/vdb` dengan partisi pertama `/dev/vdb1`; ganti sesuai hasil `lsblk` Anda.

> [!WARNING]
> Membuat label partisi atau `mkfs` pada disk yang salah akan menghapus data. Pastikan disk target tidak memiliki filesystem dan tidak tercantum di `/etc/fstab`.

## Langkah 1: membuat partisi

```bash
sudo parted -s /dev/vdb mklabel gpt
sudo parted -s /dev/vdb mkpart lab124 xfs 1MiB 100%
lsblk /dev/vdb
```

Checkpoint: `lsblk` menampilkan partisi `/dev/vdb1` baru tanpa mount point.

## Langkah 2: memformat dan memasang sementara

```bash
sudo mkfs.xfs /dev/vdb1
sudo mkdir -p /srv/lab124
sudo mount /dev/vdb1 /srv/lab124
findmnt /srv/lab124
df -hT /srv/lab124
```

Checkpoint: `findmnt` menampilkan sumber `/dev/vdb1` dengan tipe `xfs` dan target `/srv/lab124`.

## Langkah 3: memasang permanen dengan UUID

```bash
UUID=$(sudo blkid -s UUID -o value /dev/vdb1)
echo "UUID=$UUID /srv/lab124 xfs defaults 0 0" | sudo tee -a /etc/fstab > /dev/null
sudo umount /srv/lab124
sudo mount -a
findmnt /srv/lab124
grep '/srv/lab124' /etc/fstab
```

Contoh output (nilai dapat berbeda):

```text
$ grep '/srv/lab124' /etc/fstab
UUID=6f1c2a9e-84b0-4d55-a3f1-9c7e2b1d4a10 /srv/lab124 xfs defaults 0 0
$ findmnt /srv/lab124
TARGET       SOURCE    FSTYPE OPTIONS
/srv/lab124  /dev/vdb1 xfs    rw,relatime,seclabel,attr2,inode64,logbufs=8,logbsize=32k
```

Jika `umount` gagal karena direktori sedang dipakai, pindahkan shell Anda ke direktori lain (`cd /`) lalu ulangi. Jika `mount -a` gagal, perbaiki entri `/etc/fstab` sebelum reboot karena entri salah dapat membuat sistem gagal boot.

## Langkah 4: membuat file uji dan mencari dengan find

```bash
sudo dd if=/dev/zero of=/srv/lab124/besar.bin bs=1M count=5 status=none
sudo touch /srv/lab124/kecil.txt
sudo touch -d '45 days ago' /srv/lab124/lama.txt
sudo find /srv/lab124 -type f -size +1M
sudo find /srv/lab124 -type f -name '*.txt' -mtime +30
sudo find /srv/lab124 -type f -size -10k
sudo find /usr/bin -type f -perm /4000 2>/dev/null | head -n 5
```

Checkpoint: `-size +1M` menemukan `besar.bin`, `-name '*.txt' -mtime +30` menemukan `lama.txt`, dan `-size -10k` menemukan file teks kecil. Untuk pencarian setuid, `-perm /4000` mencocokkan file yang memiliki setidaknya bit setuid.

## Kriteria verifikasi

- `lsblk -f` menunjukkan `/dev/vdb1` bertipe `xfs` dan mount point `/srv/lab124`.
- `findmnt /srv/lab124` dan `df -hT /srv/lab124` menunjukkan filesystem terpasang.
- `grep '/srv/lab124' /etc/fstab` memuat UUID yang sama dengan `sudo blkid /dev/vdb1`.
- `sudo mount -a` selesai tanpa error setelah `umount`.
- Hasil `find` untuk ukuran, umur, dan setuid sesuai file yang dibuat.

## Pembersihan dan pemulihan

Cadangkan `/etc/fstab`, hapus hanya baris lab, lepas mount, lalu hapus direktori uji:

```bash
sudo cp -a /etc/fstab /root/fstab.bak-124
sudo sed -i '\|/srv/lab124|d' /etc/fstab
sudo umount /srv/lab124
sudo rm -rf /srv/lab124
sudo systemctl daemon-reload
```

Jika disk uji tidak diperlukan lagi, hapus partisinya dengan `sudo parted /dev/vdb rm 1` hanya setelah yakin disk tersebut bukan disk sistem. Kembalikan VM ke snapshot untuk pemulihan penuh.

Pelajaran terkait: [Mengidentifikasi Filesystem dan Perangkat](/system-administration/104-mengidentifikasi-filesystem-dan-perangkat), [Mount dan Unmount Filesystem](/system-administration/106-mount-dan-unmount-filesystem), dan [Menemukan File di Sistem](/system-administration/108-menemukan-file-di-sistem).
