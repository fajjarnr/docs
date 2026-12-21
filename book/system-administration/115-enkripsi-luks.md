# Enkripsi Storage dengan LUKS

Data di disk yang dicuri atau dipindahkan masih bisa dibaca jika tidak dienkripsi. LUKS memberi enkripsi level blok pada RHEL 9: seluruh isi perangkat terlindungi, dan kunci dibutuhkan untuk membukanya. Lesson ini membahas membuat, membuka, dan mendaftarkan perangkat LUKS agar tersedia saat boot.

## Memahami lapisan LUKS

LUKS menyimpan header berisi metadata enkripsi dan slot kunci di awal perangkat. Passphrase tidak menyimpan data secara langsung; ia membuka kunci utama yang melindungi isi perangkat. Urutan lapisan yang umum:

```text
disk -> partisi -> LUKS -> filesystem
```

LUKS juga bisa berada di bawah LVM, misalnya `disk -> LUKS -> LVM -> XFS`. Pahami urutannya sebelum memperluas atau memulihkan volume, karena jika lapisan bawah tidak dibuka, lapisan di atasnya tidak terlihat.

## Membuat dan membuka perangkat LUKS

`luksFormat` menulis header baru dan menghapus seluruh isi perangkat. Pastikan perangkat benar dan tidak sedang di-mount:

```bash
lsblk -f /dev/vdb1
sudo cryptsetup luksFormat /dev/vdb1
```

Buat passphrase yang kuat pada prompt. Setelah itu buka perangkat dengan nama pemetaan:

```bash
sudo cryptsetup luksOpen /dev/vdb1 cryptdata
sudo blkid /dev/mapper/cryptdata
```

Perangkat hasil dekripsi muncul sebagai `/dev/mapper/cryptdata`. Di atasnya buat filesystem atau LVM:

```bash
sudo mkfs.xfs /dev/mapper/cryptdata
sudo mkdir -p /data
sudo mount /dev/mapper/cryptdata /data
```

Lepas mount dan lapisan di atasnya sebelum menutup perangkat:

```bash
sudo umount /data
sudo cryptsetup close cryptdata
```

`cryptsetup close` gagal jika masih ada proses yang memakai perangkat. Periksa dengan `lsblk`, `lsof`, atau `fuser` sebelum memaksa. Jangan mencabut disk yang masih terbuka atau sedang dipakai.

## /etc/crypttab dan mount otomatis

Agar perangkat terbuka saat boot, daftarkan di `/etc/crypttab`. Formatnya nama, sumber, opsi, dan kunci:

```text
cryptdata  UUID=0f1e2d3c-4b5a-6978-8796-a5b4c3d2e1f0  none  luks
```

Nilai `none` berarti passphrase diminta saat boot. Untuk server tanpa operator, dapat dipakai file kunci, tetapi lindungi izin file tersebut. Setelah `/etc/crypttab` benar, tambahkan mount ke `/etc/fstab`:

```text
/dev/mapper/cryptdata  /data  xfs  defaults  0 0
```

Uji konfigurasi sebelum reboot. Kegagalan dekripsi saat boot dapat menghentikan sistem. Jika memakai systemd, `crypttab` diproses oleh generator systemd dan dapat diuji dengan reboot terjadwal.

## Mengelola kunci dan peringatan

Tambahkan passphrase cadangan agar akses tidak hilang jika satu kunci lupa:

```bash
sudo cryptsetup luksAddKey /dev/vdb1
sudo cryptsetup luksDump /dev/vdb1
```

`luksDump` hanya menampilkan metadata, bukan isi data. Simpan passphrase di tempat aman dan terpisah dari server. Kehilangan semua kunci berarti data tidak dapat dipulihkan, termasuk oleh root.

- Selalu cadangkan data sebelum membuat ulang header atau filesystem.
- Jangan menumpuk enkripsi tanpa mencatat urutan lapisan.
- Uji `/etc/crypttab` dan `/etc/fstab` sebelum reboot.
- Lindungi file kunci dan passphrase; jangan disimpan di disk yang sama.
- Jika header LUKS rusak, data tidak bisa dipulihkan tanpa cadangan header.

## Ringkasan

- `cryptsetup luksFormat` membuat perangkat terenkripsi dan menghapus isinya.
- `luksOpen` dan `luksClose` membuka serta menutup pemetaan.
- Daftarkan di `/etc/crypttab` dan mount di `/etc/fstab`, lalu uji sebelum reboot.
- Simpan passphrase dan file kunci dengan aman.
- Pahami urutan lapisan sebelum memperluas atau memulihkan volume.
