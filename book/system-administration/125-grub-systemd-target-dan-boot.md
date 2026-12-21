# GRUB2, Target, dan Alur Boot

Server yang tidak mau menyala sering membuat panik, padahal sebagian besar masalah boot bisa dijelaskan dengan mengikuti urutan tahapannya. Pelajaran ini membedah perjalanan RHEL 9 dari tombol daya sampai layar login, lalu menunjukkan cara memilih target systemd dan mematikan sistem dengan rapi.

## Urutan boot dari firmware ke systemd

Proses boot RHEL 9 melewati empat tahap yang jelas:

1. **Firmware:** BIOS atau UEFI menjalankan Power-On Self-Test, lalu mencari bootloader di disk. Pada UEFI, firmware membaca EFI System Partition dan menjalankan `shim` menuju GRUB2.
2. **GRUB2:** GRUB2 memuat kernel dan initramfs, termasuk parameter kernel dari entri BLS di `/boot/loader/entries/`. Di RHEL 9, konfigurasi utama GRUB2 berada di `/boot/grub2/grub.cfg` untuk BIOS maupun UEFI; pada UEFI, `/boot/efi/EFI/redhat/grub.cfg` hanya stub kecil yang mengarahkan ke file tersebut.
3. **Initramfs:** Kernel menjalankan initramfs, yaitu image kecil berisi modul dan skrip yang menemukan serta memasang filesystem root. Setelah root terpasang, initramfs melakukan `switch_root` dan kendali berpindah ke systemd.
4. **systemd:** systemd sebagai PID 1 menyalakan unit sesuai target default: mounting filesystem, layanan, dan layar login.

Diagram berikut merangkum alurnya:

```mermaid
flowchart TD
    A[Firmware BIOS atau UEFI] --> B[GRUB2 memuat kernel]
    B --> C[Kernel dan initramfs]
    C --> D[systemd]
    D --> E[default.target]
    E --> F[multi-user.target atau graphical.target]
```

Initramfs dibuat ulang secara otomatis saat paket kernel atau driver storage berubah. Jika Anda mengubah driver atau enkripsi secara manual, paksa pembaruan untuk kernel yang sedang berjalan:

```bash
sudo dracut -f
```

Perintah ini menulis ulang initramfs. Tanpa itu, kernel baru bisa gagal menemukan root filesystem saat boot berikutnya. Detail argumen kernel dan kapan initramfs harus diregenerasi dibahas di [Mengelola Parameter Kernel dan Initramfs](/system-administration/127-parameter-kernel-dan-initramfs).

## Target systemd dan cara memilihnya

Target adalah unit systemd yang mengelompokkan unit lain. Perbandingan target yang perlu dikenal:

| Target | Isi | Kapan dipakai |
| --- | --- | --- |
| `multi-user.target` | Sistem penuh tanpa grafis, layanan jaringan aktif | Server produksi |
| `graphical.target` | Sistem lengkap dengan display manager | Workstation atau server bergrafis |
| `rescue.target` | Root read-write dan layanan dasar | Memperbaiki konfigurasi |
| `emergency.target` | Root read-only dan shell minimal | Filesystem bermasalah |

Selain itu, `reboot.target` dan `poweroff.target` menjadi tujuan saat sistem dimatikan.

Lihat target aktif dan target default:

```bash
systemctl list-units --type=target
systemctl get-default
```

Contoh output (nilai dapat berbeda):

```text
$ systemctl get-default
multi-user.target
$ systemctl list-units --type=target
UNIT              LOAD   ACTIVE SUB    DESCRIPTION
basic.target      loaded active active Basic System
multi-user.target loaded active active Multi-User System
sockets.target    loaded active active Socket Units
timers.target     loaded active active Timer Units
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

> [!WARNING]
> `systemctl isolate` langsung menghentikan layanan yang tidak termasuk target tujuan, termasuk SSH dan aplikasi yang sedang melayani pengguna. Jalankan hanya dari konsol dengan jendela pemeliharaan, bukan dari sesi SSH server produksi.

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

## Target darurat dan rescue

Saat sistem gagal mencapai login, boot ke mode perbaikan. Pada menu GRUB, tekan `e`, cari baris yang diawali `linux`, tambahkan `systemd.unit=rescue.target` atau `systemd.unit=emergency.target` di akhir baris, lalu tekan `Ctrl+x`. Distingsi penting: rescue memasang root read-write dan menjalankan layanan dasar, sedangkan emergency memasang root read-only dengan shell paling minimal. Karena itu rescue lebih nyaman untuk memperbaiki konfigurasi, sementara emergency berguna saat filesystem bermasalah. Prosedur pemulihan password root dan operasi `rd.break` dibahas di [Memulihkan Boot dan Root Password](/system-administration/126-memulihkan-boot-dan-root-password).

## Checklist

- [ ] Target default server adalah `multi-user.target`.
- [ ] `dracut -f` dijalankan setelah perubahan driver atau enkripsi.
- [ ] `isolate` hanya dipakai dengan akses konsol dan jendela pemeliharaan.
- [ ] Shutdown dijadwalkan dengan `shutdown +10`, bukan dipaksa dengan `reboot -f`.
- [ ] Rescue dan emergency dipahami sebagai dua tingkat berbeda.

Pelajaran terkait: [Memulihkan Boot dan Root Password](/system-administration/126-memulihkan-boot-dan-root-password), [Mengelola Parameter Kernel dan Initramfs](/system-administration/127-parameter-kernel-dan-initramfs), dan [Lab 26: Simulasi Pemulihan Boot](/system-administration/129-lab-26-pemulihan-boot).
