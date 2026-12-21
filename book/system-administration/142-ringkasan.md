# Ringkasan

Bab ini membahas empat cara menjadwalkan dan merawat tugas di RHEL 9. Job sekali jalan memakai `at`, diperiksa dengan `atq` dan `at -c`, dibatalkan dengan `atrm`, serta dijalankan oleh `atd` dengan identitas user pengirim. Job user berulang dikelola melalui `crontab -e` dan `crontab -l`; formatnya lima kolom waktu, perlu path absolut, `PATH`, dan pengalihan output ke log karena cron tidak memuat environment shell interaktif. Job sistem diletakkan di `/etc/crontab` atau `/etc/cron.d/` dengan kolom user tambahan, atau dibuat sebagai unit service dan timer systemd yang divalidasi memakai `systemd-analyze calendar` dan dipantau dengan `systemctl list-timers`. File sementara diatur oleh `systemd-tmpfiles`: aturan lokal disimpan di `/etc/tmpfiles.d/`, diterapkan dengan `--create`, dan dibersihkan dengan `--clean` berdasarkan umur file. Cadangkan jadwal sebelum menghapus, uji skrip manual, dan jangan pernah memakai `crontab -r` tanpa memastikan isinya.

## Checklist

- [ ] Saya dapat membuat, memeriksa, dan membatalkan job `at`.
- [ ] Saya dapat menulis crontab dengan lima kolom waktu, path absolut, dan log output.
- [ ] Saya dapat membuat job sistem di `/etc/cron.d/` dengan kepemilikan root yang benar.
- [ ] Saya dapat menulis unit service serta timer dan memeriksa jadwalnya.
- [ ] Saya dapat membuat aturan `systemd-tmpfiles` serta menguji `--create` dan `--clean`.

Pelajaran terkait: [Menjadwalkan Job User Berulang](/system-administration/135-menjadwalkan-job-user-berulang), [Menjadwalkan Job Sistem Berulang](/system-administration/137-menjadwalkan-job-sistem-berulang), dan [Mengelola File Sementara](/system-administration/139-mengelola-file-sementara).
