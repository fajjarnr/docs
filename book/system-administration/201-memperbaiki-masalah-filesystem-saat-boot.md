# Memperbaiki Masalah Filesystem saat Boot

Saat boot, systemd memasang semua filesystem permanen yang tercantum di `/etc/fstab`. Kesalahan pada berkas itu atau filesystem yang rusak bisa menghentikan proses boot. Sistem lalu membuka shell darurat yang meminta password root. Pelajaran ini menunjukkan cara membaca kegagalan, memperbaiki entri fstab, dan menjalankan alat perbaikan filesystem dengan aman.

## Gejala yang muncul

Dua penyebab paling sering adalah filesystem rusak serta perangkat atau UUID yang tidak ada. Bila mount point-nya belum ada, RHEL 9 justru membuatnya otomatis saat boot, sehingga direktori yang hilang bukan alasan untuk menambah entri baru tanpa pemeriksaan.

Ketika sebuah perangkat tidak muncul, layar boot biasanya menunjukkan rangkaian pesan seperti berikut:

```text
[*     ] A start job is running for /dev/vda2 (27s / 1min 30s)
[ TIME ] Timed out waiting for device /dev/vda2.
[DEPEND] Dependency failed for /mnt/mountfolder
[DEPEND] Dependency failed for Local File Systems.
[  OK  ] Started Emergency Shell.
[  OK  ] Reached target Emergency Mode.
Give root password for maintenance
(or press Control-D to continue):
```

Pesan `Dependency failed for Local File Systems` muncul karena target yang lebih tinggi bergantung pada mount yang gagal. Menekan `Control-D` melanjutkan boot tanpa masuk ke shell perbaikan.

## Masuk ke emergency shell

Anda bisa menunggu sistem membuka shell darurat sendiri, atau memintanya lewat GRUB. Untuk cara manual, reboot, tekan `e` pada menu, tambahkan parameter berikut di akhir baris `linux`, lalu tekan `Ctrl+x`:

```text
systemd.unit=emergency.target
```

Bila teks sulit dibaca, tambahkan `video=640x480` atau `vga=ask` setelah parameter tersebut.

Di emergency target, root filesystem terpasang read-only dan filesystem lain belum dipasang. Periksa keadaan sebelum mengubah apa pun:

```bash
mount
mount -o remount,rw /
journalctl -xb -p err
systemctl --failed
cat /etc/fstab
lsblk -f
blkid
```

`journalctl -xb` menampilkan log boot berjalan ini, termasuk unit mount yang gagal. `lsblk -f` dan `blkid` menunjukkan UUID serta jenis filesystem yang benar-benar ada. Mount root dengan opsi `ro` harus di-remount menjadi `rw` sebelum `/etc/fstab` bisa disunting.

## Memperbaiki entri /etc/fstab

Kesalahan fstab yang umum mencakup UUID salah, nama perangkat yang berubah, opsi mount yang tidak valid, dan mount point yang tidak ada. Perintah `mount --all` mencoba semua entri yang belum terpasang, melewati yang sudah aktif, dan menampilkan error yang ditemukan:

```bash
mount --all
```

Contoh keluaran (nilai dapat berbeda):

```text
mount: /mnt/mountfolder: mount point does not exist.
```

Bila mount point memang sengaja dipakai, buat direktorinya lalu ulangi. Untuk UUID yang salah, bandingkan baris fstab dengan `blkid`, lalu perbaiki atau beri tanda komentar:

```text
# UUID=00000000-0000-0000-0000-000000000000 /mnt/data xfs defaults 0 0
```

Setelah itu beri tahu systemd bahwa fstab berubah, lalu coba lagi:

```bash
systemctl daemon-reload
mount --all
```

Systemd mengubah tiap entri fstab menjadi unit bertipe `.mount` lalu menjalankannya sebagai layanan. `daemon-reload` menyusun ulang dan memuat ulang semua konfigurasi unit, sehingga perubahan fstab dikenali. Bila `mount --all` selesai tanpa error, reboot untuk membuktikan boot normal.

