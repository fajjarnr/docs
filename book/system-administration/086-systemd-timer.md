# Systemd Timer

Cron sudah lama menjadi cara menjadwalkan tugas di Linux, tetapi RHEL 9 membawa systemd yang bisa menjalankan tugas terjadwal lewat timer. Timer terdiri dari unit service berisi perintah dan unit timer berisi jadwal. Keuntungannya log masuk journald, bisa bergantung pada layanan lain, dan mampu menangani jadwal yang terlewat saat sistem mati.

## Unit service dan timer

Buat `/etc/systemd/system/cleanup.service`:

```ini
[Unit]
Description=Pembersihan file sementara

[Service]
Type=oneshot
ExecStart=/usr/local/bin/cleanup.sh
```

Lalu `/etc/systemd/system/cleanup.timer`:

```ini
[Unit]
Description=Jadwal pembersihan harian

[Timer]
OnCalendar=*-*-* 04:00:00
Persistent=true

[Install]
WantedBy=timers.target
```

`Type=oneshot` tepat untuk tugas yang berjalan sekali lalu selesai. Timer dengan nama yang sama otomatis memicu service `cleanup.service`. Skrip harus memakai path absolut dan menangani sendiri exit code yang tidak diinginkan.

## OnCalendar dan Persistent

`OnCalendar` memakai format `Hari Tahun-Bulan-Tanggal Jam:Menit:Detik`. Beberapa contoh:

```ini
OnCalendar=daily
OnCalendar=weekly
OnCalendar=Mon..Fri *-*-* 06:30:00
OnCalendar=*-*-* 02:00:00
```

Bentuk singkat seperti `daily` dan `weekly` praktis, tetapi ekspresi eksplisit lebih mudah dipahami saat orang lain membaca unit. Selalu validasi jadwal:

```bash
systemd-analyze calendar 'Mon..Fri *-*-* 06:30:00'
```

Perintah itu menampilkan waktu eksekusi berikutnya dan apakah ekspresinya valid. `Persistent=true` membuat timer menjalankan tugas yang terlewat begitu sistem kembali menyala, misalnya backup yang seharusnya jalan saat server mati.

> [!TIP]
> Validasi setiap perubahan `OnCalendar` dengan `systemd-analyze calendar`, lalu uji service-nya sekali lewat `systemctl start` sebelum menunggu jadwal. Lihat [Cron dan At](/system-administration/085-cron-dan-at) untuk membandingkan pendekatan, dan [Memantau dan Mengamankan Tugas Terjadwal](/system-administration/087-monitoring-tugas-terjadwal) untuk lock serta notifikasi kegagalan.

## Mengaktifkan dan memeriksa

Setelah menulis unit, muat ulang systemd lalu aktifkan timer:

```bash
systemctl daemon-reload
systemctl enable --now cleanup.timer
systemctl list-timers --all
```

`list-timers` menampilkan jadwal berikutnya, waktu terakhir jalan, dan unit yang dipicu. Untuk menguji service tanpa menunggu jadwal, jalankan sekali dengan `systemctl start cleanup.service`, lalu periksa log:

```bash
journalctl -u cleanup.service -n 50
```

Timer yang gagal bisa diperiksa dengan `systemctl status cleanup.timer` dan `systemctl status cleanup.service`. Jika unit berubah, jangan lupa `daemon-reload` sebelum restart. Untuk mematikan jadwal sementara, pakai `systemctl stop cleanup.timer`; unit service tetap bisa dijalankan manual untuk pengujian. Hapus timer permanen dengan `systemctl disable --now cleanup.timer` lalu hapus file unitnya.

## Timer atau cron

Cron tetap pilihan tepat untuk jadwal sederhana atau kompatibilitas lintas sistem. Pilih timer bila tugas butuh log terpusat di journald, ketergantungan layanan, atau penanganan jadwal terlewat. Timer juga lebih mudah diuji dengan `systemctl start` dan dilacak sebagai unit. Kekurangannya, timer melibatkan dua file dan sedikit lebih banyak langkah awal dibanding satu baris crontab.

## Contoh output

Memvalidasi jadwal dan melihat timer aktif:

Contoh output (nilai dapat berbeda):

```text
$ systemd-analyze calendar 'Mon..Fri *-*-* 06:30:00'
  Original form: Mon..Fri *-*-* 06:30:00
Normalized form: Mon..Fri *-*-* 06:30:00
    Next elapse: Mon 2026-12-21 06:30:00 WIB
       From now: 7h left
$ systemctl list-timers --all | head -n 2
NEXT                         LEFT     LAST                         PASSED  UNIT          ACTIVATES
Mon 2026-12-21 04:00:00 WIB  5h left  Sun 2026-12-20 04:00:01 WIB 16h ago cleanup.timer cleanup.service
```

## Ringkasan

Systemd timer memisahkan perintah di unit service dan jadwal di unit timer. Gunakan `OnCalendar` yang eksplisit, validasi dengan `systemd-analyze calendar`, dan aktifkan dengan `systemctl enable --now`. Periksa hasilnya lewat `systemctl list-timers --all` dan `journalctl -u`. Sebelum bergantung pada timer, jalankan service-nya sekali secara manual dan pastikan output serta exit code sesuai harapan. Pilih timer saat butuh log, ketergantungan, atau ketahanan terhadap downtime; pilih cron untuk jadwal sederhana yang tidak memerlukan pengelolaan unit.

Pelajaran terkait: [Cron dan At](/system-administration/085-cron-dan-at), [Memantau dan Mengamankan Tugas Terjadwal](/system-administration/087-monitoring-tugas-terjadwal), dan [Lab 18: Timer Pembersihan Otomatis](/system-administration/089-lab-18-timer-backup).
