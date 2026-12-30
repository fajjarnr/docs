# Partisi, filesystem, dan mount target

Sistem LFS biasanya dipasang di partisi khusus. Partisi ini menjadi tempat seluruh sumber, toolchain sementara, dan sistem final. Bab ini membahas ukuran, pembuatan filesystem, variabel `$LFS`, dan mount target dengan aman.

## Memilih ukuran dan skema partisi

Buku LFS 12.4 menyebut sistem minimal membutuhkan sekitar **10 GB**. Ukuran itu cukup untuk arsip sumber dan kompilasi. Jika sistem LFS akan dipakai sebagai sistem utama atau Anda berencana melanjutkan ke BLFS, sediakan **20-30 GB**. Sebagian besar ruang terpakai sementara saat kompilasi dan akan kembali setelah paket terpasang.

Pertimbangan lain:

- **Swap.** Jika RAM terbatas, siapkan partisi swap kecil. Swap 2 GB sering cukup; jika ingin hibernasi, ukuran swap minimal sebesar RAM. Hindari swap di SSD jika memungkinkan, dan pantau pemakaian swap dengan `free` atau `top`.
- **GPT dan BIOS boot.** Jika disk memakai GPT dan firmware-nya BIOS, GRUB membutuhkan partisi kecil sekitar 1 MB yang tidak diformat, biasanya berlabel `BIOS Boot` atau bertipe `EF02`. Partisi ini hanya untuk GRUB.
- **LVM atau RAID.** LFS bisa dipasang di LVM atau RAID, tetapi beberapa skema membutuhkan `initramfs`, topik lanjutan. Untuk build pertama, gunakan partisi biasa.
- **Partisi terpisah.** Anda bisa memisahkan `/home` atau `/boot`, tetapi pastikan semuanya di-mount di bawah `$LFS` dan dicatat untuk `fstab` nanti.

## Membuat partisi dan filesystem

Gunakan `lsblk` dan `blkid` untuk memastikan nama perangkat sebelum menjalankan perintah destruktif. Jangan menebak nama seperti `/dev/sda1` atau `/dev/nvme0n1p1`.

```bash
# Identifikasi disk dan partisi. Jangan menjalankan mkfs sebelum yakin targetnya benar.
lsblk -o NAME,SIZE,FSTYPE,PARTLABEL,MOUNTPOINT
blkid
```

Setelah partisi target dibuat dengan `cfdisk` atau `fdisk`, format partisi root sebagai ext4. LFS mengasumsikan root filesystem bertipe ext4.

```bash
# PERINGATAN: perintah ini menghapus isi partisi target.
mkfs -v -t ext4 /dev/<partisi-root-lfs>
```

Jika membuat partisi swap baru, inisialisasi dengan `mkswap`, lalu aktifkan dengan `swapon`:

```bash
# PERINGATAN: pastikan perangkat swap benar.
mkswap /dev/<partisi-swap>
swapon /dev/<partisi-swap>
```

Jika memakai partisi swap yang sudah ada, tidak perlu diformat ulang. Cukup pastikan swap aktif atau catat untuk `fstab`.

## Mengatur `$LFS` dan umask

Buku memakai variabel `LFS` untuk menunjuk mount point partisi target. Contoh buku adalah `/mnt/lfs`.

```bash
export LFS=/mnt/lfs
umask 022
```

Verifikasi nilainya sebelum melanjutkan:

```bash
echo "$LFS"
umask
```

Nilai `$LFS` harus muncul di setiap shell yang menjalankan perintah build. Saat berpindah ke root, variabel ini sering hilang. Tambahkan `export LFS=/mnt/lfs` dan `umask 022` ke profil root atau atur ulang sebelum menjalankan perintah. Umask `022` membuat file baru biasanya bermode 644 dan direktori 755, cukup aman dan tidak mengganggu build.

## Me-mount partisi target

Buat mount point, lalu mount filesystem target ke sana:

```bash
mkdir -pv "$LFS"
mount -v -t ext4 /dev/<partisi-root-lfs> "$LFS"
```

Jika memakai partisi terpisah, misalnya `/home`, mount juga di bawah `$LFS`:

```bash
mkdir -v "$LFS/home"
mount -v -t ext4 /dev/<partisi-home-lfs> "$LFS/home"
```

Pastikan kepemilikan dan mode direktori root target benar:

```bash
chown root:root "$LFS"
chmod 755 "$LFS"
```

Periksa opsi mount partisi LFS:

```bash
mount | grep "$LFS"
```

Partisi tidak boleh di-mount dengan opsi yang terlalu ketat seperti `nosuid` atau `nodev`, karena sistem yang dibangun membutuhkan Bit setuid dan node perangkat. Jika opsi itu muncul, remount dengan opsi yang sesuai.

Agar partisi otomatis ter-mount saat host reboot, Anda boleh menambahkan entri di `/etc/fstab` milik host, misalnya:

```ini
/dev/<partisi-root-lfs>  /mnt/lfs  ext4  defaults  1  1
```

Ini mengubah konfigurasi host. Pastikan nama perangkat atau UUID benar sebelum menyimpan. Jika tidak ingin menyentuh `/etc/fstab` host, cukup mount ulang secara manual setiap kali reboot.

## Memastikan target siap

Sebelum beralih ke bab paket, lakukan pemeriksaan singkat:

```bash
echo "$LFS"
findmnt "$LFS"
df -h "$LFS"
```

Jika `findmnt` tidak menemukan mount, jangan lanjut. Periksa kembali perangkat dan mount point. Jika partisi swap dipakai, pastikan `swapon --show` menampilkannya.

Jangan meletakkan arsip sumber di luar `$LFS` jika Anda ingin semuanya tersedia di dalam chroot nanti. Buku menyarankan `$LFS/sources` untuk arsip dan direktori kerja; direktori itu dibuat di bab 3.

## Ringkasan

Siapkan partisi khusus dengan ruang memadai, format ke ext4, atur `$LFS` dan umask `022`, lalu mount ke `$LFS`. Pastikan kepemilikan root, mode 755, dan tidak ada opsi `nosuid` atau `nodev`. Setelah mount stabil, Anda siap mengunduh paket dan menyiapkan lingkungan build.

Daftar periksa singkat:

- [ ] Partisi target minimal 10 GB, disarankan 20-30 GB untuk pertumbuhan.
- [ ] Filesystem ext4 sudah dibuat dan swap (jika ada) aktif.
- [ ] `$LFS` dan `umask 022` benar di shell yang dipakai.
- [ ] Partisi LFS ter-mount di `$LFS` dan tidak memakai opsi `nosuid` atau `nodev`.
- [ ] Kepemilikan `$LFS` adalah `root:root` dengan mode 755.
