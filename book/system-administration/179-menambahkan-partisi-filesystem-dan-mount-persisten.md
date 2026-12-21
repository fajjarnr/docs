# Menambahkan Partisi, Filesystem, dan Mount Persisten

Menambah ruang berarti menyiapkan perangkat, membuat partisi, memformat filesystem, lalu memastikan mount kembali setelah reboot. Pelajaran ini membahas alurnya di RHEL 9, termasuk pemilihan XFS atau ext4 dan `/etc/fstab` berbasis UUID.

## Memetakan perangkat penyimpanan

Mulai dengan melihat disk, partisi, dan mount point yang ada:

```bash
lsblk -f
sudo blkid
sudo fdisk -l /dev/vdb
```

Contoh output (nilai dapat berbeda):

```text
$ lsblk -f
NAME   FSTYPE FSVER LABEL UUID                                 MOUNTPOINTS
sda
├─sda1 xfs         boot  6f1c2a9e-1b2c-4d5e-8f90-123456789abc /boot
└─sda2 xfs         root  a1b2c3d4-5678-90ab-cdef-1234567890ab /
sdb
```

Nama seperti `/dev/sdb` dapat berubah ketika disk ditambahkan atau dihapus urutannya. Karena itu, di `/etc/fstab` gunakan UUID yang stabil, bukan nama perangkat. `lsblk` dan `blkid` tidak mengubah disk; aman dijalankan sebelum perencanaan.

## Membuat partisi GPT

Untuk disk kosong, buat tabel GPT dan partisi dengan `parted` atau `fdisk`. Contoh noninteraktif:

```bash
sudo parted -s /dev/vdb mklabel gpt
sudo parted -s /dev/vdb mkpart data xfs 1MiB 2GiB
sudo partprobe /dev/vdb
sudo udevadm settle
lsblk -f /dev/vdb
```

`partprobe` meminta kernel membaca ulang tabel, sedangkan `udevadm settle` menunggu perangkat dan symlink selesai dibuat. Dengan `fdisk /dev/vdb`, tekan `g` untuk GPT, `n` untuk partisi baru, lalu `w` untuk menulis. Sebelum menekan `w`, pastikan perangkat benar.

> [!CAUTION]
> `parted` dengan `mklabel` atau `mkpart`, dan perintah `w` di `fdisk`, menulis ulang tabel partisi secara permanen. Jangan jalankan pada disk sistem atau disk berisi data tanpa cadangan.

## Membuat filesystem

XFS adalah filesystem default RHEL 9. XFS dapat diperbesar saat mounted dengan `xfs_growfs`, tetapi tidak dapat diperkecil. ext4 tersedia bila Anda membutuhkan filesystem yang dapat diperkecil setelah di-unmount. Buat filesystem pada partisi yang baru:

```bash
sudo mkfs.xfs /dev/vdb1
sudo blkid /dev/vdb1
```

Contoh output (nilai dapat berbeda):

```text
/dev/vdb1: UUID="1b2c3d4e-5f60-4718-9a0b-1c2d3e4f5a6b" BLOCK_SIZE="4096" TYPE="xfs"
```

Catat UUID dari `blkid`, jangan mengetiknya dari ingatan. `mkfs.xfs` dan `mkfs.ext4` menghapus signature dan data lama; opsi `-f` memaksa operasi itu dan tidak boleh dipakai tanpa memastikan target.

## Memasang sementara dan menguji akses

Buat mount point, pasang filesystem, lalu verifikasi:

```bash
sudo mkdir -p /data
sudo mount /dev/vdb1 /data
findmnt /data
df -hT /data
```

Contoh output (nilai dapat berbeda):

```text
$ findmnt /data
TARGET SOURCE    FSTYPE OPTIONS
/data  /dev/vdb1 xfs    rw,relatime,seclabel,attr2,inode64,logbufs=8
$ df -hT /data
Filesystem     Type  Size  Used Avail Use% Mounted on
/dev/vdb1      xfs   2.0G  100M  1.9G   5% /data
```

Pastikan tipe, ukuran, dan mount point sesuai sebelum mengubah `/etc/fstab`. Uji tulis file di mount point untuk memastikan filesystem dapat dipakai.

## Mendaftarkan mount permanen

Cadangkan `/etc/fstab`, lalu tambahkan satu baris dengan editor seperti `sudo vi /etc/fstab`. Gunakan UUID, tipe filesystem, dan opsi yang diinginkan:

```text
UUID=1b2c3d4e-5f60-4718-9a0b-1c2d3e4f5a6b /data xfs defaults,nodev,nosuid 0 0
```

Opsi `nodev,nosuid` membatasi perangkat dan bit setuid di filesystem data; jangan menambahkan `noexec` bila direktori itu menjalankan skrip. Validasi dan uji sebelum reboot:

```bash
sudo findmnt --verify
sudo systemctl daemon-reload
sudo umount /data
sudo mount -a
findmnt /data
```

Jika `mount -a` menghasilkan error, jangan reboot; perbaiki entri lebih dulu. Kesalahan UUID, tipe, atau opsi di `/etc/fstab` dapat membuat boot masuk mode darurat. Siapkan akses konsol atau snapshot VM saat mengubah fstab.

> [!WARNING]
> `findmnt --verify` dan `mount -a` adalah pemeriksaan wajib sebelum reboot. Jangan mengandalkan reboot untuk mengetahui apakah fstab benar.

## Checklist

- [ ] Perangkat target sudah diverifikasi dengan `lsblk` dan `blkid`.
- [ ] Partisi dan filesystem dibuat hanya pada disk yang benar.
- [ ] UUID baru dicatat dan digunakan di `/etc/fstab`.
- [ ] Opsi mount dipilih sesuai fungsi direktori.
- [ ] `findmnt --verify` dan `mount -a` berhasil sebelum reboot.

Pelajaran terkait: [Guided Exercise: Partisi dan Mount Persisten](/system-administration/180-guided-exercise-partisi-dan-mount-persisten), [Mengelola Swap Space](/system-administration/181-mengelola-swap-space), dan [Membuat dan Memperluas Logical Volume](/system-administration/185-membuat-dan-memperluas-logical-volume).
