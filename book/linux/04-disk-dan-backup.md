# Disk, filesystem, dan backup

Kehabisan ruang disk adalah salah satu penyebab gangguan produksi yang paling sering diabaikan. Backup yang belum pernah diuji restore sama saja dengan belum punya backup. Bab ini membahas cara membaca penggunaan disk, memasang filesystem secara aman, konsep dasar ext4 dan XFS, serta merancang backup yang bisa diandalkan.

## Melihat disk dan ruang terpakai

`lsblk` menampilkan daftar blok device, partisi, dan titik mount. `df` menunjukkan ruang terpakai per filesystem, sedangkan `du` menghitung pemakaian per direktori. `df -i` memeriksa inode: filesystem ext4 bisa penuh inode meskipun masih banyak byte kosong, biasanya karena terlalu banyak file kecil.

```bash
lsblk -f
df -hT
df -i
du -sh /var/log/* | sort -h | tail
du -xh --max-depth=1 /srv | sort -h
```

`du -x` tidak menyeberang ke filesystem lain. Ingat bahwa file yang sudah dihapus tetapi masih dibuka proses tidak terlihat di `du`, namun tetap memakai ruang sampai proses ditutup. `lsof +L1` membantu menemukan file terhapus yang masih terbuka.

## Mounting dan fstab

Device bisa dipasang sementara dengan `mount`, tetapi mount permanen ditulis di `/etc/fstab`. Gunakan UUID daripada nama device seperti `/dev/sdb1`, karena penamaan device dapat berubah antar boot.

```bash
sudo blkid /dev/sdb1
sudo mkdir -p /mnt/data
sudo mount /dev/sdb1 /mnt/data
findmnt /mnt/data
```

Entri fstab umumnya memuat device, titik mount, tipe filesystem, opsi, dan dua kolom dump/pass.

```text
UUID=<uuid> /mnt/data ext4 defaults,noatime 0 2
```

Setelah menyunting fstab, uji dengan `sudo mount -a`. Kesalahan di fstab bisa membuat sistem gagal boot, jadi `mount -a` sebelum reboot adalah wajib. Opsi `nofail` mencegah boot terhenti bila disk eksternal tidak tersedia.

Peringatan: `mkfs`, `parted`, `wipefs`, dan sejenisnya menghapus data. Pastikan device yang dituju dengan `lsblk` dan `findmnt`, lalu konfirmasi bahwa device itu tidak sedang terpasang atau berisi data penting.

## Konsep ext4 dan XFS

ext4 dan XFS sama-sama filesystem journaling: sebelum metadata diubah, perubahan dicatat ke journal sehingga pemulihan setelah crash lebih cepat dan konsisten. ext4 umum di Ubuntu dan Debian, mendukung shrinking offline, serta matang untuk beban kerja umum. XFS umum di RHEL dan keluarga Fedora, unggul untuk file besar dan paralelisme I/O, tetapi tidak bisa diperkecil ukurannya.

```bash
sudo mkfs.ext4 /dev/<device>
sudo mkfs.xfs /dev/<device>
sudo xfs_growfs /mnt/data
sudo resize2fs /dev/<device>
```

Contoh di atas ilustratif dan destruktif bila dijalankan pada device yang salah. Untuk menambah ruang, perbesar partisi atau volume logis lebih dulu, lalu perbesar filesystem. `xfs_growfs` bekerja pada filesystem yang sedang terpasang; `resize2fs` dapat bekerja pada ext4 yang terpasang untuk memperbesar. Cadangkan data sebelum operasi penyimpanan.

Pertimbangkan juga LVM atau filesystem yang mendukung snapshot bila Anda butuh fleksibilitas volume. Jangan menambah lapisan teknologi yang belum dipahami tanpa kebutuhan nyata.

## Strategi backup

Aturan praktis yang berguna adalah 3-2-1: tiga salinan data, dua media atau lokasi berbeda, satu di luar lokasi utama. Lebih dari itu, tentukan RPO (seberapa banyak data boleh hilang) dan RTO (berapa lama layanan boleh mati). Keduanya menentukan frekuensi backup, retensi, dan cara restore.

Backup harus mencakup data dan konfigurasi yang cukup untuk memulihkan layanan: basis data, file unggahan, konfigurasi aplikasi, unit systemd, sertifikat, dan catatan prosedur. Backup basis data sebaiknya memakai dump yang konsisten, bukan menyalin file data secara mentah saat basis data sedang menulis.

`rsync` cocok untuk sinkronisasi direktori dan menjaga salinan incremental di tujuan yang bisa diakses. `tar` mengemas arsip tunggal yang mudah dipindahkan. Untuk backup terenkripsi atau offsite, keduanya bisa dipadukan dengan alat khusus backup, tetapi prinsipnya tetap sama: otomatis, terjadwal, terpantau, dan teruji.

```bash
rsync -aHAX --delete --dry-run /srv/app/ backup@<host>:/backup/app/
rsync -aHAX --delete /srv/app/ backup@<host>:/backup/app/
tar -czf /backup/etc-$(date +%F).tar.gz /etc
```

Opsi `-a` mempertahankan izin, waktu, dan symlink; `-H` hard link, `-A` ACL, `-X` atribut tambahan. Selalu jalankan `--dry-run` lebih dulu untuk melihat file yang akan dihapus oleh `--delete`.

## Penjadwalan dan pengujian restore

Di systemd, timer lebih mudah diamati daripada cron karena log dan statusnya tersedia lewat `journalctl`. Di distribusi yang masih memakai cron, letakkan skrip di `/etc/cron.d/` dengan pengguna dan path yang eksplisit. Apa pun penjadwalnya, skrip backup harus mencatat awal, akhir, jumlah data, dan kode keluar, serta memberi tahu bila gagal.

Backup yang tidak pernah diuji adalah asumsi. Lakukan uji restore berkala ke direktori sementara atau server terpisah, lalu bandingkan checksum atau isi data dengan sumber. Catat langkah restore di runbook: dari mana mengambil arsip, ke mana menaruhnya, izin apa yang harus dipulihkan, dan bagaimana memverifikasi layanan kembali normal. Simulasikan kehilangan satu server penuh untuk mengetahui apakah prosedur benar-benar cukup.

## Daftar periksa

- `df -h` dan `df -i` dipantau, termasuk peringatan dini.
- Entri fstab memakai UUID dan diuji dengan `mount -a`.
- Perintah destruktif diverifikasi terhadap `lsblk` dan `findmnt`.
- Backup berjalan otomatis, terpantau, dan disimpan di lokasi berbeda.
- Restore pernah diuji dan prosedurnya terdokumentasi.
