# Mengelola Swap Space

Ketika RAM penuh, kernel memindahkan halaman yang sedang idle ke disk agar memori fisik bisa dipakai proses lain. Area di disk itu disebut swap space. Pelajaran ini menjelaskan mekanismenya, ukuran yang masuk akal, cara membuat swap dari partisi maupun file, dan cara mengatur prioritasnya.

## Apa yang terjadi saat swap dipakai

Swap space adalah area disk yang berada di bawah pengelolaan memori kernel. Kernel memakainya untuk melengkapi RAM dengan menyimpan halaman memori yang tidak aktif. Gabungan RAM dan swap disebut memori virtual.

Bila pemakaian memori melewati batas tertentu, kernel mencari halaman idle yang masih dipegang proses, menuliskannya ke area swap, lalu memberikan RAM itu kepada proses lain. Saat program memerlukan kembali halaman yang sudah pindah ke disk, kernel mencari halaman idle lain, menuliskannya ke disk, dan memanggil halaman yang dibutuhkan dari swap.

Karena swap berada di disk, kecepatannya jauh di bawah RAM. Swap melengkapi RAM, tetapi bukan solusi berkelanjutan untuk kekurangan memori pada beban kerja yang terlalu berat.

## Berapa besar swap yang perlu disiapkan

Ukuran swap sebaiknya mengikuti beban memori sistem. Vendor aplikasi kadang memberi rekomendasi sendiri. Pedoman umum berdasarkan total memori fisik:

| RAM | Swap space | Swap bila hibernasi diizinkan |
| --- | --- | --- |
| 2 GB atau kurang | Dua kali RAM | Tiga kali RAM |
| Antara 2 GB dan 8 GB | Sama dengan RAM | Dua kali RAM |
| Antara 8 GB dan 64 GB | Minimal 4 GB | 1,5 kali RAM |
| Lebih dari 64 GB | Minimal 4 GB | Hibernasi tidak disarankan |

Fitur hibernasi pada laptop dan desktop menyimpan isi RAM ke swap sebelum komputer dimatikan. Saat dinyalakan lagi, kernel memulihkan isi RAM dari swap tanpa boot penuh. Karena itu, swap harus lebih besar daripada jumlah RAM.

## Membuat partisi swap

Ada dua langkah membuat swap: membuat partisi dengan jenis `linux-swap`, lalu meletakkan signature swap pada perangkat. Jenis partisi kini tidak lagi dipakai utilitas untuk menentukan aktif atau tidaknya perangkat, tetapi tetap membantu administrator mengenali tujuan partisi.

Contoh berikut membuat partisi `swap1` berukuran `256 MB` pada disk yang sudah memiliki partisi `data`:

```bash
parted /dev/vdb
```

```text
(parted) print
Number  Start   End     Size    File system  Name  Flags
 1      1049kB  1001MB  1000MB               data
(parted) mkpart
Partition name?  []? swap1
File system type?  [ext2]? linux-swap
Start? 1001MB
End? 1257MB
(parted) print
Number  Start   End     Size    File system     Name   Flags
 1      1049kB  1001MB  1000MB                  data
 2      1001MB  1257MB  256MB   linux-swap(v1)  swap1
(parted) quit
```

Mulai partisi baru tepat di akhir partisi sebelumnya, yaitu `1001MB`. Jalankan `udevadm settle` agar berkas perangkat baru terbentuk:

```bash
udevadm settle
```

## Menandai dan mengaktifkan swap

`mkswap` menulis signature swap. Berbeda dengan utilitas format lain, perintah ini hanya menulis satu blok data di awal perangkat; sisanya sengaja dibiarkan agar kernel dapat memakainya untuk halaman memori:

```bash
sudo mkswap /dev/vdb2
```

```text
Setting up swapspace version 1, size = 244 MiB (255848448 bytes)
no label, UUID=39e2667a-9458-42fe-9665-c5c854605881
```

Aktifkan dengan `swapon`, lalu periksa dengan `swapon --show` dan `free`:

```bash
sudo swapon /dev/vdb2
swapon --show
free -h
```

```text
NAME      TYPE      SIZE USED PRIO
/dev/vdb2 partition 244M   0B   -2
```

`swapon -a` mengaktifkan seluruh swap yang terdaftar di `/etc/fstab`. Sebaliknya, `swapoff` menonaktifkan satu area. Bila swap berisi halaman, `swapoff` berusaha memindahkannya ke swap lain yang aktif atau kembali ke memori. Bila tidak ada tempat, perintah gagal dengan error dan swap tetap aktif.

> [!WARNING]
> `swapoff -a` atau `swapoff` pada swap yang penuh memindahkan data kembali ke RAM dan dapat menghabiskan memori atau gagal. Lakukan pada jendela aman dan pantau `free -h`.

## Swap file

Bila tidak ada partisi kosong, swap bisa berupa file. Pastikan nama file belum dipakai, lalu buat dan aktifkan:

```bash
ls -l /swapfile
sudo fallocate -l 2G /swapfile
sudo mkswap /swapfile
sudo chmod 600 /swapfile
sudo swapon /swapfile
swapon --show
```

