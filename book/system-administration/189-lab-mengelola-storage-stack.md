# Lab: Mengelola Storage Stack

Lab ini menguji tiga kemampuan sekaligus di satu VM: memperbesar logical volume yang sudah penuh dengan menambah partisi dan PV, membangun layanan penyimpanan LUKS terenkripsi, serta mengelola pool Stratis beserta snapshotnya. Setiap bagian memakai disk kosong tersendiri dan harus diverifikasi serta dibersihkan dengan aman.

## Tujuan

- Memperbesar LV menjadi 768 MiB dengan menambahkan partisi 512 MiB ke VG, lalu tetap mempertahankan mount permanen.
- Membuat LV baru 128 MiB dengan filesystem XFS dan mount permanen di direktori tersendiri.
- Membangun perangkat LUKS, XFS di atasnya, dan mount permanen melalui `/etc/crypttab` serta `/etc/fstab`.
- Membangun pool Stratis, filesystem tipis, dan snapshot, lalu membuktikan berkas yang dihapus bisa dipulihkan.
- Menuliskan serta menjalankan langkah verifikasi dan pembersihan.

## Persiapan

Gunakan VM RHEL 9 bersnapshot, `sudo`, dan konsol. Siapkan tiga disk kosong: `/dev/vdb` untuk LVM, `/dev/vdc` untuk LUKS, dan `/dev/vdd` untuk Stratis, masing-masing minimal 5 GiB. Jangan memakai disk sistem.

```bash
lsblk -f /dev/vdb /dev/vdc /dev/vdd
rpm -q cryptsetup stratisd stratis-cli
sudo dnf install -y cryptsetup stratisd stratis-cli
sudo systemctl enable --now stratisd
systemctl is-active stratisd
getenforce
```

Siapkan passphrase LUKS yang kuat.

> [!WARNING]
> Seluruh data di ketiga disk akan hilang saat lab. Pastikan bukan disk sistem. Kehilangan passphrase LUKS berarti data tidak dapat dipulihkan.

## Bagian 1: Memperbesar LV dan membuat LV baru

Buat partisi pertama 512 MiB pada `/dev/vdb`, jadikan PV, lalu susun VG dan LV awal berukuran 256 MiB yang di-mount di `/srv/data1`.

```bash
sudo parted /dev/vdb mklabel gpt
sudo parted /dev/vdb mkpart primary 1MiB 513MiB
sudo parted /dev/vdb set 1 lvm on
sudo udevadm settle
sudo pvcreate /dev/vdb1
sudo vgcreate vg-lab /dev/vdb1
sudo lvcreate -n lv-data1 -L 256M vg-lab
sudo mkfs.xfs /dev/vg-lab/lv-data1
sudo mkdir -p /srv/data1
echo "/dev/vg-lab/lv-data1 /srv/data1 xfs defaults 0 0" | sudo tee -a /etc/fstab
sudo systemctl daemon-reload
sudo mount -a
```

> [!CAUTION]
> Perhatikan satuan yang dipakai `parted`. Satu MiB sama dengan 1.048576 MB, jadi partisi 512 MiB tidak sama dengan 512 MB dan evaluasi bisa gagal bila dibuat dalam MB. Gunakan `parted /dev/vdb unit MiB print` untuk melihat ukuran dalam MiB.

Tambahkan partisi kedua 512 MiB tepat setelah partisi pertama, lalu masukkan ke VG:

```bash
sudo parted /dev/vdb unit MiB print
sudo parted /dev/vdb mkpart primary 513MiB 1026MiB
sudo parted /dev/vdb set 2 lvm on
sudo udevadm settle
sudo pvcreate /dev/vdb2
sudo vgextend vg-lab /dev/vdb2
sudo vgs vg-lab
```

Perbesar LV menjadi 768 MiB, lalu perluas filesystem XFS-nya. Angka `768M` adalah ukuran akhir; bentuk `lvextend -L +512M` juga bisa dipakai karena menambah ukuran lama. Opsi `-r` pada `lvextend` menyatukan kedua langkah lewat `fsadm`.

```bash
sudo lvextend -L 768M /dev/vg-lab/lv-data1
sudo xfs_growfs /srv/data1
df -h /srv/data1
```

Buat LV kedua 128 MiB dari VG yang sama, format XFS, lalu daftarkan mount permanennya:

```bash
sudo lvcreate -n lv-data2 -L 128M vg-lab
sudo mkfs.xfs /dev/vg-lab/lv-data2
sudo mkdir -p /srv/data2
echo "/dev/vg-lab/lv-data2 /srv/data2 xfs defaults 0 0" | sudo tee -a /etc/fstab
sudo systemctl daemon-reload
sudo mount /srv/data2
df -h /srv/data2
sudo lvdisplay /dev/vg-lab/lv-data1
sudo lvdisplay /dev/vg-lab/lv-data2
```

`lvdisplay` harus menunjukkan `LV Size 768.00 MiB` dengan `Current LE 192` untuk LV pertama, dan `LV Size 128.00 MiB` dengan `Current LE 32` untuk LV kedua.

## Bagian 2: Volume LUKS terenkripsi

Gunakan `/dev/vdc` untuk perangkat terenkripsi. Isi dengan berkas uji, lalu daftarkan mapper dan mount supaya bisa dibuka ulang setelah sistem boot:

