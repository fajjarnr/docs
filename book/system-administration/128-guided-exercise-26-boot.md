# Guided Exercise 26: Target dan Parameter Boot

Latihan ini membaca konfigurasi boot yang aktif, mengubah target default untuk sementara, lalu mengembalikannya. Semua pengujian dilakukan di VM lab dengan snapshot dan akses konsol.

## Tujuan

- Membaca target default dan target yang sedang aktif.
- Mengubah target default sementara dan membuktikan efeknya dengan `systemctl isolate`.
- Memeriksa konfigurasi GRUB/BLS dan parameter kernel aktif.
- Mengembalikan sistem ke target `multi-user.target`.

## Persiapan

Siapkan VM RHEL 9, snapshot bernama `sebelum-lab26`, dan akses konsol VM. Pastikan password root diketahui. `systemctl isolate rescue.target` akan menghentikan jaringan dan SSH, jadi jalankan dari konsol VM, bukan dari sesi SSH.

## Langkah

1. Catat kondisi awal:

```bash
systemctl get-default
systemctl list-units --type=target --state=active
uname -r
cat /proc/cmdline
ls -l /etc/systemd/system/default.target
```

Contoh output (nilai dapat berbeda):

```text
$ systemctl get-default
multi-user.target
$ systemctl list-units --type=target --state=active
UNIT               LOAD   ACTIVE SUB    DESCRIPTION
basic.target       loaded active active Basic System
multi-user.target  loaded active active Multi-User System
sockets.target     loaded active active Socket Units
$ ls -l /etc/systemd/system/default.target
lrwxrwxrwx. 1 root root 37 Dec 21 08:00 /etc/systemd/system/default.target -> /usr/lib/systemd/system/multi-user.target
```

2. Periksa konfigurasi boot yang tersimpan. Pada RHEL 9, entri BLS berada di `/boot/loader/entries/`:

```bash
ls -l /boot/loader/entries/
sudo cat /boot/loader/entries/*.conf
sudo grubby --default-kernel
sudo grubby --info=ALL
sudo grub2-editenv list
```

Cocokkan baris `options` pada entri dengan isi `/proc/cmdline`.

3. Ubah target default untuk sementara menjadi `rescue.target`:

```bash
sudo systemctl set-default rescue.target
systemctl get-default
ls -l /etc/systemd/system/default.target
```

Perhatikan bahwa symlink mengarah ke `rescue.target`. Perubahan ini belum menghentikan layanan yang sedang berjalan.

4. Dari konsol VM, isolasi sistem ke target rescue:

```bash
sudo systemctl isolate rescue.target
```

> [!WARNING]
> `systemctl isolate rescue.target` menghentikan jaringan dan SSH. Jalankan hanya dari konsol VM, bukan sesi SSH, dan pastikan snapshot tersedia sebelum bereksperimen dengan target.

Tunggu hingga muncul prompt login konsol, lalu masuk sebagai root. Periksa target yang aktif dan filesystem root:

```bash
systemctl list-units --type=target --state=active
findmnt /
```

5. Kembalikan sistem ke mode normal dari sesi konsol:

```bash
sudo systemctl isolate multi-user.target
```

Setelah layanan kembali, pulihkan target default:

```bash
sudo systemctl set-default multi-user.target
systemctl get-default
```

## Verifikasi

- `systemctl get-default` menampilkan `multi-user.target`.
- `ls -l /etc/systemd/system/default.target` kembali menunjuk ke target tersebut.
- `cat /proc/cmdline` sama dengan catatan awal, tanpa parameter baru.
- Setelah kembali ke `multi-user.target`, `systemctl is-active sshd` menunjukkan `active` dan Anda bisa login kembali.
- Anda dapat menjelaskan perbedaan `set-default` yang berlaku saat boot berikutnya dan `isolate` yang berlaku saat itu juga.

## Hint

Jika sesi SSH terputus setelah `isolate rescue.target`, itu normal; lanjutkan lewat konsol VM. Jika lupa mengembalikan target default, jalankan `sudo systemctl set-default multi-user.target` dari sesi rescue atau setelah boot. Jangan memakai `isolate` di server produksi tanpa akses konsol.

Pelajaran terkait: [GRUB2, Target, dan Alur Boot](/system-administration/125-grub-systemd-target-dan-boot), [Memulihkan Boot dan Root Password](/system-administration/126-memulihkan-boot-dan-root-password), dan [Lab 26: Simulasi Pemulihan Boot](/system-administration/129-lab-26-pemulihan-boot).
