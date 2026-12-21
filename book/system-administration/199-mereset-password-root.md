# Mereset Password Root

Password root yang terlupa bukan berarti data hilang. Selama Anda punya akses konsol, sistem bisa dihentikan pada titik awal boot untuk memberi shell root tanpa meminta password. Cara lain yang lebih klasik adalah boot dari Live CD, pasang filesystem root, lalu sunting `/etc/shadow` langsung. RHEL 9 menyediakan jalur yang tidak memerlukan media eksternal: skrip di initramfs bisa dijeda memakai `rd.break`.

Bila Anda masih memiliki sesi root atau akun dengan `sudo` penuh, ganti password langsung dengan `passwd root` jauh lebih mudah. Prosedur di bawah hanya diperlukan ketika tidak ada sesi istimewa yang masih aktif.

## Menyiapkan akses konsol

Prosedur ini memerlukan konsol fisik atau virtual, bukan SSH. Untuk masuk ke terminal yang dibutuhkan:

1. Reboot mesin.
2. Tekan sembarang tombol saat hitung mundur GRUB muncul, kecuali `Enter` yang akan memulai boot normal.
3. Pilih entri kernel **rescue** (nama entrinya mengandung kata `rescue`).
4. Tekan `e` untuk menyunting entri itu di memori.
5. Pindah ke baris yang diawali `linux`, lalu tambahkan `rd.break` di akhir baris.
6. Tekan `Ctrl+x` untuk boot dengan parameter tersebut.
7. Tekan `Enter` untuk melanjutkan perawatan ketika diminta.

Entri rescue penting pada sistem yang dipasang dari DVD. Mulai RHEL 9, kernel default meminta password root saat mode maintenance dibuka, sehingga prosedur ini harus memakai kernel rescue.

Jika teks di konsol sulit dibaca, tambahkan `video=640x480` atau `vga=ask` pada baris `linux` setelah `rd.break`.

Boot berhenti tepat sebelum kendali diserahkan dari initramfs ke sistem yang sebenarnya. Prompt yang muncul adalah `switch_root:/#`. Pada tahap ini filesystem root di disk masih terpasang read-only di `/sysroot` dan systemd belum berjalan.

## Remount, chroot, dan mengganti password

Jalankan langkah ini berurutan dari shell initramfs:

```bash
mount -o remount,rw /sysroot
chroot /sysroot
passwd root
touch /.autorelabel
exit
exit
```

Arti tiap langkah:

- `mount -o remount,rw /sysroot` mengubah mount root menjadi dapat ditulis. Tanpa ini, `passwd` gagal menyimpan perubahan.
- `chroot /sysroot` menjadikan sistem di disk sebagai root pohon filesystem, sehingga berkas yang diubah adalah `/etc/shadow` yang benar.
- `passwd root` meminta password baru dua kali; ketikan tidak ditampilkan di layar.
- `touch /.autorelabel` menandai sistem agar seluruh filesystem diberi label ulang pada boot berikutnya.
- `exit` pertama keluar dari chroot, `exit` kedua keluar dari shell debug initramfs. Boot berlanjut, relabel SELinux berjalan, lalu sistem reboot sendiri.

## Mengapa /.autorelabel wajib

Saat initramfs berjalan, SELinux belum aktif, sehingga berkas yang dibuat tidak memiliki konteks. Perintah `passwd` lebih dulu membuat berkas sementara lalu menggantinya dengan berkas yang dituju, sehingga `/etc/shadow` akhirnya tidak membawa konteks SELinux. Pada sistem enforcing, hal itu bisa menghalangi login.

Penanda `/.autorelabel` memerintahkan pelabelan ulang menyeluruh saat boot berikutnya. Proses ini bisa memakan waktu beberapa menit tergantung ukuran disk. Biarkan sampai selesai dan jangan mematikan sistem secara paksa. Setelah selesai, penanda hilang dan sistem reboot kembali.

> [!WARNING]
> `rd.break` memberi shell root tanpa password. Siapa pun yang memiliki akses konsol bisa memakai prosedur ini, jadi akses konsol server harus dibatasi secara fisik maupun lewat manajemen akses. Jangan jalankan di server produksi tanpa otorisasi dan tanpa cadangan atau snapshot.

## Sistem berbasis image cloud

