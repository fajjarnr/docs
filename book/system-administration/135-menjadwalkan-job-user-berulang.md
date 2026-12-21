# Menjadwalkan Job User Berulang

Job berulang dijalankan berulang kali sesuai jadwal. RHEL 9 menyediakan daemon `crond`, yang aktif dan berjalan secara bawaan. Daemon ini membaca beberapa berkas konfigurasi: satu untuk setiap user dan sekumpulan berkas sistem. Pelajaran ini membahas crontab per user, aturan penulisan jadwal, environment, serta cara menguji dan menghapusnya dengan aman.

## Mengelola crontab per user

Setiap user memiliki berkas cron sendiri di `/var/spool/cron/<user>`. Jangan menyunting berkas itu langsung; gunakan `crontab` agar format dan kepemilikan tetap terjaga.

| Perintah | Kegunaan |
| --- | --- |
| `crontab -l` | Menampilkan job milik user saat ini. |
| `crontab -e` | Menyunting job milik user saat ini. |
| `crontab -r` | Menghapus semua job milik user saat ini. |
| `crontab berkas` | Menghapus semua job lalu memasang isi `berkas`; tanpa nama berkas, input dibaca dari stdin. |

`crontab -e` membuka `vim` secara bawaan, kecuali variabel `EDITOR` diset ke editor lain. Pengguna istimewa dapat memakai opsi `-u` untuk mengelola job user lain. Perintah `crontab` tidak dipakai untuk mengelola job sistem, dan menjalankan job istimewa lewat crontab pribadi `root` tidak disarankan; job seperti itu sebaiknya ditempatkan di berkas sistem seperti yang dibahas di pelajaran berikutnya.

Setelah disimpan, cron tidak memvalidasi sintaks secara mendalam. Periksa dengan `crontab -l` dan log `crond` bila ada baris yang diabaikan. `crontab -r` menghapus seluruh crontab tanpa konfirmasi, jadi cadangkan dulu bila ada jadwal yang ingin dipertahankan:

```bash
crontab -l | sudo tee /root/crontab-$(whoami).bak > /dev/null
```

> [!CAUTION]
> `crontab -r` menghapus semua jadwal user tanpa bertanya. Untuk menghapus satu baris, gunakan `crontab -e` atau saring dengan `crontab -l | grep -v ... | crontab -`, lalu verifikasi dengan `crontab -l`.

## Format lima kolom

Di dalam berkas crontab, baris kosong diperbolehkan untuk kerapian dan komentar diawali `#`. Variabel lingkungan ditulis sebagai `NAME=value` dan berlaku untuk semua baris di bawahnya. Baris job memuat lima kolom waktu diikuti perintah:

```text
# menit jam tanggal bulan hari  perintah
*/15 * * * * /usr/local/bin/cek.sh >> /home/admin/cron.log 2>&1
0 2 * * 0 /usr/local/bin/backup.sh >> /home/admin/backup.log 2>&1
```

Urutan kolomnya adalah menit, jam, tanggal, bulan, lalu hari. Kelima kolom memakai aturan yang sama: `*` berarti setiap kemungkinan nilai, sebuah angka menetapkan nilai tertentu, `x-y` adalah rentang termasuk kedua ujungnya, `x,y` adalah daftar yang boleh berisi rentang seperti `5,10-13,17`, dan `*/x` berarti interval setiap `x` unit. Untuk hari, `0` dan `7` sama-sama berarti Minggu, `1` Senin, dan seterusnya. Nama tiga huruf seperti `Jan`, `Feb`, `Mon`, dan `Tue` juga diterima.

Bila kolom tanggal dan hari sama-sama diisi dengan nilai selain `*`, perintah dijalankan ketika salah satunya cocok. Contoh berikut berjalan pada tanggal 11 setiap bulan dan setiap hari Jumat pukul 12.15:

```text
15 12 11 * Fri command
```

Agar jadwal mudah diaudit, sebaiknya isi salah satu saja. Beberapa contoh lain:

```text
0 9 3 2 * /usr/local/bin/yearly_backup
*/5 9-16 * Jul 5 echo "Pemeriksaan"
58 23 * * 1-5 /usr/local/bin/daily_report
```

