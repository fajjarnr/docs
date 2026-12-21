# Menambahkan Partisi, Filesystem, dan Mount Persisten

Menambah ruang bukan sekadar memasang disk baru. Disk perlu dibagi menjadi partisi, tiap partisi diberi filesystem, lalu didaftarkan supaya mount muncul lagi setiap boot. Pelajaran ini mengikuti alur itu di RHEL 9 dan menjelaskan mengapa UUID lebih aman daripada nama perangkat.

## Mengapa disk dibagi partisi

Partisi membagi hard drive menjadi beberapa area logis. Pembagian ini memberi beberapa manfaat:

- Membatasi ruang yang tersedia bagi aplikasi atau pengguna tertentu.
- Memisahkan sistem operasi dan berkas program dari berkas pengguna.
- Menyediakan area khusus untuk swap.
- Membatasi pemakaian ruang agar alat diagnostik dan pencitraan backup bekerja lebih baik.

Skema partisi menentukan batas jumlah dan ukuran partisi. MBR (Master Boot Record) adalah standar pada sistem berfirmware BIOS. Skema ini hanya mendukung empat partisi primer; pada Linux, dengan partisi extended dan logical, jumlahnya bisa sampai 15. Karena ukuran partisi disimpan dalam 32 bit, disk MBR maksimal `2 TiB`. Batas ini kini sering mengganggu, sehingga MBR digantikan GPT.

Susunan partisi pada disk MBR memperlihatkan batas empat partisi primer dan peran partisi extended:

```mermaid
flowchart LR
  Disk["Disk MBR"]
  MBR["MBR di awal disk"]
  P1["Partisi primer 1"]
  P2["Partisi primer 2"]
  P3["Partisi primer 3"]
  E["Partisi extended"]
  L1["Partisi logical 1"]
  L2["Partisi logical 2"]
  Sisa["Ruang kosong"]
  Disk --> MBR
  Disk --> P1
  Disk --> P2
  Disk --> P3
  Disk --> E
  E --> L1
  E --> L2
  E --> Sisa
```

GPT (GUID Partition Table) adalah standar untuk sistem berfirmware UEFI. GPT mendukung maksimal 128 partisi dan mengalokasikan 64 bit untuk logical block address, sehingga partisi dan disk dapat mencapai delapan zebibyte, atau delapan miliar tebibyte. Setiap disk dan partisi dikenal lewat GUID. Tabelnya dibuat redundan: GPT primer di awal disk dan GPT cadangan di akhir, lengkap dengan checksum untuk mendeteksi kesalahan pada header dan tabel.

Tata letak GPT menempatkan tabel primer di awal disk dan tabel cadangan di akhir disk:

```mermaid
flowchart LR
  Disk["Disk GPT"]
  Awal["GPT primer di awal disk"]
  P1["Partisi 1"]
  P2["Partisi 2"]
  P3["Partisi 3"]
  P4["Partisi 4"]
  P5["Partisi 5"]
  Sisa["Ruang kosong"]
  Akhir["GPT cadangan di akhir disk"]
  Disk --> Awal
  Disk --> P1
  Disk --> P2
  Disk --> P3
  Disk --> P4
  Disk --> P5
  Disk --> Sisa
  Disk --> Akhir
  Awal -->|"cadangan dengan checksum"| Akhir
```

## Mengenal parted

`parted` adalah editor partisi standar di command line RHEL dan dapat menangani skema MBR maupun GPT. Argumen pertama adalah perangkat yang mewakili seluruh disk, diikuti subperintah. Subperintah `print` menampilkan tabel partisi:

```bash
parted /dev/vda print
```

```text
Model: Virtio Block Device (virtblk)
Disk /dev/vda: 53.7GB
Sector size (logical/physical): 512B/512B
Partition Table: msdos
Disk Flags:

Number  Start   End     Size    Type     File system  Flags
 1      1049kB  10.7GB  10.7GB  primary  xfs          boot
 2      10.7GB  53.7GB  42.9GB  primary  xfs
```

Tanpa subperintah, `parted` membuka sesi interaktif dengan prompt `(parted)`. Secara bawaan ukuran ditampilkan dalam pangkat sepuluh (KB, MB, GB). Parameter `unit` mengubah satuan: `s` untuk sektor, `B` untuk byte, `MiB`, `GiB`, `TiB` untuk pangkat dua, serta `MB`, `GB`, `TB` untuk pangkat sepuluh. Beberapa subperintah boleh ditulis dalam satu baris:

