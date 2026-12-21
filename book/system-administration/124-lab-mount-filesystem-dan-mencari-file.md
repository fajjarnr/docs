# Lab: Mount Filesystem dan Mencari File

Lab ini mensimulasikan penambahan disk data untuk aplikasi internal. Anda membuat partisi, memformatnya dengan XFS, memasangnya secara permanen di `/srv/lab124`, lalu memakai `find` untuk mencari berkas berdasarkan nama, pemilik dan izin, ukuran, umur, serta bit setuid. Hasil pencarian disimpan ke dalam filesystem lab.

## Tujuan

- Membuat partisi dan filesystem XFS lalu mengenalinya lewat `lsblk -fs`.
- Memasang filesystem dengan UUID di `/etc/fstab` dan menguji `mount -a`.
- Menemukan berkas dengan kriteria nama, kombinasi user dan grup, izin oktal, ukuran tepat, umur, dan setuid.
- Menyimpan daftar hasil pencarian ke berkas di dalam filesystem yang terpasang.

## Persiapan

Tambahkan satu disk virtual baru pada VM RHEL 9 (misalnya 5 GB) dan ambil snapshot. Identifikasi nama disk sebelum membuat partisi:

```bash
lsblk -f
sudo blkid
```

Nama disk dapat berbeda, misalnya `/dev/vdb` atau `/dev/sdb`, karena penamaan bergantung pada jenis bus dan urutan deteksi. Lab memakai placeholder `/dev/vdb` dengan partisi pertama `/dev/vdb1`; ganti sesuai hasil `lsblk` Anda.

> [!WARNING]
> Membuat label partisi atau `mkfs` pada disk yang salah akan menghapus data. Pastikan disk target tidak memiliki filesystem dan tidak tercantum di `/etc/fstab`.

## Langkah 1: Membuat partisi

```bash
sudo parted -s /dev/vdb mklabel gpt
sudo parted -s /dev/vdb mkpart lab124 xfs 1MiB 100%
lsblk /dev/vdb
```

Checkpoint: `lsblk` menampilkan partisi `/dev/vdb1` baru tanpa mount point.

## Langkah 2: Memformat dan memasang sementara

```bash
sudo mkfs.xfs /dev/vdb1
sudo mkdir -p /srv/lab124
sudo mount /dev/vdb1 /srv/lab124
findmnt /srv/lab124
df -hT /srv/lab124
sudo chown "$USER": /srv/lab124
```

`findmnt` menampilkan sumber `/dev/vdb1` dengan tipe `xfs` dan target `/srv/lab124`. Opsi `lsblk -fs` juga berguna untuk mencari partisi XFS yang belum terpasang: kolom mount point akan kosong.

## Langkah 3: Memasang permanen dengan UUID

```bash
UUID=$(sudo blkid -s UUID -o value /dev/vdb1)
echo "UUID=$UUID /srv/lab124 xfs defaults 0 0" | sudo tee -a /etc/fstab > /dev/null
sudo umount /srv/lab124
sudo mount -a
findmnt /srv/lab124
grep '/srv/lab124' /etc/fstab
```

```text
$ grep '/srv/lab124' /etc/fstab
UUID=6f1c2a9e-84b0-4d55-a3f1-9c7e2b1d4a10 /srv/lab124 xfs defaults 0 0
$ findmnt /srv/lab124
TARGET       SOURCE    FSTYPE OPTIONS
/srv/lab124  /dev/vdb1 xfs    rw,relatime,seclabel,attr2,inode64,logbufs=8,logbsize=32k
```

Jika `umount` gagal karena direktori sedang dipakai, pindahkan shell ke direktori lain lalu ulangi. Jika `mount -a` gagal, perbaiki entri `/etc/fstab` sebelum reboot.

## Langkah 4: Mencari berkas berdasarkan nama

Buat berkas uji dengan nama yang tidak umum, lalu simpan path absolutnya:

```bash
sudo touch /var/tmp/target-lab124
sudo find / -iname target-lab124 2>/dev/null
```

Salin path yang muncul ke dalam berkas hasil:

```bash
echo "/var/tmp/target-lab124" >> /srv/lab124/lab124-path.txt
cat /srv/lab124/lab124-path.txt
```

