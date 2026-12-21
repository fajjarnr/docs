# Perawatan dan Pemulihan Storage Berlapis

Storage berlapis seperti LUKS, LVM, Stratis, dan VDO menambah kemampuan, tetapi juga menambah titik yang harus dirawat. Header yang hilang, konfigurasi boot yang salah, atau pool tipis yang penuh dapat membuat data tidak terlihat. Pelajaran ini membahas perawatan rutin dan langkah pemulihan awal untuk setiap lapisan.

## Urutan pemeriksaan saat mount gagal

Saat volume berlapis tidak ter-mount setelah boot, periksa dari lapisan paling bawah. Lapisan atas tidak akan terlihat jika lapisan bawah belum terbuka:

```mermaid
flowchart TD
    A[Mount gagal setelah boot] --> B{Perangkat LUKS terbuka}
    B -- Tidak --> C[Periksa header LUKS dan crypttab]
    C --> D[Uji passphrase dan UUID]
    D --> E{Mapper muncul}
    E -- Tidak --> F[Perbaiki crypttab atau pulihkan header]
    E -- Ya --> G[Periksa LVM Stratis atau VDO]
    B -- Ya --> G
    G --> H[Periksa filesystem dan fstab]
    H --> I[Uji mount dan verifikasi data]
```

Susunan lapisan LUKS dijelaskan di [Enkripsi Storage dengan LUKS](/system-administration/115-enkripsi-luks), sedangkan LVM, Stratis, dan VDO masing-masing dibahas di [LVM dan XFS](/system-administration/111-lvm-dan-xfs) dan [Stratis dan VDO](/system-administration/116-stratis-dan-vdo). Mulailah dari lapisan yang paling dekat dengan disk fisik.

## Mencadangkan header LUKS

Header LUKS berisi metadata dan slot kunci. Jika header rusak, data tidak dapat dibuka walaupun passphrase benar. Cadangkan header segera setelah enkripsi dibuat:

```bash
sudo cryptsetup luksHeaderBackup /dev/vdb1 \
  --header-backup-file /root/luks-vdb1.header
sudo chmod 600 /root/luks-vdb1.header
sudo cryptsetup luksDump /dev/vdb1
```

Contoh output (nilai dapat berbeda):

```text
$ sudo cryptsetup luksDump /dev/vdb1
LUKS header information
Version:        2
Epoch:          3
UUID:           0f1e2d3c-4b5a-6978-8796-a5b4c3d2e1f0
Keyslots:
  0: luks2
```

> [!CAUTION]
> File cadangan header berisi metadata dan slot kunci terenkripsi. Simpan hanya di media terenkripsi terpisah dengan izin ketat, jangan di disk yang sama dengan volume LUKS. Saat memulihkan dengan `luksHeaderRestore`, operasi ini menimpa metadata dan slot kunci; pastikan perangkat tujuan benar atau akses data dapat hilang permanen.

Simpan salinan header di media terenkripsi yang terpisah dari server. File header tidak berisi data, tetapi tetap harus dijaga. Tambahkan passphrase cadangan dengan `cryptsetup luksAddKey /dev/vdb1`. Saat memulihkan header dengan `luksHeaderRestore`, ingat bahwa operasi ini menimpa metadata dan slot kunci, jadi uji pada perangkat lab lebih dulu.

> [!CAUTION]
> Jangan menggunakan `cryptsetup luksErase` untuk mereset passphrase atau membersihkan perangkat. Perintah itu menghapus semua keyslot dan membuat data tidak dapat dipulihkan. Gunakan `luksKillSlot` atau `luksRemoveKey` hanya bila Anda memahami slot yang dituju.

## Menelusuri crypttab yang gagal

Saat perangkat tidak terbuka setelah boot, mulai dari sumber UUID. Nama di `/etc/crypttab` harus sama dengan nama di `/dev/mapper`:

```bash
cat /etc/crypttab
sudo cryptsetup luksUUID /dev/vdb1
sudo cryptsetup open --test-passphrase /dev/vdb1
sudo blkid /dev/mapper/cryptdata
```

Periksa log:

```bash
sudo systemctl status systemd-cryptsetup@cryptdata.service
sudo journalctl -b | grep -i -E 'cryptsetup|luks'
```

Contoh output (nilai dapat berbeda):

