# Guided Exercise: Reset Password Root

Latihan ini mensimulasikan password root yang terlupa pada VM lab. Anda akan menyunting entri rescue kernel di menu GRUB, menjeda boot dengan `rd.break`, mengganti password root, menandai relabel SELinux, lalu masuk dengan password baru.

## Tujuan dan persiapan

Pada akhir latihan Anda mampu:

- memilih entri rescue dan menambahkan `rd.break` untuk satu boot;
- menjeda initramfs sebelum systemd mengambil alih;
- mengganti password root lewat `chroot /sysroot`;
- menjelaskan mengapa `/.autorelabel` diperlukan.

Siapkan VM RHEL 9 dengan snapshot bernama `sebelum-reset-root`, akses konsol, dan password root baru khusus lab. Jangan mengerjakan latihan lewat SSH. Pastikan SELinux masih enforcing sebelum mulai:

```bash
getenforce
```

> [!CAUTION]
> Prosedur ini mengubah password root dan memicu relabel SELinux. Hanya lakukan di VM lab yang memiliki snapshot. Salah memilih entri kernel atau lupa `touch /.autorelabel` bisa membuat sistem gagal login setelah reboot.

## Langkah 1: Boot dari rescue kernel dengan rd.break

Reboot VM lewat konsol:

```bash
sudo systemctl reboot
```

Saat menu GRUB muncul, tekan sembarang tombol kecuali `Enter` untuk menghentikan hitung mundur. Lakukan hal berikut:

1. Pilih entri yang namanya memuat kata `rescue`.
2. Tekan `e` untuk menyunting entri itu di memori.
3. Pindah ke baris yang diawali `linux`.
4. Hapus semua opsi `console=` pada baris itu. Shell root dari `rd.break` memakai konsol terakhir yang tercantum, sehingga opsi yang tersisa bisa membuat prompt muncul di tempat yang salah.
5. Tekan `End`, lalu tambahkan spasi dan `rd.break`.
6. Bila teks sulit dibaca, tambahkan `video=640x480` atau `vga=ask` setelah `rd.break`.
7. Tekan `Ctrl+x` untuk boot dengan perubahan itu.
8. Tekan `Enter` ketika diminta melakukan perawatan.

Prompt `switch_root:/#` menandakan boot berhenti di initramfs, tepat sebelum sistem di disk mengambil alih.

## Langkah 2: Ganti password root

Jalankan perintah berikut berurutan di shell initramfs:

```bash
mount -o remount,rw /sysroot
chroot /sysroot
passwd root
touch /.autorelabel
exit
exit
```

Contoh keluaran (nilai dapat berbeda):

```text
switch_root:/# mount -o remount,rw /sysroot
switch_root:/# chroot /sysroot
sh-5.1# passwd root
Changing password for user root.
New password:
Retype new password:
passwd: all authentication tokens updated successfully.
sh-5.1# touch /.autorelabel
sh-5.1# exit
exit
```

`passwd` membuat ulang `/etc/shadow` tanpa konteks SELinux, sehingga `touch /.autorelabel` wajib dilakukan. `exit` pertama keluar dari chroot, `exit` kedua keluar dari shell debug. Sistem melanjutkan boot, menjalankan relabel yang bisa memakan waktu beberapa menit, lalu reboot otomatis. Jangan mematikan VM selama proses ini.

## Langkah 3: Verifikasi login dan SELinux

Setelah layar login muncul, masuk sebagai root dengan password baru:

```bash
whoami
getenforce
ls -Z /etc/shadow
test -e /.autorelabel && echo "relabel belum selesai" || echo "relabel selesai"
```

Contoh keluaran (nilai dapat berbeda):

```text
$ whoami
root
$ getenforce
Enforcing
$ ls -Z /etc/shadow
----------. 1 root root system_u:object_r:shadow_t:s0 1132 Dec 21 09:20 /etc/shadow
$ test -e /.autorelabel && echo "relabel belum selesai" || echo "relabel selesai"
relabel selesai
```

## Kriteria verifikasi

- Login root dengan password baru berhasil.
- `getenforce` menampilkan `Enforcing`.
- `ls -Z /etc/shadow` menampilkan konteks `system_u:object_r:shadow_t:s0`, bukan `unlabeled_t`.
- Berkas `/.autorelabel` sudah tidak ada setelah relabel selesai.
- `sudo ausearch -m avc -ts recent` tidak menunjukkan penolakan SELinux baru akibat prosedur.
- Anda dapat menjelaskan mengapa entri rescue dipakai dan mengapa opsi `console=` dibuang.

## Pembersihan dan pemulihan

Kembalikan password root ke password standar lab dengan `sudo passwd root` dari sistem yang sudah boot normal, lalu reboot sekali untuk memastikan sistem masuk tanpa intervensi GRUB. Sebagai alternatif, kembalikan snapshot `sebelum-reset-root` untuk memulihkan keadaan awal.

> [!WARNING]
> Jalankan `sudo passwd root` hanya setelah boot normal, bukan dari initramfs. Bila VM akan diserahkan ke pengguna lain, pastikan password yang dipakai sesuai kebijakan lab dan catat perubahan pada tiket.

Pelajaran terkait: [Mereset Password Root](/system-administration/199-mereset-password-root), [Memilih Target Boot](/system-administration/197-memilih-target-boot), dan [Lab: Mengontrol Proses Boot](/system-administration/203-lab-mengontrol-proses-boot).
