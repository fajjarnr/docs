# Lab: Mengakses Filesystem Linux

Anda diminta menyiapkan filesystem data tambahan, memasangnya secara permanen dengan UUID dan opsi aman, lalu menyimpan hasil laporan pemakaian disk dan dua daftar pencarian ke dalam filesystem itu. Lab ini menggabungkan identifikasi perangkat, mount, `/etc/fstab`, `du`, `locate`, dan `find`.

## Tujuan

- Mengidentifikasi disk kosong dan membuat filesystem XFS.
- Memasang filesystem lewat UUID di `/etc/fstab`.
- Membuktikan mount bertahan setelah `umount` dan `mount -a`.
- Menghasilkan laporan pemakaian disk dan menyimpan hasil pencarian nama serta rentang ukuran.
- Menyiapkan langkah rollback yang aman.

## Persiapan

Gunakan VM lab RHEL 9 dengan akses `sudo` dan satu disk kosong tambahan, biasanya `/dev/vdb` pada VM virtio. Nama perangkat bergantung pada jenis bus dan urutan deteksi saat boot, jadi tentukan perangkat kedua dari `lsblk` alih-alih mengandalkan nama yang diingat. Ambil snapshot bernama `sebelum-lab-filesystem` dan siapkan akses konsol.

```bash
lsblk -f
sudo blkid
df -hT
```

Pastikan disk pilihan tidak memiliki mount point dan tidak menopang `/`, `/boot`, atau `/var`.

> [!CAUTION]
> `mkfs.xfs /dev/vdb` menghapus semua data pada disk tersebut. Jika nama disk berbeda, sesuaikan perintah setelah memastikan targetnya dengan `lsblk`. Jangan memformat partisi yang sedang terpasang.

## Langkah 1: Buat filesystem dan baca UUID

```bash
sudo mkfs.xfs /dev/vdb
UUID=$(sudo blkid -s UUID -o value /dev/vdb)
echo "$UUID"
sudo blkid /dev/vdb
```

Jalankan perintah dalam terminal yang sama agar variabel `UUID` tersedia pada langkah berikutnya.

## Langkah 2: Tambahkan entri fstab

```bash
sudo mkdir -p /srv/data
sudo cp /etc/fstab /etc/fstab.bak
printf 'UUID=%s /srv/data xfs defaults,nodev,nosuid,noexec 0 0\n' "$UUID" | sudo tee -a /etc/fstab >/dev/null
sudo findmnt --verify
sudo mount -a
findmnt -o TARGET,SOURCE,UUID,OPTIONS /srv/data
df -hT /srv/data
sudo chown "$USER": /srv/data
```

`findmnt --verify` harus selesai tanpa error. `mount -a` memasang filesystem, dan `findmnt -o` menampilkan UUID serta opsi `nodev,nosuid,noexec`.

## Langkah 3: Hasilkan laporan pemakaian disk

Tulis ringkasan `du` untuk `/usr/share` ke dalam filesystem yang baru terpasang:

```bash
sudo du /usr/share > /srv/data/results.txt
head /srv/data/results.txt
tail /srv/data/results.txt
```

Perintah tanpa `-h` memakai blok 1024 byte; itu disengaja agar hasilnya mudah dibandingkan dengan pengaturan `du` bawaan.

## Langkah 4: Simpan hasil locate dan find

Perbarui database locate lebih dulu agar hasilnya tidak tertinggal, lalu cari nama berkas tertentu:

```bash
sudo updatedb
locate rsyslog.conf > /srv/data/search1.txt
cat /srv/data/search1.txt
```

Selanjutnya cari berkas di `/usr/share` yang ukurannya di atas 50 MB tetapi di bawah 100 MB. Dua kriteria `-size` digabung, bukan di tengah-tengah rentang:

```bash
find /usr/share -size +50M -size -100M > /srv/data/search2.txt
cat /srv/data/search2.txt
```

Daftar ini boleh kosong pada sistem dengan paket yang lebih sedikit. Yang diuji adalah sintaks dan fakta bahwa berkas hasil tetap dibuat di filesystem lab.

## Langkah 5: Uji opsi keamanan dan siklus remount

```bash
printf 'catatan data lab\n' | tee /srv/data/catatan.txt
printf '#!/bin/bash\necho uji\n' | tee /srv/data/uji.sh >/dev/null
chmod +x /srv/data/uji.sh
/srv/data/uji.sh || echo "eksekusi ditolak seperti yang diharapkan"
sudo umount /srv/data
sudo mount -a
findmnt /srv/data
```

Eksekusi skrip ditolak karena opsi `noexec`. Setelah `umount` dan `mount -a`, filesystem harus kembali terpasang. Jika memungkinkan di VM lab, reboot dan verifikasi lagi dengan `findmnt /srv/data`.

## Kriteria verifikasi

- `sudo blkid /dev/vdb` menunjukkan `TYPE="xfs"` dan UUID yang sama dengan entri fstab.
- `findmnt -o TARGET,SOURCE,UUID,OPTIONS /srv/data` menampilkan opsi `nodev,nosuid,noexec`.
- `/srv/data/results.txt`, `search1.txt`, dan `search2.txt` ada.
- `search1.txt` berisi hasil `locate rsyslog.conf`.
- `search2.txt` dihasilkan dari kriteria `-size +50M -size -100M`.
- `/srv/data/uji.sh` gagal dieksekusi dengan pesan izin.
- `findmnt --verify` tanpa error dan filesystem tetap terpasang setelah `mount -a`.

## Pembersihan dan pemulihan

Jika data lab tidak diperlukan lagi, lepas mount dan pulihkan fstab:

```bash
sudo umount /srv/data
sudo cp /etc/fstab.bak /etc/fstab
sudo systemctl daemon-reload
sudo rm -r /srv/data
```

Menghapus `/srv/data` saat masih terpasang akan menghapus isi filesystem. Jika ingin mengembalikan disk ke kondisi kosong, `sudo wipefs -a /dev/vdb` menghapus signature XFS secara permanen. Cara paling aman adalah memulihkan snapshot `sebelum-lab-filesystem`.

Pelajaran terkait: [Mengidentifikasi Filesystem dan Perangkat](/system-administration/104-mengidentifikasi-filesystem-dan-perangkat), [Mount dan Unmount Filesystem](/system-administration/106-mount-dan-unmount-filesystem), dan [Menemukan File di Sistem](/system-administration/108-menemukan-file-di-sistem).
