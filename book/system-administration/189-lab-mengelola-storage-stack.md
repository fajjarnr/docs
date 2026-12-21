# Lab: Mengelola Storage Stack

Siapkan dua layanan penyimpanan di satu VM lab: volume LUKS terenkripsi untuk `/srv/secure` dan pool Stratis dengan filesystem serta snapshot untuk `/srv/share`. Keduanya memakai disk kosong terpisah dan harus diverifikasi serta dibersihkan dengan aman.

## Tujuan

- Membangun perangkat LUKS, XFS di atasnya, dan mount permanen melalui `/etc/crypttab` serta `/etc/fstab`.
- Membangun pool Stratis, filesystem tipis, dan snapshot.
- Membuktikan file yang dihapus dapat dipulihkan dari snapshot.
- Menuliskan serta menjalankan langkah verifikasi dan pembersihan.

## Persiapan

Gunakan VM RHEL 9 bersnapshot, `sudo`, dan konsol. Siapkan dua disk kosong `/dev/vdb` untuk LUKS dan `/dev/vdc` untuk Stratis, masing-masing minimal 5 GiB; jangan memakai disk sistem.

```bash
lsblk -f /dev/vdb /dev/vdc
rpm -q cryptsetup
rpm -q stratisd stratis-cli
```

Jika perlu, pasang dan aktifkan Stratis:

```bash
sudo dnf install -y cryptsetup stratisd stratis-cli
sudo systemctl enable --now stratisd
systemctl is-active stratisd
```

Siapkan passphrase LUKS yang kuat.

> [!WARNING]
> Seluruh data di `/dev/vdb` dan `/dev/vdc` akan hilang saat lab. Pastikan keduanya bukan disk sistem. Kehilangan passphrase LUKS berarti data tidak dapat dipulihkan.

## Langkah 1: Bangun dan daftarkan volume LUKS

```bash
sudo cryptsetup luksFormat /dev/vdb
sudo cryptsetup luksOpen /dev/vdb cryptlab
sudo mkfs.xfs /dev/mapper/cryptlab
sudo mkdir -p /srv/secure
sudo mount /dev/mapper/cryptlab /srv/secure
echo "rahasia lab" | sudo tee /srv/secure/rahasia.txt > /dev/null
sha256sum /srv/secure/rahasia.txt | tee ~/rahasia.sha256
sudo cp /etc/crypttab /etc/crypttab.bak
sudo cp /etc/fstab /etc/fstab.bak
luks_uuid=$(sudo cryptsetup luksUUID /dev/vdb)
echo "cryptlab UUID=$luks_uuid none luks" | sudo tee -a /etc/crypttab
echo "/dev/mapper/cryptlab /srv/secure xfs defaults 0 0" | sudo tee -a /etc/fstab
sudo findmnt --verify
```

## Langkah 2: Uji buka ulang volume LUKS

```bash
sudo umount /srv/secure
sudo cryptsetup close cryptlab
sudo cryptsetup luksOpen /dev/vdb cryptlab
sudo mount -a
findmnt /srv/secure
sha256sum -c ~/rahasia.sha256
```

Hasil: `/srv/secure` ter-mount dan checksum OK.

## Langkah 3: Buat pool dan filesystem Stratis

```bash
sudo stratis pool create poollab /dev/vdc
sudo stratis filesystem create --size 2GiB poollab fslab
sudo mkdir -p /srv/share
sudo mount /dev/stratis/poollab/fslab /srv/share
echo "kondisi awal" | sudo tee /srv/share/catatan.txt > /dev/null
echo "file ini akan dihapus" | sudo tee /srv/share/hapus.txt > /dev/null
sudo stratis filesystem list poollab
```

## Langkah 4: Buat snapshot dan pulihkan file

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

Snapshot harus memuat `catatan.txt` berisi `kondisi awal` dan `hapus.txt` yang sudah dihapus.

## Kriteria verifikasi

- `findmnt /srv/secure` menunjukkan `/dev/mapper/cryptlab` bertipe `xfs`.
- `sudo cryptsetup luksUUID /dev/vdb` cocok dengan UUID di `/etc/crypttab`.
- `sha256sum -c ~/rahasia.sha256` `OK` setelah mapper dibuka ulang.
- `findmnt /srv/share` menunjukkan `/dev/stratis/poollab/fslab` bertipe `xfs`.
- Snapshot menunjukkan kondisi awal dan `hapus.txt` kembali ada di `/srv/share`.
- `sudo findmnt --verify` tidak melaporkan error dan `getenforce` tetap `Enforcing`.

## Pembersihan dan pemulihan

Lepas semua mount, tutup mapper, hancurkan objek Stratis, dan pulihkan konfigurasi:

```bash
sudo umount /mnt/snap-awal 2>/dev/null || true
sudo umount /srv/share
sudo umount /srv/secure
sudo cryptsetup close cryptlab
sudo stratis filesystem destroy poollab snap-awal
sudo stratis filesystem destroy poollab fslab
sudo stratis pool destroy poollab
sudo cp /etc/crypttab.bak /etc/crypttab
sudo cp /etc/fstab.bak /etc/fstab
sudo rm -f /etc/crypttab.bak /etc/fstab.bak ~/rahasia.sha256
sudo rm -rf /srv/secure /srv/share /mnt/snap-awal
sudo wipefs -a /dev/vdb /dev/vdc
lsblk -f /dev/vdb /dev/vdc
getenforce
```

> [!CAUTION]
> `stratis pool destroy`, `cryptsetup close`, dan `wipefs` menghapus akses ke data secara permanen. Pastikan semua mount sudah dilepas. Jika ragu, kembalikan VM dari snapshot daripada menghapus manual.

Pelajaran terkait: [Membuat dan Memperluas Logical Volume](/system-administration/185-membuat-dan-memperluas-logical-volume), [Mengelola Storage Berlapis](/system-administration/187-mengelola-storage-berlapis), dan [Guided Exercise: Storage Berlapis](/system-administration/188-guided-exercise-storage-berlapis).