```bash
parted /dev/vda unit s print
```

```text
Number  Start      End         Size       Type     File system  Flags
 1      2048s      20971486s   20969439s  primary  xfs          boot
 2      20971520s  104857535s  83886016s  primary  xfs
```

## Menulis label dan membuat partisi

Disk baru perlu label yang menentukan skema yang dipakai:

```bash
parted /dev/vdb mklabel msdos
parted /dev/vdb mklabel gpt
```

> [!CAUTION]
> Subperintah `mklabel` menghapus tabel partisi yang ada. Pakai hanya bila disk memang akan dipakai ulang tanpa mempedulikan data lama. Bila label baru menggeser batas partisi, seluruh data dalam filesystem lama menjadi tidak terjangkau.

Untuk MBR, masuk sesi interaktif lalu jalankan `mkpart`. Pilih `primary` atau `extended`; bila memerlukan lebih dari empat partisi, buat tiga primer dan satu extended yang menjadi wadah partisi logical. Jenis filesystem yang dimasukkan, misalnya `xfs` atau `ext4`, hanya berfungsi sebagai label tipe partisi dan tidak membuat filesystem. Daftar lengkapnya terlihat lewat `parted /dev/vdb help mkpart`.

```text
(parted) mkpart
Partition type?  primary/extended? primary
File system type?  [ext2]? xfs
Start? 2048s
End? 1000MB
(parted) quit
Information: You may need to update /etc/fstab.
```

Awali partisi pada sektor kelipatan `2048` agar sejajar dengan struktur disk. `parted` membaca topologi disk saat start dan akan memberi peringatan bila posisi awal menghasilkan partisi yang tidak sejajar. Satuan bawaan adalah `MB`, dan nilai dibulatkan agar memenuhi batasan disk. Cara singkatnya:

```bash
parted /dev/vdb mkpart primary xfs 2048s 1000MB
```

Untuk GPT, `mkpart` meminta nama partisi terlebih dahulu:

```text
(parted) mkpart
Partition name?  []? userdata
File system type?  [ext2]? xfs
Start? 2048s
End? 1000MB
(parted) quit
```

```bash
parted /dev/vdb mkpart userdata xfs 2048s 1000MB
```

Setelah itu jalankan `udevadm settle` agar sistem selesai mendeteksi partisi dan membuat berkas perangkat di `/dev`. Untuk menghapus partisi, lihat nomornya dengan `print`, lalu jalankan `rm 1` di sesi interaktif atau `parted /dev/vdb rm 1` secara langsung.

```bash
udevadm settle
lsblk -f
```

Sebelum menulis, verifikasi perangkat dengan `lsblk -f`, `blkid`, dan `fdisk -l`. Nama seperti `/dev/sdb` dapat berubah ketika disk ditambahkan atau urutan deteksi berubah.

> [!CAUTION]
> `mklabel`, `mkpart`, dan `rm` pada `parted` menulis ulang tabel partisi. Pastikan targetnya disk data yang kosong, bukan disk sistem atau disk berisi data tanpa cadangan.

## Membuat filesystem

XFS adalah filesystem yang direkomendasikan dan menjadi default RHEL 9. Gunakan `mkfs.xfs` untuk membuatnya, atau `mkfs.ext4` bila memerlukan filesystem yang dapat diperkecil setelah di-unmount. XFS dapat diperbesar saat terpasang dengan `xfs_growfs`, tetapi tidak dapat diperkecil.

```bash
sudo mkfs.xfs /dev/vdb1
sudo blkid /dev/vdb1
```

```text
/dev/vdb1: UUID="1b2c3d4e-5f60-4718-9a0b-1c2d3e4f5a6b" BLOCK_SIZE="4096" TYPE="xfs"
```

Catat UUID dari `blkid`, jangan mengetiknya dari ingatan. `mkfs.xfs` dan `mkfs.ext4` menghapus signature serta data lama; opsi `-f` memaksa operasi dan tidak boleh dipakai tanpa memastikan targetnya.

## Memasang sementara

Mount menghubungkan filesystem ke sebuah direktori dalam hierarki sehingga utilitas userspace dapat membaca dan menulisnya:

```bash
sudo mkdir -p /data
sudo mount /dev/vdb1 /data
findmnt /data
df -hT /data
```

