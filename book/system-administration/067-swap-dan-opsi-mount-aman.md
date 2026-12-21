# Swap dan Opsi Mount yang Aman

Filesystem yang terpasang belum tentu aman dipakai. Pelajaran ini membahas swap file, opsi mount untuk membatasi eksekusi dan izin, serta cara memvalidasi `/etc/fstab`. Pemeriksaan inode dan ruang disk dibahas di [Mount, fstab, dan Ruang Disk](/system-administration/066-mount-fstab-dan-ruang-disk), sedangkan swap pada partisi dibahas di [Partisi Disk dan Swap](/system-administration/110-partisi-disk-dan-swap).

## Swap file

Swap dipakai ketika tekanan memori melebihi RAM. Tanpa swap, kernel bisa menghentikan proses penting. Swap bisa berupa partisi atau file. Swap file praktis untuk menambah ruang tanpa mengubah partisi.

```bash
swapon --show
free -h
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
```

Contoh output (nilai dapat berbeda):

```text
$ swapon --show
NAME      TYPE SIZE USED PRIO
/swapfile file   2G   0B   -2
$ free -h
               total        used        free      shared  buff/cache   available
Mem:           7.6Gi       3.1Gi       2.0Gi        48Mi       2.5Gi       4.2Gi
Swap:          2.0Gi          0B       2.0Gi
```

`fallocate` bekerja cepat, tetapi pada beberapa filesystem lama ruang yang dialokasikan bisa berlubang. Jika ragu, gunakan `dd if=/dev/zero of=/swapfile bs=1M count=2048 status=progress`. Setelah aktif, tambahkan ke `/etc/fstab`:

```text
/swapfile none swap defaults 0 0
```

Nilai `vm.swappiness` di `/etc/sysctl.d/` mengatur kecenderungan kernel memakai swap. Default biasanya 60; nilai lebih rendah membuat kernel menahan data di RAM lebih lama. Jangan menyetelnya ekstrem tanpa mengukur. Swap juga bukan pengganti RAM yang kurang; jika `si` dan `so` di `vmstat` terus tinggi, tambahkan memori atau kurangi beban.

> [!CAUTION]
> `mkswap` menimpa signature filesystem atau swap lama pada target. Pastikan path `/swapfile` benar dan jangan menjalankannya pada partisi atau file yang masih berisi data.

## Opsi mount yang membatasi

Opsi mount dapat mengurangi risiko dari filesystem atau data yang tidak dipercaya. Untuk direktori data yang hanya berisi file, pasang tanpa izin eksekusi:

```text
UUID=xxxx-xxxx /data xfs defaults,nodev,nosuid,noexec 0 0
```

- `nodev` mengabaikan file perangkat di dalam filesystem.
- `nosuid` mengabaikan bit setuid dan setgid.
- `noexec` melarang eksekusi biner atau skrip dari filesystem.
- `ro` memasang read-only untuk arsip atau data yang tidak boleh berubah.

Jangan memasang `/home` atau direktori yang memuat biner dengan `noexec` tanpa menguji; pengguna bisa gagal menjalankan skrip atau aplikasi. Opsi dipisahkan koma tanpa spasi. Untuk XFS, opsi default sudah mencakup perilaku yang wajar; tambahkan hanya yang memang dibutuhkan.

> [!WARNING]
> `noexec` pada direktori yang dipakai aplikasi atau pengguna dapat memblokir skrip dan biner. Uji dari akun pengguna sebelum menjadikannya permanen di fstab.

## Memvalidasi fstab

Kesalahan kecil di `/etc/fstab` bisa membuat boot berhenti di mode darurat. Setelah mengedit, backup dulu filenya, lalu uji:

```bash
sudo cp /etc/fstab /etc/fstab.bak
sudo findmnt --verify
sudo mount -a
sudo systemctl daemon-reload
```

`findmnt --verify` memeriksa sintaks dan rujukan perangkat tanpa memasang. `mount -a` mencoba semua entri yang belum terpasang. Jika muncul error, perbaiki sebelum reboot dan jangan menganggap reboot akan menyelesaikannya. Selalu siapkan akses konsol atau snapshot VM saat mengubah fstab.

## Checklist

- [ ] Swap file aktif terlihat di `swapon --show` dan tercatat di fstab bila permanen.
- [ ] Opsi `nodev,nosuid,noexec` dipilih sesuai fungsi direktori.
- [ ] fstab divalidasi dengan `findmnt --verify` dan `mount -a`.

Pelajaran terkait: [Mount, fstab, dan Ruang Disk](/system-administration/066-mount-fstab-dan-ruang-disk), [Partisi Disk dan Swap](/system-administration/110-partisi-disk-dan-swap), dan [LVM dan XFS](/system-administration/111-lvm-dan-xfs).
