# Lab: Mengontrol Proses Boot

VM lab ini dipakai untuk menguji tiga prosedur pemulihan: mereset password root lewat `rd.break`, memperbaiki entri fstab dari emergency mode, dan menentukan target default. Semua langkah pemulihan dikerjakan dari konsol VM, bukan SSH.

## Tujuan

- Mengatur target boot default dan memverifikasi symlink-nya.
- Menambah serta menghapus parameter kernel permanen dengan `grubby`.
- Mereset password root dan menangani relabel SELinux.
- Memperbaiki entri fstab yang gagal dari emergency shell.
- Membiarkan sistem masuk ke antarmuka grafis lewat target default tanpa memasang paket tambahan.

## Persiapan

Siapkan VM RHEL 9 dengan snapshot bernama `sebelum-lab-boot`, akses konsol, dan akses `sudo`. Catat password root yang sekarang dan siapkan password baru untuk latihan.

> [!CAUTION]
> Lab ini mengubah password root, parameter kernel, dan fstab. Salah langkah dapat membuat sistem tidak bisa boot. Pastikan snapshot tersedia dan jangan mengerjakannya di server produksi.

## Langkah 1: Atur target default awal

Jadikan `multi-user.target` sebagai default, lalu periksa symlink dan target aktif:

```bash
sudo systemctl set-default multi-user.target
systemctl get-default
ls -l /etc/systemd/system/default.target
systemctl list-units --type=target --state=active
```

## Langkah 2: Tambahkan parameter kernel permanen

Tambahkan parameter penanda ke semua entri kernel, lalu reboot:

```bash
sudo grubby --update-kernel=ALL --args="lab.boot=1"
sudo grubby --info=ALL | grep -m1 'args='
sudo systemctl reboot
```

Setelah boot, pastikan parameter aktif:

```bash
cat /proc/cmdline
```

`lab.boot=1` harus muncul di keluaran. Hapus parameter itu lagi supaya tidak tertinggal, lalu lanjut ke langkah berikutnya yang juga akan me-reboot sistem:

```bash
sudo grubby --update-kernel=ALL --remove-args="lab.boot=1"
sudo grubby --info=ALL | grep -m1 'args='
```

## Langkah 3: Reset password root dengan rd.break

Kirim `Ctrl+Alt+Del` lewat tombol atau menu konsol untuk me-reboot. Saat menu GRUB muncul, tekan sembarang tombol kecuali `Enter`, lalu:

1. Pilih entri yang namanya memuat kata `rescue`.
2. Tekan `e` untuk menyunting entri.
3. Pindah ke baris `linux`, lalu hapus semua opsi `console=`. Shell root dari `rd.break` memakai konsol terakhir, jadi opsi yang tersisa bisa membuat prompt tidak terlihat.
4. Tekan `Ctrl+e` untuk ke akhir baris, lalu tambahkan spasi dan `rd.break`.
5. Tambahkan `video=640x480` atau `vga=ask` bila konsol sulit dibaca.
6. Tekan `Ctrl+x`, lalu `Enter` untuk masuk mode perawatan.

Dari prompt `switch_root:/#`, jalankan:

```bash
mount -o remount,rw /sysroot
chroot /sysroot
passwd root
touch /.autorelabel
exit
exit
```

Masukkan password baru saat diminta. Setelah relabel selesai, sistem bisa menampilkan prompt maintenance lagi; bila Anda menunggu, boot berlanjut dan menu GRUB muncul kembali. Login sebagai root dengan password baru, lalu verifikasi:

```bash
whoami
getenforce
ls -Z /etc/shadow
test -e /.autorelabel || echo "relabel selesai"
cat /proc/cmdline
```

`/proc/cmdline` tidak boleh lagi memuat `lab.boot=1`.

## Langkah 4: Pulihkan dari fstab yang rusak

Simpan cadangan, tambahkan entri dengan UUID palsu, lalu reboot:

```bash
sudo cp -a /etc/fstab /root/fstab.bak
sudo mkdir -p /mnt/data
echo 'UUID=11111111-1111-1111-1111-111111111111 /mnt/data xfs defaults 0 0' | sudo tee -a /etc/fstab
sudo systemctl reboot
```

Bila pekerjaan mount tampak macet, `Ctrl+Alt+Del` mungkin tidak segera me-reboot. Tunggu sampai timeout, atau masuk emergency lewat GRUB dengan menambahkan `systemd.unit=emergency.target` pada baris `linux`.

Saat emergency meminta password root, masuk lalu perbaiki:

```bash
mount -o remount,rw /
mount -a
sed -i 's|^UUID=11111111-1111-1111-1111-111111111111|#UUID=11111111-1111-1111-1111-111111111111|' /etc/fstab
systemctl daemon-reload
mount -a
systemctl reboot
```

`mount -a` pertama menampilkan pesan bahwa UUID tidak ditemukan. Setelah baris dikomentari dan systemd memuat ulang fstab, `mount -a` kedua harus selesai tanpa error.

## Langkah 5: Tetapkan target grafis sebagai default

Target grafis belum terpasang paketnya di VM ini, dan itu tidak masalah. Anda hanya perlu mengubah target default:

```bash
sudo systemctl set-default graphical.target
systemctl get-default
ls -l /etc/systemd/system/default.target
```

Keluaran `get-default` harus `graphical.target`.

## Kriteria verifikasi

- `ls -l /etc/systemd/system/default.target` menunjuk ke target yang ditetapkan dan `get-default` menampilkan `graphical.target`.
- `cat /proc/cmdline` tidak memuat `lab.boot=1` setelah reboot terakhir.
- Login root dengan password baru berhasil, `getenforce` menampilkan `Enforcing`, dan `ls -Z /etc/shadow` menunjukkan `shadow_t`.
- Berkas `/.autorelabel` sudah tidak ada.
- `/etc/fstab` tidak memuat entri UUID `11111111-1111-1111-1111-111111111111` yang aktif, `sudo mount -a` berhasil, dan `systemctl --failed` bersih.

## Pembersihan dan pemulihan

Pulihkan fstab asli, hapus direktori uji, kembalikan password root ke password standar lab, lalu reboot:

```bash
sudo cp -a /root/fstab.bak /etc/fstab
sudo rm -f /root/fstab.bak
sudo rmdir /mnt/data
sudo systemctl daemon-reload
sudo mount -a
sudo passwd root
sudo systemctl reboot
```

Pastikan parameter `lab.boot=1` sudah dihapus dengan `sudo grubby --info=ALL`. Bila target default perlu kembali ke `multi-user.target`, jalankan `sudo systemctl set-default multi-user.target`. Jika ada yang tidak sesuai, kembalikan snapshot `sebelum-lab-boot`.

Pelajaran terkait: [Mereset Password Root](/system-administration/199-mereset-password-root), [Memperbaiki Masalah Filesystem saat Boot](/system-administration/201-memperbaiki-masalah-filesystem-saat-boot), dan [Memilih Target Boot](/system-administration/197-memilih-target-boot).