```text
$ sudo systemctl status systemd-cryptsetup@cryptdata.service
● systemd-cryptsetup@cryptdata.service - Cryptsetup unit for cryptdata
     Loaded: loaded (/run/systemd/generator/systemd-cryptsetup@cryptdata.service)
     Active: active (exited) since Mon 2026-12-21 10:42:17 WIB
$ sudo cryptsetup open --test-passphrase /dev/vdb1
```

Penyebab umum adalah UUID salah, passphrase salah, perangkat tidak muncul saat boot, atau nama mapper bentrok. Untuk data non-esensial, opsi `nofail` di crypttab mencegah boot menggantung, tetapi volume tetap tidak tersedia sampai diperbaiki. Jangan memakai `none` tanpa file kunci yang valid pada server headless.

## Merawat pool dan snapshot Stratis

Stratis dikelola oleh `stratisd`. Pastikan layanan aktif dan periksa pemakaian secara berkala:

```bash
sudo systemctl status stratisd
sudo stratis pool list
sudo stratis filesystem list
sudo stratis blockdev list
```

Tambahkan ruang dengan menambahkan perangkat ke pool:

```bash
sudo stratis pool add-data pool1 /dev/vdc
sudo stratis pool list pool1
```

Snapshot dibuat saat dibutuhkan dan dihapus setelah tidak dipakai:

```bash
sudo stratis filesystem snapshot pool1 fs1 snap1
sudo stratis filesystem destroy pool1 snap1
```

Jangan menghapus perangkat fisik yang masih menjadi anggota pool. Pool hanya bisa dihapus setelah semua filesystem di dalamnya dihapus. Pantau `journalctl -u stratisd` bila filesystem atau pool menolak perintah.

> [!CAUTION]
> `stratis pool destroy` menghapus pool beserta seluruh filesystem dan snapshot di dalamnya. Pastikan semua data sudah dicadangkan dan semua filesystem sudah dihancurkan atau tidak diperlukan sebelum menjalankannya.

## Memantau VDO

Di RHEL 9, VDO dikelola melalui LVM-VDO. Volume tetap membutuhkan ruang fisik kosong untuk menulis dan memulihkan blok. Periksa status dan penghematan lewat `lvs` dan `vdostats`:

```bash
sudo lvs -o name,size,data_percent,vdo_saving_percent vg_vdo
sudo vdostats --human-readable
```

Volume VDO yang terlalu penuh dapat menolak penulisan. Siapkan pemantauan kapasitas dan pisahkan data penting. Untuk memperbesar ukuran logis, gunakan `sudo lvextend -L +50G /dev/vg_vdo/vdo1` lalu `xfs_growfs /data`; untuk menambah kapasitas fisik, perluas volume group atau pool VDO dengan `vgextend` dan `lvextend` pada LV pool. Jangan mengecilkan volume VDO yang berisi data.

> [!WARNING]
> Memperbesar ukuran logis VDO tanpa menambah kapasitas fisik menaikkan risiko kehabisan ruang jika penghematan tidak tercapai. Pantau `Use%` dan `Space saving%` sebelum dan sesudah perubahan.

## Perencanaan kapasitas dan ringkasan

- Strategi tipis seperti Stratis dan snapshot LVM dapat kehabisan ruang mendadak; sisakan headroom dan pantau secara berkala.
- VDO butuh ruang fisik untuk kompresi dan deduplikasi; jangan mengandalkan penghematan sebelum data benar-benar ditulis.
- LUKS tidak bisa dipulihkan tanpa kunci dan header; simpan cadangan header dan passphrase di lokasi aman terpisah.
- Uji seluruh mount setelah reboot pada sistem lab atau jendela perubahan yang aman.
- Snapshot bukan backup. Selalu sediakan salinan di media atau lokasi lain.

## Checklist

- [ ] Cadangan header LUKS dan passphrase tersimpan terpisah dari server.
- [ ] Urutan pemeriksaan dipahami: LUKS/crypttab, LVM/Stratis/VDO, lalu filesystem/fstab.
- [ ] Status layanan dan `journalctl -b` diperiksa saat pemulihan gagal mount.
- [ ] Data penting tetap disalin ke media lain karena snapshot bukan backup.

Pelajaran terkait: [Enkripsi Storage dengan LUKS](/system-administration/115-enkripsi-luks), [Stratis dan VDO](/system-administration/116-stratis-dan-vdo), dan [Lab 24: Storage Terenkripsi dan Stratis](/system-administration/119-lab-24-storage-stack).
