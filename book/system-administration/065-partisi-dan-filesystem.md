# Partisi dan Filesystem

Filesystem adalah cara Linux menata data di atas perangkat penyimpanan. Di RHEL 9, administrator perlu bisa melihat perangkat blok, memahami tabel partisi, memilih XFS atau ext4, dan membuat filesystem dengan aman. Pelajaran ini fokus pada penyiapan awal; pemasangan permanen dibahas di pelajaran berikutnya.

## Melihat perangkat dan partisi

Mulai dari daftar perangkat blok. `lsblk` menampilkan disk, partisi, ukuran, dan titik mount dalam bentuk pohon. `blkid` menampilkan UUID dan tipe filesystem.

```bash
lsblk
lsblk -f
sudo blkid
ls -l /dev/disk/by-uuid/
```

Nama seperti `/dev/sdb` bisa berubah saat disk ditambahkan atau dihapus. Karena itu, di `/etc/fstab` gunakan UUID, bukan nama perangkat. UUID tetap stabil meskipun urutan disk berubah. Untuk melihat partisi tanpa mengubahnya, gunakan `fdisk -l` atau `parted -l`; keduanya hanya membaca.

```bash
sudo fdisk -l /dev/sdb
sudo parted -l
```

Contoh output (nilai dapat berbeda):

```text
$ lsblk
NAME   MAJ:MIN RM  SIZE RO TYPE MOUNTPOINTS
sda      8:0    0   20G  0 disk
├─sda1   8:1    0    1G  0 part /boot
└─sda2   8:2    0   19G  0 part /
sdb      8:16   0   10G  0 disk
└─sdb1   8:17   0   10G  0 part
$ sudo blkid /dev/sdb1
/dev/sdb1: UUID="a1b2c3d4-5678-90ab-cdef-1234567890ab" TYPE="xfs"
```

## Mengubah tabel partisi

Mode interaktif `fdisk /dev/sdb` mengubah tabel partisi. Perubahan baru ditulis saat Anda menekan `w`; `q` keluar tanpa menyimpan. `parted` dan `gdisk` juga bisa dipakai, dengan tata cara berbeda. Karena perintah ini dapat menghapus data, biasakan berlatih di disk uji lebih dulu dan pastikan target perangkat benar sebelum menekan `w`. Untuk disk GPT modern, `parted` atau `gdisk` lebih jelas daripada `fdisk` versi lama.

> [!CAUTION]
> `fdisk`, `parted`, `wipefs`, dan `mkfs` menimpa tabel partisi atau isi filesystem secara permanen. Pastikan target benar dengan `lsblk` dan `blkid` sebelum menulis. Jika ragu soal perangkat, berhenti dan periksa ulang.

Setelah menulis tabel partisi, node partisi baru kadang belum langsung muncul di kernel. Minta kernel membaca ulang tabel dan tunggu antrean event udev selesai:

```bash
sudo partprobe /dev/sdb
sudo udevadm settle
lsblk -o NAME,SIZE,FSTYPE,LABEL,UUID,MOUNTPOINTS /dev/sdb
```

`udevadm settle` menunggu event udev diproses sehingga perangkat dan symlink di `/dev/disk/by-*` siap dipakai. `lsblk -o` menampilkan kolom yang Anda pilih, misalnya label, UUID, atau titik mount, agar output lebih mudah dibaca dan dipakai di skrip. Contoh output (nilai dapat berbeda):

```text
$ lsblk -o NAME,SIZE,FSTYPE,LABEL,UUID,MOUNTPOINTS /dev/sdb
NAME   SIZE FSTYPE LABEL UUID                                 MOUNTPOINTS
sdb     10G
└─sdb1  10G xfs    data  a1b2c3d4-5678-90ab-cdef-1234567890ab
```

## XFS dan ext4

XFS adalah filesystem default di RHEL 9. Ia dirancang untuk performa dan kapasitas besar, mendukung jurnal, dan bisa diperbesar saat mounted dengan `xfs_growfs`. XFS tidak bisa diperkecil. Jika Anda perlu filesystem yang dapat diperkecil, pilih ext4, dengan konsekuensi harus unmount saat memperkecil.

