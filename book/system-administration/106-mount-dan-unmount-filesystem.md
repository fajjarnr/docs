# Mount dan Unmount Filesystem

Filesystem baru dapat diakses setelah dipasang ke sebuah direktori. Pelajaran ini membahas `mount` dan `umount`, penanganan perangkat yang sibuk, entri permanen di `/etc/fstab` berbasis UUID, opsi mount yang aman, serta validasi sebelum reboot.

## Memasang filesystem

Mount point adalah direktori kosong tempat filesystem dipasang. Jika direktori tersebut sudah berisi file, file itu tertutup selama mount dan terlihat kembali setelah unmount.

```bash
sudo mkdir -p /data
sudo mount /dev/vdb1 /data
findmnt /data
df -hT /data
```

Contoh output (nilai dapat berbeda):

```text
$ findmnt /data
TARGET SOURCE    FSTYPE OPTIONS
/data  /dev/vdb1 xfs    rw,relatime,seclabel,attr2,inode64,logbufs=8
```

Untuk uji sementara, mount berdasarkan UUID lebih aman daripada nama perangkat: `sudo mount UUID=<uuid> /data`. Semua mount aktif dapat dilihat dengan `findmnt` atau `mount`. Gunakan opsi `-o ro` untuk memasang read-only pada arsip atau investigasi.

## Melepas filesystem dengan aman

`umount` melepas filesystem dari mount point. Jika ada proses yang sedang memakai direktori tersebut, kernel menolak dengan pesan `target is busy`:

```bash
sudo umount /data
lsof +D /data
sudo fuser -vm /data
```

Hentikan atau pindahkan proses yang memakai direktori, termasuk shell yang berada di dalamnya, lalu ulangi `umount`. Lazy unmount dengan `umount -l` memutus akses segera tetapi proses yang masih terbuka dapat terus menulis; jangan dipakai kecuali darurat. Jangan mencabut atau menghapus perangkat selama filesystem masih terpasang.

## Entri permanen di /etc/fstab

Agar filesystem terpasang saat boot, tambahkan satu baris ke `/etc/fstab` dengan UUID, mount point, tipe filesystem, opsi, dan dua kolom cadangan (dump dan pass). Untuk XFS, nilai pass biasanya `0`; untuk ext4 non-root, `2` adalah wajar.

```text
UUID=1b2c3d4e-5f60-4718-9a0b-1c2d3e4f5a6b /data xfs defaults,nodev,nosuid 0 0
```

Salin UUID dari `blkid`, jangan mengetik dari ingatan. Backup file sebelum diedit:

```bash
sudo cp /etc/fstab /etc/fstab.bak
sudo vi /etc/fstab
sudo findmnt --verify
sudo mount -a
sudo systemctl daemon-reload
findmnt /data
```

`findmnt --verify` memeriksa sintaks dan rujukan perangkat tanpa memasang. `mount -a` mencoba memasang semua entri yang belum terpasang; jika selesai tanpa error, konfigurasi dapat diuji. `systemctl daemon-reload` memastikan systemd membaca ulang unit mount turunan fstab.

> [!CAUTION]
> Kesalahan UUID, tipe filesystem, atau opsi di `/etc/fstab` dapat membuat boot berhenti di mode darurat. Selalu backup fstab, validasi dengan `findmnt --verify` dan `mount -a`, dan pastikan Anda punya akses konsol sebelum reboot.

## Opsi mount yang membatasi

Opsi mount dapat mengurangi risiko data yang tidak dipercaya:

- `nodev` mengabaikan file perangkat di dalam filesystem.
- `nosuid` mengabaikan bit setuid dan setgid.
- `noexec` melarang eksekusi biner atau skrip dari filesystem.
- `ro` memasang read-only untuk arsip atau data yang tidak boleh berubah.

Opsi dipisahkan koma tanpa spasi. Untuk direktori data murni, `defaults,nodev,nosuid,noexec` masuk akal. Jangan memasang `noexec` pada `/home` atau direktori tempat pengguna menjalankan skrip tanpa menguji dampaknya lebih dulu.

> [!TIP]
> Untuk uji perilaku sebelum mengubah `/etc/fstab`, pasang sementara dengan opsi yang diuji mengikuti `sudo mount -o defaults,nodev,nosuid,noexec /dev/vdb1 /data`, lalu jalankan `findmnt /data`.

## Swap dan filesystem khusus

Swap bukan filesystem yang di-mount ke direktori, melainkan ruang memori virtual yang diaktifkan dengan `swapon` dan dilepas dengan `swapoff`. Entri swap di fstab memakai tipe `swap` dan mount point `none`. Pembahasan swap ada di pelajaran terpisah.

## Checklist

- [ ] Mount point dibuat sebelum `sudo mount` dan dibuktikan dengan `findmnt`.
- [ ] Perangkat yang sibuk ditelusuri dengan `lsof` atau `fuser` sebelum `umount`.
- [ ] Entri `/etc/fstab` memakai UUID dan sudah diuji dengan `mount -a`.
- [ ] Opsi `nodev,nosuid,noexec` dipilih sesuai fungsi direktori.
- [ ] Backup fstab dan akses konsol tersedia sebelum reboot.

Pelajaran terkait: [Mengidentifikasi Filesystem dan Perangkat](/system-administration/104-mengidentifikasi-filesystem-dan-perangkat), [Guided Exercise: Mount dan Unmount](/system-administration/107-guided-exercise-mount-dan-unmount), dan [Lab: Mengakses Filesystem Linux](/system-administration/110-lab-mengakses-filesystem-linux).
