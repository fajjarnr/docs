# Memilih Target Boot

Menyalakan komputer bukan proses sesaat. Firmware, bootloader, kernel, initramfs, dan systemd harus bekerja berurutan sampai muncul prompt login. Memahami urutan itu membantu ketika sistem berhenti di tengah jalan: Anda tahu lapisan mana yang bermasalah dan alat apa yang dipakai. Pelajaran ini memetakan proses boot, menjelaskan target systemd, serta membedakan perubahan permanen dan sementara.

## Alur boot pada x86_64

Pada sistem fisik, langkahnya sebagai berikut. Pada VM, sebagian tahap perangkat keras ditangani hypervisor secara perangkat lunak, tetapi alur keseluruhannya sama.

1. Mesin dinyalakan. Firmware UEFI atau BIOS menjalankan Power On Self Test (POST) dan mulai menginisialisasi perangkat keras. Konfigurasi firmware dibuka dengan kombinasi tombol tertentu, misalnya `F2`, pada awal boot.
2. Firmware mencari perangkat yang bisa di-boot, termasuk memeriksa atau menyiapkan Master Boot Record (MBR) pada disk.
3. Firmware membaca bootloader dari disk dan menyerahkan kendali. Di RHEL 9, bootloader-nya adalah GRand Unified Bootloader version 2 (GRUB2).
4. GRUB2 membaca konfigurasinya, menampilkan menu pilihan kernel, lalu memuat kernel dan initramfs ke memori.
5. Kernel menginisialisasi perangkat keras yang driver-nya tersedia di initramfs, lalu menjalankan `/sbin/init` sebagai PID 1. Di RHEL 9, `/sbin/init` adalah tautan ke unit systemd. Parameter kernel `init=` bisa mengubahnya.
6. systemd dari initramfs menjalankan unit untuk target `initrd.target`, termasuk memasang filesystem root ke `/sysroot` sesuai `/etc/fstab`.
7. Kernel memindahkan (pivot) root dari initramfs ke filesystem di `/sysroot`, lalu systemd menjalankan ulang dirinya dari salinan yang terpasang di disk.
8. systemd mencari target default, baik dari baris perintah kernel maupun konfigurasi sistem, lalu menyalakan dan menghentikan unit sampai keadaan yang diinginkan tercapai.

Alur boot dapat diringkas menjadi dua jalur firmware yang bertemu di GRUB2 sebelum kernel mengambil alih:

```mermaid
flowchart LR
  HW["Perangkat keras"] --> POST["POST dan inisialisasi perangkat"]
  POST --> FW{"Firmware"}
  FW -->|"BIOS"| MBR["BIOS membaca MBR"]
  FW -->|"UEFI"| ESP["UEFI membaca partisi EFI"]
  MBR --> GRUB["GRUB2 menampilkan menu"]
  ESP --> GRUB
  GRUB --> K["Kernel dan initramfs"]
  K --> Initrd["systemd memasang root di /sysroot"]
  Initrd --> Pivot["pivot root"]
  Pivot --> Target["systemd mencari target default"]
  Target --> Login["Prompt login"]
```

## File konfigurasi di tiap tahap

GRUB2 memakai `/boot/grub2/grub.cfg` pada sistem BIOS dan `/boot/efi/EFI/redhat/grub.cfg` pada UEFI. File itu dihasilkan oleh `grub2-mkconfig` dari `/etc/grub.d/` dan `/etc/default/grub`.

Perhatikan bootloader UEFI. Perintah `grub2-install` dipakai untuk memasang GRUB2 pada disk sistem BIOS. Jangan menjalankannya langsung di sistem UEFI, karena akan menghasilkan `grubx64.efi` baru tanpa tanda tangan yang dibutuhkan Secure Boot. RHEL 9 menyediakan berkas `/boot/efi/EFI/redhat/grubx64.efi` yang sudah ditandatangani; salinan yang benar bisa dipulihkan dari paket `grub2-efi`.

Initramfs adalah arsip yang berisi modul kernel untuk perangkat keras yang dibutuhkan saat boot, skrip inisialisasi, dan sistem file root minimal yang memuat systemd. Isinya diatur lewat direktori `/etc/dracut.conf.d/` dan perintah `dracut`; untuk memeriksanya gunakan `lsinitrd`.

Pada RHEL 9, entri boot disimpan di `/boot/loader/entries/`. Setelah boot, `cat /proc/cmdline` menunjukkan parameter yang benar-benar dipakai kernel.

## Target yang sering dipakai

Target adalah kumpulan unit systemd yang harus dijalankan untuk mencapai suatu keadaan.

| Target | Fungsi |
| --- | --- |
| `graphical.target` | Mendukung banyak pengguna dengan login grafis dan teks. |
| `multi-user.target` | Mendukung banyak pengguna dengan login teks saja. |
| `rescue.target` | Sistem satu pengguna untuk perbaikan dengan layanan dasar. |
| `emergency.target` | Lingkungan paling minimal bila `rescue.target` gagal dijalankan. |

Sebuah target bisa menjadi bagian dari target lain. `graphical.target` memuat `multi-user.target`, yang bergantung pada `basic.target` dan seterusnya. Hubungan itu bisa dilihat dengan:

```bash
systemctl list-dependencies graphical.target | grep target
systemctl list-units --type=target --all
```

Perilaku tiap target juga terlihat dari berkas unitnya. Perintah `systemctl cat graphical.target` menunjukkan `Requires=multi-user.target`, `Wants=display-manager.service`, dan `AllowIsolate=yes`.