```text
TARGET SOURCE    FSTYPE OPTIONS
/data  /dev/vdb1 xfs    rw,relatime,seclabel,attr2,inode64,logbufs=8
Filesystem     Type  Size  Used Avail Use% Mounted on
/dev/vdb1      xfs   2.0G  100M  1.9G   5% /data
```

`mount` tanpa argumen juga menampilkan filesystem yang sedang terpasang beserta opsinya. Pastikan tipe, ukuran, dan mount point sesuai sebelum menyunting `/etc/fstab`. Uji menulis berkas di mount point sebagai pembuktian akhir.

## Entri /etc/fstab

Mount manual hilang saat reboot. Supaya sistem memasang filesystem otomatis, tambahkan entri di `/etc/fstab`. Berkas ini dipisah oleh whitespace dan memiliki enam kolom per baris:

| Kolom | Isi |
| --- | --- |
| 1 | Perangkat, sebaiknya UUID dari filesystem, bukan nama perangkat |
| 2 | Direktori mount point yang harus sudah ada |
| 3 | Jenis filesystem, misalnya `xfs` atau `ext4` |
| 4 | Opsi mount dipisah koma; `defaults` adalah kumpulan opsi umum |
| 5 | Flag `dump` untuk backup; umumnya tidak dipakai aplikasi backup lain |
| 6 | Urutan `fsck`: `0` untuk XFS, `1` untuk root ext4, `2` untuk ext4 lain |

Untuk ext4, `fsck` memeriksa root lebih dulu, lalu filesystem pada disk berbeda secara paralel dan filesystem dalam satu disk secara berurutan. Contoh entri dengan opsi pembatas:

```text
UUID=1b2c3d4e-5f60-4718-9a0b-1c2d3e4f5a6b /data xfs defaults,nodev,nosuid 0 0
```

Opsi `nodev,nosuid` membatasi perangkat dan bit setuid pada filesystem data; jangan menambahkan `noexec` bila direktori itu menjalankan skrip. UUID lebih direkomendasikan karena nama perangkat bisa berubah, misalnya ketika penyedia cloud mengganti lapisan storage VM atau urutan deteksi disk berubah saat boot. UUID tetap tersimpan di superblock filesystem. Peroleh dengan `lsblk --fs` atau `blkid`.

Setiap penambahan atau penghapusan entri harus diikuti `systemctl daemon-reload` atau reboot agar systemd membaca konfigurasi baru. Validasi sebelum reboot:

```bash
sudo findmnt --verify
sudo systemctl daemon-reload
sudo umount /data
sudo mount -a
findmnt /data
```

Entri yang salah dapat membuat mesin tidak boot. Cara lain memeriksa adalah melepas mount lalu menjalankan `mount /mountpoint` agar sistem membaca entri fstab dan memakai opsi yang tertera. Bila perintah menghasilkan error, perbaiki sebelum reboot. Siapkan akses konsol atau snapshot VM saat mengubah fstab.

> [!WARNING]
> `findmnt --verify` dan `mount -a` adalah pemeriksaan wajib sebelum reboot. Jangan mengandalkan reboot untuk mengetahui apakah fstab sudah benar.

Rujukan lanjutan: `info parted`, halaman manual `parted(8)`, `mkfs(8)`, `mount(8)`, `lsblk(8)`, `fstab(5)`, serta panduan Configuring and Managing File Systems di https://access.redhat.com/documentation/en-us/red_hat_enterprise_linux/9/html-single/managing_file_systems/index.

## Checklist

- [ ] Skema MBR dan GPT serta batas masing-masing dipahami sebelum memilih label.
- [ ] Perangkat target diverifikasi dengan `lsblk`, `blkid`, dan `fdisk -l`.
- [ ] Partisi dan filesystem dibuat hanya pada disk yang benar.
- [ ] UUID baru dicatat dan dipakai di `/etc/fstab`.
- [ ] Enam kolom fstab, terutama urutan `fsck`, sesuai jenis filesystem.
- [ ] `findmnt --verify` dan `mount -a` berhasil sebelum reboot.

Pelajaran terkait: [Guided Exercise: Partisi dan Mount Persisten](/system-administration/180-guided-exercise-partisi-dan-mount-persisten), [Mengelola Swap Space](/system-administration/181-mengelola-swap-space), dan [Membuat dan Memperluas Logical Volume](/system-administration/185-membuat-dan-memperluas-logical-volume).