Baris pertama menjalankan backup tepat pukul 09.00 tanggal 3 Februari setiap tahun. Baris kedua berjalan tiap lima menit antara 09.00 dan 16.59 hanya pada Jumat bulan Juli; eksekusi terakhir terjadi pukul 16.55 karena lima menit setelahnya sudah melewati rentang. Baris ketiga menjalankan laporan harian pada hari kerja, dua menit sebelum tengah malam.

Tanda persen `%` yang tidak di-escape dianggap sebagai baris baru, dan semua teks setelahnya diserahkan ke perintah sebagai stdin. Karena itu, `date +\%F` perlu ditulis dengan backslash bila dipakai di dalam crontab.

## Environment dan output

Cron tidak memuat `~/.bashrc` atau `/etc/profile`, sehingga `PATH` sering terbatas dan perintah di `/usr/local/bin` tidak ditemukan. Tetapkan variabel di awal crontab dan gunakan path absolut:

```text
PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/bin
SHELL=/bin/bash
MAILTO=admin
30 1 * * * /usr/local/bin/backup.sh >> /var/log/backup-admin.log 2>&1
```

`SHELL` menentukan shell yang menafsirkan baris berikutnya, sedangkan `MAILTO` menentukan penerima email hasil job. Pengiriman email memerlukan konfigurasi server surat lokal atau relay SMTP tambahan; tanpa itu, output bisa hilang.

Job cron berjalan di latar belakang tanpa terminal pengendali, sehingga `crond` menampung output dan mengirimkannya lewat email kepada pemilik job bila tidak ada pengalihan. Untuk job sistem, email ditujukan ke akun `root`. Karena itu, arahkan stdout dan stderr ke berkas log dan pastikan direktori log dapat ditulis user tersebut. Bila job bisa berlangsung lebih lama dari intervalnya, tambahkan `flock` di dalam skrip agar eksekusi tidak tumpang tindih.

## Menguji dan memantau

Uji skrip manual sebagai user yang sama. Untuk menguji cron, buat jadwal sementara setiap menit, tunggu satu sampai dua menit, lalu hapus barisnya. Periksa eksekusi lewat journald atau berkas log:

```bash
systemctl status crond --no-pager
sudo journalctl -u crond -n 10 --no-pager
sudo tail -n 10 /var/log/cron
```

Contoh keluaran (nilai dapat berbeda):

```text
$ crontab -l
*/15 * * * * /usr/local/bin/cek.sh >> /home/admin/cron.log 2>&1
$ sudo journalctl -u crond -n 2 --no-pager
Dec 21 10:15:01 workstation crond[812]: (admin) CMD (/usr/local/bin/cek.sh >> /home/admin/cron.log 2>&1)
```

## Kontrol akses

Berkas `/etc/cron.allow` dan `/etc/cron.deny` mengatur user yang boleh memakai `crontab`. Bila `/etc/cron.allow` ada, hanya user di dalamnya yang diizinkan. Bila tidak ada, `/etc/cron.deny` berisi user yang ditolak; berkas kosong berarti semua user diizinkan. Periksa dengan `ls -l /etc/cron.allow /etc/cron.deny 2>/dev/null` sebelum mengubah kebijakan. Jangan mengunci user layanan yang masih membutuhkan cron. Rincian ada di halaman manual `crond(8)`, `crontab(1)`, dan `crontab(5)`.

## Checklist

- [ ] Saya memeriksa dan menyunting crontab dengan `crontab -l` dan `crontab -e`.
- [ ] Saya memahami lima kolom waktu, rentang, daftar, interval, dan aturan tanggal serta hari.
- [ ] Crontab memakai path absolut, variabel `PATH`, dan pengalihan output ke log.
- [ ] Saya tahu bahwa `%` harus di-escape dan bahwa output tanpa pengalihan menjadi email.
- [ ] Saya menguji skrip manual dan menguji jadwal memakai interval satu menit.
- [ ] Saya menghapus hanya baris latihan tanpa memakai `crontab -r`.

Pelajaran terkait: [Guided Exercise: Job User Berulang](/system-administration/136-guided-exercise-job-user-berulang), [Menjadwalkan Job Sistem Berulang](/system-administration/137-menjadwalkan-job-sistem-berulang), dan [Menjadwalkan Job User Tertunda](/system-administration/133-menjadwalkan-job-user-tertunda).
