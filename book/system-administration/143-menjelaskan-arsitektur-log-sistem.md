# Menjelaskan Arsitektur Log Sistem

Log adalah catatan kejadian yang dipakai untuk mendiagnosis gangguan, memeriksa keamanan, dan membuktikan perubahan pada sistem. RHEL 9 mengumpulkan log melalui dua komponen utama: `systemd-journald` dan `rsyslog`. Pelajaran ini menjelaskan alur pesan, perbedaan keduanya, dan kapan memakai masing-masing.

## Alur log di RHEL 9

Pesan log berasal dari kernel, layanan systemd yang menulis ke stdout atau stderr, aplikasi yang mengirim ke soket syslog, dan subsistem audit. `systemd-journald` menerima semua pesan itu dan menyimpannya sebagai entri terstruktur di journal biner. Setiap entri membawa metadata seperti unit, PID, UID, nama proses, dan prioritas, sehingga dapat difilter tanpa memindai seluruh teks.

Jika terpasang, `rsyslog` menerima pesan dari journald atau langsung dari soket syslog, lalu menuliskannya ke file teks di bawah `/var/log` sesuai aturan di `/etc/rsyslog.conf` dan `/etc/rsyslog.d/`. Layanan ini juga dapat meneruskan log ke server pusat. Periksa kedua layanan dengan:

```bash
systemctl status systemd-journald rsyslog --no-pager
sudo journalctl -b -u sshd -n 5 --no-pager
sudo tail -n 5 /var/log/secure
```

Contoh output (nilai dapat berbeda):

```text
$ sudo journalctl -b -u sshd -n 2 --no-pager
Dec 21 08:01:12 servera sshd[912]: Server listening on 0.0.0.0 port 22.
Dec 21 08:05:44 servera sshd[1234]: Accepted publickey for admin from 192.0.2.50 port 51234 ssh2
$ sudo tail -n 1 /var/log/secure
Dec 21 08:05:44 servera sshd[1234]: Accepted publickey for admin from 192.0.2.50 port 51234 ssh2
```

Kejadian yang sama sering muncul di kedua saluran dengan format berbeda. Journal menyimpan metadata terstruktur, sedangkan file rsyslog memakai teks syslog tradisional.

## Memahami fasilitas dan prioritas

Pesan syslog membawa fasilitas (asal pesan, misalnya `authpriv`, `cron`, `mail`, atau `user`) dan prioritas. Urutan prioritas dari yang paling berat: `emerg`, `alert`, `crit`, `err`, `warning`, `notice`, `info`, `debug`. Aturan rsyslog memilih file tujuan berdasarkan fasilitas dan prioritas, misalnya `authpriv.*` ke `/var/log/secure`.

`journalctl -p err` menampilkan pesan berprioritas `err` dan yang lebih berat. `logger` mengirim pesan uji dengan fasilitas dan prioritas yang ditentukan:

```bash
logger -p authpriv.notice -t uji "pesan uji arsitektur log"
sudo grep uji /var/log/secure
sudo journalctl -t uji -n 1 --no-pager
```

## Journal atau file syslog?

Gunakan `journalctl` untuk menelusuri kejadian berdasarkan unit, waktu, prioritas, PID, atau boot sebelumnya. Entri journal dapat bertahan melintasi reboot jika penyimpanan persisten aktif. Gunakan file syslog ketika aplikasi menulis file sendiri, saat memakai alat teks seperti `grep` dan `awk`, atau saat rsyslog mengirim log ke sistem lain.

> [!NOTE]
> Pada instalasi minimal, `rsyslog` mungkin belum terpasang sehingga file seperti `/var/log/secure` tidak terbentuk. Journald tetap tersedia dan mencatat log sistem. Pasang `rsyslog` jika Anda memerlukan file syslog tradisional.

## Yang memengaruhi keandalan log

Tiga hal menentukan apakah log dapat dipakai saat insiden: jam yang akurat, penyimpanan yang persisten, dan retensi yang cukup. Jam yang meleset membuat korelasi antar sistem salah. Tanpa `/var/log/journal`, journal hilang setelah reboot. Tanpa rotasi atau batas ukuran, log dapat memenuhi disk. Ketiga topik ini dibahas di pelajaran berikutnya.

> [!TIP]
> Sebelum mengubah layanan atau memperbaiki gangguan, catat waktu mulai dan ekspor potongan log yang relevan. Bukti yang diekspor lebih aman daripada mengandalkan journal yang masih volatile.

## Checklist

- [ ] Jelaskan peran `systemd-journald` dan `rsyslog` dalam alur log RHEL 9.
- [ ] Sebutkan lokasi file syslog utama dan jenis pesan yang dicatatnya.
- [ ] Gunakan `logger` untuk mengirim pesan uji dengan fasilitas dan prioritas tertentu.
- [ ] Pahami urutan prioritas syslog dan arti `journalctl -p err`.
- [ ] Tentukan kapan memakai `journalctl` dan kapan membaca file di `/var/log`.

Pelajaran terkait: [Membaca File Syslog](/system-administration/145-membaca-file-syslog), [Membaca Entri System Journal](/system-administration/147-membaca-entri-system-journal), dan [Menyimpan System Journal](/system-administration/149-menyimpan-system-journal).
