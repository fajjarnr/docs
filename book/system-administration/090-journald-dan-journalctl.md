# Journald dan journalctl

Saat layanan bermasalah, log adalah sumber utama. RHEL 9 mengumpulkan log lewat dua jalur: journald yang menyimpan log terstruktur untuk systemd dan rsyslog yang menulis berkas teks di `/var/log`. `journalctl` membaca journal dan punya filter waktu, unit, serta prioritas yang membuat pencarian jauh lebih cepat daripada `grep` pada berkas besar.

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

Log dari proses yang stdout dan stderr-nya ditangkap systemd bisa dicari lewat unit. Jika aplikasi menulis langsung ke berkas, gunakan `tail` atau `grep` pada berkas tersebut, bukan journalctl.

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

## Persistensi dan konfigurasi

Secara default journal di RHEL 9 bisa hanya disimpan di memori, `/run/log/journal`, sehingga hilang setelah reboot. Untuk menyimpan log lintas boot, buat direktori berikut lalu restart journald:

```bash
mkdir -p /var/log/journal
systemd-tmpfiles --create --prefix /var/log/journal
systemctl restart systemd-journald
```

Konfigurasi ada di `/etc/systemd/journald.conf` dan potongan di `/etc/systemd/journald.conf.d/*.conf`. Pengaturan yang sering dipakai:

```ini
[Journal]
Storage=persistent
SystemMaxUse=1G
MaxRetentionSec=30day
ForwardToSyslog=yes
```

`Storage=persistent` menyimpan journal ke disk, `SystemMaxUse` membatasi total ukuran, dan `MaxRetentionSec` membatasi umur log. `ForwardToSyslog=yes` meneruskan pesan ke rsyslog bila Anda juga memakai berkas teks. Setelah mengubah konfigurasi, jalankan `systemctl restart systemd-journald`. Jangan menetapkan batas terlalu kecil sampai log penting terbuang sebelum sempat dianalisis.

## Ringkasan

Gunakan `journalctl` dengan `-b`, `-u`, `-p`, `-n`, dan `-f` untuk mempersempit log dengan cepat, lalu tambahkan `--since`, `--until`, dan `--grep` untuk rentang waktu. Aktifkan persistensi jika perlu riwayat lintas reboot, dan atur batas ukuran di `journald.conf`. Periksa `journalctl --disk-usage` secara berkala agar disk tidak penuh.