```bash
sudo cryptsetup luksFormat /dev/vdc
sudo cryptsetup luksOpen /dev/vdc cryptlab
sudo mkfs.xfs /dev/mapper/cryptlab
sudo mkdir -p /srv/secure
sudo mount /dev/mapper/cryptlab /srv/secure
echo "rahasia lab" | sudo tee /srv/secure/rahasia.txt > /dev/null
sha256sum /srv/secure/rahasia.txt | tee ~/rahasia.sha256
sudo cp /etc/crypttab /etc/crypttab.bak
sudo cp /etc/fstab /etc/fstab.bak
luks_uuid=$(sudo cryptsetup luksUUID /dev/vdc)
echo "cryptlab UUID=$luks_uuid none luks" | sudo tee -a /etc/crypttab
echo "/dev/mapper/cryptlab /srv/secure xfs defaults 0 0" | sudo tee -a /etc/fstab
sudo findmnt --verify
```

Uji bahwa mapper bisa ditutup dan dibuka kembali tanpa kehilangan data:

```bash
sudo umount /srv/secure
sudo cryptsetup close cryptlab
sudo cryptsetup luksOpen /dev/vdc cryptlab
sudo mount -a
findmnt /srv/secure
sha256sum -c ~/rahasia.sha256
```

## Bagian 3: Pool Stratis dan snapshot

Buat pool dari `/dev/vdd`, filesystem tipis di dalamnya, lalu dua berkas: satu untuk diubah dan satu untuk dihapus.

```bash
sudo stratis pool create poollab /dev/vdd
sudo stratis pool list
sudo stratis filesystem create --size 2GiB poollab fslab
sudo mkdir -p /srv/share
sudo mount /dev/stratis/poollab/fslab /srv/share
echo "kondisi awal" | sudo tee /srv/share/catatan.txt > /dev/null
echo "file ini akan dihapus" | sudo tee /srv/share/hapus.txt > /dev/null
sudo stratis filesystem list poollab
```

Ambil snapshot sebelum perubahan, lalu ubah berkas aslinya dan hapus berkas kedua. Snapshot dibaca dengan mount hanya baca supaya keadaannya tidak berubah:

```bash
sudo stratis filesystem snapshot poollab fslab snap-awal
echo "kondisi berubah" | sudo tee /srv/share/catatan.txt > /dev/null
sudo rm -f /srv/share/hapus.txt
sudo mkdir -p /mnt/snap-awal
sudo mount -o ro /dev/stratis/poollab/snap-awal /mnt/snap-awal
cat /mnt/snap-awal/catatan.txt
ls -l /mnt/snap-awal
sudo cp /mnt/snap-awal/hapus.txt /srv/share/hapus.txt
sudo umount /mnt/snap-awal
cat /srv/share/hapus.txt
```

Snapshot harus memuat `catatan.txt` berisi `kondisi awal` dan `hapus.txt` yang sudah dihapus dari filesystem asli. Gunakan `stratis pool list` untuk memantau kapasitas, bukan `df`.

## Kriteria verifikasi

- `df -h /srv/data1` menunjukkan kapasitas sekitar 763 MiB dan `df -h /srv/data2` sekitar 123 MiB.
- `sudo lvdisplay /dev/vg-lab/lv-data1` menunjukkan `LV Size 768.00 MiB`, `Current LE 192`; LV kedua menunjukkan `128.00 MiB` dan `Current LE 32`.
- `findmnt /srv/secure` menunjukkan `/dev/mapper/cryptlab` bertipe `xfs`, dan `sudo cryptsetup luksUUID /dev/vdc` cocok dengan UUID di `/etc/crypttab`.
- `sha256sum -c ~/rahasia.sha256` menghasilkan `OK` setelah mapper dibuka ulang.
- `findmnt /srv/share` menunjukkan `/dev/stratis/poollab/fslab` bertipe `xfs`.
- Snapshot menunjukkan kondisi awal dan `hapus.txt` kembali ada di `/srv/share`.
- `sudo findmnt --verify` tidak melaporkan error dan `getenforce` tetap `Enforcing`.

## Pembersihan dan pemulihan

Lepas semua mount, tutup mapper, hancurkan objek Stratis dan LVM, lalu pulihkan konfigurasi:

```bash
sudo umount /mnt/snap-awal 2>/dev/null || true
sudo umount /srv/share 2>/dev/null || true
sudo umount /srv/secure 2>/dev/null || true
sudo umount /srv/data1 2>/dev/null || true
sudo umount /srv/data2 2>/dev/null || true
sudo cryptsetup close cryptlab
sudo stratis filesystem destroy poollab snap-awal
sudo stratis filesystem destroy poollab fslab
sudo stratis pool destroy poollab
sudo lvremove -y /dev/vg-lab/lv-data1 /dev/vg-lab/lv-data2
sudo vgremove -y vg-lab
sudo pvremove -y /dev/vdb1 /dev/vdb2
sudo cp /etc/crypttab.bak /etc/crypttab
sudo cp /etc/fstab.bak /etc/fstab
sudo systemctl daemon-reload
sudo rm -f /etc/crypttab.bak /etc/fstab.bak ~/rahasia.sha256
sudo rm -rf /srv/secure /srv/share /srv/data1 /srv/data2 /mnt/snap-awal
sudo wipefs -a /dev/vdb /dev/vdc /dev/vdd
lsblk -f /dev/vdb /dev/vdc /dev/vdd
getenforce
```

> [!CAUTION]
> `stratis pool destroy`, `lvremove`, `cryptsetup close`, dan `wipefs` menghapus akses ke data secara permanen. Pastikan semua mount sudah dilepas. Jika ragu, kembalikan VM dari snapshot daripada menghapus manual.

Pelajaran terkait: [Membuat dan Memperluas Logical Volume](/system-administration/185-membuat-dan-memperluas-logical-volume), [Mengelola Storage Berlapis](/system-administration/187-mengelola-storage-berlapis), dan [Guided Exercise: Storage Berlapis](/system-administration/188-guided-exercise-storage-berlapis).
