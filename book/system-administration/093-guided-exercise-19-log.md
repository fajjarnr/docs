# Guided Exercise 19: Menelusuri Log Layanan

Latihan ini melatih alur investigasi log yang aman di RHEL 9: memfilter journal dengan unit, prioritas, waktu, dan boot, membaca file teks rsyslog, mengirim pesan uji dengan `logger`, lalu memastikan kejadian tertentu ditemukan di kedua saluran. Semua perintah hanya membaca dan menulis pesan uji berlabel, tidak mengubah layanan.

## Tujuan

Setelah latihan ini Anda dapat memakai `journalctl` dengan `-u`, `-p`, `--since`, `-b`, dan `-f`, membaca `/var/log/messages` dan `/var/log/secure`, serta menemukan kembali pesan yang Anda buat.

## Persiapan

Gunakan lab VM dengan akses sudo. Pastikan `systemd-journald` dan `rsyslog` aktif, lalu catat waktu saat ini untuk filter:

```bash
sudo systemctl is-active systemd-journald rsyslog
date '+%Y-%m-%d %H:%M:%S'
```

Mulai dari sesi kedua jika ingin memakai `-f`, karena mode follow menahan terminal.

## Langkah 1: filter unit dan prioritas

Lihat log layanan yang sedang berjalan, lalu bandingkan dengan filter error:

```bash
journalctl -u sshd -b -n 20 --no-pager
journalctl -u sshd -p err -b --no-pager
journalctl -u cron -p warning --since "1 hour ago" --no-pager
```

Perhatikan bahwa `-p err` hanya menampilkan error ke atas. Jika hasil kosong, itu normal untuk layanan sehat. Catat unit dan prioritas yang Anda pakai.

> [!TIP]
> Jika filter terlalu sempit dan hasilnya kosong, longgarkan dulu ke `-p warning` atau perluas rentang `--since`, lalu persempit bertahap. Dasar filtrasi ada di [Journald dan journalctl](/system-administration/090-journald-dan-journalctl).

## Langkah 2: filter waktu dan mode follow

Buka dua terminal. Di terminal pertama ikuti journal secara langsung:

```bash
journalctl -f -p notice
```

Di terminal kedua kirim pesan uji:

```bash
logger -t latihan19 "uji log waktu $(date +%H:%M:%S)"
```

Pesan harus muncul di terminal pertama. Hentikan dengan Ctrl+C, lalu cari kembali pesan itu dengan filter waktu dan grep:

```bash
journalctl --since "5 minutes ago" --grep latihan19 --no-pager
```

## Langkah 3: periksa file rsyslog

Pesan `logger` juga masuk ke file teks jika aturan rsyslog meneruskannya:

```bash
sudo grep latihan19 /var/log/messages
sudo tail -n 5 /var/log/secure
```

Jika pesan ada di journal tetapi tidak ada di `/var/log/messages`, periksa aturan di `/etc/rsyslog.conf` dan status layanan. Jangan ubah konfigurasi rsyslog di latihan ini.

## Langkah 4: temukan satu kejadian spesifik

Hasilkan kejadian autentikasi yang terkontrol. Di terminal lain, coba SSH ke localhost dengan kunci yang salah atau password salah beberapa kali, lalu cari catatannya:

```bash
ssh -o BatchMode=yes -o PasswordAuthentication=no localhost true || true
sudo grep -i "Failed\|authentication" /var/log/secure | tail -n 10
journalctl -u sshd --since "2 minutes ago" --no-pager | tail -n 20
```

Cocokkan waktu, PID, dan pesan di kedua sumber. Jika log SSH tidak muncul, cek apakah unitnya `sshd` atau `sshd.service` dan apakah ada konfigurasi rsyslog yang mengarahkan log autentikasi ke file lain.

## Verifikasi

Latihan dianggap berhasil jika Anda dapat menunjukkan:

- Output `journalctl -u sshd -b -n 20` yang berisi baris log.
- Pesan `latihan19` ditemukan lewat `journalctl --grep` dan di `/var/log/messages`.
- Percobaan autentikasi gagal terlihat di `/var/log/secure` dan journal dengan stempel waktu yang sesuai.
- Anda dapat menjelaskan perbedaan `-b`, `-u`, `-p`, `--since`, dan `-f`.

## Troubleshooting

Jika `journalctl -p err` kosong, coba `-p warning` atau hapus `-p` sementara. Jika `-f` tidak menampilkan apa pun, pastikan perintah berjalan dengan hak yang membaca journal dan Anda mengirim pesan di terminal terpisah. Jika `/var/log/secure` tidak ada, periksa aturan rsyslog dan paket yang menulis ke sana, misalnya `openssh-server`. Jangan lupa bahwa `logger` tanpa `-p` memakai fasilitas dan prioritas bawaan, sehingga mungkin tidak masuk file yang Anda harapkan; tambahkan `-p user.notice` bila perlu.

## Contoh output

Menemukan kembali pesan `latihan19` di journal dan file rsyslog:

Contoh output (nilai dapat berbeda):

```text
$ journalctl --since "5 minutes ago" --grep latihan19 --no-pager
Dec 20 10:15:22 lab01 latihan19[3456]: uji log waktu 10:15:22
$ sudo grep latihan19 /var/log/messages
2026-12-20T10:15:22.456789+07:00 lab01 latihan19[3456]: uji log waktu 10:15:22
```

Pelajaran terkait: [Journald dan journalctl](/system-administration/090-journald-dan-journalctl), [Rsyslog dan Rotasi Log](/system-administration/091-rsyslog-dan-logrotate), dan [Korelasi dan Analisis Log Gangguan](/system-administration/092-korelasi-dan-analisis-log).
