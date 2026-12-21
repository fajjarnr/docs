# Ringkasan

Bab ini memusatkan perhatian pada jejak kejadian di RHEL 9. Layanan `systemd-journald` dan `rsyslog` menangkap pesan log lalu menulisnya ke tempat yang sesuai; file-file itu berkumpul di direktori `/var/log`. Journal menyimpan entri terstruktur yang dibaca dengan `journalctl`, sementara rsyslog menghasilkan file teks seperti `/var/log/messages` dan `/var/log/secure`. Filter `-b`, `-u`, `-p`, `--since`, `--grep`, dan `-o short-iso` mempercepat pencarian, dan pesan uji dari `logger` membantu membuktikan alur log bekerja.

Rotasi berkala mencegah file log mengisi ruang filesystem. Secara default journal bersifat sementara dan tidak bertahan setelah reboot; agar historis tetap ada, `/var/log/journal` harus disiapkan dan `Storage=persistent` diterapkan, misalnya lewat drop-in di `/etc/systemd/journald.conf.d/`. Batasi ukuran serta umur log dengan `SystemMaxUse` dan `MaxRetentionSec`, lalu gunakan `--disk-usage` dan `--vacuum-*` secara hati-hati. Konfigurasi rotasi selalu diuji dengan `logrotate -d` sebelum rotasi nyata dijalankan.

Stempel waktu hanya dapat dipercaya jika jam akurat. `timedatectl` mengatur zona waktu sesuai lokasi server dan status NTP, sedangkan `chronyd` menyinkronkan jam dengan sumber waktu. `chronyc sources` dan `chronyc tracking` memverifikasi hasilnya.

## Checklist

- [ ] Bedakan peran journald dan rsyslog serta lokasi log masing-masing.
- [ ] Gunakan `journalctl` dengan filter unit, prioritas, waktu, dan metadata.
- [ ] Aktifkan journal persisten dan tetapkan batas ukuran serta retensi.
- [ ] Uji aturan `logrotate` sebelum menjalankan rotasi.
- [ ] Pastikan zona waktu dan sinkronisasi NTP bekerja dengan `timedatectl` dan `chronyc`.

Pelajaran terkait: [Menjelaskan Arsitektur Log Sistem](/system-administration/143-menjelaskan-arsitektur-log-sistem), [Menyimpan System Journal](/system-administration/149-menyimpan-system-journal), dan [Mengelola Arsip tar Terkompresi](/system-administration/155-mengelola-arsip-tar-terkompresi).
