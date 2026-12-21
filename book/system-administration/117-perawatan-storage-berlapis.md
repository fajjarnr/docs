# Perawatan dan Pemulihan Storage Berlapis

Storage berlapis seperti LUKS, LVM, Stratis, dan VDO menambah kemampuan, tetapi juga menambah titik yang harus dirawat. Header yang hilang, konfigurasi boot yang salah, atau pool tipis yang penuh dapat membuat data tidak terlihat. Lesson ini membahas perawatan rutin dan langkah pemulihan awal untuk setiap lapisan.

## Mencadangkan header LUKS

Header LUKS berisi metadata dan slot kunci. Jika header rusak, data tidak dapat dibuka walaupun passphrase benar. Cadangkan header segera setelah enkripsi dibuat:

```bash
sudo cryptsetup luksHeaderBackup /dev/vdb1 \
  --header-backup-file /root/luks-vdb1.header
sudo chmod 600 /root/luks-vdb1.header
sudo cryptsetup luksDump /dev/vdb1 | grep -E 'Version|UUID|Slot'
```

Simpan salinan header di media terenkripsi yang terpisah dari server. File header tidak berisi data, tetapi tetap harus dijaga. Tambahkan passphrase cadangan dengan `cryptsetup luksAddKey /dev/vdb1`. Saat memulihkan header dengan `luksHeaderRestore`, ingat bahwa operasi ini menimpa metadata dan slot kunci, jadi uji pada perangkat lab lebih dulu.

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

## Memantau VDO

VDO mengurangi ruang fisik, tetapi tetap membutuhkan ruang kosong untuk menulis dan memulihkan blok. Periksa status dan penghematan:

```bash
sudo vdo status --name=vdo1 | grep -E 'Space|Usage|State'
sudo vdostats --human-readable
sudo vdo list
```

Volume VDO yang terlalu penuh dapat menolak penulisan. Siapkan pemantauan kapasitas dan pisahkan data penting. Jika perangkat dasar sudah diperluas, `vdo growPhysical --name=vdo1` menambah kapasitas fisik, sedangkan `vdo growLogical` memperbesar ukuran logis. Jangan mengecilkan volume VDO yang berisi data.

## Perencanaan kapasitas dan ringkasan

- Strategi tipis seperti Stratis dan snapshot LVM dapat kehabisan ruang mendadak; sisakan headroom dan pantau secara berkala.
- VDO butuh ruang fisik untuk kompresi dan deduplikasi; jangan mengandalkan penghematan sebelum data benar-benar ditulis.
- LUKS tidak bisa dipulihkan tanpa kunci dan header; simpan cadangan header dan passphrase di lokasi aman terpisah.
- Uji seluruh mount setelah reboot pada sistem lab atau jendela perubahan yang aman.
- Snapshot bukan backup. Selalu sediakan salinan di media atau lokasi lain.
