# Guided Exercise 24: Enkripsi dan Mount LUKS

Latihan ini membuat perangkat terenkripsi dari nol, membukanya, memformat XFS, lalu mendaftarkannya agar ter-mount saat boot. Gunakan VM lab dengan snapshot, akses konsol, dan disk kosong `/dev/vdb`. Jangan mengenkripsi disk sistem atau disk yang masih berisi data.

## Tujuan

- Membuat perangkat LUKS dan membukanya dengan nama mapper.
- Membuat filesystem di atas mapper dan me-mount-nya.
- Mendaftarkan perangkat di `/etc/crypttab` dan `/etc/fstab`, lalu menguji konfigurasinya.

## Persiapan

Pastikan `/dev/vdb` kosong dan tidak ter-mount. Periksa juga paket yang dibutuhkan:

```bash
lsblk -f /dev/vdb
rpm -q cryptsetup
getenforce
```

Siapkan passphrase kuat yang akan Anda ingat. Passphrase tidak ditampilkan saat diketik.

## Langkah

1. Buat header LUKS pada perangkat. Perintah ini menulis ulang awal perangkat dan menghapus datanya, jadi periksa nama perangkat sekali lagi:

   ```bash
   sudo cryptsetup luksFormat /dev/vdb
   ```

   > [!CAUTION]
   > `cryptsetup luksFormat` menghapus seluruh isi perangkat yang benar-benar dipilih. Jangan menjalankannya pada disk sistem atau disk berisi data; periksa `lsblk -f /dev/vdb` sebelum mengetik `YES`.

   Ketik `YES` saat diminta konfirmasi, lalu masukkan passphrase.

2. Buka perangkat dengan nama `cryptdata`, lalu format XFS di atas mapper:

   ```bash
   sudo cryptsetup luksOpen /dev/vdb cryptdata
   lsblk -f /dev/vdb
   sudo mkfs.xfs /dev/mapper/cryptdata
   sudo mkdir -p /secure
   sudo mount /dev/mapper/cryptdata /secure
   echo "data rahasia" | sudo tee /secure/pesan.txt
   df -h /secure
   ```

   `lsblk -f` harus menunjukkan `crypto_LUKS` pada `/dev/vdb` dan `xfs` pada `/dev/mapper/cryptdata`.

   Contoh output (nilai dapat berbeda):

   ```text
   $ lsblk -f /dev/vdb
   NAME      FSTYPE      FSVER LABEL UUID                                 FSAVAIL FSUSE% MOUNTPOINTS
   vdb       crypto_LUKS 2           0f1e2d3c-4b5a-6978-8796-a5b4c3d2e1f0
   └─cryptdata xfs                 6f1c2a9e-1b2c-4d5e-8f90-123456789abc      9.8G   2% /secure
   $ findmnt /secure
   TARGET  SOURCE                 FSTYPE OPTIONS
   /secure /dev/mapper/cryptdata xfs    rw,relatime,seclabel
   ```

   Lapisan LUKS dan konfigurasi crypttab dijelaskan di [Enkripsi Storage dengan LUKS](/system-administration/115-enkripsi-luks).

3. Catat UUID LUKS untuk crypttab. UUID ini berbeda dari UUID filesystem XFS:

   ```bash
   sudo cryptsetup luksUUID /dev/vdb
   sudo cp /etc/crypttab /etc/crypttab.backup
   sudo cp /etc/fstab /etc/fstab.backup
   ```

   Tambahkan baris berikut ke `/etc/crypttab`, ganti UUID dengan hasil perintah di atas:

   ```text
   cryptdata  UUID=<uuid-luks>  none  luks
   ```

4. Tambahkan mount ke `/etc/fstab`:

   ```text
   /dev/mapper/cryptdata  /secure  xfs  defaults  0 0
   ```

   Jangan menambahkan opsi yang tidak diperlukan. Pastikan nama mapper sama di crypttab dan fstab.

5. Uji lapisan secara manual sebelum reboot:

   ```bash
   sudo umount /secure
   sudo cryptsetup close cryptdata
   sudo cryptsetup open --test-passphrase /dev/vdb
   sudo cryptsetup luksOpen /dev/vdb cryptdata
   sudo mount -a
   cat /secure/pesan.txt
   findmnt /secure
   ```

   Jika langkah ini gagal, jangan reboot. Perbaiki lebih dulu. Konsekuensi kesalahan crypttab atau fstab saat boot dibahas di [Perawatan dan Pemulihan Storage Berlapis](/system-administration/117-perawatan-storage-berlapis).

   > [!WARNING]
   > Jangan reboot sebelum `mount -a` dan pembukaan ulang mapper berhasil. Kesalahan UUID atau nama mapper dapat membuat sistem tertahan saat boot.

6. Uji boot bila VM memiliki snapshot dan akses konsol. Reboot, masukkan passphrase saat diminta, lalu periksa:

   ```bash
   findmnt /secure
   cat /secure/pesan.txt
   ```

## Verifikasi

- `/secure` ter-mount dari `/dev/mapper/cryptdata`.
- File uji masih dapat dibaca setelah mapper ditutup dan dibuka kembali.
- `lsblk -f` menunjukkan LUKS di bawah XFS.
- `sudo findmnt --verify` tidak melaporkan kesalahan fstab.

## Pembersihan dan catatan

Setelah selesai, lepas mount dan tutup mapper sebelum menghapus konfigurasi:

```bash
sudo umount /secure
sudo cryptsetup close cryptdata
```

Hapus baris yang Anda tambahkan dari `/etc/crypttab` dan `/etc/fstab`. Untuk menghapus data uji, `sudo wipefs -a /dev/vdb` setelah mapper tertutup. Jika passphrase tidak dapat membuka perangkat, periksa `journalctl -b | grep -i cryptsetup` dan pastikan UUID di crypttab benar. Jangan mematikan SELinux atau mengubah mode menjadi permissive untuk masalah mount.

> [!TIP]
> Simpan cadangan header LUKS segera setelah latihan berhasil, dengan izin file ketat dan di luar VM. Prosedur lengkapnya ada di [Perawatan dan Pemulihan Storage Berlapis](/system-administration/117-perawatan-storage-berlapis).

Pelajaran terkait: [Enkripsi Storage dengan LUKS](/system-administration/115-enkripsi-luks), [Perawatan dan Pemulihan Storage Berlapis](/system-administration/117-perawatan-storage-berlapis), dan [Lab 24: Storage Terenkripsi dan Stratis](/system-administration/119-lab-24-storage-stack).