Alihkan pesan error ke `/dev/null` karena penelusuran dari `/` akan menemui direktori yang tidak dapat dibaca pengguna biasa. Lakukan pencarian tanpa aksi destruktif dan periksa hasilnya sebelum menulis.

## Langkah 5: Mencari berdasarkan pemilik, grup, dan izin

Siapkan user, grup, serta berkas uji berizin `640`:

```bash
sudo groupadd petugas 2>/dev/null || true
sudo useradd -M -G petugas petugas1 2>/dev/null || true
sudo install -m 640 -o petugas1 -g petugas /dev/null /usr/share/lab124-perms
sudo find / -user petugas1 -group petugas -perm 640 2>/dev/null
```

Simpan hasilnya:

```bash
echo "/usr/share/lab124-perms" >> /srv/lab124/lab124-perms.txt
cat /srv/lab124/lab124-perms.txt
```

Ketiga kriteria digabung dengan AND: pemilik, grup, dan izin harus sama persis. Bandingkan dengan `-perm -640` yang mengizinkan bit tambahan.

## Langkah 6: Mencari berdasarkan ukuran tepat

```bash
find / -type f -size 100c 2>/dev/null > /srv/lab124/lab124-size.txt
head /srv/lab124/lab124-size.txt
wc -l /srv/lab124/lab124-size.txt
```

Satuan `c` berarti byte, jadi `-size 100c` mencari berkas yang benar-benar berukuran 100 byte. Daftar hasil bergantung pada isi sistem Anda, sehingga jumlah barisnya tidak tetap.

## Langkah 7: Ukuran, umur, dan bit setuid

```bash
sudo dd if=/dev/zero of=/srv/lab124/besar.bin bs=1M count=5 status=none
sudo touch /srv/lab124/kecil.txt
sudo touch -d '45 days ago' /srv/lab124/lama.txt
sudo find /srv/lab124 -type f -size +1M
sudo find /srv/lab124 -type f -name '*.txt' -mtime +30
sudo find /srv/lab124 -type f -size -10k
sudo find /usr/bin -type f -perm /4000 2>/dev/null | head -n 5
```

`-perm /4000` mencocokkan berkas yang memiliki sedikitnya bit setuid. Perhatikan bahwa `-size +1M` membulatkan ukuran ke satuan M.

## Kriteria verifikasi

- `lsblk -f` menunjukkan `/dev/vdb1` bertipe `xfs` dan mount point `/srv/lab124`.
- `findmnt /srv/lab124` dan `df -hT /srv/lab124` menunjukkan filesystem terpasang.
- `grep '/srv/lab124' /etc/fstab` memuat UUID yang sama dengan `sudo blkid /dev/vdb1`.
- `sudo mount -a` selesai tanpa error setelah `umount`.
- `lab124-path.txt`, `lab124-perms.txt`, dan `lab124-size.txt` berada di `/srv/lab124`.
- Hasil `find` untuk ukuran, umur, dan setuid sesuai berkas yang dibuat.

## Pembersihan dan pemulihan

Cadangkan `/etc/fstab`, hapus hanya baris lab, lepas mount, lalu hapus direktori uji:

```bash
sudo cp -a /etc/fstab /root/fstab.bak-124
sudo sed -i '\|/srv/lab124|d' /etc/fstab
sudo umount /srv/lab124
sudo rm -rf /srv/lab124
sudo systemctl daemon-reload
sudo userdel petugas1
sudo groupdel petugas
sudo rm -f /usr/share/lab124-perms /var/tmp/target-lab124
```

Jika disk uji tidak diperlukan lagi, hapus partisinya dengan `sudo parted /dev/vdb rm 1` hanya setelah yakin itu bukan disk sistem. Kembalikan VM ke snapshot untuk pemulihan penuh.

Pelajaran terkait: [Mengidentifikasi Filesystem dan Perangkat](/system-administration/104-mengidentifikasi-filesystem-dan-perangkat), [Mount dan Unmount Filesystem](/system-administration/106-mount-dan-unmount-filesystem), dan [Menemukan File di Sistem](/system-administration/108-menemukan-file-di-sistem).