```text
NAME      TYPE SIZE USED PRIO
/swapfile file   2G   0B   -2
```

`fallocate` cepat pada XFS dan ext4. Bila tidak tersedia, gunakan `sudo dd if=/dev/zero of=/swapfile bs=1M count=2048 status=progress`. Izin `600` mencegah pengguna lain membaca isi swap.

> [!CAUTION]
> `mkswap` menulis signature dan menimpa data pada target. Pastikan `/swapfile` benar-benar file baru, bukan berkas penting, dan jangan menjalankan `mkswap` pada partisi yang salah.

Untuk logical volume LVM, buat volume dengan `sudo lvcreate -L 1G -n lvswap vgdata`, lalu jalankan `mkswap` dan `swapon` pada `/dev/vgdata/lvswap`.

## Entri fstab untuk swap

Agar swap aktif saat boot, tambahkan entri di `/etc/fstab`:

```text
UUID=39e2667a-9458-42fe-9665-c5c854605881 swap swap defaults 0 0
```

Kolom pertama memakai UUID yang ditampilkan `mkswap`; bila keluaran sudah hilang, peroleh dengan `lsblk --fs`. Kolom kedua biasanya berisi mount point, tetapi perangkat swap tidak dijangkau lewat hierarki direktori. Halaman `fstab(5)` memakai placeholder `none`, sedangkan nilai `swap` menghasilkan pesan error yang lebih jelas bila ada masalah. Kolom ketiga adalah jenis filesystem `swap`, dan kolom keempat `defaults` mencakup opsi `auto` yang mengaktifkan swap saat boot. Dua kolom terakhir bernilai `0` karena swap tidak perlu backup maupun pemeriksaan filesystem.

Untuk swap file, entrinya dapat ditulis `/swapfile none swap defaults 0 0`. Setelah menyunting fstab, jalankan `systemctl daemon-reload` atau reboot, lalu uji dengan menonaktifkan dan mengaktifkan kembali:

```bash
sudo swapoff /dev/vdb2
sudo swapon -a
swapon --show
sudo findmnt --verify
```

## Prioritas, swappiness, dan pemeliharaan

Secara bawaan kernel memakai swap berprioritas tertinggi sampai penuh, baru kemudian beralih ke yang lebih rendah. Prioritas default adalah `-2`, dan swap baru berprioritas lebih rendah daripada swap lama. Swap dengan prioritas sama dipakai secara round-robin.

Atur prioritas dengan opsi `pri` di fstab atau `-p` saat mengaktifkan:

```bash
sudo swapon -p 10 /dev/vdb2
swapon --show
```

Contoh tiga entri berikut membuat kernel memakai entri terakhir lebih dulu, lalu entri kedua, baru entri pertama:

```text
UUID=af30cbb0-3866-466a-825a-58889a49ef33 swap swap defaults 0 0
UUID=39e2667a-9458-42fe-9665-c5c854605881 swap swap pri=4     0 0
UUID=fbd7fa60-b781-44a8-961b-37ac3ef572bf swap swap pri=10    0 0
```

Nilai prioritas hanya menentukan urutan pemakaian, bukan jumlah swap. `vm.swappiness` mengatur kecenderungan kernel memindahkan halaman ke swap, dengan rentang `0` sampai `100` dan nilai bawaan biasanya `60`. Ubah sementara dengan `sudo sysctl vm.swappiness=10`, atau permanen:

```bash
sudo tee /etc/sysctl.d/99-swap.conf > /dev/null <<'EOF'
vm.swappiness = 10
EOF
sudo sysctl --system
```

Jangan menyetel `swappiness` ekstrem tanpa mengukur beban. Swap lambat dibanding RAM; bila `si` dan `so` pada `vmstat` terus tinggi, kurangi beban atau tambah RAM. Menonaktifkan swap pada server dengan memori terbatas dapat memicu kegagalan alokasi saat terjadi lonjakan.

Rujukan lanjutan: `mkswap(8)`, `swapon(8)`, `swapoff(8)`, `mount(8)`, dan `parted(8)`, serta artikel Knowledgebase *What Is the Recommended Swap Size for Red Hat Platforms?* di https://access.redhat.com/solutions/15244.

## Checklist

- [ ] Swap aktif diverifikasi dengan `swapon --show` dan `free -h`.
- [ ] Ukuran swap dipilih berdasarkan RAM dan kebutuhan hibernasi.
- [ ] Swap file dibuat dengan ukuran terencana dan izin `600`.
- [ ] `mkswap` dijalankan hanya pada target yang benar.
- [ ] Entri `/etc/fstab` diuji dengan `swapon -a` sebelum reboot.
- [ ] Prioritas dan `swappiness` diubah hanya setelah mengukur tekanan memori.

Pelajaran terkait: [Guided Exercise: Swap Space](/system-administration/182-guided-exercise-swap-space), [Lab: Mengelola Storage Dasar](/system-administration/183-lab-mengelola-storage-dasar), dan [Menambahkan Partisi, Filesystem, dan Mount Persisten](/system-administration/179-menambahkan-partisi-filesystem-dan-mount-persisten).
