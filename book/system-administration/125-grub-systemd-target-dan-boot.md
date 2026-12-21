# GRUB2, Target, dan Alur Boot

Server yang tidak mau menyala sering membuat panik, padahal sebagian besar masalah boot bisa dijelaskan dengan mengikuti urutan tahapannya. Pelajaran ini membedah perjalanan RHEL 9 dari tombol daya sampai layar login, lalu menunjukkan cara memilih target systemd dan mematikan sistem dengan rapi.

## Urutan boot dari firmware ke systemd

Proses boot RHEL 9 melewati empat tahap yang jelas. Pertama, firmware BIOS atau UEFI menjalankan Power-On Self-Test, lalu mencari bootloader di disk. Kedua, GRUB2 memuat kernel dan initramfs. Pada sistem UEFI, konfigurasi GRUB2 dibaca dari `/boot/efi/EFI/redhat/grub.cfg`; pada BIOS dari `/boot/grub2/grub.cfg`. Ketiga, kernel menjalankan initramfs, yaitu image kecil berisi modul dan skrip yang tugasnya menemukan serta memasang filesystem root. Setelah root terpasang, kendali berpindah ke systemd. Keempat, systemd menyalakan unit sesuai target default: mounting filesystem, layanan, dan layar login.

Initramfs dibuat ulang secara otomatis saat paket kernel atau driver storage berubah. Jika Anda mengubah driver atau enkripsi secara manual, paksa pembaruan untuk kernel yang sedang berjalan:

```bash
sudo dracut -f
```

Perintah ini menulis ulang initramfs. Tanpa itu, kernel baru bisa gagal menemukan root filesystem saat boot berikutnya.

## Target systemd dan cara memilihnya

Target adalah unit systemd yang mengelompokkan unit lain. Beberapa target yang perlu dikenal:

- `multi-user.target`: sistem penuh tanpa grafis, cocok untuk server.
- `graphical.target`: sistem lengkap dengan display manager.
- `rescue.target`: sistem dasar dengan root read-write dan layanan awal, untuk perbaikan.
- `emergency.target`: lebih minimal lagi, root read-only dan shell darurat.
- `reboot.target` dan `poweroff.target`: tujuan saat sistem dimatikan.

Lihat target aktif dan target default:

```bash
systemctl list-units --type=target
systemctl get-default
```

Pada server, default umumnya `multi-user.target`. Ubah default dengan:

```bash
sudo systemctl set-default multi-user.target
```

Perintah ini mengganti symlink `/etc/systemd/system/default.target`. Perubahan berlaku pada boot berikutnya, bukan pada sesi sekarang.

## Berpindah target saat sistem berjalan

Untuk menguji target tanpa reboot, gunakan `isolate`:

```bash
sudo systemctl isolate multi-user.target
```

`isolate` menghentikan semua unit yang tidak termasuk target tujuan. Artinya, layanan jaringan dan aplikasi yang tidak berada di target tersebut bisa berhenti seketika. Di server produksi, lakukan ini hanya pada jendela pemeliharaan dan pastikan Anda punya akses konsol. Untuk sekadar memeriksa target mana yang aktif saat ini, cukup jalankan `systemctl get-default` atau lihat symlink-nya dengan `ls -l /etc/systemd/system/default.target`.

## Mematikan dan me-reboot dengan aman

Gunakan perintah yang meminta systemd menghentikan layanan secara rapi:

```bash
sudo systemctl reboot
sudo systemctl poweroff
sudo shutdown -r now
sudo shutdown -h +10 "Server dimatikan dalam 10 menit"
sudo shutdown -c
```

Penjadwalan dengan `+10` memberi pengguna lain waktu menyimpan pekerjaan, dan `shutdown -c` membatalkannya. Jangan gunakan `reboot -f` atau cabut daya kecuali benar-benar terpaksa: filesystem dan basis data bisa rusak. Sebelum mematikan, periksa apakah masih ada proses yang menulis data, misalnya dengan `who` dan `systemctl list-jobs`.

## Target darurat, rescue, dan checklist

Saat sistem gagal mencapai login, boot ke mode perbaikan. Pada menu GRUB, tekan `e`, cari baris yang diawali `linux`, tambahkan `systemd.unit=rescue.target` atau `systemd.unit=emergency.target` di akhir baris, lalu tekan `Ctrl+x`. Distingsi penting: rescue memasang root read-write dan menjalankan layanan dasar, sedangkan emergency memasang root read-only dengan shell paling minimal. Karena itu rescue lebih nyaman untuk memperbaiki konfigurasi, sementara emergency berguna saat filesystem bermasalah.

Checklist singkat:

- [ ] Target default server adalah `multi-user.target`.
- [ ] `dracut -f` dijalankan setelah perubahan driver atau enkripsi.
- [ ] `isolate` hanya dipakai dengan akses konsol dan jendela pemeliharaan.
- [ ] Shutdown dijadwalkan dengan `shutdown +10`, bukan dipaksa dengan `reboot -f`.
- [ ] Rescue dan emergency dipahami sebagai dua tingkat berbeda.