## Target default

Saat sistem mulai, systemd mengaktifkan `default.target`. Di `/etc/systemd/system/`, berkas ini biasanya berupa tautan simbolik ke `graphical.target` atau `multi-user.target`. Gunakan `get-default` dan `set-default` daripada mengedit tautan dengan tangan:

```bash
systemctl get-default
sudo systemctl set-default multi-user.target
systemctl get-default
ls -l /etc/systemd/system/default.target
```

Contoh keluaran (nilai dapat berbeda):

```text
$ systemctl get-default
multi-user.target
$ ls -l /etc/systemd/system/default.target
lrwxrwxrwx. 1 root root 41 Dec 21 08:00 /etc/systemd/system/default.target -> /usr/lib/systemd/system/multi-user.target
```

`set-default` hanya mengganti tautan untuk boot berikutnya. Layanan yang sedang berjalan tidak berubah sampai reboot.

## Berpindah target saat berjalan

`systemctl isolate` mengubah target pada boot saat ini tanpa reboot:

```bash
sudo systemctl isolate multi-user.target
```

Isolasi menghentikan semua layanan yang tidak dibutuhkan target tujuan beserta dependensinya, lalu menyalakan layanan yang belum aktif. Tidak semua target boleh di-isolasi: hanya yang memiliki `AllowIsolate=yes` di berkas unitnya. `graphical.target` boleh di-isolasi, `cryptsetup.target` tidak.

Perubahan ini tidak mengubah target default, jadi reboot berikutnya kembali ke target default.

> [!WARNING]
> `systemctl isolate rescue.target` atau `isolate multi-user.target` dari sesi SSH dapat menghentikan `sshd` dan memutus koneksi Anda. Jalankan dari konsol VM atau server, dan siapkan akses konsol sebelum menguji target berbeda.

## Boot ke target lain dari GRUB

Untuk boot satu kali ke target perbaikan:

1. Reboot sistem, lalu tekan sembarang tombol saat hitung mundur menu GRUB muncul, kecuali `Enter` yang akan memulai boot normal.
2. Arahkan kursor ke entri kernel yang akan dipakai.
3. Tekan `e` untuk menyunting entri.
4. Pindah ke baris yang diawali `linux`, yaitu baris perintah kernel.
5. Tambahkan di akhir baris, misalnya `systemd.unit=rescue.target` atau `systemd.unit=emergency.target`.
6. Tekan `Ctrl+x` untuk boot dengan perubahan itu.

Bila teks di konsol sulit dibaca, tambahkan `video=640x480` atau `vga=ask` pada baris `linux` setelah parameter target. Opsi pertama menghasilkan konsol sekitar 80 kolom; opsi kedua membiarkan Anda memilih resolusi saat boot.

Parameter ini hanya berlaku untuk boot tersebut dan tidak mengubah konfigurasi permanen. Di `emergency.target`, root filesystem terpasang read-only, sehingga untuk mengubah konfigurasi jalankan:

```bash
mount -o remount,rw /
```

Prosedur reset password root dan perbaikan filesystem memanfaatkan target serta parameter ini, keduanya dibahas di pelajaran berikutnya.

## Mematikan dan me-reboot dengan aman

Perintah berikut meminta systemd menghentikan layanan dengan rapi:

```bash
sudo systemctl poweroff
sudo systemctl reboot
sudo shutdown -r +10 "Server akan di-reboot dalam 10 menit"
sudo shutdown -c
```

`systemctl poweroff` menghentikan semua layanan, melepas filesystem, atau memasangnya kembali read-only bila tidak bisa dilepas, lalu mematikan mesin. `systemctl reboot` melakukan hal yang sama lalu menyalakan ulang. Bentuk pendek `poweroff` dan `reboot` adalah tautan simbolik ke perintah tersebut.

Ada juga `systemctl halt` dan `halt`. Keduanya menghentikan sistem sampai titik aman untuk dimatikan secara manual, tetapi tidak benar-benar memadamkan daya.

`shutdown -r +10` memberi pengguna waktu menyimpan pekerjaan, dan `shutdown -c` membatalkannya. Periksa `who` serta `systemctl list-jobs` sebelum mematikan server. Hindari `reboot -f` atau mencabut daya karena filesystem dan basis data dapat rusak.

## Checklist

- [ ] Tahapan boot dari firmware hingga systemd dipahami, termasuk peran initramfs dan `/sysroot`.
- [ ] Target default server dan workstation sesuai kebutuhan, dicek dengan `systemctl get-default`.
- [ ] Perbedaan `set-default` dan `isolate` dipahami, termasuk batasan `AllowIsolate`.
- [ ] `isolate` hanya dijalankan dengan akses konsol tersedia.
- [ ] Parameter `systemd.unit=` di GRUB hanya berlaku untuk satu boot.
- [ ] Reboot dan shutdown dijadwalkan dengan `shutdown` atau `systemctl`, bukan dipaksa.

## Referensi

Man page `bootup`(7), `dracut.bootup`(7), `lsinitrd`(1), `systemd.target`(5), `systemd.special`(7), `sulogin`(8), dan `systemctl`(1). Untuk GRUB2, lihat `info grub2`.

Pelajaran terkait: [Guided Exercise: Target Boot](/system-administration/198-guided-exercise-target-boot), [Mereset Password Root](/system-administration/199-mereset-password-root), dan [Memperbaiki Masalah Filesystem saat Boot](/system-administration/201-memperbaiki-masalah-filesystem-saat-boot).
