# Mengelola Parameter Kernel dan Initramfs

Kernel dan initramfs adalah dua bagian yang harus cocok. Parameter kernel menentukan cara kernel menemukan root filesystem dan berperilaku saat boot, sedangkan initramfs menyediakan modul dan skrip yang dibutuhkan sebelum filesystem asli bisa dipasang. Pelajaran ini membahas cara mengubah parameter secara permanen dan kapan initramfs perlu dibuat ulang.

## Melihat parameter kernel aktif

Mulai dengan melihat kernel yang berjalan dan argumen yang benar-benar dipakai:

```bash
uname -r
cat /proc/cmdline
sudo grubby --default-kernel
sudo grubby --info=ALL
ls /boot/loader/entries/
```

`/proc/cmdline` adalah sumber kebenaran untuk boot saat ini. RHEL 9 umumnya memakai BLS, sehingga entri boot tersimpan di `/boot/loader/entries/`. Jangan mengedit `/boot/grub2/grub.cfg` atau `/boot/efi/EFI/redhat/grub.cfg` secara langsung untuk menambah parameter. Perubahan sementara cukup dilakukan di menu GRUB dengan tombol `e`, sedangkan perubahan permanen memakai `grubby`.

## Menambah dan menghapus argumen dengan grubby

`grubby` memperbarui semua entri kernel atau satu entri tertentu. Contoh menambahkan console serial untuk lab dan menghapus argumen yang tidak diinginkan:

```bash
sudo grubby --update-kernel=ALL --args="console=ttyS0,115200n8"
sudo grubby --update-kernel=ALL --remove-args="quiet"
sudo grubby --info=ALL
```

Untuk mengubah hanya kernel yang sedang berjalan, ganti `ALL` dengan `--update-kernel=/boot/vmlinuz-$(uname -r)`. Setelah reboot, verifikasi ulang dengan `cat /proc/cmdline`. Jika mengubah `/etc/default/grub` atau file di `/etc/grub.d/`, regenerasi konfigurasi dengan path yang sesuai mode firmware: `/boot/grub2/grub.cfg` untuk BIOS atau `/boot/efi/EFI/redhat/grub.cfg` untuk UEFI. Simpan cadangan file lama sebelum menimpa.

## Kapan initramfs perlu dibuat ulang

Kernel package biasanya memicu pembuatan initramfs otomatis. Pembuatan manual diperlukan setelah menambah driver storage atau jaringan yang dibutuhkan sebelum root terpasang, mengubah konfigurasi LUKS, multipath, atau `dracut.conf.d`. Periksa ruang `/boot` lebih dulu:

```bash
df -h /boot
ls -lh /boot/initramfs-$(uname -r).img
```

Buat cadangan image lama, lalu regenerasi:

```bash
sudo cp --preserve=all /boot/initramfs-$(uname -r).img /root/initramfs-backup.img
sudo dracut -f --kver $(uname -r)
lsinitrd /boot/initramfs-$(uname -r).img | head -n 20
```

Untuk semua kernel terpasang, gunakan `sudo dracut -f --regenerate-all`. Jika ada modul khusus, tambahkan lewat file drop-in, bukan langsung di command line:

```ini
add_drivers+=" megaraid_sas "
```

Setelah itu jalankan `dracut -f` dan pastikan modul muncul di `lsinitrd`. Hindari memasukkan banyak modul yang tidak perlu agar image tetap kecil dan boot cepat.

## Verifikasi dan rencana pemulihan

Sebelum reboot, periksa `grubby --info=DEFAULT` dan pastikan argumen baru masuk ke entri yang benar. Setelah reboot, cocokkan `/proc/cmdline`, periksa `journalctl -k -b` untuk modul yang gagal dimuat, dan lihat `lsinitrd` bila ragu. Perubahan boot sebaiknya diuji di VM dengan snapshot dan akses konsol. Jika server tidak bisa boot, gunakan menu GRUB untuk menghapus argumen baru secara sementara, masuk ke `rescue.target`, atau boot dari media instalasi. Untuk server remote, siapkan akses konsol atau IPMI sebelum mengubah parameter.

## Checklist

- [ ] `/proc/cmdline` dan `grubby --info=ALL` sudah dibandingkan.
- [ ] Parameter permanen diubah dengan `grubby`, bukan edit `grub.cfg`.
- [ ] Cadangan initramfs dibuat sebelum regenerasi.
- [ ] `lsinitrd` memastikan modul yang dibutuhkan ada.
- [ ] Akses konsol dan snapshot tersedia sebelum reboot.
