# Guided Exercise: Job Sistem Berulang

Latihan ini memandu Anda memasang tiga bentuk job sistem: skrip harian di `/etc/cron.daily/`, berkas job di `/etc/cron.d/` yang berjalan setiap menit, dan penyesuaian timer systemd bawaan. Setiap hasil diverifikasi, lalu semua jejak dibersihkan. Konsepnya ada di [Menjadwalkan Job Sistem Berulang](/system-administration/137-menjadwalkan-job-sistem-berulang).

## Tujuan dan persiapan

Setelah latihan ini Anda dapat membuat skrip harian yang memakai `logger`, memasang berkas job `/etc/cron.d/` dengan kepemilikan dan nama yang benar, mengganti timer bawaan lewat salinan di `/etc/systemd/system`, dan menghapus job sistem tanpa menyentuh jadwal lain. Anda memerlukan akses `sudo`.

```bash
systemctl is-active crond
ls -l /etc/cron.d/
```

Pastikan tidak ada file `/etc/cron.d/lab138`, skrip `/usr/local/bin/lab138-job.sh`, atau skrip `/etc/cron.daily/lab138-usercount` sebelum mulai. Ambil snapshot VM bila ingin pemulihan penuh.

## Langkah 1: skrip harian penghitung pengguna

Buat skrip di `/etc/cron.daily/`. Perintah `w -h | wc -l` menghitung sesi pengguna aktif, dan `logger` menulis hasilnya ke journal:

```bash
sudo tee /etc/cron.daily/lab138-usercount > /dev/null <<'EOF'
#!/bin/bash
USERCOUNT=$(w -h | wc -l)
logger "Jumlah pengguna aktif saat ini: ${USERCOUNT}"
EOF
sudo chmod +x /etc/cron.daily/lab138-usercount
sudo /etc/cron.daily/lab138-usercount
sudo journalctl -u crond -n 5 --no-pager
```

Nama skrip sengaja tanpa titik agar dikenali `run-parts`, dan bit eksekusi wajib ada. Checkpoint: journal memuat pesan penghitung pengguna yang baru ditulis.

## Langkah 2: membuat dan menguji skrip root

```bash
sudo tee /usr/local/bin/lab138-job.sh > /dev/null <<'EOF'
#!/bin/bash
set -euo pipefail
printf 'job sistem %s oleh %s\n' "$(date '+%F %T')" "$(whoami)"
EOF
sudo chown root:root /usr/local/bin/lab138-job.sh
sudo chmod 755 /usr/local/bin/lab138-job.sh
sudo /usr/local/bin/lab138-job.sh | sudo tee -a /var/log/lab138.log
sudo tail -n 1 /var/log/lab138.log
```

Checkpoint: baris log menampilkan waktu dan `oleh root`. Saat dijalankan cron, output dialihkan ke log oleh baris crontab.

## Langkah 3: membuat job di /etc/cron.d

```bash
sudo tee /etc/cron.d/lab138 > /dev/null <<'EOF'
SHELL=/bin/bash
PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/bin
* * * * * root /usr/local/bin/lab138-job.sh >> /var/log/lab138.log 2>&1
EOF
sudo chown root:root /etc/cron.d/lab138
sudo chmod 644 /etc/cron.d/lab138
ls -l /etc/cron.d/lab138
```

Perhatikan kolom `root` setelah lima kolom waktu. Nama `lab138` sengaja tanpa titik agar dikenali cron, dan berkas tidak boleh dapat ditulis grup maupun pengguna lain.

## Langkah 4: memverifikasi eksekusi cron

Tunggu satu sampai dua menit, lalu periksa log dan journal:

```bash
sudo tail -n 5 /var/log/lab138.log
sudo journalctl -u crond -n 20 --no-pager
```

Contoh keluaran (nilai dapat berbeda):

```text
$ sudo tail -n 3 /var/log/lab138.log
job sistem 2026-12-21 10:15:01 oleh root
job sistem 2026-12-21 10:16:01 oleh root
```

Checkpoint: `/var/log/lab138.log` bertambah setidaknya satu baris dan journal `crond` mencatat eksekusi. Bila tidak, periksa `systemctl status crond`, `ls -l /etc/cron.d/lab138`, dan uji skrip manual.

## Langkah 5: mengubah timer sysstat

Pasang paket `sysstat`, lalu salin unit timernya ke `/etc/systemd/system` sebelum menyuntingnya. Menyalin ini penting karena berkas di `/usr/lib/systemd/system` dapat ditimpa pembaruan paket:

```bash
sudo dnf install -y sysstat
sudo cp /usr/lib/systemd/system/sysstat-collect.timer /etc/systemd/system/sysstat-collect.timer
sudo vim /etc/systemd/system/sysstat-collect.timer
```

Ubah setiap kemunculan `10 minutes` menjadi `2 minutes`, termasuk pada baris komentar, dan ganti `OnCalendar=*:00/10` menjadi `OnCalendar=*:00/2`. Setelah itu muat ulang dan aktifkan timer:

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now sysstat-collect.timer
while [ $(ls /var/log/sa | wc -l) -eq 0 ]; do sleep 1s; done
ls -l /var/log/sa
date
```

Loop menunggu sampai berkas biner statistik muncul di `/var/log/sa`. Periksa bahwa cap waktu berkas berada dalam rentang dua menit dari waktu sekarang. Checkpoint: timer memicu `sysstat-collect.service` tiap dua menit.

## Langkah 6: membersihkan job dan skrip

```bash
sudo rm -f /etc/cron.d/lab138
sudo rm -f /usr/local/bin/lab138-job.sh
sudo rm -f /var/log/lab138.log
sudo rm -f /etc/cron.daily/lab138-usercount
sudo rm -f /etc/systemd/system/sysstat-collect.timer
sudo systemctl daemon-reload
ls -l /etc/cron.d/lab138 2>/dev/null || echo "job sistem sudah dihapus"
```

Tunggu satu menit dan pastikan log tidak dibuat kembali. Jangan menghapus berkas cron lain di `/etc/cron.d/`; timer bawaan kembali memakai berkas di `/usr/lib/systemd/system` setelah salinan di `/etc` dihapus.

## Kriteria verifikasi

- `/etc/cron.d/lab138` dimiliki `root:root` dengan mode `644`; skrip dimiliki `root:root` dengan mode `755`.
- `/var/log/lab138.log` memuat baris dengan waktu dan pengguna `root`.
- `sudo journalctl -u crond` mencatat perintah job untuk root dan pesan penghitung pengguna.
- Timer `sysstat-collect.timer` di `/etc/systemd/system` memakai `OnCalendar=*:00/2` dan berkas statistik muncul di `/var/log/sa`.
- Setelah pembersihan, berkas job, skrip, log, dan salinan timer tidak ada lagi.

## Pembersihan dan pemulihan

Langkah 6 sudah menghapus seluruh objek lab. Jika ada yang tertinggal, ulangi perintah dengan path tepat. Jangan menghentikan `crond`; snapshot VM dapat dipakai untuk pemulihan penuh.

Pelajaran terkait: [Menjadwalkan Job Sistem Berulang](/system-administration/137-menjadwalkan-job-sistem-berulang), [Menjadwalkan Job User Berulang](/system-administration/135-menjadwalkan-job-user-berulang), dan [Mengelola File Sementara](/system-administration/139-mengelola-file-sementara).
