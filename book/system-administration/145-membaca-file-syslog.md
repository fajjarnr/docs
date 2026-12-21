# Membaca File Syslog

Rsyslog menulis pesan sistem ke file teks di bawah `/var/log`. File ini mudah dibaca dengan `tail`, `less`, dan `grep`, tetapi cepat membesar. Pelajaran ini membahas file yang sering diperiksa, cara membacanya, penggunaan `logger`, dan rotasi dengan `logrotate`.

## File log yang sering diperiksa

Nama dan isi file bergantung pada layanan yang terpasang. Pada RHEL 9 dengan rsyslog aktif, file yang umum ditemukan:

- `/var/log/messages`: pesan sistem umum, layanan, dan kernel.
- `/var/log/secure`: autentikasi, `sshd`, `sudo`, dan `su`.
- `/var/log/cron`: eksekusi job cron dan at.
- `/var/log/maillog`: aktivitas mail server.
- `/var/log/boot.log`: pesan proses boot.
- `/var/log/audit/audit.log`: catatan auditd, termasuk peristiwa SELinux.
- `/var/log/dnf.log`: transaksi paket DNF.

Layanan aplikasi dapat menulis file sendiri, misalnya `/var/log/httpd/access_log`.

## Membaca file log

Gunakan `tail` untuk melihat entri terakhir, `tail -f` untuk mengikuti file secara langsung, dan `grep` untuk mencari kata kunci:

```bash
sudo tail -n 5 /var/log/messages
sudo tail -f /var/log/secure
sudo grep -i "failed" /var/log/secure | tail -n 10
sudo less /var/log/messages
```

Format default rsyslog adalah `MMM d HH:MM:SS hostname program[PID]: pesan` dan tidak menyertakan tahun. Saat membandingkan kejadian, periksa zona waktu dengan `timedatectl` dan gabungkan dengan `journalctl -o short-iso` yang menampilkan timestamp lengkap.

## Menguji dengan logger

`logger` mengirim pesan ke soket syslog seolah berasal dari aplikasi, sehingga berguna untuk menguji alur log:

```bash
logger -p authpriv.notice -t uji-syslog "uji alur log $(date +%T)"
sudo tail -n 2 /var/log/secure
sudo journalctl -t uji-syslog -n 1 --no-pager
```

Opsi `-p` menentukan fasilitas dan prioritas, sedangkan `-t` memberi tag. Pesan dengan `local0.notice` mungkin masuk ke `/var/log/messages` sesuai aturan `*.info` dan tidak ke `/var/log/secure`. Jika pesan muncul di journal tetapi tidak di file, periksa aturan rsyslog dan status layanan.

Contoh output (nilai dapat berbeda):

```text
$ logger -p authpriv.notice -t uji-syslog "uji alur log 09:10:11"
$ sudo tail -n 1 /var/log/secure
Dec 21 09:10:11 servera uji-syslog[3456]: uji alur log 09:10:11
```

## Rotasi log dengan logrotate

`logrotate` memutar, mengompres, dan menghapus log lama sesuai `/etc/logrotate.conf` dan file di `/etc/logrotate.d/`. Contoh aturan untuk log aplikasi:

```text
/var/log/myapp/*.log {
    daily
    rotate 14
    compress
    delaycompress
    missingok
    notifempty
    create 0640 myapp myapp
    sharedscripts
    postrotate
        systemctl reload myapp >/dev/null 2>&1 || true
    endscript
}
```

`daily` memutar setiap hari, `rotate 14` menyimpan 14 arsip, `compress` memakai gzip, dan `create` membuat file baru dengan izin serta pemilik tertentu. `missingok` melewati file yang tidak ada, sedangkan `notifempty` melewati file kosong.

Uji konfigurasi tanpa mengubah file dengan `sudo logrotate -d /etc/logrotate.d/<nama>`, lalu jalankan `sudo logrotate -f /etc/logrotate.d/<nama>` hanya jika Anda memang ingin memaksa rotasi.

> [!CAUTION]
> `logrotate -f` langsung memutar file dan dapat menghapus arsip lama sesuai nilai `rotate`. Jalankan mode debug lebih dulu dan jangan mengarahkan konfigurasi uji ke log layanan produksi.

## Kebersihan dan keamanan log

Tentukan retensi sesuai kebutuhan: log keamanan biasanya disimpan lebih lama daripada log debug. Pastikan setiap log aplikasi tercakup logrotate. Jangan menulis password, token, atau data pribadi ke log. Periksa ruang disk dengan `df -h /var` dan `sudo du -sh /var/log`.

> [!TIP]
> Jangan menghapus file log aktif secara manual. Gunakan rotasi atau batas retensi agar file tetap dimiliki layanan dan tidak memutus file descriptor yang sedang terbuka.

## Checklist

- [ ] Ketahui fungsi `/var/log/messages`, `/var/log/secure`, dan `/var/log/cron`.
- [ ] Baca dan saring file log dengan `tail`, `tail -f`, `less`, dan `grep`.
- [ ] Kirim pesan uji dengan `logger -p` dan temukan kembali di file atau journal.
- [ ] Tulis aturan logrotate dengan `daily`, `rotate`, `compress`, dan `create`.
- [ ] Uji konfigurasi rotasi memakai `logrotate -d` sebelum rotasi nyata.

Pelajaran terkait: [Menjelaskan Arsitektur Log Sistem](/system-administration/143-menjelaskan-arsitektur-log-sistem), [Guided Exercise: File Syslog](/system-administration/146-guided-exercise-file-syslog), dan [Membaca Entri System Journal](/system-administration/147-membaca-entri-system-journal).
