# Mengelola File Sementara

Hampir semua layanan kritis memakai berkas dan direktori sementara. Ada aplikasi yang menaruh data kerja sesaat di `/tmp`, ada pula yang memakai direktori volatil khusus daemon atau pengguna di bawah `/run`, yang hanya ada di memori. Ketika sistem reboot atau kehilangan daya, sistem berkas berbasis memori membersihkan dirinya sendiri. Di penyimpanan persisten, berkas lama harus dibuang secara berkala agar tidak menghabiskan disk atau menyisakan data usang.

RHEL menyediakan `systemd-tmpfiles` sebagai cara terstruktur dan dapat dikonfigurasi untuk mengelola direktori serta berkas sementara. Pelajaran ini membahas cara menulis aturannya, kapan aturan itu dijalankan, dan bagaimana menimpa nilai bawaan paket.

## Lokasi sementara dan siklus hidupnya

`/tmp` adalah direktori world-writable dengan bit sticky (`1777`) untuk data kerja jangka pendek. `/var/tmp` juga world-writable dan sticky, tetapi dipakai untuk berkas yang perlu bertahan setelah reboot. `/run` adalah tmpfs yang isinya hilang saat reboot. Paket sistem menaruh aturan bawaan di `/usr/lib/tmpfiles.d/`; dua aturan yang paling dikenal ada di `/usr/lib/tmpfiles.d/tmp.conf`:

```text
q /tmp 1777 root root 10d
q /var/tmp 1777 root root 30d
```

Aturan itu membersihkan isi `/tmp` yang lebih tua dari 10 hari dan `/var/tmp` yang lebih tua dari 30 hari. Layanan sering hanya berjalan benar bila direktori sementaranya sudah ada, sehingga pembuatan direktori dan pembersihan menjadi dua bagian dari satu mekanisme. Jangan menghapus isi dengan `rm -rf` saat layanan berjalan; gunakan `systemd-tmpfiles`.

## Saat aturan dijalankan

Salah satu unit layanan pertama yang berjalan saat boot adalah `systemd-tmpfiles-setup`. Unit ini menjalankan `systemd-tmpfiles --create --remove`, yang membaca instruksi dari `/usr/lib/tmpfiles.d/*.conf`, `/run/tmpfiles.d/*.conf`, dan `/etc/tmpfiles.d/*.conf`. Dari berkas-berkas itu, layanan mengetahui path mana yang harus dibuat, dihapus, atau diamankan dengan izin tertentu.

Pembersihan berkala ditangani timer `systemd-tmpfiles-clean.timer`, yang memicu `systemd-tmpfiles-clean.service`. Isi unit timernya dapat dilihat dengan:

```bash
systemctl cat systemd-tmpfiles-clean.timer
```

```ini
[Unit]
Description=Daily Cleanup of Temporary Directories
ConditionPathExists=!/etc/initrd-release

[Timer]
OnBootSec=15min
OnUnitActiveSec=1d
```

`OnBootSec=15min` berarti pembersihan pertama berjalan 15 menit setelah boot. `OnUnitActiveSec=1d` berarti pembersihan berikutnya terjadi 24 jam setelah layanan terakhir diaktifkan. Nilai `OnUnitActiveSec=30min`, misalnya, membuat pembersihan berjalan tiap 30 menit. Setiap perubahan pada unit timer perlu diikuti `sudo systemctl daemon-reload`.

## Menulis konfigurasi tmpfiles.d

Konfigurasi dibaca dari tiga lokasi: `/usr/lib/tmpfiles.d/` untuk bawaan paket, `/run/tmpfiles.d/` untuk berkas volatil yang biasanya dipakai daemon mengelola data runtime, dan `/etc/tmpfiles.d/` untuk kebijakan administrator. Bila ada berkas bernama sama, yang di `/run` mengalahkan yang di `/usr/lib`, dan yang di `/etc` mengalahkan keduanya. Karena itu, jangan menyunting berkas di `/usr/lib/tmpfiles.d/`; salin ke `/etc/tmpfiles.d/` lalu ubah salinannya.

Setiap baris memuat tujuh kolom: tipe, path, mode, UID, GID, umur, dan argumen:

```text
# /etc/tmpfiles.d/labapp.conf
d /run/labapp 0750 root root -
d /var/tmp/labapp 0750 root root -
q /var/tmp/labapp 0750 root root 10d
```

