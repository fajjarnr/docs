# Menjadwalkan Job User Berulang

Banyak tugas user perlu berulang: laporan harian, sinkronisasi, atau pembersihan cache. Cron di RHEL 9 dijalankan daemon `crond` dan dikelola per user lewat `crontab`. Pelajaran ini membahas format jadwal, environment, serta cara menguji dan menghapus jadwal dengan aman.

## Crontab per user

Setiap user memiliki tabel cron sendiri di `/var/spool/cron/<user>`. Jangan mengedit file itu langsung; gunakan `crontab` agar format dan kepemilikan terjaga:

```bash
crontab -l
crontab -e
```

`crontab -e` membuka editor sesuai variabel `EDITOR`, biasanya `vi`. Setelah disimpan, cron tidak memvalidasi sintaks; periksa dengan `crontab -l` dan log `crond` bila ada baris yang diabaikan. Opsi `crontab -r` menghapus seluruh crontab tanpa konfirmasi, jadi cadangkan lebih dulu:

```bash
crontab -l | sudo tee /root/crontab-$(whoami).bak > /dev/null
```

> [!CAUTION]
> `crontab -r` menghapus semua jadwal user tanpa bertanya. Untuk menghapus satu baris, gunakan `crontab -e` atau saring dengan `crontab -l | grep -v ... | crontab -`, lalu verifikasi dengan `crontab -l`.

## Format lima kolom

Satu baris crontab terdiri dari lima kolom waktu diikuti perintah:

```text
# menit jam tanggal bulan hari  perintah
*/15 * * * * /usr/local/bin/cek.sh >> /home/admin/cron.log 2>&1
0 2 * * 0 /usr/local/bin/backup.sh >> /home/admin/backup.log 2>&1
```

Kolom pertama menit 0 sampai 59, jam 0 sampai 23, tanggal 1 sampai 31, bulan 1 sampai 12 atau `Jan` sampai `Dec`, dan hari 0 sampai 7 atau `Sun` sampai `Sat`. Simbol `*/5` berarti setiap lima unit, `1-5` rentang, dan `1,15` daftar. Jika tanggal dan hari sama-sama diisi, cron menjalankan job ketika salah satunya cocok; pilih salah satu agar jadwal mudah dipahami. Bentuk singkat `@daily`, `@hourly`, dan `@reboot` tersedia, tetapi lima kolom lebih mudah diaudit.

Tanda persen `%` dalam perintah crontab dianggap pemisah baris perintah baru kecuali di-escape menjadi `\%`. Misalnya `date +\%F` diperlukan jika memakai `date` di dalam crontab.

## Environment dan output

Cron tidak memuat `~/.bashrc` atau `/etc/profile`, sehingga `PATH` sering terbatas dan perintah di `/usr/local/bin` tidak ditemukan. Tetapkan variabel di awal crontab dan gunakan path absolut:

```text
PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/bin
SHELL=/bin/bash
MAILTO=admin
30 1 * * * /usr/local/bin/backup.sh >> /var/log/backup-admin.log 2>&1
```

Selalu arahkan stdout dan stderr ke file log. Cron mengirim output lewat email, tetapi server tanpa MTA membuat kegagalan hilang. Pastikan direktori log dapat ditulis user tersebut. Jika job bisa lebih lama dari intervalnya, tambahkan `flock` di dalam skrip agar eksekusi tidak tumpang tindih.

## Menguji dan memantau

Uji skrip manual sebagai user yang sama. Untuk menguji cron, buat jadwal sementara setiap menit, tunggu satu sampai dua menit, lalu hapus barisnya. Periksa eksekusi lewat journald atau file log:

```bash
systemctl status crond --no-pager
sudo journalctl -u crond -n 10 --no-pager
sudo tail -n 10 /var/log/cron
```

Contoh output (nilai dapat berbeda):

```text
$ crontab -l
*/15 * * * * /usr/local/bin/cek.sh >> /home/admin/cron.log 2>&1
$ sudo journalctl -u crond -n 2 --no-pager
Dec 21 10:15:01 workstation crond[812]: (admin) CMD (/usr/local/bin/cek.sh >> /home/admin/cron.log 2>&1)
```

## Kontrol akses

File `/etc/cron.allow` dan `/etc/cron.deny` mengatur user yang boleh memakai `crontab`. Jika `/etc/cron.allow` ada, hanya user di dalamnya yang diizinkan. Jika tidak ada, `/etc/cron.deny` berisi user yang ditolak; file kosong berarti semua user diizinkan. Periksa dengan `ls -l /etc/cron.allow /etc/cron.deny 2>/dev/null` sebelum mengubah kebijakan. Jangan mengunci user layanan yang masih membutuhkan cron.

## Checklist

- [ ] Saya memeriksa crontab dengan `crontab -e` dan `crontab -l`.
- [ ] Saya memahami lima kolom waktu dan menghindari pengisian tanggal serta hari sekaligus.
- [ ] Crontab memakai path absolut, variabel `PATH`, dan pengalihan output ke log.
- [ ] Saya menguji skrip manual dan menguji jadwal memakai interval satu menit.
- [ ] Saya menghapus hanya baris latihan tanpa memakai `crontab -r`.

Pelajaran terkait: [Guided Exercise: Job User Berulang](/system-administration/136-guided-exercise-job-user-berulang), [Menjadwalkan Job Sistem Berulang](/system-administration/137-menjadwalkan-job-sistem-berulang), dan [Menjadwalkan Job User Tertunda](/system-administration/133-menjadwalkan-job-user-tertunda).
