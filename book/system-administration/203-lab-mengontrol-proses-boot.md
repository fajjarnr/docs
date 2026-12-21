# Lab: Mengontrol Proses Boot

VM lab Anda akan digunakan untuk menguji prosedur pemulihan boot. Anda diminta memastikan target default server benar, menambah parameter kernel sementara yang persisten, mereset password root melalui `rd.break`, lalu memulihkan sistem dari entri fstab yang rusak.

## Tujuan

- Mengatur target boot default dan memverifikasi symlink-nya.
- Menambah serta menghapus parameter kernel permanen dengan `grubby`.
- Mereset password root dan menangani relabel SELinux.
- Memperbaiki entri fstab yang gagal dari emergency shell.

## Persiapan

Siapkan VM RHEL 9 dengan snapshot bernama `sebelum-lab-boot`, akses konsol, dan akses `sudo`. Catat password root yang sekarang dan siapkan password root baru untuk latihan. Semua langkah pemulihan harus dikerjakan dari konsol VM, bukan SSH.

> [!CAUTION]
> Lab ini mengubah password root, parameter kernel, dan fstab. Salah langkah dapat membuat sistem tidak bisa boot. Pastikan snapshot tersedia dan jangan mengerjakannya di server produksi.

## Langkah 1: Atur target default

Pastikan target default adalah `multi-user.target`, lalu periksa symlink dan target aktif:

```bash
sudo systemctl set-default multi-user.target
systemctl get-default
ls -l /etc/systemd/system/default.target
systemctl list-units --type=target --state=active
```

## Langkah 2: Tambahkan parameter kernel permanen

Tambahkan parameter penanda lab ke semua entri kernel, lalu reboot:

```bash
sudo grubby --update-kernel=ALL --args="lab.boot=1"
sudo grubby --info=ALL | grep -m1 'args='
sudo systemctl reboot
```

Setelah boot, pastikan parameter aktif:

```bash
cat /proc/cmdline
```

`lab.boot=1` harus muncul di keluaran. Hapus kembali parameter tersebut agar tidak tertinggal, lalu lanjut ke Langkah 3 yang akan me-reboot sistem:

```bash
sudo grubby --update-kernel=ALL --remove-args="lab.boot=1"
sudo grubby --info=ALL | grep -m1 'args='
```

## Langkah 3: Reset password root dengan rd.break

Reboot ke menu GRUB, tekan `e`, tambahkan `rd.break` di akhir baris `linux`, lalu tekan `Ctrl+x`. Dari prompt `switch_root:/#`, jalankan:

```bash
mount -o remount,rw /sysroot
chroot /sysroot
passwd root
touch /.autorelabel
exit
exit
```

Masukkan password root baru saat diminta. Tunggu relabel SELinux selesai dan sistem reboot otomatis. Login sebagai root dengan password baru, lalu verifikasi:

```bash
whoami
getenforce
ls -Z /etc/shadow
test -e /.autorelabel || echo "relabel selesai"
cat /proc/cmdline
```

`/proc/cmdline` sekarang tidak boleh lagi memuat `lab.boot=1`.

## Langkah 4: Pulihkan dari fstab yang rusak

Simpan cadangan, tambahkan entri dengan UUID palsu, lalu reboot:

```bash
sudo cp -a /etc/fstab /root/fstab.bak
sudo mkdir -p /mnt/data
echo 'UUID=11111111-1111-1111-1111-111111111111 /mnt/data xfs defaults 0 0' | sudo tee -a /etc/fstab
sudo systemctl reboot
```

Saat emergency mode meminta password root, masuk lalu perbaiki:

```bash
mount -o remount,rw /
sed -i '/^UUID=11111111-1111-1111-1111-111111111111 /d' /etc/fstab
systemctl daemon-reload
mount -a
reboot
```

Setelah boot normal, `sudo mount -a` harus selesai tanpa error dan `/mnt/data` tidak terpasang.

## Kriteria verifikasi

- `systemctl get-default` menampilkan `multi-user.target`.
- `ls -l /etc/systemd/system/default.target` menunjuk ke target tersebut.
- `cat /proc/cmdline` tidak memuat `lab.boot=1` setelah reboot terakhir.
- Login root dengan password baru berhasil, `getenforce` menampilkan `Enforcing`, dan `ls -Z /etc/shadow` menunjukkan `shadow_t`.
- File `/.autorelabel` sudah tidak ada.
- `/etc/fstab` tidak memuat UUID `11111111-1111-1111-1111-111111111111`, `sudo mount -a` berhasil, dan `systemctl --failed` bersih.

## Pembersihan dan pemulihan

Pulihkan fstab asli, hapus direktori uji, dan kembalikan password root ke password standar lab:

```bash
sudo cp -a /root/fstab.bak /etc/fstab
sudo rm -f /root/fstab.bak
sudo rmdir /mnt/data
sudo systemctl daemon-reload
sudo mount -a
sudo passwd root
sudo systemctl reboot
```

Pastikan parameter `lab.boot=1` sudah dihapus dengan `sudo grubby --info=ALL`. Jika ada yang tidak sesuai, kembalikan snapshot `sebelum-lab-boot`.

Pelajaran terkait: [Mereset Password Root](/system-administration/199-mereset-password-root), [Memperbaiki Masalah Filesystem saat Boot](/system-administration/201-memperbaiki-masalah-filesystem-saat-boot), dan [Memilih Target Boot](/system-administration/197-memilih-target-boot).
