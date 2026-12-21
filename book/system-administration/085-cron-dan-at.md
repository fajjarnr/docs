# Cron dan At

Banyak pekerjaan admin tidak perlu dijalankan manual setiap hari: backup, pembersihan file sementara, pembaruan cache, atau laporan. RHEL 9 menyediakan cron untuk jadwal berulang dan `at` untuk tugas sekali jalan. Keduanya sederhana, tetapi detail lingkungan dan PATH sering menjadi penyebab skrip yang berjalan manual malah gagal saat dijadwalkan.

## Crontab pengguna

Setiap pengguna punya crontab sendiri. Buka dengan `crontab -e`, lihat dengan `crontab -l`. Formatnya lima kolom waktu diikuti perintah:

```text
# menit jam tanggal bulan hari  perintah
0 2 * * * /usr/local/bin/backup.sh >> /var/log/backup.log 2>&1
*/15 * * * * /usr/bin/curl -fsS http://localhost/health >/dev/null
0 3 * * 0 /usr/bin/dnf makecache
```

Kolom hari dan tanggal tidak boleh diisi bersamaan dalam satu baris karena hasilnya membingungkan; pilih salah satu. Simbol `*/5` berarti setiap lima menit, `1-5` berarti rentang, dan `1,15` berarti daftar. Tanda `@daily` atau `@reboot` tersedia sebagai bentuk singkat, tetapi lima kolom lebih mudah diaudit.

Saat mengedit crontab, cron akan memeriksa sintaks dan menolak baris yang tidak valid. Jangan memakai `crontab -r` kecuali memang ingin menghapus seluruh jadwal; tidak ada konfirmasi dan tidak ada cadangan otomatis.

> [!CAUTION]
> `crontab -r` menghapus seluruh jadwal pengguna tanpa konfirmasi. Cadangkan lebih dulu dengan `crontab -l > /root/crontab.bak`, dan hapus satu baris lewat `crontab -e`.

## Crontab sistem dan direktori berkala

Crontab sistem ada di `/etc/crontab` dan `/etc/cron.d/`. Keduanya menambahkan kolom pengguna setelah kolom waktu:

```bash
# /etc/cron.d/cleanup
SHELL=/bin/bash
0 4 * * * root find /tmp -type f -mtime +7 -delete
```

> [!WARNING]
> Job di `/etc/cron.d/` dan `/etc/crontab` berjalan sebagai root sesuai kolom pengguna. Pastikan skrip dimiliki root, tidak bisa ditulis user lain, memakai path absolut, dan sudah diuji manual sebelum dijadwalkan.

Direktori `/etc/cron.hourly/`, `cron.daily/`, `cron.weekly/`, dan `cron.monthly/` berisi skrip yang dijalankan oleh mekanisme anacron atau timer systemd, bukan oleh daemon cron klasik. Skrip di sana harus executable, tidak boleh bergantung pada input pengguna, dan tidak menulis output ke terminal.

Periksa daemon cron dengan `systemctl status crond`. Untuk melihat log eksekusi, gunakan `journalctl -u crond` atau `/var/log/cron`.

## PATH dan output di cron

Cron tidak memuat `~/.bashrc` atau `/etc/profile`. Akibatnya `PATH` sering hanya berisi `/usr/bin:/bin`, dan perintah di `/usr/local/bin` tidak ditemukan. Gejala umumnya: skrip berjalan saat dijalankan manual tetapi gagal saat dijadwalkan.

Perbaiki dengan tiga kebiasaan: tentukan `PATH` di crontab, tulis path absolut untuk perintah dan skrip, dan arahkan output ke file log dengan `>> log 2>&1`.

```text
PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/bin
SHELL=/bin/bash
MAILTO=admin@example.com
30 1 * * * /usr/local/bin/backup.sh >> /var/log/backup.log 2>&1
```

Cron juga mengikuti zona waktu sistem. Periksa dengan `timedatectl` dan eja ulang jadwal bila zona waktu berubah.

## at untuk tugas sekali jalan

`at` cocok untuk perintah yang hanya dijalankan sekali, misalnya reboot terjadwal atau pembersihan setelah perubahan. Pastikan paket dan daemonnya aktif:

```bash
dnf install at
systemctl enable --now atd
echo '/usr/local/bin/cleanup.sh' | at 23:30
echo 'systemctl reboot' | at now + 2 hours
```

Daftar job dan penghapusan:

```bash
atq
atrm 5
```

`atq` menampilkan nomor job. Ini lebih aman daripada mengetik `sleep` di latar belakang karena job tetap tercatat dan bisa diperiksa. `at` tidak memberi tahu jika perintah gagal, jadi kirim output ke log:

```bash
at 03:00 <<'EOF'
/usr/local/bin/rotate-keys.sh >> /var/log/rotate.log 2>&1
EOF
```

## Contoh output

Memeriksa jadwal cron dan antrean `at`:

Contoh output (nilai dapat berbeda):

```text
$ crontab -l
# menit jam tanggal bulan hari  perintah
30 1 * * * /usr/local/bin/backup.sh >> /var/log/backup.log 2>&1
$ atq
5	Mon Dec 21 23:30:00 2026 a root
$ sudo systemctl is-active crond
active
```

## Ringkasan

Gunakan crontab untuk jadwal tetap yang sederhana, dengan `PATH` eksplisit, path absolut, dan pengalihan output ke log. Untuk tugas sekali jalan, pakai `at`, `atq`, dan `atrm`. Selalu uji skrip secara manual sebelum dijadwalkan, dan pastikan kegagalan tidak hilang diam-diam.

Pelajaran terkait: [Systemd Timer](/system-administration/086-systemd-timer), [Memantau dan Mengamankan Tugas Terjadwal](/system-administration/087-monitoring-tugas-terjadwal), dan [Guided Exercise 18: Menjadwalkan Tugas](/system-administration/088-guided-exercise-18-cron).
