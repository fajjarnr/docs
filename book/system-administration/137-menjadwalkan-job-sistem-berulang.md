# Menjadwalkan Job Sistem Berulang

Job sistem berjalan dari akun sistem, bukan dari akun pengguna, untuk kebutuhan seluruh host seperti rotasi cache, backup, atau pembersihan berkas. Job seperti ini dijadwalkan lewat berkas crontab sistem, bukan perintah `crontab` per user. Berkas-berkas itu menyerupai crontab biasa, tetapi ada satu kolom tambahan sebelum perintah untuk menentukan pengguna yang menjalankannya. RHEL 9 juga menyediakan systemd timer sebagai alternatif modern.

## /etc/crontab dan /etc/cron.d

`/etc/crontab` adalah crontab sistem. Di dalamnya tercantum diagram sintaks pada baris komentar:

```text
SHELL=/bin/bash
PATH=/sbin:/bin:/usr/sbin:/usr/bin
MAILTO=root

# .---------------- minute (0 - 59)
# |  .------------- hour (0 - 23)
# |  |  .---------- day of month (1 - 31)
# |  |  |  .------- month (1 - 12) OR jan,feb,mar,apr ...
# |  |  |  |  .---- day of week (0 - 6) (Sunday=0 or 7)
# |  |  |  |  |
# *  *  *  *  * user-name  command to be executed
```

Berkas kustom sebaiknya ditempatkan di `/etc/cron.d/`, dengan format yang sama; satu berkas untuk satu atau beberapa job terkait. Menaruhnya di sini mencegah pembaruan paket menimpa `/etc/crontab`, dan paket yang membutuhkan job sistem juga meletakkan berkasnya di direktori ini.

```text
# /etc/cron.d/lab-backup
SHELL=/bin/bash
PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/bin
MAILTO=root
30 1 * * * root /usr/local/bin/backup.sh >> /var/log/backup.log 2>&1
```

Berkas di `/etc/cron.d/` harus dimiliki root, tidak boleh dapat ditulis grup atau pengguna lain, dan namanya hanya memakai huruf, angka, garis bawah, serta tanda hubung. Nama yang mengandung titik seperti `backup.sh` dapat diabaikan cron. Verifikasi dengan `sudo ls -l /etc/cron.d/` dan `sudo journalctl -u crond`.

> [!WARNING]
> Job di `/etc/crontab` dan `/etc/cron.d/` berjalan dengan hak pengguna yang tertulis, sering kali root. Pastikan skrip dimiliki root, tidak dapat diubah pengguna biasa, memakai path absolut, dan sudah diuji manual sebelum dijadwalkan.

## Direktori cron berkala dan anacron

Direktori `/etc/cron.hourly/`, `/etc/cron.daily/`, `/etc/cron.weekly/`, dan `/etc/cron.monthly/` berisi skrip shell yang dapat dieksekusi, bukan berkas crontab. Beri izin eksekusi dengan `chmod +x`. Nama skrip tidak boleh mengandung titik, tidak menerima input pengguna, dan tidak boleh menulis ke terminal; arahkan output ke log.

`anacron` memakai skrip `run-parts` untuk menjalankan job harian, mingguan, dan bulanan dari `/etc/anacrontab`. Berkas ini memastikan job yang terlewat karena sistem mati atau hibernasi tetap dijalankan setelah sistem siap, dengan penundaan sesuai parameter *Delay in minutes*. Berkas penanda di `/var/spool/anacron/` menyimpan cap waktu yang menunjukkan kapan job terakhir berjalan.

Sintaks `/etc/anacrontab` berbeda dari crontab biasa. Tiap baris memuat empat kolom: periode dalam hari, penundaan dalam menit, pengenal job, dan perintah. Variabel lingkungan ditulis sebagai `NAME=value`. `START_HOURS_RANGE` menentukan rentang waktu job boleh berjalan; bila jendela itu terlewat pada suatu hari, job menunggu sampai hari berikutnya. Daftar skrip yang akan dijalankan `run-parts` dapat diperiksa tanpa eksekusi:

```bash
sudo run-parts --test /etc/cron.daily
systemctl status crond --no-pager
```

## Timer systemd

