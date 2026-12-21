# Menjadwalkan Job Sistem Berulang

Job sistem berjalan sebagai root untuk kebutuhan seluruh host, misalnya rotasi cache, backup, atau pembersihan file. Berbeda dari crontab user, job sistem dikelola di direktori konfigurasi bersama dan harus memenuhi aturan kepemilikan serta nama file. RHEL 9 juga menyediakan systemd timer sebagai alternatif modern. Pelajaran ini membahas keduanya dan kapan memilih masing-masing.

## Crontab sistem dan /etc/cron.d

`/etc/crontab` adalah crontab sistem. File di `/etc/cron.d/` memiliki format yang sama dan biasanya lebih rapi karena satu job satu file. Keduanya menambahkan kolom user setelah lima kolom waktu:

```text
# /etc/cron.d/lab-backup
SHELL=/bin/bash
PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/bin
MAILTO=root
30 1 * * * root /usr/local/bin/backup.sh >> /var/log/backup.log 2>&1
```

Job berjalan sebagai user di kolom keenam, biasanya `root`. File di `/etc/cron.d/` harus dimiliki root, tidak boleh dapat ditulis grup atau user lain, dan namanya hanya boleh memakai huruf, angka, garis bawah, serta tanda hubung. Nama yang mengandung titik seperti `backup.sh` dapat diabaikan oleh cron. Verifikasi dengan `sudo ls -l /etc/cron.d/` dan `sudo journalctl -u crond`.

> [!WARNING]
> Job di `/etc/crontab` dan `/etc/cron.d/` berjalan dengan hak user yang tertulis, sering kali root. Pastikan skrip dimiliki root, tidak dapat diubah user biasa, memakai path absolut, dan sudah diuji manual sebelum dijadwalkan.

## Direktori cron berkala dan anacron

Direktori `/etc/cron.hourly/`, `/etc/cron.daily/`, `/etc/cron.weekly/`, dan `/etc/cron.monthly/` berisi skrip yang dijalankan oleh mekanisme `run-parts` dan anacron, bukan oleh baris crontab individual. Nama skrip tidak boleh mengandung titik dan file harus executable. Skrip di sana tidak menerima input pengguna dan tidak boleh menulis ke terminal; arahkan output ke log atau biarkan ditangani mekanisme cron.

Anacron menjalankan job harian, mingguan, dan bulanan yang terlewat saat sistem mati, dengan penundaan setelah boot. Konfigurasinya ada di `/etc/anacrontab`. Pada RHEL 9, sebagian tugas bawaan seperti logrotate sudah dipindahkan ke timer systemd. Daftar skrip yang akan dijalankan `run-parts` dapat diperiksa tanpa eksekusi:

```bash
sudo run-parts --test /etc/cron.daily
systemctl status crond --no-pager
```

## Alternatif: systemd timer

Timer systemd memisahkan perintah di unit service dan jadwal di unit timer. Timer cocok bila job membutuhkan log journald, ketergantungan unit, atau penanganan jadwal terlewat dengan `Persistent=true`:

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

Aktifkan dan validasi:

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now backup.timer
systemd-analyze calendar '*-*-* 01:30:00'
systemctl list-timers --all
```

Timer bernama `backup.timer` memicu `backup.service` dengan nama dasar yang sama. Periksa hasil eksekusi melalui `sudo journalctl -u backup.service`.

## Verifikasi dan perawatan

Tinjau jadwal sistem secara berkala dan pastikan tidak ada job basi:

```bash
systemctl is-active crond
sudo ls -l /etc/cron.d/
systemctl list-timers --all
```

Contoh output (nilai dapat berbeda):

```text
$ systemctl is-active crond
active
$ systemctl list-timers --all | head -n 3
NEXT                         LEFT      LAST                         PASSED  UNIT                         ACTIVATES
Mon 2026-12-21 01:30:00 WIB  5h left   Sun 2026-12-20 01:30:01 WIB  16h ago backup.timer                 backup.service
```

Beri catatan pemilik dan tujuan setiap job. Saat menghapus timer, jalankan `sudo systemctl disable --now <nama>.timer`, hapus file unit, lalu `sudo systemctl daemon-reload`. Untuk cron, hapus hanya file job yang tidak dipakai.

## Checklist

- [ ] Saya memahami kolom user tambahan pada `/etc/crontab` dan `/etc/cron.d/`.
- [ ] File job dimiliki root, tidak dapat ditulis user lain, dan tidak memakai titik pada nama di `/etc/cron.d/`.
- [ ] Saya memeriksa eksekusi melalui journal `crond` atau file log.
- [ ] Saya dapat membuat unit service dan timer serta memvalidasi `OnCalendar`.
- [ ] Saya memeriksa daftar timer dan cron sistem secara berkala.

Pelajaran terkait: [Guided Exercise: Job Sistem Berulang](/system-administration/138-guided-exercise-job-sistem-berulang), [Menjadwalkan Job User Berulang](/system-administration/135-menjadwalkan-job-user-berulang), dan [Mengelola File Sementara](/system-administration/139-mengelola-file-sementara).
