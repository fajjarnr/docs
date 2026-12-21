# Memilih Target Boot

Saat RHEL 9 dinyalakan, firmware menjalankan bootloader, kernel memuat initramfs, lalu systemd mengambil alih sebagai PID 1. systemd tidak menjalankan semua layanan sekaligus; ia menuju target tertentu yang menentukan tingkat fungsi sistem. Pelajaran ini membahas target boot yang umum, cara mengganti target default, dan cara berpindah target untuk pemeliharaan.

## Alur boot hingga systemd

Firmware (BIOS atau UEFI) melakukan Power-On Self-Test dan menyerahkan kendali ke GRUB2. GRUB2 memuat kernel dan initramfs dengan parameter dari entri boot. Kernel menjalankan initramfs untuk menemukan dan memasang filesystem root, lalu melakukan `switch_root` ke systemd.

Di RHEL 9, entri boot disimpan di `/boot/loader/entries/`. Perubahan parameter sementara dilakukan dari menu GRUB dengan tombol `e`, sedangkan perubahan permanen memakai `grubby`. Setelah boot, `cat /proc/cmdline` menunjukkan parameter yang benar-benar dipakai.

## Mengenal target systemd

Target adalah unit systemd yang mengelompokkan unit lain. Target yang perlu dikenal:

- `multi-user.target`: sistem multiuser lengkap tanpa antarmuka grafis, dengan layanan jaringan aktif. Ini target umum untuk server.
- `graphical.target`: sistem lengkap dengan display manager dan login grafis.
- `rescue.target`: filesystem root read-write, filesystem lokal terpasang, layanan dasar berjalan, tetapi antarmuka jaringan tidak diaktifkan. Shell rescue meminta password root.
- `emergency.target`: lingkungan minimal dengan filesystem root read-only dan sangat sedikit layanan. Berguna saat filesystem bermasalah.
- `reboot.target` dan `poweroff.target`: target tujuan saat sistem di-reboot atau dimatikan.

Lihat target default dan target yang sedang aktif:

```bash
systemctl get-default
systemctl list-units --type=target --state=active
ls -l /etc/systemd/system/default.target
```

Contoh output (nilai dapat berbeda):

```text
$ systemctl get-default
multi-user.target
$ ls -l /etc/systemd/system/default.target
lrwxrwxrwx. 1 root root 41 Dec 21 08:00 /etc/systemd/system/default.target -> /usr/lib/systemd/system/multi-user.target
```

## Mengubah target default

Gunakan `systemctl set-default` untuk menentukan target yang dipakai pada boot berikutnya:

```bash
sudo systemctl set-default multi-user.target
systemctl get-default
```

Perintah ini mengganti symlink `/etc/systemd/system/default.target`. Pada sesi yang sedang berjalan tidak ada layanan yang dihentikan; perubahan baru berlaku setelah reboot. Untuk workstation yang membutuhkan login grafis, gunakan `graphical.target`.

## Berpindah target saat berjalan

`systemctl isolate` mengubah target pada boot saat ini tanpa reboot:

```bash
sudo systemctl isolate multi-user.target
```

Systemd menjalankan unit yang dibutuhkan target tujuan dan menghentikan unit yang tidak termasuk di dalamnya. Perubahan ini tidak mengubah target default, jadi reboot berikutnya kembali ke target default.

> [!WARNING]
> `systemctl isolate rescue.target` atau `isolate multi-user.target` dari sesi SSH dapat menghentikan `sshd` dan memutus koneksi Anda. Jalankan dari konsol VM atau server, dan siapkan akses konsol sebelum menguji target yang berbeda.

## Boot ke target darurat dari GRUB

Untuk boot satu kali ke target perbaikan, reboot, tekan `e` pada menu GRUB, cari baris yang diawali `linux`, lalu tambahkan parameter di akhir baris:

```text
systemd.unit=rescue.target
```

Tekan `Ctrl+x` untuk melanjutkan boot. Untuk lingkungan yang lebih minimal, gunakan `systemd.unit=emergency.target`. Parameter ini hanya berlaku untuk boot tersebut dan tidak mengubah konfigurasi permanen.

Pada `emergency.target`, root filesystem terpasang read-only. Untuk mengubah konfigurasi, remount menjadi read-write:

```bash
mount -o remount,rw /
```

Prosedur pemulihan password root dan perbaikan filesystem memanfaatkan target dan parameter ini; keduanya dibahas di pelajaran berikutnya.

## Mematikan dan me-reboot dengan aman

Gunakan perintah yang meminta systemd menghentikan layanan dengan rapi:

```bash
sudo systemctl reboot
sudo systemctl poweroff
sudo shutdown -r +10 "Server akan di-reboot dalam 10 menit"
sudo shutdown -c
```

`shutdown -r +10` memberi pengguna waktu menyimpan pekerjaan, dan `shutdown -c` membatalkannya. Periksa `who` serta `systemctl list-jobs` sebelum mematikan server. Hindari `reboot -f` atau mencabut daya karena filesystem dan basis data dapat rusak.

## Checklist

- [ ] Target default server adalah `multi-user.target` atau target lain yang disengaja.
- [ ] Perbedaan `set-default` dan `isolate` dipahami.
- [ ] `isolate` hanya dijalankan dengan akses konsol tersedia.
- [ ] Parameter `systemd.unit=` di GRUB hanya berlaku untuk satu boot.
- [ ] Reboot dan shutdown dijadwalkan dengan `shutdown`, bukan dipaksa.

Pelajaran terkait: [Guided Exercise: Target Boot](/system-administration/198-guided-exercise-target-boot), [Mereset Password Root](/system-administration/199-mereset-password-root), dan [Memperbaiki Masalah Filesystem saat Boot](/system-administration/201-memperbaiki-masalah-filesystem-saat-boot).
