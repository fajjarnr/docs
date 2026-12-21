# Mengidentifikasi Proses yang Berjalan Otomatis

Saat RHEL 9 selesai boot, sudah ada banyak proses yang berjalan tanpa Anda menjalankan satu pun perintah: sshd, NetworkManager, firewalld, chronyd, dan puluhan layanan lain. Sebagian besar proses sistem dimulai oleh systemd berdasarkan unit yang diaktifkan saat boot. Pelajaran ini membahas cara membaca unit tersebut, menemukan file definisinya, dan memahami urutan start-nya.

## systemd sebagai init dan service manager

systemd adalah proses pertama yang dijalankan kernel setelah boot dan selalu memiliki PID 1. Tugasnya menyalakan layanan, mengawasi proses yang berjalan, mencatat log ke journal, dan menyediakan antarmuka `systemctl` untuk administrator. Karena semua layanan sistem didaftarkan ke systemd, satu perintah seperti `systemctl status` cukup untuk mengetahui apakah proses berjalan, sejak kapan, dan dengan konfigurasi apa.

## Unit, daemon, dan service

systemd mengelola objek bernama unit. Unit dijelaskan oleh file unit dengan ekstensi yang menunjukkan jenisnya:

- `.service`: layanan, misalnya `sshd.service` atau `chronyd.service`.
- `.socket`: socket yang mengaktifkan layanan saat ada koneksi masuk.
- `.target`: kumpulan unit, misalnya `multi-user.target`.
- `.mount`, `.timer`, dan `.path`: mount, jadwal, dan pemicu berbasis file.

Daemon adalah program yang berjalan di latar belakang tanpa terminal, seperti `sshd`. Service adalah unit yang dikontrol systemd dan hampir selalu menjalankan daemon di dalamnya. Secara teknis daemon menyebut prosesnya, sedangkan service menyebut unitnya. Sebuah service bisa diaktifkan saat boot tetapi sedang berhenti, atau berjalan sekarang tetapi tidak akan menyala setelah reboot.

## Lokasi file unit dan target boot

File unit bawaan paket RPM berada di `/usr/lib/systemd/system/`. Konfigurasi administrator berada di `/etc/systemd/system/` dan menimpa unit bawaan. Ada juga `/run/systemd/system/` untuk konfigurasi sementara. Jangan mengedit file di `/usr/lib` karena akan tertimpa saat paket diperbarui.

Target adalah unit yang mengelompokkan layanan untuk mencapai keadaan tertentu. Target default di RHEL 9 server adalah `multi-user.target`, yang setara dengan mode teks tanpa grafis. Target grafis bernama `graphical.target`. Unit dengan `WantedBy=multi-user.target` akan dinyalakan saat target itu dicapai.

```bash
systemctl get-default
systemctl cat sshd
systemctl status chronyd --no-pager
```

Contoh output (nilai dapat berbeda):

```text
$ systemctl get-default
multi-user.target
$ systemctl cat sshd | head -n 8
# /usr/lib/systemd/system/sshd.service
[Unit]
Description=OpenSSH server daemon
Documentation=man:sshd(8) man:sshd_config(5)
After=network.target sshd-keygen.target
Wants=sshd-keygen.target
```

## Melihat unit yang aktif saat boot

Gunakan `list-unit-files` untuk melihat status instalasi semua unit, lalu `list-units` untuk melihat unit yang sedang dimuat. Filter `--state=enabled` menunjukkan unit yang akan menyala saat boot, sedangkan `--state=running` menunjukkan unit yang berjalan sekarang.

```bash
systemctl list-unit-files --type=service --state=enabled
systemctl list-units --type=service --state=running
systemctl is-active NetworkManager
systemctl is-enabled NetworkManager
```

Contoh output (nilai dapat berbeda):

```text
UNIT FILE                       STATE    PRESET
chronyd.service                 enabled  enabled
crond.service                   enabled  enabled
firewalld.service               enabled  enabled
sshd.service                    enabled  enabled
```

Perintah `systemd-analyze blame` menampilkan layanan yang paling lama menyelesaikan start, berguna untuk memahami urutan boot, bukan untuk mematikan layanan sembarangan.

## Dependensi dan urutan start

Unit jarang berdiri sendiri. Direktif `After=` dan `Before=` hanya mengatur urutan. `Requires=` membuat unit gagal jika unit lain gagal, sedangkan `Wants=` hanya mencoba menjalankan tanpa membatalkan unit ini. Hubungan `WantedBy=` menentukan unit mana yang memicu `enable`.

```bash
systemctl list-dependencies sshd
systemctl list-dependencies multi-user.target | head -n 20
systemctl show sshd -p After -p Wants -p WantedBy
```

> [!TIP]
> Satu layanan bisa muncul di beberapa file unit sekaligus karena drop-in di `/etc/systemd/system/`. Perintah `systemctl cat <unit>` menampilkan semua fragmen beserta path sumbernya, sehingga Anda tahu definisi mana yang benar-benar berlaku.

> [!NOTE]
> Kegagalan menemukan penyebab layanan menyala otomatis biasanya ada pada symlink di `/etc/systemd/system/multi-user.target.wants/` atau drop-in yang mengubah `WantedBy`. Periksa keduanya sebelum mengubah unit.

## Checklist

- [ ] Anda dapat menjelaskan perbedaan unit, daemon, dan service.
- [ ] Anda dapat menyebutkan lokasi file unit bawaan dan konfigurasi administrator.
- [ ] `systemctl get-default` dan `list-unit-files --state=enabled` terbaca dengan benar.
- [ ] Anda dapat memeriksa dependensi unit memakai `systemctl list-dependencies` dan `systemctl show`.

Pelajaran terkait: [Guided Exercise: Proses Otomatis](/system-administration/069-guided-exercise-proses-otomatis) dan [Mengontrol Service Sistem](/system-administration/070-mengontrol-service-sistem).
