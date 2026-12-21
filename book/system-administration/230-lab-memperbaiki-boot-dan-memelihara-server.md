# Lab: Memperbaiki Boot dan Memelihara Server

## Skenario

Sebuah VM lab gagal boot ke sistem normal setelah seseorang menambahkan entri `/etc/fstab` yang salah. Anda diminta memulihkan sistem lewat konsol, mereset password root yang terlupakan dengan `rd.break`, lalu menjalankan pemeriksaan pemeliharaan rutin dan menulis laporan.

## Tujuan

- Sistem kembali boot normal setelah entri `/etc/fstab` yang salah dihapus.
- Password root baru dapat dipakai login di konsol.
- SELinux tetap `Enforcing` setelah reset password.
- Pemeriksaan pemeliharaan dijalankan dan hasilnya tercatat.
- Laporan memuat gejala, bukti, perbaikan, verifikasi, dan rollback.

## Persiapan

Siapkan VM lab RHEL 9 dengan akses konsol, snapshot, dan password root yang diketahui. Pastikan Anda dapat membuka konsol VM; jangan mengandalkan SSH untuk latihan ini.

> [!CAUTION]
> Latihan ini sengaja membuat sistem gagal boot dan mengubah password root. Jalankan hanya di VM lab yang sudah di-snapshot. Jangan menyalin prosedur ini ke server produksi tanpa rencana pemulihan.

## Langkah 1: Catat kondisi awal dan buat gangguan

```bash
findmnt /
sudo cp /etc/fstab /root/fstab.bak
blkid
```

Tambahkan entri dengan UUID yang tidak ada ke `/etc/fstab`:

```bash
echo 'UUID=00000000-0000-0000-0000-000000000000 /srv/rusak xfs defaults 0 0' | sudo tee -a /etc/fstab
sudo reboot
```

Amati konsol: sistem berhenti di emergency mode dan meminta password root untuk maintenance.

## Langkah 2: Perbaiki `/etc/fstab` dari emergency shell

Masukkan password root. Root filesystem biasanya masih read-only, jadi remount dulu:

```bash
mount -o remount,rw /
sed -i '/\/srv\/rusak/d' /etc/fstab
mount -a
reboot
```

Jika `mount -a` sudah tanpa error, sistem akan boot normal. Jika masih gagal, periksa isi `/etc/fstab` dengan `cat /etc/fstab` dan pastikan hanya entri yang valid tersisa.

## Langkah 3: Reset password root dengan `rd.break`

Setelah sistem normal, reboot lagi dan hentikan di menu GRUB. Tekan `e` pada entri kernel, tambahkan `rd.break` di akhir baris `linux`, lalu tekan `Ctrl+X`.

```bash
mount -o remount,rw /sysroot
chroot /sysroot
passwd root
touch /.autorelabel
exit
exit
```

Sistem reboot dan menjalankan relabel SELinux yang bisa memakan waktu. Tunggu sampai selesai, lalu login sebagai root dengan password baru. `touch /.autorelabel` wajib agar label file tetap benar setelah perubahan password.

## Langkah 4: Pemeriksaan pemeliharaan

```bash
getenforce
systemctl --failed
sudo journalctl -b -1 -p err --no-pager | tail -n 20
findmnt /
sudo dnf check-update
sudo grubby --info=ALL | grep -E '^(kernel|args)'
```

Contoh output (nilai dapat berbeda):

```text
$ getenforce
Enforcing
$ systemctl --failed
  UNIT LOAD ACTIVE SUB DESCRIPTION
0 loaded units listed.
$ findmnt /
TARGET SOURCE                        FSTYPE OPTIONS
/      /dev/mapper/rhel_servers-root xfs    rw,relatime
```

`dnf check-update` mengembalikan kode 100 bila ada pembaruan dan 0 bila tidak ada; keduanya normal. Jika repositori belum terdaftar, catat kondisi itu di laporan.

## Kriteria verifikasi

- VM boot normal tanpa intervensi setelah entri rusak dihapus.
- Login root dengan password baru berhasil di konsol.
- `getenforce` bernilai `Enforcing`.
- `systemctl --failed` kosong dan `journalctl -b -1` menunjukkan penyebab kegagalan boot sebelumnya.
- `/etc/fstab` hanya berisi entri valid dan `mount -a` tanpa error.

## Pembersihan dan pemulihan

Kembalikan VM ke snapshot bila ingin mengulang latihan. Jika tidak, pastikan `/etc/fstab` bersih dan simpan laporan di `/home/<user>/laporan-boot.md`. Hapus salinan `/root/fstab.bak` hanya setelah yakin konfigurasi benar.

Pelajaran terkait: [Memilih Target Boot](/system-administration/197-memilih-target-boot), [Mereset Password Root](/system-administration/199-mereset-password-root), dan [Memperbaiki Masalah Filesystem saat Boot](/system-administration/201-memperbaiki-masalah-filesystem-saat-boot).
