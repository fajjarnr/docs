# Journald dan journalctl

Saat layanan bermasalah, log adalah sumber utama. RHEL 9 mengumpulkan log lewat dua jalur: journald yang menyimpan log terstruktur untuk systemd dan rsyslog yang menulis file teks di `/var/log`. `journalctl` membaca journal dan punya filter waktu, unit, serta prioritas yang membuat pencarian jauh lebih cepat daripada `grep` pada file besar.

## Filter dasar journalctl

Beberapa query yang paling sering dipakai:

```bash
journalctl -b
journalctl -u sshd
journalctl -u nginx --since "1 hour ago"
journalctl -p err -b
journalctl -n 50
journalctl -f
```

`-b` membatasi ke boot saat ini. `-u` memfilter unit systemd. `-p` memfilter prioritas, mulai `emerg`, `alert`, `crit`, `err`, `warning`, `notice`, `info`, hingga `debug`. `-p err` menampilkan error dan yang lebih berat. `-n` menampilkan sejumlah baris terakhir, dan `-f` mengikuti log seperti `tail -f`.

Log dari proses yang stdout dan stderr-nya ditangkap systemd bisa dicari lewat unit. Jika aplikasi menulis langsung ke file, gunakan `tail` atau `grep` pada file tersebut, bukan journalctl.

## Rentang waktu dan pencarian teks

Filter waktu berguna saat log sudah panjang:

```bash
journalctl --since "2026-12-20 08:00:00" --until "2026-12-20 09:00:00"
journalctl -u httpd --since today --grep "timeout"
```

`--since` dan `--until` menerima format tanggal, jam, atau frasa seperti `yesterday` dan `1 hour ago`. `--grep` mencari teks di pesan. Gabungkan dengan `-u` atau `-p` untuk mempersempit hasil. Jika tidak tahu unitnya, cari dulu pesan errornya lalu telusuri ke unit terkait.

## Ukuran journal dan pembersihan

Journal bisa memakai ruang disk cukup besar. Periksa dulu sebelum membersihkan:

```bash
journalctl --disk-usage
journalctl --vacuum-time=14d
journalctl --vacuum-size=500M
```

Dua perintah `--vacuum` menghapus log lama secara permanen hingga batas waktu atau ukuran terpenuhi. Jalankan hanya setelah memastikan log yang dibutuhkan untuk investigasi sudah aman atau diekspor.

> [!CAUTION]
> `journalctl --vacuum-time` dan `--vacuum-size` menghapus log lama secara permanen tanpa konfirmasi. Ekspor potongan log yang relevan ke file lebih dulu, lalu periksa `journalctl --disk-usage` sebelum dan sesudahnya.

> [!TIP]
> Biasakan menyimpan bukti insiden dengan `journalctl ... --no-pager > /root/insiden.txt` sebelum membersihkan journal atau melakukan reboot. Lihat cara korelasi di [Korelasi dan Analisis Log Gangguan](/system-administration/092-korelasi-dan-analisis-log).

## Persistensi dan konfigurasi

Pada RHEL 9, defaultnya `Storage=auto`: journal ditulis persisten ke `/var/log/journal` bila direktori itu ada; jika tidak, journal hanya berada di `/run/log/journal` dan hilang setelah reboot. Untuk menyimpan log lintas boot, buat direktori berikut lalu restart journald:

```bash
sudo mkdir -p /var/log/journal
sudo systemd-tmpfiles --create --prefix /var/log/journal
sudo systemctl restart systemd-journald
```

Periksa isi direktori dan daftar boot yang tersedia:

```bash
sudo ls -lh /var/log/journal
journalctl --list-boots
```

Contoh output (nilai dapat berbeda):

```text
$ journalctl --list-boots
IDX BOOT ID                          FIRST ENTRY                  LAST ENTRY
  0 6d0f0c2a4b7e4f7c8e5d1a2b3c4d5e6f Mon 2026-12-21 01:00:00 UTC Mon 2026-12-21 08:15:00 UTC
 -1 5a1e9f8d7c6b5a4f3e2d1c0b9a8f7e6d Sun 2026-12-20 01:00:00 UTC Sun 2026-12-20 09:30:00 UTC
```

Setelah reboot atau insiden, `journalctl -b -1 -p err` membaca error dari boot sebelumnya. Simpan bukti tersebut ke file di luar journal sebelum menjalankan vacuum atau reboot berikutnya.

Konfigurasi ada di `/etc/systemd/journald.conf` dan potongan di `/etc/systemd/journald.conf.d/*.conf`. Pengaturan yang sering dipakai:

```ini
[Journal]
Storage=persistent
SystemMaxUse=1G
MaxRetentionSec=30day
ForwardToSyslog=yes
```

`Storage=persistent` menyimpan journal ke disk, `SystemMaxUse` membatasi total ukuran, dan `MaxRetentionSec` membatasi umur log. `ForwardToSyslog=yes` meneruskan pesan ke rsyslog bila Anda juga memakai file teks. Setelah mengubah konfigurasi, jalankan `systemctl restart systemd-journald`. Jangan menetapkan batas terlalu kecil sampai log penting terbuang sebelum sempat dianalisis.

## Contoh output

Melihat log `sshd` pada boot saat ini:

Contoh output (nilai dapat berbeda):

```text
$ journalctl -u sshd -b -n 3 --no-pager
Dec 20 08:01:12 lab01 sshd[912]: Server listening on 0.0.0.0 port 22.
Dec 20 08:01:12 lab01 sshd[912]: Server listening on :: port 22.
Dec 20 08:05:44 lab01 sshd[1234]: Accepted publickey for admin from 192.0.2.50 port 51234 ssh2
```

## Ringkasan

Gunakan `journalctl` dengan `-b`, `-u`, `-p`, `-n`, dan `-f` untuk mempersempit log dengan cepat, lalu tambahkan `--since`, `--until`, dan `--grep` untuk rentang waktu. Aktifkan persistensi jika perlu riwayat lintas reboot, dan atur batas ukuran di `journald.conf`. Periksa `journalctl --disk-usage` secara berkala agar disk tidak penuh.

Pelajaran terkait: [Rsyslog dan Rotasi Log](/system-administration/091-rsyslog-dan-logrotate), [Korelasi dan Analisis Log Gangguan](/system-administration/092-korelasi-dan-analisis-log), dan [Lab 19: Audit Akses dan Rotasi Log](/system-administration/094-lab-19-audit-log).