| Aspek | XFS | ext4 |
|-------|-----|------|
| Diperbesar saat mounted | Ya, `xfs_growfs` | Umumnya ya, `resize2fs` |
| Diperkecil | Tidak | Ya, setelah unmount |
| Default RHEL 9 | Ya | Tersedia |
| Pemeriksaan | `xfs_repair` saat unmount | `fsck.ext4` saat unmount |

## Membuat filesystem

Setelah partisi dibuat, misalnya `/dev/sdb1`, buat filesystem. Pada RHEL 9, `mkfs.xfs` tersedia dari paket `xfsprogs`, dan `mkfs.ext4` dari `e2fsprogs`.

```bash
# PERINGATAN: memformat /dev/sdb1 menghapus semua data di dalamnya.
lsblk /dev/sdb
sudo mkfs.xfs /dev/sdb1
# atau
sudo mkfs.ext4 /dev/sdb1
```

Jika perangkat sudah memiliki filesystem atau signature lama, `mkfs.xfs` bisa menolak. Opsi `-f` memaksa dan menimpa; gunakan hanya setelah yakin perangkat tidak berisi data penting. `mkfs` menimpa isi perangkat dan kerusakan akibat salah target hampir tidak bisa dipulihkan tanpa backup. Setelah memformat, catat UUID baru:

```bash
sudo blkid /dev/sdb1
```

Simpan UUID tersebut untuk entri `/etc/fstab` pada pelajaran berikutnya. Jangan menulis UUID dari ingatan; salin dari keluaran `blkid`.

## Melihat dan mengubah label atau UUID

Label membantu mengenali filesystem tanpa mengingat UUID. Untuk XFS, gunakan `xfs_admin`; untuk ext4, gunakan `tune2fs`:

```bash
sudo xfs_admin -l /dev/sdb1
sudo tune2fs -l /dev/sdb2 | grep -E 'Filesystem volume name|Filesystem UUID'
```

Contoh output (nilai dapat berbeda):

```text
$ sudo xfs_admin -l /dev/sdb1
label = "data"
$ sudo tune2fs -l /dev/sdb2 | grep -E 'Filesystem volume name|Filesystem UUID'
Filesystem volume name:   data-ext4
Filesystem UUID:          a1b2c3d4-5678-90ab-cdef-1234567890ab
```

Untuk mengubah label, unmount filesystem terlebih dahulu lalu jalankan `sudo xfs_admin -L data /dev/sdb1` atau `sudo tune2fs -L data-ext4 /dev/sdb2`. Perintah `xfs_admin -U` dan `tune2fs -U` juga dapat mengganti UUID, tetapi berisiko merusak rujukan di `/etc/fstab` dan konfigurasi boot.

> [!CAUTION]
> Jangan mengubah UUID filesystem yang masih dirujuk `/etc/fstab`, GRUB, atau crypttab. Unmount filesystem, catat nilai lama, perbarui rujukan, lalu uji `mount -a` sebelum reboot. Label relatif lebih aman diubah, tetapi tetap lakukan saat filesystem tidak sedang dipakai.

## Checklist

- [ ] Target perangkat sudah diverifikasi dengan `lsblk` dan `blkid`.
- [ ] Tipe filesystem dipilih sesuai kebutuhan: XFS default, ext4 bila perlu bisa diperkecil.
- [ ] `mkfs` dijalankan hanya pada partisi yang benar dan datanya sudah tidak dibutuhkan.
- [ ] UUID baru dicatat untuk pemasangan permanen.

Untuk partisi dan swap tingkat lanjut, lanjutkan ke [Partisi Disk dan Swap](/system-administration/110-partisi-disk-dan-swap) serta [LVM dan XFS](/system-administration/111-lvm-dan-xfs). Pemasangan permanen dibahas di [Mount, fstab, dan Ruang Disk](/system-administration/066-mount-fstab-dan-ruang-disk).

Pelajaran terkait: [Mount, fstab, dan Ruang Disk](/system-administration/066-mount-fstab-dan-ruang-disk) dan [Partisi Disk dan Swap](/system-administration/110-partisi-disk-dan-swap).