Tipe `d` membuat direktori bila belum ada dan menyesuaikan mode serta kepemilikannya. Tipe `D` juga membuat direktori, tetapi saat pembersihan menghapus seluruh isinya untuk berkas yang tidak diakses, diubah, atau dimodifikasi lebih lama dari umur yang ditetapkan. Tipe `q` membersihkan isi direktori yang lebih tua tanpa mengubah atribut direktori; tipe `e` juga membersihkan isi tetapi menyesuaikan mode dan kepemilikan direktori. Tipe `L` membuat tautan simbolik, dan `L+` membuatnya bila belum ada. Tipe `f` membuat berkas, `F` membuat atau memotong berkas, `r` dan `R` menghapus berkas atau direktori saat `--remove`, serta `z` dan `Z` memulihkan konteks SELinux, izin, dan kepemilikan secara rekursif.

Contoh baris bawaan yang sering terlihat:

```text
d /run/systemd/seats 0755 root root -
D /home/student 0700 student student 1d
L /run/fstablink - root root - /etc/fstab
```

Baris pertama membuat direktori dengan izin `rwxr-xr-x` dan tidak membersihkannya otomatis. Baris kedua membuat direktori home bila belum ada dan membuang isi yang sudah sehari tidak disentuh. Baris ketiga membuat tautan simbolik dan tidak pernah dibersihkan otomatis. Tanda `-` pada kolom umur berarti tidak ada pembersihan berbasis umur; satuan umur mencakup `30s`, `12h`, `10d`, dan `2w`.

## Menjalankan dan menguji aturan

Terapkan aturan secara manual untuk memeriksa hasilnya sebelum menunggu timer. Saat mencoba konfigurasi baru, berikan hanya satu nama berkas di baris perintah agar efeknya mudah dilacak:

```bash
sudo tee /etc/tmpfiles.d/labapp.conf > /dev/null <<'EOF'
d /run/labapp 0750 root root -
d /var/tmp/labapp 0750 root root -
q /var/tmp/labapp 0750 root root 10d
EOF
sudo systemd-tmpfiles --create /etc/tmpfiles.d/labapp.conf
sudo touch -d '20 days ago' /var/tmp/labapp/lama.log
sudo systemd-tmpfiles --clean /etc/tmpfiles.d/labapp.conf
ls -ld /var/tmp/labapp
```

Contoh keluaran (nilai dapat berbeda):

```text
drwxr-x---. 2 root root 6 Dec 21 10:20 /var/tmp/labapp
```

`--create` membuat dan menyesuaikan path sesuai aturan, sedangkan `--clean` membuang berkas yang tidak disentuh lebih lama dari umur maksimum. `--remove` menghapus path yang ditandai tipe `r` atau `R`. Konfigurasi gabungan dapat diperiksa dengan `systemd-analyze cat-config tmpfiles.d`, dan jadwalnya dengan `systemctl list-timers systemd-tmpfiles-clean.timer`.

> [!WARNING]
> Aturan pembersihan bersifat destruktif. Jangan arahkan tipe `q` atau `e` ke direktori penting seperti `/etc`, `/var/lib`, atau home pengguna. Uji pada direktori latihan dan pastikan umur yang dipilih tidak terlalu pendek.

## Kesalahan umum

Mode pada tmpfiles ditulis dengan angka nol di depan, misalnya `0750`, bukan `750`. Menaruh file di `/usr/lib/tmpfiles.d/` tidak tepat untuk kebijakan lokal karena dapat tertimpa pembaruan paket; gunakan `/etc/tmpfiles.d/`. Jika direktori dibuat dengan `d`, letakkan baris pembersihan `q` atau `e` setelahnya dalam berkas yang sama. Perubahan baru berlaku setelah `systemd-tmpfiles --create`, `--clean`, atau reboot, dan timer tidak berjalan setiap saat. Format lengkap ada di halaman manual `tmpfiles.d(5)` dan `systemd-tmpfiles(8)`.

## Checklist

- [ ] Saya memahami perbedaan `/tmp`, `/var/tmp`, dan `/run`.
- [ ] Saya tahu bahwa `systemd-tmpfiles-setup` berjalan saat boot dan timer `systemd-tmpfiles-clean.timer` menangani pembersihan berkala.
- [ ] Konfigurasi lokal disimpan di `/etc/tmpfiles.d/` dengan mode empat digit.
- [ ] Saya dapat menjelaskan kolom tipe, path, mode, UID, GID, umur, dan argumen.
- [ ] Saya memahami prioritas `/etc` atas `/run` atas `/usr/lib` dan cara menimpa nilai bawaan.
- [ ] Saya menguji `--create` dan `--clean` pada satu berkas konfigurasi di direktori latihan.

## Referensi

Man page `systemd.timer`(5), `stat`(1), dan `stat`(2).

Pelajaran terkait: [Guided Exercise: File Sementara](/system-administration/140-guided-exercise-file-sementara), [Menjadwalkan Job Sistem Berulang](/system-administration/137-menjadwalkan-job-sistem-berulang), dan [Menjadwalkan Job User Berulang](/system-administration/135-menjadwalkan-job-user-berulang).
