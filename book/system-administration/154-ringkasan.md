# Ringkasan

Bab ini membahas cara RHEL 9 mengumpulkan dan menyimpan log. `systemd-journald` mencatat entri terstruktur yang dibaca dengan `journalctl`, sedangkan `rsyslog` menulis file teks seperti `/var/log/messages` dan `/var/log/secure`. Filter `-b`, `-u`, `-p`, `--since`, `--grep`, dan `-o short-iso` mempercepat pencarian kejadian. Pesan uji dapat dikirim dengan `logger` untuk memastikan alur log bekerja.

Journal hanya bertahan setelah reboot jika `/var/log/journal` ada dan `Storage=persistent` diterapkan, misalnya lewat drop-in di `/etc/systemd/journald.conf.d/`. Batasi ukuran serta umur log dengan `SystemMaxUse` dan `MaxRetentionSec`, lalu gunakan `--disk-usage` dan `--vacuum-*` secara hati-hati. File log teks dikelola oleh `logrotate`, dan konfigurasi rotasi selalu diuji dengan `logrotate -d` sebelum rotasi nyata.

Stempel waktu hanya dapat dipercaya jika jam akurat. `timedatectl` mengatur zona waktu dan status NTP, `chronyd` menyinkronkan jam, sedangkan `chronyc sources` dan `chronyc tracking` memverifikasi sumber waktu.

## Checklist

- [ ] Bedakan peran journald dan rsyslog serta lokasi log masing-masing.
- [ ] Gunakan `journalctl` dengan filter unit, prioritas, waktu, dan metadata.
- [ ] Aktifkan journal persisten dan tetapkan batas ukuran serta retensi.
- [ ] Uji aturan `logrotate` sebelum menjalankan rotasi.
- [ ] Pastikan zona waktu dan sinkronisasi NTP bekerja dengan `timedatectl` dan `chronyc`.

Pelajaran terkait: [Menjelaskan Arsitektur Log Sistem](/system-administration/143-menjelaskan-arsitektur-log-sistem), [Menyimpan System Journal](/system-administration/149-menyimpan-system-journal), dan [Mengelola Arsip tar Terkompresi](/system-administration/155-mengelola-arsip-tar-terkompresi).
