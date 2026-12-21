# Ringkasan

Bab ini membahas cara RHEL 9 menjalankan layanan otomatis lewat systemd dan cara administrator mengendalikannya. systemd adalah PID 1 yang mengelola unit `.service`, `.socket`, `.target`, dan lainnya, dengan file bawaan di `/usr/lib/systemd/system/` dan konfigurasi administrator di `/etc/systemd/system/`.

Status aktif dan status boot adalah dua hal berbeda. `systemctl is-active` menunjukkan proses berjalan sekarang, sedangkan `systemctl is-enabled` menunjukkan apakah layanan menyala saat boot. Operasi harian memakai `start`, `stop`, `restart`, `reload`, `enable`, `disable`, dan `mask`, dengan `enable --now` serta `disable --now` sebagai bentuk gabungan.

Perubahan unit dilakukan lewat drop-in `systemctl edit`, lalu `systemctl daemon-reload`. Layanan kustom ditulis lengkap di `/etc/systemd/system/` dan diuji dengan `systemd-analyze verify`. Saat layanan bermasalah, mulailah dari `systemctl --failed`, `systemctl status`, dan `journalctl -u`.

## Checklist

- [ ] Anda dapat membedakan unit, daemon, dan service.
- [ ] Anda dapat membaca target boot dan unit yang enabled.
- [ ] Anda dapat memakai `systemctl` untuk operasi start, stop, enable, disable, dan mask.
- [ ] Anda dapat membuat drop-in dan menjalankan `daemon-reload`.
- [ ] Anda dapat membuat dan membersihkan service kustom.

Pelajaran terkait: [Mengidentifikasi Proses yang Berjalan Otomatis](/system-administration/068-mengidentifikasi-proses-yang-berjalan-otomatis), [Mengontrol Service Sistem](/system-administration/070-mengontrol-service-sistem), dan [Mengakses Command Line Jarak Jauh dengan SSH](/system-administration/074-mengakses-command-line-jarak-jauh-dengan-ssh).
