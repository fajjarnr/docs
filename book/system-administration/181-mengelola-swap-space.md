# Mengelola Swap Space

Swap space memperluas memori virtual saat kebutuhan melebihi RAM fisik dan dapat berupa partisi, logical volume, atau file. Pelajaran ini membahas cara memeriksa, membuat, mengaktifkan, dan memelihara swap di RHEL 9.

## Memeriksa swap yang aktif

Lihat swap aktif beserta tipe, ukuran, dan prioritasnya:

```bash
swapon --show
free -h
```

Contoh output (nilai dapat berbeda):

```text
$ swapon --show
NAME      TYPE      SIZE USED PRIO
/dev/vdb2 partition   2G   0B   -2
$ free -h
               total        used        free      shared  buff/cache   available
Mem:           7.6Gi       2.1Gi       3.2Gi        45Mi       2.3Gi       5.1Gi
Swap:          2.0Gi          0B       2.0Gi
```

`PRIO` menentukan urutan pemakaian swap; nilai lebih tinggi dipakai lebih dulu. `free -h` menunjukkan total swap dan pemakaiannya. Swapping terus-menerus terlihat dari `si`/`so` pada `vmstat` dan menandakan tekanan memori.

## Membuat swap file

Swap file praktis bila tidak ada ruang partisi kosong. Pastikan `/swapfile` belum ada, lalu buat file dan aktifkan:

```bash
ls -l /swapfile
sudo fallocate -l 2G /swapfile
sudo mkswap /swapfile
sudo chmod 600 /swapfile
sudo swapon /swapfile
swapon --show
```

Contoh output (nilai dapat berbeda):

```text
$ swapon --show
NAME      TYPE SIZE USED PRIO
/swapfile file   2G   0B   -2
```

`fallocate` cepat pada XFS dan ext4; bila tidak tersedia, gunakan `sudo dd if=/dev/zero of=/swapfile bs=1M count=2048 status=progress`. Izin `600` mencegah user lain membaca isi swap. Agar aktif saat boot, tambahkan ke `/etc/fstab`:

```text
/swapfile none swap defaults 0 0
```

Uji entri dengan menonaktifkan lalu mengaktifkan kembali:

```bash
sudo swapoff /swapfile
sudo swapon -a
swapon --show
```

> [!CAUTION]
> `mkswap` menulis signature swap dan menimpa data pada target. Pastikan `/swapfile` adalah file baru, bukan file berisi data penting, dan jangan menjalankan `mkswap` pada partisi yang benar.

## Swap pada partisi atau logical volume

Partisi atau logical volume swap tidak diformat dengan `mkfs`. Siapkan partisi bertipe Linux swap, lalu aktifkan:

```bash
lsblk -f /dev/vdb
sudo mkswap /dev/vdb2
sudo swapon /dev/vdb2
swapon --show
```

Daftarkan di `/etc/fstab` memakai UUID dari `sudo blkid /dev/vdb2`:

```text
UUID=0f1e2d3c-4b5a-6978-8796-a5b4c3d2e1f0 none swap defaults 0 0
```

Untuk logical volume LVM, buat volume dengan `sudo lvcreate -L 1G -n lvswap vgdata`, lalu jalankan `mkswap` dan `swapon` pada `/dev/vgdata/lvswap`. Uji `/etc/fstab` dengan `sudo swapoff /dev/vdb2` dan `sudo swapon -a` sebelum reboot.

## Prioritas, swappiness, dan pemeliharaan

Atur prioritas saat mengaktifkan swap dengan `-p`, atau permanen dengan opsi `pri=` di fstab:

```bash
sudo swapon -p 10 /dev/vdb2
swapon --show
```

Untuk file, opsi fstab dapat ditulis `/swapfile none swap defaults,pri=10 0 0`. Nilai prioritas hanya memengaruhi urutan pemakaian, bukan jumlah swap.

`vm.swappiness` mengatur kecenderungan kernel memindahkan halaman ke swap, dengan rentang `0` sampai `100` dan default biasanya `60`. Ubah sementara dengan `sudo sysctl vm.swappiness=10`, atau permanen:

```bash
sudo tee /etc/sysctl.d/99-swap.conf > /dev/null <<'EOF'
vm.swappiness = 10
EOF
sudo sysctl --system
```

Jangan menyetel `swappiness` ekstrem tanpa mengukur beban. Swap lambat dibanding RAM; bila `si`/`so` tinggi terus-menerus, kurangi beban atau tambah RAM. Menonaktifkan swap pada server dengan memori terbatas dapat memicu kegagalan alokasi saat lonjakan.

> [!WARNING]
> `swapoff -a` atau `swapoff` pada swap yang sedang berisi banyak halaman memindahkan data kembali ke RAM dan dapat gagal atau menghabiskan memori. Lakukan pada jendela aman dan pantau `free -h`.

## Checklist

- [ ] Swap aktif dan uuid atau path file diverifikasi dengan `swapon --show` dan `blkid`.
- [ ] Swap file dibuat dengan ukuran yang direncanakan dan izin `600`.
- [ ] `mkswap` dijalankan hanya pada target yang benar.
- [ ] Entri `/etc/fstab` diuji dengan `swapon -a` sebelum reboot.
- [ ] Tekanan memori dipantau dan swappiness tidak diubah tanpa pengukuran.

Pelajaran terkait: [Guided Exercise: Swap Space](/system-administration/182-guided-exercise-swap-space), [Lab: Mengelola Storage Dasar](/system-administration/183-lab-mengelola-storage-dasar), dan [Menambahkan Partisi, Filesystem, dan Mount Persisten](/system-administration/179-menambahkan-partisi-filesystem-dan-mount-persisten).
