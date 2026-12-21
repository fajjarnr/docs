# Korelasi dan Analisis Log Gangguan

Saat insiden terjadi, sering ada banyak pesan tersebar di beberapa file dan journal. Pesan tunggal jarang bercerita lengkap. Yang dibutuhkan adalah menyusun kronologi dan mencari kaitan antar kejadian: layanan mana gagal, siapa penggunanya, dan apakah ada perubahan di sistem pada saat yang sama. Pelajaran ini membahas cara mengorelasikan log dengan jejak waktu, unit, dan PID.

## Jejak waktu harus bisa dibandingkan

Langkah pertama selalu menyamakan konteks waktu. Periksa zona waktu di journal dan di file teks:

```bash
timedatectl status
journalctl -u sshd -n 3 -o short-iso
head -2 /var/log/messages
```

`-o short-iso` menampilkan timestamp ISO lengkap dengan offset, sehingga tidak tertukar saat membandingkan dengan file rsyslog. Jika jam host meleset atau tidak tersinkron, korelasi antar server menjadi tidak bisa dipercaya. Pastikan layanan waktu seperti `chronyd` berjalan dan jam yang dipakai konsisten. Semua catatan log harus dibaca dengan asumsi jam adalah bukti; jam yang salah membuat seluruh timeline salah.

## Memfilter noise dan memilih level

Log yang bising membuat kejadian penting tenggelam. Sempitkan dengan unit, level, dan waktu terlebih dahulu, baru periksa pesan yang tersisa:

```bash
journalctl -u nginx -p warning -b --no-pager
journalctl -u nginx --since "09:55" --until "10:05" | grep -iE "error|timeout|refused"
```

`-p warning` menampilkan peringatan dan yang lebih berat, sedangkan `-b` membatasi boot ini. Berbeda dengan journald, file rsyslog tidak punya level terstruktur, jadi gunakan `grep` pada istilah kunci di `/var/log/messages` atau `/var/log/secure`. Untuk pesan kustom, `logger -t mytag` memberi tag yang mudah difilter di kedua saluran log.

## Mengkorelasikan lewat unit dan PID

Satu insiden biasanya melibatkan beberapa unit. Cari unit yang gagal lebih dulu, lalu lihat apa yang terjadi di sekitarnya:

```bash
systemctl --failed
journalctl -u myapp.service -b -p err --no-pager
journalctl _PID=1234 -b
journalctl --since "10:00:00" --until "10:01:30" -u myapp -u systemd -u sshd
```

`_PID=1234` menampilkan pesan dari proses dengan PID tertentu, cocok untuk menelusuri satu proses anak. Gabungkan beberapa `-u` untuk melihat interaksi antar unit dalam irisan waktu yang sempit. Bila ada pesan `Out of memory` dari kernel atau `Failed to start`, cari kejadian tepat sebelum dan sesudahnya. Di `/var/log/secure`, pesan `sudo` dan autentikasi bisa menjelaskan perubahan konfigurasi yang memicu kegagalan.

## Menyusun timeline dan menyimpan bukti

Timeline yang baik berurutan, bersumber, dan bisa diverifikasi. Ekspor potongan log yang relevan ke file sebelum melakukan perbaikan atau membersihkan journal:

```bash
journalctl --since "2026-12-20 09:50" --until "2026-12-20 10:10" --no-pager > /root/insiden-myapp.txt
grep -E "10:0[0-5]" /var/log/secure >> /root/insiden-myapp.txt
sha256sum /root/insiden-myapp.txt
```

Simpan juga output `systemctl status` dan `journalctl --disk-usage` saat itu. Tulis catatan singkat: gejala, waktu mulai, perubahan terakhir, dan temuan. Tanpa bukti yang diekspor, `--vacuum` atau rotasi bisa menghapus data sebelum investigasi selesai.

> [!TIP]
> Ekspor bukti ke direktori terpisah dan catat checksum-nya sebelum menjalankan `journalctl --vacuum` atau perbaikan apa pun. Untuk membaca kedua saluran log, lihat [Journald dan journalctl](/system-administration/090-journald-dan-journalctl) dan [Rsyslog dan Rotasi Log](/system-administration/091-rsyslog-dan-logrotate).

## Contoh output

Membandingkan timestamp ISO dari percobaan SSH gagal:

Contoh output (nilai dapat berbeda):

```text
$ journalctl -u sshd -n 2 -o short-iso --no-pager
2026-12-20T10:00:03+0700 lab01 sshd[2301]: Failed password for invalid user admin from 192.0.2.55 port 40122 ssh2
2026-12-20T10:00:05+0700 lab01 sshd[2301]: Connection closed by invalid user admin 192.0.2.55 port 40122 [preauth]
```

## Ringkasan

Pastikan jam sinkron dan konsisten sebelum membandingkan sumber log. Persempit dengan unit, level, dan rentang waktu, lalu korelasikan beberapa unit dan PID di sekitar kejadian. Susun timeline dan ekspor potongan log penting sebagai bukti sebelum perbaikan atau pembersihan mengubah keadaan.

Pelajaran terkait: [Journald dan journalctl](/system-administration/090-journald-dan-journalctl), [Rsyslog dan Rotasi Log](/system-administration/091-rsyslog-dan-logrotate), dan [Guided Exercise 19: Menelusuri Log Layanan](/system-administration/093-guided-exercise-19-log).