Unit timer systemd mengaktifkan unit lain yang nama unitnya sama, biasanya unit service, dan mencatat kejadian timer di journal sistem sehingga mudah didebug. Paket `sysstat`, misalnya, menyediakan `sysstat-collect.timer` untuk mengumpulkan statistik setiap sepuluh menit:

```ini
[Unit]
Description=Run system activity accounting tool every 10 minutes

[Timer]
OnCalendar=*:00/10

[Install]
WantedBy=sysstat.service
```

`OnCalendar=*:00/10` berarti unit service terkait dipicu tiap sepuluh menit. Nilai yang lebih kompleks seperti `2022-04-* 12:35,37,39:16` memicu eksekusi pada pukul 12.35.16, 12.37.16, dan 12.39.16 setiap hari selama April 2022. Untuk jadwal relatif, `OnUnitActiveSec=15min` memicu unit 15 menit setelah aktivasi terakhirnya.

Timer yang dibuat sendiri dapat memisahkan perintah dan jadwal:

```ini
# /etc/systemd/system/backup.service
[Unit]
Description=Backup harian

[Service]
Type=oneshot
ExecStart=/usr/local/bin/backup.sh

# /etc/systemd/system/backup.timer
[Unit]
Description=Jadwal backup harian

[Timer]
OnCalendar=*-*-* 01:30:00
Persistent=true

[Install]
WantedBy=timers.target
```

Jangan menyunting unit di bawah `/usr/lib/systemd/system`, karena pembaruan paket dapat menimpa perubahan Anda. Salin berkasnya ke `/etc/systemd/system`, lalu ubah salinan itu; bila nama berkas sama di kedua direktori, systemd memakai yang di `/etc/systemd/system`. Setiap perubahan perlu dimuat ulang dan timer diaktifkan:

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now backup.timer
systemd-analyze calendar '*-*-* 01:30:00'
systemctl list-timers --all
```

Timer `backup.timer` memicu `backup.service` karena nama dasarnya sama. Hasil eksekusinya diperiksa dengan `sudo journalctl -u backup.service`.

## Verifikasi dan perawatan

Tinjau jadwal sistem secara berkala dan pastikan tidak ada job basi:

```bash
systemctl is-active crond
sudo ls -l /etc/cron.d/
systemctl list-timers --all
```

Contoh keluaran (nilai dapat berbeda):

```text
$ systemctl is-active crond
active
$ systemctl list-timers --all | head -n 3
NEXT                         LEFT      LAST                         PASSED  UNIT                         ACTIVATES
Mon 2026-12-21 01:30:00 WIB  5h left   Sun 2026-12-20 01:30:01 WIB  16h ago backup.timer                 backup.service
```

Beri catatan pemilik dan tujuan setiap job. Saat menghapus timer, jalankan `sudo systemctl disable --now <nama>.timer`, hapus berkas unit, lalu `sudo systemctl daemon-reload`. Untuk cron, hapus hanya berkas job yang tidak dipakai. Rincian ada di halaman manual `crontab(5)`, `anacron(8)`, `anacrontab(5)`, `systemd.time(7)`, `systemd.timer(5)`, dan `crond(8)`.

## Checklist

- [ ] Saya memahami kolom pengguna tambahan pada `/etc/crontab` dan `/etc/cron.d/`.
- [ ] File job dimiliki root, tidak dapat ditulis pengguna lain, dan tidak memakai titik pada nama di `/etc/cron.d/`.
- [ ] Saya mengetahui bahwa direktori cron berkala berisi skrip executable, bukan baris crontab.
- [ ] Saya memahami empat kolom `/etc/anacrontab` dan peran `/var/spool/anacron`.
- [ ] Saya dapat membuat unit service dan timer, memvalidasi `OnCalendar`, serta membedakan `/usr/lib` dan `/etc/systemd/system`.
- [ ] Saya memeriksa eksekusi melalui journal `crond`, journal unit, atau berkas log.

Pelajaran terkait: [Guided Exercise: Job Sistem Berulang](/system-administration/138-guided-exercise-job-sistem-berulang), [Menjadwalkan Job User Berulang](/system-administration/135-menjadwalkan-job-user-berulang), dan [Mengelola File Sementara](/system-administration/139-mengelola-file-sementara).
