# systemd dan manajemen paket

Di sebagian besar distribusi server modern, systemd adalah proses pertama setelah kernel dan menjadi induk bagi layanan sistem. Ia menyalakan unit sesuai dependensi, mengumpulkan log, menjadwalkan timer, dan memberi satu antarmuka seragam untuk mengelola layanan. Bab ini membahas unit yang paling sering dipakai, siklus hidup service, pembacaan log dengan `journalctl`, timer, serta dasar manajemen paket di keluarga Debian dan Red Hat.

## Unit dan lokasinya

Unit adalah objek yang dikelola systemd. Jenis yang sering ditemui: `service` untuk proses, `timer` untuk jadwal, `socket` untuk aktivasi koneksi, `target` untuk pengelompokan, dan `mount` untuk filesystem. Unit bawaan paket biasanya ada di `/usr/lib/systemd/system/`, sedangkan administrator menaruh override atau unit kustom di `/etc/systemd/system/`. Jangan menyunting file di `/usr/lib` karena akan tertimpa saat pembaruan paket.

```bash
systemctl list-units --type=service --state=running
systemctl list-unit-files --type=service | grep enabled
systemctl cat nginx
systemctl edit nginx --full
```

`systemctl edit` membuat drop-in override di `/etc/systemd/system/<unit>.d/`. Setelah membuat atau mengubah unit, muat ulang dengan `sudo systemctl daemon-reload`. Perintah `systemctl cat` menampilkan gabungan file unit dan override sehingga Anda melihat konfigurasi efektif.

## Siklus hidup service

Service melewati keadaan seperti `inactive`, `activating`, `active`, dan `failed`. `start` menjalankannya sekarang, `enable` membuatnya menyala saat boot, dan `enable --now` melakukan keduanya. `stop` menghentikan, `disable` melepas autostart, `restart` memulai ulang penuh, `reload` meminta proses memuat ulang konfigurasi bila didukung.

```bash
sudo systemctl status nginx
sudo systemctl restart nginx
sudo systemctl reload nginx
sudo systemctl enable --now myapp.service
systemctl is-active myapp
systemctl is-enabled myapp
```

Unit service sederhana mendefinisikan `[Unit]`, `[Service]`, dan `[Install]`.

```ini
[Unit]
Description=Aplikasi contoh
After=network.target

[Service]
User=deploy
WorkingDirectory=/srv/app
ExecStart=/srv/app/bin/server
Restart=on-failure
RestartSec=3

[Install]
WantedBy=multi-user.target
```

`Restart=on-failure` memulai ulang proses yang keluar dengan kode gagal, tetapi tidak untuk penghentian normal. Pilih `ExecStart` dengan path absolut dan pastikan pengguna `deploy` punya akses ke file yang dibutuhkan. Jika layanan gagal terus, systemd akan berhenti mencoba setelah batas default; `systemctl status` dan log menunjukkan alasannya.

## Log dengan journalctl

systemd menangkap stdout dan stderr layanan ke journal. `journalctl` memfilter berdasarkan unit, waktu, prioritas, atau boot sebelumnya.

```bash
journalctl -u nginx --no-pager -n 50
journalctl -u myapp -f
journalctl -u myapp --since '10 minutes ago'
journalctl -p err -b
journalctl --disk-usage
```

`-f` mengikuti log secara langsung seperti `tail -f`, `-b` membatasi ke boot saat ini, dan `-p err` menyaring prioritas error ke atas. Jurnal bersifat binary, jadi gunakan `journalctl`, bukan `cat`. Batasi ukuran jurnal agar tidak memenuhi disk, misalnya lewat konfigurasi `SystemMaxUse` di `/etc/systemd/journald.conf`.

## Timer

Timer menggantikan cron untuk penjadwalan yang dikelola systemd. Sebuah timer memicu unit `.service` dengan nama yang sama. Keuntungannya: status dan log terlihat lewat `systemctl` dan `journalctl`, serta bisa memakai `Persistent=true` agar pekerjaan yang terlewat karena server mati dijalankan saat menyala.

```ini
# /etc/systemd/system/backup.timer
[Unit]
Description=Backup harian

[Timer]
OnCalendar=daily
Persistent=true
Unit=backup.service

[Install]
WantedBy=timers.target
```

```bash
systemctl list-timers --all
sudo systemctl enable --now backup.timer
systemd-analyze calendar 'daily'
```

`systemd-analyze calendar` memverifikasi ekspresi jadwal. Unit service yang dipicu timer sebaiknya bertipe `oneshot` dan mengembalikan kode keluar yang benar.

## Manajemen paket: apt dan dnf

Keluarga Debian/Ubuntu memakai `apt` dan `dpkg`; keluarga Fedora/RHEL memakai `dnf` dan `rpm`. Polanya mirip: perbarui indeks metadata, pasang paket, hapus paket, bersihkan dependensi.

```bash
# Debian/Ubuntu
sudo apt update
sudo apt install nginx
sudo apt remove nginx
sudo apt autoremove
apt list --installed
dpkg -l | grep nginx

# Fedora/RHEL
sudo dnf check-update
sudo dnf install nginx
sudo dnf remove nginx
sudo dnf autoremove
dnf list installed
rpm -q nginx
```

`apt update` hanya menyegarkan indeks; ia tidak memasang pembaruan. `apt upgrade` memasang versi baru dari paket yang sudah terpasang. Di dnf, `dnf upgrade` melakukan pembaruan. Sumber paket berada di `/etc/apt/sources.list` beserta `/etc/apt/sources.list.d/` atau `/etc/yum.repos.d/`. Jangan menambahkan repositori pihak ketiga tanpa memahami asal dan kunci tanda tangannya.

Sebelum pembaruan besar, periksa changelog dan apakah layanan perlu restart. Beberapa distribusi menyediakan `needrestart` atau `dnf needs-restarting` untuk menandai layanan yang masih memakai pustaka lama setelah upgrade. Rencanakan reboot pada jendela yang tepat, bukan saat jam sibuk.

## Ringkasan operasional

Gunakan `systemctl status`, `journalctl -u`, dan `systemctl cat` sebagai trio pertama saat layanan bermasalah. Simpan unit kustom di `/etc/systemd/system/`, muat ulang setelah perubahan, dan pilih timer untuk jadwal berulang. Untuk paket, pahami perbedaan memperbarui indeks dan memasang pembaruan, lalu uji perubahan di lingkungan non-produksi.
