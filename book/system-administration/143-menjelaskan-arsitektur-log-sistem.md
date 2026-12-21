# Menjelaskan Arsitektur Log Sistem

Kernel dan berbagai proses mencatat kejadian yang terjadi saat sistem berjalan. Catatan itu dipakai untuk mengaudit sistem dan mencari akar gangguan; alat teks seperti `less` dan `tail` cukup untuk membacanya. RHEL 9 memakai sistem logging standar berbasis protokol syslog, dengan `systemd-journald` dan `rsyslog` sebagai dua komponen utamanya. Pelajaran ini menjelaskan dari mana pesan datang, bagaimana keduanya memprosesnya, dan kapan sebaiknya memakai masing-masing saluran.

## Alur log di RHEL 9

`systemd-journald` berada di jantung arsitektur logging. Ia mengumpulkan pesan dari banyak sumber: kernel, keluaran tahap awal proses boot, standard output dan standard error dari daemon, serta kejadian syslog. Pesan-pesan itu disusun ulang ke format baku lalu ditulis ke journal yang terstruktur dan terindeks. Secara bawaan, journal disimpan di sistem berkas yang tidak bertahan setelah reboot, sehingga entrinya hilang begitu mesin menyala ulang.

`rsyslog` membaca pesan syslog yang diterima journald begitu pesan itu tiba. Ia lalu memprosesnya dan menulis ke berkas log atau meneruskannya ke layanan lain sesuai konfigurasinya sendiri. Beda dengan journal, berkas yang dihasilkan rsyslog di bawah `/var/log` tetap ada setelah reboot. Rsyslog juga memilah pesan berdasarkan jenis program pengirim dan prioritasnya.

```bash
systemctl status systemd-journald rsyslog --no-pager
sudo journalctl -b -u sshd -n 5 --no-pager
sudo tail -n 5 /var/log/secure
```

Contoh keluaran (nilai dapat berbeda):

```text
$ sudo journalctl -b -u sshd -n 2 --no-pager
Dec 21 08:01:12 servera sshd[912]: Server listening on 0.0.0.0 port 22.
Dec 21 08:05:44 servera sshd[1234]: Accepted publickey for admin from 192.0.2.50 port 51234 ssh2
$ sudo tail -n 1 /var/log/secure
Dec 21 08:05:44 servera sshd[1234]: Accepted publickey for admin from 192.0.2.50 port 51234 ssh2
```

Kejadian yang sama sering muncul di kedua saluran dengan format berbeda. Journal menyimpan metadata terstruktur, sedangkan berkas rsyslog memakai teks syslog tradisional.

## File log di /var/log

Selain pesan syslog, direktori `/var/log` menampung berkas dari layanan lain. Beberapa berkas yang paling sering dibaca:

| Berkas log | Jenis pesan yang disimpan |
| --- | --- |
| `/var/log/messages` | Sebagian besar pesan syslog, kecuali autentikasi, pemrosesan email, eksekusi job terjadwal, dan pesan debug murni. |
| `/var/log/secure` | Pesan syslog tentang keamanan dan autentikasi. |
| `/var/log/maillog` | Pesan syslog tentang server email. |
| `/var/log/cron` | Pesan syslog tentang eksekusi job terjadwal. |
| `/var/log/boot.log` | Pesan konsol non-syslog tentang proses startup sistem. |

Tidak semua aplikasi memakai syslog untuk mengelola lognya. Apache Web Server, misalnya, menyimpan pesannya ke berkas di subdirektori `/var/log` sendiri. Aturan rsyslog di `/etc/rsyslog.conf` dan `/etc/rsyslog.d/` menentukan berkas tujuan untuk pesan syslog yang lewat lewat layanan ini.

## Fasilitas dan prioritas

Pesan syslog membawa fasilitas yang menunjukkan asalnya, seperti `authpriv`, `cron`, `mail`, atau `user`, serta sebuah prioritas. Urutan prioritas dari yang paling berat adalah `emerg`, `alert`, `crit`, `err`, `warning`, `notice`, `info`, dan `debug`. Aturan rsyslog memilih berkas tujuan berdasarkan kombinasi keduanya, misalnya `authpriv.*` dialihkan ke `/var/log/secure`.

`journalctl -p err` menampilkan pesan berprioritas `err` dan yang lebih berat. Perintah `logger` mengirim pesan uji dengan fasilitas dan prioritas yang Anda tentukan:

```bash
logger -p authpriv.notice -t uji "pesan uji arsitektur log"
sudo grep uji /var/log/secure
sudo journalctl -t uji -n 1 --no-pager
```

> [!NOTE]
> Pada instalasi minimal, `rsyslog` mungkin belum terpasang sehingga berkas seperti `/var/log/secure` tidak terbentuk. Journald tetap tersedia dan mencatat log sistem. Pasang `rsyslog` bila Anda memerlukan berkas syslog tradisional.

## Journal atau file syslog?

Gunakan `journalctl` untuk menelusuri kejadian berdasarkan unit, waktu, prioritas, PID, atau boot sebelumnya. Entri journal dapat bertahan melintasi reboot bila penyimpanan persisten diaktifkan. Gunakan berkas syslog ketika aplikasi menulis berkasnya sendiri, saat memakai alat teks seperti `grep` dan `awk`, atau saat rsyslog mengirim log ke sistem lain.

## Yang memengaruhi keandalan log

Tiga hal menentukan apakah log dapat dipakai saat insiden: jam yang akurat, penyimpanan yang persisten, dan retensi yang cukup. Jam yang meleset membuat korelasi antar sistem menjadi salah. Tanpa `/var/log/journal`, journal hilang setelah reboot. Tanpa rotasi atau batas ukuran, log dapat memenuhi disk. Ketiga topik itu dibahas di pelajaran berikutnya.

> [!TIP]
> Sebelum mengubah layanan atau memperbaiki gangguan, catat waktu mulai dan ekspor potongan log yang relevan. Bukti yang diekspor lebih aman daripada bergantung pada journal yang masih volatil.

Rincian layanan ada di halaman manual `systemd-journald.service(8)`, `rsyslogd(8)`, dan `rsyslog.conf(5)`.

## Checklist

- [ ] Jelaskan peran `systemd-journald` dan `rsyslog` dalam alur log RHEL 9.
- [ ] Sebutkan sumber pesan yang dikumpulkan journald, termasuk keluaran boot awal dan stdout daemon.
- [ ] Sebutkan isi `/var/log/messages`, `/var/log/secure`, `/var/log/maillog`, `/var/log/cron`, dan `/var/log/boot.log`.
- [ ] Gunakan `logger` untuk mengirim pesan uji dengan fasilitas dan prioritas tertentu.
- [ ] Pahami urutan prioritas syslog dan arti `journalctl -p err`.
- [ ] Tentukan kapan memakai `journalctl` dan kapan membaca berkas di `/var/log`.

Pelajaran terkait: [Membaca File Syslog](/system-administration/145-membaca-file-syslog), [Membaca Entri System Journal](/system-administration/147-membaca-entri-system-journal), dan [Menyimpan System Journal](/system-administration/149-menyimpan-system-journal).