Sistem yang dibuat dari image cloud resmi tidak memiliki entri rescue kernel secara default. Anda tetap bisa memakai kernel biasa dengan `rd.break`, dan tidak perlu memasukkan password root untuk masuk ke mode maintenance.

Image siap pakai sering memiliki beberapa argumen `console=` pada baris kernel. Kernel mengirim pesan ke semua konsol, tetapi shell root dari `rd.break` memakai konsol terakhir yang tercantum. Bila prompt tidak muncul, susun ulang argumen `console=` untuk sementara saat menyunting baris kernel di GRUB.

## Verifikasi setelah boot

Login sebagai root dengan password baru, lalu periksa mode SELinux dan konteks berkas password:

```bash
whoami
getenforce
ls -Z /etc/shadow
test -e /.autorelabel && echo "relabel belum selesai" || echo "relabel selesai"
```

Contoh keluaran (nilai dapat berbeda):

```text
$ getenforce
Enforcing
$ ls -Z /etc/shadow
----------. 1 root root system_u:object_r:shadow_t:s0 1132 Dec 21 09:20 /etc/shadow
```

Jika relabel belum selesai, tunggu. Jangan mengubah SELinux menjadi permissive atau disabled sebagai jalan pintas.

## Membaca log boot yang gagal

Secara default jurnal systemd disimpan di `/run/log/journal` dan hilang saat reboot. Agar log tetap ada, set `Storage=persistent` di `/etc/systemd/journald.conf`, lalu restart layanannya:

```bash
sudo systemctl restart systemd-journald.service
journalctl -b
journalctl -b -1 -p err
```

`journalctl -b` tanpa argumen menampilkan pesan sejak boot terakhir. Argumen negatif seperti `-b -1` memilih boot sebelumnya, dan `-p err` membatasi keluaran ke pesan bertingkat error atau lebih parah.

Dengan `Storage=persistent`, jurnal disimpan di `/var/log/journal` dan direktori itu dibuat otomatis bila belum ada, sehingga log dari boot sebelumnya tetap bisa dibaca setelah reboot.

## Perbaikan masalah startup systemd

Beberapa alat membantu ketika layanan gagal saat boot:

- `systemctl enable debug-shell.service` membuka shell root di `TTY9` (`Ctrl+Alt+F9`) lebih awal selama boot. Shell ini otomatis login sebagai root, jadi matikan lagi setelah selesai karena meninggalkan shell root tanpa autentikasi bagi siapa pun yang memakai konsol lokal.
- Alternatifnya, tambahkan `systemd.debug-shell` pada baris kernel lewat menu GRUB untuk satu boot saja.
- `systemd.unit=rescue.target` atau `systemd.unit=emergency.target` membuka shell yang meminta password root. Emergency membiarkan root read-only, sedangkan rescue menunggu `sysinit.target` sehingga lebih banyak komponen, seperti logging dan filesystem, sudah aktif. Sebelum menyunting `/etc/fstab` di rescue, jalankan `mount -o remount,rw /`. Keluar dari shell melanjutkan boot normal.
- `systemctl list-jobs` menampilkan pekerjaan systemd yang berjalan dan menunggu. Pekerjaan berstatus running harus selesai lebih dulu sebelum yang menunggu bisa dilanjutkan.

Kedua shell itu cocok untuk memperbaiki loop dependensi antarlayanan atau entri `/etc/fstab` yang salah.

## Checklist

- [ ] Akses konsol dan cadangan atau snapshot tersedia sebelum memulai.
- [ ] Entri rescue dipilih dan parameter `rd.break` ditambahkan pada baris `linux`.
- [ ] `mount -o remount,rw /sysroot` dan `chroot /sysroot` dijalankan sebelum `passwd root`.
- [ ] `touch /.autorelabel` dibuat dan relabel dibiarkan selesai.
- [ ] Login dengan password baru berhasil dan `getenforce` menunjukkan `Enforcing`.
- [ ] `debug-shell.service` tidak dibiarkan aktif setelah troubleshooting.

## Referensi

Man page `dracut.cmdline`(7), `systemd-journald`(8), `journald.conf`(5), `journalctl`(1), dan `systemctl`(1).

Pelajaran terkait: [Guided Exercise: Reset Password Root](/system-administration/200-guided-exercise-reset-password-root), [Memilih Target Boot](/system-administration/197-memilih-target-boot), dan [Memperbaiki Masalah Filesystem saat Boot](/system-administration/201-memperbaiki-masalah-filesystem-saat-boot).
