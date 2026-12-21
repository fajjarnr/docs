# Partisi dan Filesystem

Filesystem adalah cara Linux menata data di atas perangkat penyimpanan. Di RHEL 9, administrator perlu bisa melihat perangkat blok, memahami tabel partisi, memilih XFS atau ext4, dan membuat filesystem dengan aman. Lesson ini fokus pada penyiapan awal; pemasangan permanen dibahas di lesson berikutnya.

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

## Mengubah tabel partisi

Mode interaktif `fdisk /dev/sdb` mengubah tabel partisi. Perubahan baru ditulis saat Anda menekan `w`; `q` keluar tanpa menyimpan. `parted` dan `gdisk` juga bisa dipakai, dengan tata cara berbeda. Karena perintah ini dapat menghapus data, biasakan berlatih di disk uji lebih dulu dan pastikan target perangkat benar sebelum menekan `w`. Untuk disk GPT modern, `parted` atau `gdisk` lebih jelas daripada `fdisk` versi lama.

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

Simpan UUID tersebut untuk entri `/etc/fstab` pada lesson berikutnya. Jangan menulis UUID dari ingatan; salin dari keluaran `blkid`.

## Checklist

- Target perangkat sudah diverifikasi dengan `lsblk` dan `blkid`.
- Tipe filesystem dipilih sesuai kebutuhan: XFS default, ext4 bila perlu bisa diperkecil.
- `mkfs` dijalankan hanya pada partisi yang benar dan datanya sudah tidak dibutuhkan.
- UUID baru dicatat untuk pemasangan permanen.
