# Ringkasan

Bab ini membedakan empat bentuk pekerjaan terjadwal. Job tertunda dijalankan sekali di masa depan dengan `at`, diperiksa lewat `atq` dan `at -c`, dibatalkan dengan `atrm`, serta dijalankan daemon `atd` atas nama user pengirim. Job berulang milik user menjalankan tugasnya pada jadwal tetap melalui `crontab -e` dan `crontab -l`; formatnya lima kolom waktu, memerlukan path absolut, variabel `PATH`, dan pengalihan output ke log karena cron tidak memuat environment shell interaktif. Job berulang sistem mengerjakan tugas administrasi yang berdampak ke seluruh host, baik lewat `/etc/crontab` dan `/etc/cron.d/` yang punya kolom user tambahan maupun lewat unit systemd yang divalidasi dengan `systemd-analyze calendar` dan dipantau dengan `systemctl list-timers`. Unit timer systemd sebenarnya dapat menjalankan baik job tertunda maupun job berulang, sehingga menjadi pilihan ketika suatu pekerjaan memerlukan journal, ketergantungan unit, atau penanganan jadwal yang terlewat.

Berkas sementara menjadi bagian dari perawatan sistem. Aturan `systemd-tmpfiles` ditempatkan di `/etc/tmpfiles.d/` agar tidak tertimpa paket, diterapkan dengan `--create`, dan dibersihkan dengan `--clean` berdasarkan umur berkas. Cadangkan jadwal sebelum menghapus, uji setiap skrip secara manual, dan jangan memakai `crontab -r` tanpa memastikan isinya.

## Checklist

- [ ] Saya dapat membuat, memeriksa, dan membatalkan job `at`.
- [ ] Saya dapat menulis crontab dengan lima kolom waktu, path absolut, dan log output.
- [ ] Saya dapat membuat job sistem di `/etc/cron.d/` dengan kepemilikan root yang benar.
- [ ] Saya dapat menulis unit service serta timer dan memeriksa jadwalnya.
- [ ] Saya dapat membuat aturan `systemd-tmpfiles` serta menguji `--create` dan `--clean`.

Pelajaran terkait: [Menjadwalkan Job User Berulang](/system-administration/135-menjadwalkan-job-user-berulang), [Menjadwalkan Job Sistem Berulang](/system-administration/137-menjadwalkan-job-sistem-berulang), dan [Mengelola File Sementara](/system-administration/139-mengelola-file-sementara).
