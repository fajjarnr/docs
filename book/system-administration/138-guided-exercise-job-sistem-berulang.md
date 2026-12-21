# Guided Exercise: Job Sistem Berulang

Latihan ini memandu Anda memasang skrip root, membuat job sistem di `/etc/cron.d/` yang berjalan setiap menit, memverifikasi eksekusinya, lalu membersihkan semua jejaknya. Konsepnya ada di [Menjadwalkan Job Sistem Berulang](/system-administration/137-menjadwalkan-job-sistem-berulang).

## Tujuan dan persiapan

Setelah latihan ini Anda dapat membuat file job `/etc/cron.d/` dengan kepemilikan dan nama yang benar, memeriksa eksekusi lewat log serta journal, dan menghapus job sistem tanpa menyentuh jadwal lain. Anda memerlukan akses `sudo`.

```bash
systemctl is-active crond
ls -l /etc/cron.d/
```

Pastikan tidak ada file `/etc/cron.d/lab138` atau skrip `/usr/local/bin/lab138-job.sh` sebelum mulai. Ambil snapshot VM bila ingin pemulihan penuh.

## Langkah 1: membuat dan menguji skrip root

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

## Langkah 2: membuat job di /etc/cron.d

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

Perhatikan kolom `root` setelah lima kolom waktu. Nama `lab138` sengaja tanpa titik agar dikenali cron, dan file tidak boleh dapat ditulis grup atau other.

## Langkah 3: memverifikasi eksekusi

Tunggu satu sampai dua menit, lalu periksa log dan journal:

```bash
sudo tail -n 5 /var/log/lab138.log
sudo journalctl -u crond -n 20 --no-pager
```

Contoh output (nilai dapat berbeda):

```text
$ sudo tail -n 3 /var/log/lab138.log
job sistem 2026-12-21 10:15:01 oleh root
job sistem 2026-12-21 10:16:01 oleh root
```

Checkpoint: `/var/log/lab138.log` bertambah setidaknya satu baris dan journal `crond` mencatat eksekusi. Jika tidak, periksa `systemctl status crond`, `ls -l /etc/cron.d/lab138`, dan uji skrip manual.

## Langkah 4: membersihkan job dan skrip

```bash
sudo rm -f /etc/cron.d/lab138
sudo rm -f /usr/local/bin/lab138-job.sh
sudo rm -f /var/log/lab138.log
ls -l /etc/cron.d/lab138 2>/dev/null || echo "job sistem sudah dihapus"
```

Tunggu satu menit dan pastikan log tidak dibuat kembali. Jangan menghapus file cron lain di `/etc/cron.d/`.

## Kriteria verifikasi

- `/etc/cron.d/lab138` dimiliki `root:root` dengan mode `644`; skrip dimiliki `root:root` dengan mode `755`.
- `/var/log/lab138.log` memuat baris dengan waktu dan user `root`.
- `sudo journalctl -u crond` mencatat perintah job untuk root.
- Setelah pembersihan, file job, skrip, dan log tidak ada lagi.

## Pembersihan dan pemulihan

Langkah 4 sudah menghapus seluruh objek lab. Jika ada yang tertinggal, ulangi perintah dengan path tepat. Jangan menghentikan `crond`; snapshot VM dapat dipakai untuk pemulihan penuh.

Pelajaran terkait: [Menjadwalkan Job Sistem Berulang](/system-administration/137-menjadwalkan-job-sistem-berulang), [Menjadwalkan Job User Berulang](/system-administration/135-menjadwalkan-job-user-berulang), dan [Mengelola File Sementara](/system-administration/139-mengelola-file-sementara).
