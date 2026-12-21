# Stratis dan VDO

Storage di RHEL 9 dapat dikelola dengan lapisan yang lebih tinggi dari LVM biasa. Stratis menyederhanakan pool, filesystem tipis, dan snapshot, sedangkan VDO menghemat kapasitas dengan deduplikasi dan kompresi. Lesson ini membahas kapan keduanya berguna, cara dasar mengelolanya, dan batasannya.

## Memilih lapisan

LUKS mengenkripsi di level blok, LVM mengatur alokasi ruang, Stratis membungkus LVM dan XFS menjadi antarmuka pool, dan VDO menyisipkan kompresi serta deduplikasi. Keduanya tidak saling menggantikan:

- Stratis cocok saat Anda ingin pool, filesystem tipis, dan snapshot tanpa mengurus LVM manual.
- VDO cocok saat kapasitas fisik terbatas dan data banyak berulang, misalnya image VM atau arsip.
- LUKS tetap dipakai bila data harus terlindungi saat disk dicuri.

Jangan menumpuk lapisan tanpa alasan jelas dan tanpa mencatat urutannya.

## Stratis: pool, filesystem, dan snapshot

Instal paket dan aktifkan layanan lebih dulu:

```bash
sudo dnf install -y stratisd stratis-cli
sudo systemctl enable --now stratisd
```

Buat pool dari satu atau beberapa perangkat:

```bash
sudo stratis pool create pool1 /dev/vdb
sudo stratis pool list
```

Buat filesystem di dalam pool, lalu mount:

```bash
sudo stratis filesystem create pool1 fs1
sudo mkdir -p /srv/data
sudo mount /dev/stratis/pool1/fs1 /srv/data
```

Filesystem Stratis bersifat tipis, jadi ruang dialokasikan saat data ditulis. Pantau ruang pool agar tidak penuh tiba-tiba. Untuk fstab, gunakan opsi `x-systemd.requires=stratisd.service` agar mount menunggu layanan siap.

Snapshot dapat dibuat cepat karena filesystem bersifat copy-on-write:

```bash
sudo stratis filesystem snapshot pool1 fs1 snap1
sudo stratis filesystem list pool1
```

Snapshot berguna untuk mencadangkan kondisi sebelum perubahan berisiko atau menguji pembaruan. Snapshot bukan pengganti backup: jika pool atau perangkat fisik rusak, snapshot ikut hilang. Hapus snapshot lama agar ruang pool tidak habis.

## VDO: deduplikasi dan kompresi

VDO mengurangi ruang fisik dengan menghapus duplikasi blok dan mengompresi data. Instal paket, lalu buat volume:

```bash
sudo dnf install -y vdo
sudo vdo create --name=vdo1 --device=/dev/vdb --vdoLogicalSize=100G
sudo vdo status --name=vdo1
sudo vdostats --human-readable
```

Ukuran logis boleh lebih besar dari kapasitas fisik selama rasio penghematan mencukupi. Perangkat hasilnya adalah `/dev/mapper/vdo1`, dan lapisan ini biasanya diletakkan di bawah filesystem:

```bash
sudo mkfs.xfs /dev/mapper/vdo1
sudo mkdir -p /data
sudo mount /dev/mapper/vdo1 /data
```

VDO menambah beban CPU dan memori. Penghematan baru terlihat setelah data ditulis dan diproses, bukan sejak awal. VDO juga tidak menambah keandalan: jika perangkat fisik gagal, data hilang. Padukan dengan RAID atau replikasi.

## Peringatan operasional

- Cadangkan data sebelum membuat ulang pool, header, atau filesystem.
- Pantau ruang pool Stratis dan `vdostats`; kapasitas tipis bisa penuh mendadak.
- Uji mount dan fstab sebelum reboot.
- Jangan menjadikan snapshot satu-satunya cadangan.
- Catat lapisan yang dipakai dan cara memulihkannya.

## Ringkasan

Stratis menyediakan pool, filesystem tipis, dan snapshot melalui `stratisd`. VDO menghemat ruang dengan deduplikasi dan kompresi tetapi butuh CPU dan tetap memerlukan backup. Pilih teknologi sesuai kebutuhan, dan uji setiap perubahan pada sistem yang bisa di-reboot.
