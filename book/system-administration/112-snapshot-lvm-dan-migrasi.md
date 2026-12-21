# Snapshot LVM dan Migrasi Volume

Snapshot LVM memberi salinan sesaat logical volume tanpa menyalin seluruh data di awal. Fitur ini berguna sebelum perubahan berisiko dan untuk mengambil cadangan konsisten, tetapi bukan pengganti backup. Lesson ini membahas pembuatan, pemantauan, penghapusan snapshot, serta memindahkan PV dengan `pvmove`.

## Kapan snapshot berguna

Snapshot menyimpan kondisi volume pada satu titik waktu. Saat data asli berubah, blok lama disalin ke ruang snapshot sehingga snapshot tetap berisi keadaan awal. Gunakan untuk:

- Mengambil cadangan file yang konsisten saat aplikasi sedang menulis.
- Menguji perubahan konfigurasi atau pembaruan dengan jalur kembali cepat.
- Menyalin data ke mount sementara tanpa menghentikan layanan utama.

Snapshot berada di volume group yang sama dengan volume asli. Jika VG atau disk fisik rusak, snapshot ikut hilang. Untuk melindungi dari kegagalan disk atau penghapusan tidak sengaja, tetap buat backup di media lain.

## Membuat dan memeriksa snapshot

Pastikan VG punya ruang bebas yang cukup:

```bash
sudo vgs vgdata
sudo lvs /dev/vgdata
sudo lvcreate -L 2G -s -n lvdata_snap /dev/vgdata/lvdata
sudo lvs -o lv_name,lv_size,lv_attr,data_percent /dev/vgdata
```

Snapshot XFS mewarisi UUID yang sama dengan volume asli. Agar dapat di-mount, gunakan opsi `nouuid` dan mode baca saja:

```bash
sudo mkdir -p /mnt/snap
sudo mount -o ro,nouuid /dev/vgdata/lvdata_snap /mnt/snap
ls /mnt/snap
sudo umount /mnt/snap
```

Jangan menulis ke snapshot XFS yang di-mount dengan `nouuid`, karena keduanya memakai UUID sama dan dapat membingungkan alat pemulihan.

## Kapasitas snapshot dan risiko penuh

Ukuran snapshot adalah batas ruang untuk perubahan, bukan ukuran data awal. Jika volume asli banyak berubah dan snapshot habis, snapshot menjadi tidak dapat dipakai. Pantau pemakaiannya:

```bash
sudo lvs -o lv_name,data_percent,lv_attr /dev/vgdata
```

Hapus snapshot segera setelah selesai:

```bash
sudo lvremove /dev/vgdata/lvdata_snap
sudo lvs /dev/vgdata
```

Perkirakan perubahan selama snapshot hidup. Untuk volume yang ramai menulis, beri ukuran lebih besar atau hidupkan snapshot sesingkat mungkin. Jangan menghapus snapshot sebelum memastikan backup atau verifikasi selesai.

## Memindahkan PV dengan pvmove

Saat satu disk akan diganti, pindahkan extents ke PV lain di VG yang sama. `pvmove` berjalan online dan menyalin data bertahap:

```bash
sudo pvs
sudo pvmove /dev/vdb1 /dev/vdc1
sudo vgreduce vgdata /dev/vdb1
sudo pvremove /dev/vdb1
```

Pastikan PV tujuan punya ruang cukup dan tidak ada operasi lain pada VG selama proses berjalan. Jangan cabut disk sumber sebelum `pvmove` selesai. Jika terputus, periksa status dengan `lvs -a` dan `pvmove --abort` bila perlu, lalu ulangi setelah memahami kondisi VG.

## Ringkasan

- Snapshot LVM adalah titik pemulihan cepat, bukan backup.
- Buat dengan `lvcreate -s`, pantau `data_percent`, dan hapus dengan `lvremove`.
- Mount snapshot XFS secara read-only dengan `nouuid`.
- `pvmove` memindahkan data antar PV secara online; jangan mengganggu prosesnya.