Opsi `nofail` membuat sistem tetap boot meski mount gagal. Opsi ini berguna untuk filesystem non-esensial, tetapi jangan dipakai pada filesystem produksi yang wajib terpasang. Aplikasi bisa berjalan tanpa data yang diharapkan, dan akibatnya bisa parah.

## Memperbaiki filesystem yang rusak

Alat perbaikan hanya boleh dijalankan pada filesystem yang tidak terpasang. RHEL 9 tidak menjalankan `fsck` untuk XFS saat boot; pemulihannya dilakukan manual dengan `xfs_repair`. Lepas mount lebih dulu, lalu lakukan pemeriksaan read-only:

```bash
sudo umount /dev/vdb1
sudo xfs_repair -n /dev/vdb1
```

`xfs_repair -n` tidak mengubah data, tetapi tetap memerlukan filesystem yang tidak terpasang. Bila pemeriksaan menunjukkan kerusakan, jalankan perbaikan pada perangkat yang sama:

```bash
sudo xfs_repair /dev/vdb1
```

Untuk ext4, gunakan `e2fsck -f` pada perangkat yang sudah dilepas. Bila root filesystem rusak dan tidak bisa dilepas dari sistem yang berjalan, boot dari media instalasi RHEL 9, pilih lingkungan rescue, lalu jalankan `xfs_repair` atau `e2fsck` terhadap perangkat root.

> [!CAUTION]
> Jangan menjalankan `xfs_repair`, `e2fsck -f`, atau alat perbaikan lain pada filesystem yang masih terpasang. Untuk XFS, opsi `-L` (force log zeroing) hanya upaya terakhir setelah `xfs_repair` gagal karena log kotor, dan bisa menghilangkan transaksi yang belum selesai. Siapkan cadangan atau snapshot.

## Root filesystem tidak ditemukan

Kernel panic setelah perubahan driver, konfigurasi LUKS, atau paket kernel bisa berarti initramfs tidak memuat modul yang dibutuhkan untuk menemukan root. Dari sistem yang masih bisa boot, regenerasi initramfs:

```bash
ls -lh /boot/initramfs-$(uname -r).img
sudo dracut -f --kver $(uname -r)
lsinitrd /boot/initramfs-$(uname -r).img | head -n 20
```

Bila UUID root di `/etc/fstab` atau parameter `rd.lvm.lv` berubah, perbaiki nilainya dengan `grubby` atau dari menu GRUB. Periksa parameter aktif dan entri boot:

```bash
cat /proc/cmdline
sudo grubby --info=ALL
```

Jangan menimpa `/boot/efi/EFI/redhat/grub.cfg` secara langsung. Konfigurasi GRUB di RHEL 9 dibuat ulang lewat `sudo grub2-mkconfig -o /boot/grub2/grub.cfg` untuk sistem BIOS.

> [!WARNING]
> Perubahan pada initramfs, parameter kernel, atau fstab bisa membuat server gagal boot. Uji di VM bersnapshot, simpan cadangan berkas, dan pastikan akses konsol tersedia sebelum reboot.

## Checklist

- [ ] Gejala boot dan unit yang gagal dibaca dari `journalctl -xb` serta `systemctl --failed`.
- [ ] Emergency shell dipakai dengan root di-remount read-write sebelum menyunting fstab.
- [ ] `mount --all` dipakai untuk menemukan error entri, termasuk mount point yang tidak ada.
- [ ] Entri fstab dicocokkan dengan `blkid` dan diuji dengan `mount --all` setelah `daemon-reload`.
- [ ] Perbaikan XFS atau ext4 hanya dilakukan pada filesystem yang tidak terpasang.
- [ ] `nofail` tidak dipakai untuk filesystem produksi yang wajib tersedia.
- [ ] Cadangan atau snapshot tersedia sebelum perbaikan filesystem dan regenerasi initramfs.

## Referensi

Man page `systemd-fsck`(8), `systemd-fstab-generator`(8), dan `systemd.mount`(5).

Pelajaran terkait: [Guided Exercise: Perbaikan Filesystem saat Boot](/system-administration/202-guided-exercise-perbaikan-filesystem-saat-boot), [Mereset Password Root](/system-administration/199-mereset-password-root), dan [Lab: Mengontrol Proses Boot](/system-administration/203-lab-mengontrol-proses-boot).
