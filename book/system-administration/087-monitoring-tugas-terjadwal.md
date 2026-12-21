# Memantau dan Mengamankan Tugas Terjadwal

Tugas terjadwal yang tidak terpantau adalah bom waktu. Skrip bisa berhenti karena PATH berbeda, dua eksekusi bisa tumpang tindih, dan kegagalan bisa tidak terlihat berbulan-bulan. Pelajaran ini membahas cara membuat cron dan timer bisa dipercaya: output tercatat, eksekusi ganda dicegah, kegagalan memberi sinyal, dan jadwal lama ditinjau ulang.

## Output harus tercatat di tempat yang dicari

Job yang tidak menulis output saat sukses justru yang paling sulit didiagnosis saat gagal. Selalu arahkan stdout dan stderr ke log, atau biarkan masuk journald untuk unit systemd:

```text
PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/bin
SHELL=/bin/bash
15 2 * * * /usr/local/bin/backup-daily.sh >> /var/log/backup-daily.log 2>&1
```

Untuk timer, `journalctl -u backup-daily.service` sudah menangkap stdout dan stderr. Pastikan skrip mencetak baris awal, ringkasan akhir, dan pesan error yang menyebut apa yang gagal. Rotasi log juga perlu dipikirkan: tanpa `logrotate`, file log cron bisa memenuhi `/var`. Cara cepat di RHEL 9 adalah menaruh konfigurasi kecil di `/etc/logrotate.d/` untuk log kustom Anda.

## Mencegah tumpang tindih dengan lock

Job berkala kadang berjalan lebih lama dari intervalnya, misalnya backup 15 menit dijadwalkan tiap 10 menit. Dua proses yang menulis arsip sama akan korup. Untuk skrip, pakai `flock`:

```bash
#!/bin/bash
set -euo pipefail
exec 9>/run/lock/backup-daily.lock
flock -n 9 || { echo "$(date -Is) sebelumnya masih berjalan" >&2; exit 0; }
```

Exit 0 di sini disengaja: bukan kegagalan sistem, hanya lewati putaran ini. Jika ingin terlihat di log, pesan tadi memberi jejak. Untuk unit systemd, `Type=oneshot` tidak otomatis mencegah dua instance bila dimulai manual saat timer berjalan. Tambahkan `ExecStartPre` dengan pemeriksaan lock yang sama atau gunakan `flock` di dalam skrip service.

## Kegagalan harus memberi sinyal

Cron biasanya mengirim email ke pemilik, tetapi banyak server tidak punya MTA sehingga kegagalan hilang diam-diam. Di systemd, tautkan unit `OnFailure=` ke unit notifikasi sederhana:

```ini
[Unit]
Description=Pembersihan harian
OnFailure=notify-admin@%n.service
```

Unit notifikasi dapat menjalankan skrip yang menulis ke log terpisah, mengirim pesan ke endpoint internal, atau membuat file penanda di `/var/lib/admin-alerts/`. Apapun pilihannya, uji dengan `systemctl start` unit yang sengaja gagal, lalu pastikan unit notifikasi benar-benar jalan dan tercatat di journald. Untuk cron, cara termurah adalah skrip wrapper yang memeriksa exit code dan menulis ke log kegagalan:

```bash
/usr/local/bin/tugas.sh >> /var/log/tugas.log 2>&1
rc=$?
if (( rc != 0 )); then
  echo "$(date -Is) GAGAL rc=$rc" >> /var/log/tugas-gagal.log
fi
```

## PATH, environment, dan jadwal basi

Cron dan systemd menjalankan job dengan environment minimal. Perbedaan paling sering adalah `PATH`, locale, dan variabel yang biasanya diset di `~/.bashrc`. Biasakan memakai path absolut di crontab, atau tetapkan `PATH=` di awal crontab dan di unit service dengan `Environment=`. Jangan mengandalkan `~` atau alias.

Tinjau jadwal secara berkala. Unit yang sudah tidak relevan tetap berjalan dan membuang resource. Daftar yang perlu dicek:

```bash
crontab -l
sudo ls -l /etc/cron.d/
sudo ls -l /etc/cron.hourly/ /etc/cron.daily/
systemctl list-timers --all
sudo systemctl list-units --type=service --failed
```

Jika unit timer sudah dihapus tetapi masih tercantum, jalankan `systemctl daemon-reload`. Hapus cron lama dengan `crontab -e` atau `crontab -r` hanya setelah memastikan isinya sudah dicadangkan (`crontab -l > /root/crontab.bak`), karena `crontab -r` langsung menghapus semuanya tanpa konfirmasi. Dokumentasikan setiap job: pemilik, tujuan, jadwal, dan lokasi log.

> [!CAUTION]
> `crontab -r`, `systemctl disable --now`, dan penghapusan file unit atau skrip langsung berlaku tanpa konfirmasi. Cadangkan jadwal dan skrip lebih dulu, lalu pastikan job yang dihapus tidak dipakai layanan lain. Bandingkan dengan penjadwalan di [Cron dan At](/system-administration/085-cron-dan-at) dan [Systemd Timer](/system-administration/086-systemd-timer).

## Contoh output

Memeriksa log tugas dan unit yang gagal:

Contoh output (nilai dapat berbeda):

```text
$ tail -n 3 /var/log/tugas.log
2026-12-20 03:00:01 mulai
2026-12-20 03:00:04 tugas selesai
$ tail -n 1 /var/log/tugas-gagal.log
2026-12-20 03:05:02 GAGAL rc=2
$ systemctl list-units --type=service --failed --no-legend
tugas.service loaded failed failed Tugas harian
```

## Ringkasan

Jadwal yang bisa dipercaya selalu mencatat output, mencegah eksekusi ganda, memberi sinyal saat gagal, dan tidak bergantung pada environment login. Tinjau daftar cron dan timer secara berkala, cadangkan sebelum menghapus, dan simpan catatan pemilik tiap job agar jadwal basi tidak menumpuk.

Pelajaran terkait: [Cron dan At](/system-administration/085-cron-dan-at), [Systemd Timer](/system-administration/086-systemd-timer), dan [Guided Exercise 18: Menjadwalkan Tugas](/system-administration/088-guided-exercise-18-cron).
