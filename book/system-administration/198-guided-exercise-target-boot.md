# Guided Exercise: Target Boot

Latihan ini melatih dua cara mengubah target: lewat `systemctl` untuk sistem yang sedang berjalan dan boot berikutnya, serta lewat menu GRUB untuk satu boot saja. Anda akan berpindah ke `multi-user.target`, mengubah target default, reboot untuk membuktikannya, lalu boot ke `rescue.target` dari bootloader sebelum kembali ke keadaan semula.

## Tujuan dan persiapan

Pada akhir latihan Anda mampu:

- menentukan target default dan mengubahnya dengan `set-default`;
- berpindah target saat berjalan dengan `isolate`;
- memilih target lain dari GRUB untuk satu boot;
- menjelaskan mengapa isolasi target dari SSH berisiko.

Siapkan VM RHEL 9 dengan snapshot, akses konsol hypervisor atau `virsh console`, dan password root yang diketahui. Jangan menjalankan `isolate rescue.target` dari sesi SSH karena layanan jaringan akan dihentikan. Catat target awal sebelum mengubah apa pun.

## Langkah 1: Catat kondisi awal

```bash
systemctl get-default
systemctl list-units --type=target --state=active
ls -l /etc/systemd/system/default.target
uname -r
cat /proc/cmdline
```

Perhatikan target default dan parameter kernel yang sedang dipakai. Di workstation grafis, `get-default` biasanya menampilkan `graphical.target`.

## Langkah 2: Periksa konfigurasi boot tersimpan

Pada RHEL 9, entri boot berada di `/boot/loader/entries/`. Bandingkan isinya dengan parameter aktif:

```bash
ls -l /boot/loader/entries/
sudo grubby --default-kernel
sudo grubby --info=ALL
```

Cocokkan baris `args=` pada keluaran `grubby --info=ALL` dengan isi `/proc/cmdline`. Jangan mengedit berkas di `/boot/loader/entries/` atau `/boot/grub2/grub.cfg` secara manual pada latihan ini.

## Langkah 3: Berpindah ke multi-user tanpa reboot

Dari konsol atau terminal, isolasi sistem ke target teks:

```bash
sudo systemctl isolate multi-user.target
systemctl list-units --type=target --state=active
```

Layanan yang tidak dibutuhkan `multi-user.target` berhenti, termasuk display manager bila sistem awalnya grafis. Login lagi sebagai root di konsol teks untuk melanjutkan. Perubahan ini tidak menyentuh target default.

## Langkah 4: Ubah default, reboot, lalu kembalikan

Jadikan `multi-user.target` sebagai default, reboot, dan perhatikan bahwa prompt yang muncul adalah konsol teks, bukan layar login grafis:

```bash
sudo systemctl set-default multi-user.target
systemctl get-default
sudo systemctl reboot
```

Setelah boot, login sebagai root dan periksa `systemctl get-default`. Lalu kembalikan default ke `graphical.target`:

```bash
sudo systemctl set-default graphical.target
systemctl get-default
ls -l /etc/systemd/system/default.target
```

Tautan `/etc/systemd/system/default.target` sekarang menunjuk ke `/usr/lib/systemd/system/graphical.target`.

## Langkah 5: Isolasi ke rescue dari konsol

Dari konsol VM, jalankan:

```bash
sudo systemctl isolate rescue.target
```

Tunggu prompt `Give root password for maintenance (or press Control-D to continue)`, lalu masukkan password root. Periksa target aktif dan keadaan filesystem root:

```bash
systemctl list-units --type=target --state=active
findmnt /
mount | grep ' on / '
```

Root filesystem harus terpasang read-write. Kembali ke mode normal dari konsol:

```bash
sudo systemctl isolate multi-user.target
systemctl get-default
systemctl is-active sshd
```

Target default tetap `graphical.target`, karena `isolate` tidak mengubahnya.

## Langkah 6: Boot ke rescue dari GRUB

Reboot sekali lagi, lalu dari menu GRUB lakukan:

1. Tekan sembarang tombol untuk menghentikan hitung mundur, kecuali `Enter` karena itu akan memulai boot normal.
2. Arahkan kursor ke entri kernel yang akan dipakai.
3. Tekan `e` untuk menyunting entri.
4. Pindah ke baris yang diawali `linux`, lalu tekan `End` untuk ke akhir baris.
5. Tambahkan `systemd.unit=rescue.target`. Bila teks sulit dibaca, tambahkan pula `video=640x480` atau `vga=ask`.
6. Tekan `Ctrl+x` untuk boot dengan konfigurasi itu.
7. Jika perlu, tekan `Enter` untuk mendapatkan prompt bersih, lalu masukkan password root pada prompt maintenance.

Verifikasi bahwa root terpasang `rw`, lalu tekan `Ctrl+d` untuk melanjutkan proses boot. Sistem akan masuk ke login grafis sesuai target default.

Contoh keluaran `mount` yang relevan (nilai dapat berbeda):

```text
/dev/vda4 on / type xfs (rw,relatime,seclabel,attr2,inode64,logbufs=8,logbsize=32k,noquota)
```

## Kriteria verifikasi

- `systemctl get-default` kembali ke `graphical.target` dan tautan `default.target` sesuai.
- Setelah reboot dengan default `multi-user.target`, sistem menampilkan login teks.
- Saat berada di rescue, `findmnt /` menunjukkan root terpasang read-write.
- `Ctrl+d` dari rescue melanjutkan boot ke target default.
- `cat /proc/cmdline` kembali sama dengan catatan awal, tanpa parameter `systemd.unit=`.
- Anda dapat menjelaskan bahwa `set-default` berlaku pada boot berikutnya, `isolate` berlaku saat itu juga, dan parameter GRUB hanya untuk satu boot.

> [!WARNING]
> Jika sesi SSH terputus setelah `isolate rescue.target`, itu normal. Lanjutkan melalui konsol VM. Jika lupa mengembalikan target default, jalankan `sudo systemctl set-default graphical.target` dari sesi rescue atau setelah boot normal.

## Pembersihan dan pemulihan

Pastikan target default kembali ke nilai awal, jalankan `sudo systemctl isolate graphical.target` bila sistem masih di mode teks, lalu reboot sekali untuk memastikan sistem masuk normal tanpa intervensi. Bila ada langkah yang salah, kembalikan snapshot.

Pelajaran terkait: [Memilih Target Boot](/system-administration/197-memilih-target-boot), [Mereset Password Root](/system-administration/199-mereset-password-root), dan [Lab: Mengontrol Proses Boot](/system-administration/203-lab-mengontrol-proses-boot).
