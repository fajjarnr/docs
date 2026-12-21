# Ringkasan

Bab ini membahas cara systemd mengaktifkan sumber daya sistem, daemon server, dan proses lain, baik saat boot maupun pada sistem yang sudah berjalan. systemd mengelola unit `.service`, `.socket`, dan `.path` dengan berkas bawaan di `/usr/lib/systemd/system/` serta konfigurasi administrator di `/etc/systemd/system/`.

Gunakan `systemctl` untuk menyalakan, menghentikan, memuat ulang konfigurasi, mengaktifkan, dan menonaktifkan layanan. `systemctl status` menentukan keadaan daemon dan layanan jaringan yang dijalankan systemd. `systemctl list-dependencies` mencantumkan seluruh unit yang dibutuhkan sebuah unit tertentu, sedangkan opsi `--reverse` menunjukkan unit yang bergantung padanya.

Ada dua keadaan yang harus dibedakan. `is-active` menjawab apakah proses berjalan sekarang, sedangkan `is-enabled` menjawab apakah layanan akan start saat boot. Operasi harian memakai `start`, `stop`, `restart`, `reload`, `enable`, `disable`, dan `mask`, dengan `enable --now` serta `disable --now` sebagai bentuk gabungan. `reload-or-restart` memilih reload bila layanan mendukungnya dan restart bila tidak.

systemd juga dapat mem-mask sebuah unit supaya tidak berjalan, bahkan untuk memenuhi dependensi sekalipun. Layanan yang `disabled` masih bisa dinyalakan manual atau oleh unit lain; layanan yang `masked` tidak. Perubahan definisi unit dilakukan lewat drop-in `systemctl edit`, lalu `systemctl daemon-reload`. Layanan kustom ditulis lengkap di `/etc/systemd/system/` dan diuji dengan `systemd-analyze verify`. Saat layanan bermasalah, mulailah dari `systemctl --failed`, `systemctl status`, dan `journalctl -u`.

## Checklist

- [ ] Anda dapat membedakan unit, daemon, dan service, serta peran unit socket dan path.
- [ ] Anda dapat membaca target boot, unit enabled, dan dependensi dengan `list-dependencies`.
- [ ] Anda dapat memakai `systemctl` untuk operasi start, stop, restart, reload, enable, disable, dan mask.
- [ ] Anda dapat membedakan `is-active`, `is-enabled`, dan `is-failed`.
- [ ] Anda dapat membuat drop-in, menjalankan `daemon-reload`, serta membuat dan membersihkan service kustom.

Pelajaran terkait: [Mengidentifikasi Proses yang Berjalan Otomatis](/system-administration/068-mengidentifikasi-proses-yang-berjalan-otomatis), [Mengontrol Service Sistem](/system-administration/070-mengontrol-service-sistem), dan [Mengakses Command Line Jarak Jauh dengan SSH](/system-administration/074-mengakses-command-line-jarak-jauh-dengan-ssh).
