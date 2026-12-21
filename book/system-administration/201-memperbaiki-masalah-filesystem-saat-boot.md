# Memperbaiki Masalah Filesystem saat Boot

Boot yang berhenti di shell darurat atau kernel panic sering disebabkan filesystem: entri `/etc/fstab` menunjuk perangkat yang salah, filesystem rusak, atau root filesystem tidak dapat ditemukan. Pelajaran ini membahas cara masuk ke shell perbaikan, memperbaiki entri fstab, dan menjalankan alat perbaikan filesystem dengan aman.

## Mengenali gejala dan masuk ke emergency shell

Jika entri fstab gagal dipasang, systemd dapat menghentikan boot di `emergency.target`. Layar biasanya menampilkan pesan kegagalan mount dan meminta password root untuk masuk ke shell darurat. Jika root filesystem sendiri rusak atau tidak ditemukan, boot dapat berhenti lebih awal dengan kernel panic atau pesan bahwa perangkat root tidak ditemukan.

Untuk masuk manual ke emergency dari menu GRUB, tekan `e`, tambahkan parameter berikut di akhir baris `linux`, lalu tekan `Ctrl+x`:

```text
systemd.unit=emergency.target
```

Pada emergency target, root filesystem terpasang read-only dan filesystem lain belum dipasang. Remount root agar dapat diperbaiki:

```bash
mount -o remount,rw /
```

Periksa kegagalan yang tercatat:

```bash
journalctl -xb -p err
systemctl --failed
cat /etc/fstab
lsblk -f
blkid
```

`journalctl -xb` menampilkan log boot saat ini, termasuk unit mount yang gagal. `lsblk -f` dan `blkid` menunjukkan UUID serta filesystem yang benar-benar ada.

## Memperbaiki entri /etc/fstab

Kesalahan fstab paling umum adalah UUID yang salah, nama perangkat yang berubah, atau opsi mount yang tidak valid. Bandingkan setiap baris dengan keluaran `blkid`, lalu perbaiki atau komentari entri yang bermasalah:

```text
# UUID=00000000-0000-0000-0000-000000000000 /mnt/data xfs defaults 0 0
```

Setelah perubahan, muat ulang konfigurasi systemd dan uji:

```bash
systemctl daemon-reload
mount -a
```

Jika `mount -a` selesai tanpa error, reboot. Untuk filesystem non-esensial yang boleh gagal dipasang, opsi `nofail` mencegah boot berhenti; namun jangan memakai `nofail` untuk menyembunyikan UUID yang salah pada filesystem penting.

## Memperbaiki filesystem yang rusak

Alat perbaikan hanya boleh dijalankan pada filesystem yang tidak terpasang. Untuk XFS, RHEL 9 tidak menjalankan `fsck` saat boot; pemulihan dilakukan manual dengan `xfs_repair`. Lepas mount perangkat terlebih dahulu, lalu lakukan pemeriksaan read-only:

```bash
sudo umount /dev/vdb1
sudo xfs_repair -n /dev/vdb1
```

`xfs_repair -n` tidak mengubah data, tetapi tetap memerlukan filesystem yang tidak terpasang. Jika pemeriksaan menunjukkan kerusakan, jalankan perbaikan pada filesystem yang sama:

```bash
sudo xfs_repair /dev/vdb1
```

Untuk filesystem ext4, gunakan `e2fsck -f` pada perangkat yang sudah di-unmount. Jika root filesystem yang rusak tidak dapat di-unmount dari sistem yang berjalan, boot dari media instalasi RHEL 9 dan pilih lingkungan rescue, lalu jalankan `xfs_repair` atau `e2fsck` pada perangkat root.

> [!CAUTION]
> Jangan menjalankan `xfs_repair`, `e2fsck -f`, atau alat perbaikan lain pada filesystem yang masih terpasang. Untuk XFS, opsi `-L` (force log zeroing) hanya dipakai sebagai upaya terakhir setelah `xfs_repair` gagal karena log kotor, dan dapat menghilangkan transaksi yang belum selesai. Selalu siapkan cadangan atau snapshot.

## Root filesystem tidak ditemukan

Jika kernel panic terjadi setelah perubahan driver, konfigurasi LUKS, atau paket kernel, initramfs mungkin tidak memuat modul yang dibutuhkan untuk menemukan root filesystem. Dari sistem yang dapat boot, regenerasi initramfs:

```bash
ls -lh /boot/initramfs-$(uname -r).img
sudo dracut -f --kver $(uname -r)
lsinitrd /boot/initramfs-$(uname -r).img | head -n 20
```

Jika UUID root di `/etc/fstab` atau parameter `rd.lvm.lv` berubah, perbaiki nilainya dengan `grubby` atau di menu GRUB. Periksa parameter aktif dan entri boot:

```bash
cat /proc/cmdline
sudo grubby --info=ALL
```

Jangan menimpa `/boot/efi/EFI/redhat/grub.cfg` secara langsung; regenerasi konfigurasi GRUB di RHEL 9 ditulis ke `/boot/grub2/grub.cfg` dengan `sudo grub2-mkconfig -o /boot/grub2/grub.cfg`.

> [!WARNING]
> Perubahan pada initramfs, parameter kernel, atau fstab dapat membuat server gagal boot. Uji di VM dengan snapshot, simpan cadangan file, dan pastikan akses konsol tersedia sebelum reboot.

## Checklist

- [ ] Gejala boot dan unit yang gagal dibaca dari `journalctl -xb` serta `systemctl --failed`.
- [ ] Emergency shell dipakai dengan root di-remount read-write sebelum mengedit fstab.
- [ ] Entri fstab dicocokkan dengan `blkid` dan diuji dengan `mount -a`.
- [ ] Perbaikan XFS atau ext4 hanya dilakukan pada filesystem yang tidak terpasang.
- [ ] Cadangan atau snapshot tersedia sebelum perbaikan filesystem dan regenerasi initramfs.

Pelajaran terkait: [Guided Exercise: Perbaikan Filesystem saat Boot](/system-administration/202-guided-exercise-perbaikan-filesystem-saat-boot), [Mereset Password Root](/system-administration/199-mereset-password-root), dan [Lab: Mengontrol Proses Boot](/system-administration/203-lab-mengontrol-proses-boot).
