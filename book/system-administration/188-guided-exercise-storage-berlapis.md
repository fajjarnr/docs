# Guided Exercise: Storage Berlapis

Latihan ini membuat perangkat LUKS berisi XFS, lalu mendaftarkan `crypttab` dan `fstab` agar dapat dibuka dan di-mount kembali. Gunakan VM lab RHEL 9 dengan snapshot dan disk kosong `/dev/vdb`.

## Tujuan dan persiapan

Gunakan `cryptsetup`, `mkfs.xfs`, `blkid`, `/etc/crypttab`, `/etc/fstab`, dan `mount`. Pastikan `/dev/vdb` kosong dan cryptsetup tersedia:

```bash
lsblk -f /dev/vdb
rpm -q cryptsetup
getenforce
```

Siapkan passphrase kuat; input tidak ditampilkan.

> [!CAUTION]
> `cryptsetup luksFormat` menghapus seluruh isi `/dev/vdb`. Periksa `lsblk -f /dev/vdb` sebelum menjalankannya; jangan memilih disk sistem atau disk berisi data.

## Langkah 1: Buat dan buka perangkat LUKS

```bash
sudo cryptsetup luksFormat /dev/vdb
sudo cryptsetup luksOpen /dev/vdb cryptdata
lsblk -f /dev/vdb
sudo mkfs.xfs /dev/mapper/cryptdata
sudo mkdir -p /secure
sudo mount /dev/mapper/cryptdata /secure
echo "data rahasia" | sudo tee /secure/pesan.txt > /dev/null
sudo cryptsetup luksUUID /dev/vdb
```

Ketik `YES` lalu masukkan passphrase. `lsblk -f` harus menunjukkan `crypto_LUKS` pada `/dev/vdb` dan mapper XFS `cryptdata`. Catat UUID LUKS; nilainya berbeda dari UUID XFS.

## Langkah 2: Daftarkan crypttab dan fstab

Cadangkan file konfigurasi, lalu tambahkan entri dengan UUID LUKS yang benar:

```bash
sudo cp /etc/crypttab /etc/crypttab.bak
sudo cp /etc/fstab /etc/fstab.bak
luks_uuid=$(sudo cryptsetup luksUUID /dev/vdb)
echo "cryptdata UUID=$luks_uuid none luks" | sudo tee -a /etc/crypttab
echo "/dev/mapper/cryptdata /secure xfs defaults 0 0" | sudo tee -a /etc/fstab
```

## Langkah 3: Uji buka ulang dan mount -a

Tutup mapper, buka kembali, lalu minta sistem memasang ulang dari fstab:

```bash
sudo umount /secure
sudo cryptsetup close cryptdata
sudo cryptsetup luksOpen /dev/vdb cryptdata
sudo mount -a
findmnt /secure
cat /secure/pesan.txt
sudo findmnt --verify
```

Contoh output (nilai dapat berbeda):

```text
TARGET  SOURCE                 FSTYPE OPTIONS
/secure /dev/mapper/cryptdata xfs    rw,relatime,seclabel
data rahasia
```

Jika `mount -a` gagal, jangan reboot. Periksa UUID di `/etc/crypttab`, nama mapper, dan entri `/etc/fstab`.

## Kriteria verifikasi

- `lsblk -f /dev/vdb` menunjukkan `crypto_LUKS` dan mapper `cryptdata` bertipe XFS.
- `/etc/crypttab` memuat `cryptdata UUID=<uuid-luks> none luks`.
- `/etc/fstab` memasang `/dev/mapper/cryptdata` di `/secure`.
- Setelah mapper ditutup dan dibuka kembali, `mount -a` berhasil dan `pesan.txt` terbaca.
- `sudo findmnt --verify` tidak melaporkan error dan `getenforce` tetap `Enforcing`.

## Pembersihan dan pemulihan

Lepas mount, tutup mapper, pulihkan konfigurasi, dan hapus volume uji:

```bash
sudo umount /secure
sudo cryptsetup close cryptdata
sudo cp /etc/crypttab.bak /etc/crypttab
sudo cp /etc/fstab.bak /etc/fstab
sudo rm -f /etc/crypttab.bak /etc/fstab.bak
sudo rm -rf /secure
sudo wipefs -a /dev/vdb
lsblk -f /dev/vdb
```

> [!WARNING]
> `wipefs -a /dev/vdb` menghapus signature LUKS dan membuat data tidak dapat dipulihkan. Jalankan hanya pada disk lab yang memang akan dikosongkan. Jika header LUKS rusak atau passphrase hilang, data tidak dapat dipulihkan tanpa cadangan, jadi simpan passphrase dan cadangan header di lokasi terpisah.

Pelajaran terkait: [Mengelola Storage Berlapis](/system-administration/187-mengelola-storage-berlapis), [Lab: Mengelola Storage Stack](/system-administration/189-lab-mengelola-storage-stack), dan [Membuat dan Memperluas Logical Volume](/system-administration/185-membuat-dan-memperluas-logical-volume).
