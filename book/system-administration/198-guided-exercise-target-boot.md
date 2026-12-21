# Guided Exercise: Target Boot

Latihan ini mengubah target default untuk sementara, berpindah ke `rescue.target` dari konsol VM, lalu mengembalikan sistem ke `multi-user.target`. Anda juga membaca konfigurasi boot yang tersimpan di GRUB dan BLS.

## Tujuan dan persiapan

Siapkan VM RHEL 9 dengan snapshot, akses konsol (misalnya `virsh console` atau konsol hypervisor), dan password root yang diketahui. Jangan menjalankan `isolate rescue.target` dari sesi SSH karena jaringan akan berhenti. Pastikan Anda dapat login sebagai root di konsol.

## Langkah 1: Catat kondisi awal

Jalankan perintah berikut dan simpan hasilnya:

```bash
systemctl get-default
systemctl list-units --type=target --state=active
ls -l /etc/systemd/system/default.target
uname -r
cat /proc/cmdline
```

Perhatikan target default dan parameter kernel yang sedang dipakai.

## Langkah 2: Periksa konfigurasi boot tersimpan

Pada RHEL 9, entri boot berada di `/boot/loader/entries/`. Bandingkan isinya dengan parameter aktif:

```bash
ls -l /boot/loader/entries/
sudo grubby --default-kernel
sudo grubby --info=ALL
```

Cocokkan baris `args=` pada keluaran `grubby --info=ALL` dengan isi `/proc/cmdline`. Jangan mengedit file di `/boot/loader/entries/` atau `/boot/grub2/grub.cfg` secara manual pada latihan ini.

## Langkah 3: Ubah target default sementara

Ubah target default menjadi `rescue.target` dan periksa symlink:

```bash
sudo systemctl set-default rescue.target
systemctl get-default
ls -l /etc/systemd/system/default.target
```

Perubahan ini belum menghentikan layanan yang berjalan.

## Langkah 4: Isolasi ke rescue dan kembali normal

Dari konsol VM, jalankan:

```bash
sudo systemctl isolate rescue.target
```

Tunggu prompt login rescue, lalu masuk sebagai root. Periksa target aktif dan status filesystem root:

```bash
systemctl list-units --type=target --state=active
findmnt /
```

Root filesystem harus terpasang read-write. Kembali ke mode normal dari konsol:

```bash
sudo systemctl isolate multi-user.target
```

Setelah layanan kembali, pulihkan target default dan verifikasi:

```bash
sudo systemctl set-default multi-user.target
systemctl get-default
systemctl is-active sshd
```

## Kriteria verifikasi

- `systemctl get-default` menampilkan `multi-user.target`.
- `ls -l /etc/systemd/system/default.target` menunjuk ke `/usr/lib/systemd/system/multi-user.target`.
- Saat berada di rescue, `findmnt /` menunjukkan root terpasang read-write.
- Setelah `isolate multi-user.target`, `sshd` aktif dan login normal kembali.
- `cat /proc/cmdline` sama dengan catatan awal, tanpa parameter tambahan.
- Anda dapat menjelaskan bahwa `set-default` berlaku pada boot berikutnya, sedangkan `isolate` berlaku saat itu juga.

> [!WARNING]
> Jika sesi SSH terputus setelah `isolate rescue.target`, itu normal. Lanjutkan melalui konsol VM. Jika lupa mengembalikan target default, jalankan `sudo systemctl set-default multi-user.target` dari sesi rescue atau setelah boot normal.

## Pembersihan dan pemulihan

Tidak ada perubahan permanen yang disengaja setelah Langkah 4. Pastikan target default kembali `multi-user.target`, jalankan `systemctl isolate multi-user.target` bila sistem masih berada di rescue, lalu reboot sekali untuk memastikan sistem masuk normal tanpa intervensi. Jika ada langkah yang salah, kembalikan snapshot.

Pelajaran terkait: [Memilih Target Boot](/system-administration/197-memilih-target-boot), [Mereset Password Root](/system-administration/199-mereset-password-root), dan [Lab: Mengontrol Proses Boot](/system-administration/203-lab-mengontrol-proses-boot).
