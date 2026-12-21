# Menyimpan System Journal

Journal yang hanya berada di memori hilang begitu sistem dimatikan, sehingga jejak insiden ikut hilang. Supaya entri tetap dapat dibaca setelah reboot, `systemd-journald` perlu diarahkan ke direktori persisten dan diberi batas ukuran yang masuk akal. Pelajaran ini membahas mode penyimpanan, batas bawaan yang sudah aktif, cara mengaktifkan persistensi, serta pembacaan boot sebelumnya.

## Volatile atau persisten

Direktif `Storage` di `/etc/systemd/journald.conf` menentukan tempat journal ditulis:

- `persistent`: journal masuk `/var/log/journal` dan bertahan lintas reboot. Direktori dibuat oleh `systemd-journald` bila belum ada.
- `volatile`: journal hanya masuk `/run/log/journal`. Karena `/run` berada di memori, isinya tidak selamat setelah reboot.
- `auto`: journal persisten bila `/var/log/journal` sudah ada, jika tidak maka volatil. Ini nilai default ketika `Storage` tidak diatur.
- `none`: journal tidak disimpan sama sekali, tetapi pesan masih bisa diteruskan ke layanan lain.

Nilai default RHEL 9 adalah penyimpanan di `/run/log`, yang dibersihkan setelah reboot. Keuntungan journal persisten adalah data historis langsung tersedia saat boot berikutnya, sehingga error yang menyebabkan crash bisa ditelusuri dari boot sebelumnya.

## Batas yang sudah berlaku

Journal persisten tidak menyimpan data selamanya. Mekanisme rotasi bawaan berjalan bulanan, dan ukurannya dibatasi sekitar 10 persen dari filesystem tempat journal berada serta tidak boleh menyisakan kurang dari 15 persen ruang bebas. Nilai ini bisa diubah di `/etc/systemd/journald.conf` untuk journal runtime maupun persisten.

Saat start, `systemd-journald` mencatat batas yang sedang dipakai:

```bash
journalctl | grep -E 'Runtime Journal|System Journal'
```

Contoh keluaran (nilai dapat berbeda):

```text
Mar 15 04:21:14 localhost systemd-journald[226]: Runtime Journal (/run/log/journal/4ec03abd2f7b40118b1b357f479b3112) is 8.0M, max 113.3M, 105.3M free.
Mar 15 04:21:19 servera.lab.example.com systemd-journald[719]: Runtime Journal (/run/log/journal/4ec03abd2f7b40118b1b357f479b3112) is 8.0M, max 113.3M, 105.3M free.
Mar 15 04:21:19 servera.lab.example.com systemd-journald[719]: System Journal (/run/log/journal/4ec03abd2f7b40118b1b357f479b3112) is 8.0M, max 4.0G, 4.0G free.
```

Tanda `|` pada `grep` berarti atau, jadi perintah menangkap baris `Runtime Journal` maupun `System Journal`. Baris Runtime menunjukkan batas journal volatil, sedangkan System menunjukkan batas penyimpanan persisten.

## Mengaktifkan penyimpanan persisten

Buat direktori journal, tetapkan `Storage=persistent`, lalu restart layanan. Pengubahan boleh dilakukan langsung di `/etc/systemd/journald.conf`, tetapi drop-in di `/etc/systemd/journald.conf.d/` lebih rapi karena tidak menyentuh file bawaan paket:

```bash
sudo mkdir -p /etc/systemd/journald.conf.d
sudo tee /etc/systemd/journald.conf.d/10-persistent.conf >/dev/null <<'EOF'
[Journal]
Storage=persistent
SystemMaxUse=500M
MaxRetentionSec=14day
EOF
sudo mkdir -p /var/log/journal
sudo systemd-tmpfiles --create --prefix=/var/log/journal
sudo systemctl restart systemd-journald
```

`systemd-tmpfiles` menetapkan kepemilikan dan izin direktori karena journal perlu ditulis oleh user `systemd-journal`. Setelah restart, direktori `/var/log/journal` berisi subdirektori bernama heksadesimal yang sesuai `/etc/machine-id`. Di dalamnya ada file berakhiran `.journal`, misalnya `system.journal` dan `user-1000.journal`, yang menyimpan entri terstruktur dan terindeks.

```bash
sudo ls -ld /var/log/journal
sudo ls -l /var/log/journal/$(cat /etc/machine-id) | head
sudo journalctl --list-boots
```

Contoh output (nilai dapat berbeda):

```text
$ sudo journalctl --list-boots
IDX BOOT ID                          FIRST ENTRY                 LAST ENTRY
  0 6d0f0c2a4b7e4f7c8e5d1a2b3c4d5e6f Mon 2026-12-21 01:00:00 UTC Mon 2026-12-21 08:15:00 UTC
 -1 5a1e9f8d7c6b5a4f3e2d1c0b9a8f7e6d Sun 2026-12-20 01:00:00 UTC Sun 2026-12-20 09:30:00 UTC
$ sudo journalctl --disk-usage
Archived and active journals take up 208.0M in the file system.
```

## Membaca boot tertentu

Dengan journal persisten, `journalctl` menampilkan entri dari boot saat ini sekaligus boot sebelumnya. Gunakan `-b` untuk membatasi hasil:

```bash
sudo journalctl -b
sudo journalctl -b 1 --no-pager
sudo journalctl -b 2 --no-pager
sudo journalctl -b -1 -p err --no-pager
```

Indeks positif menghitung boot dari awal daftar, sehingga `1` berarti boot pertama dan `2` boot kedua; keduanya hanya bermakna bila sistem sudah reboot setidaknya dua kali. Indeks negatif menghitung mundur dari boot saat ini, jadi `-1` adalah boot sebelumnya. Saat menyelidiki crash, biasanya yang dicari adalah boot sebelum crash terjadi.

## Membatasi ukuran dan retensi

Direktif yang berguna di bagian `[Journal]`:

- `SystemMaxUse`: total ukuran maksimum journal di disk, misalnya `500M`.
- `SystemKeepFree`: ruang disk minimum yang harus tetap bebas.
- `MaxRetentionSec`: umur maksimum entri, misalnya `14day`.
- `MaxFileSec`: umur maksimum satu file journal sebelum dirotasi.

Nilai yang terlalu kecil dapat membuang log penting sebelum sempat dianalisis. Periksa pemakaian dengan `sudo journalctl --disk-usage`. Untuk membersihkan log lama secara manual:

```bash
sudo journalctl --vacuum-size=500M
sudo journalctl --vacuum-time=14d
sudo journalctl --vacuum-files=5
```

> [!CAUTION]
> Opsi `--vacuum-size`, `--vacuum-time`, dan `--vacuum-files` menghapus file journal lama secara permanen tanpa konfirmasi. Ekspor potongan yang relevan dengan `sudo journalctl ... --no-pager | sudo tee /root/insiden.txt >/dev/null`, lalu periksa `journalctl --disk-usage` sebelum dan sesudahnya.

## Meneruskan pesan ke rsyslog

Jika rsyslog juga menulis file teks, pastikan journald meneruskan pesan. Direktif `ForwardToSyslog=yes` di bagian `[Journal]` mengaktifkannya. Pengaturan ini berguna ketika Anda memerlukan salinan teks untuk alat lama atau pengiriman ke server pusat, tetapi menambah pemakaian disk karena pesan disimpan di dua tempat. Setelah mengubah konfigurasi journald, selalu jalankan `sudo systemctl restart systemd-journald`.

> [!TIP]
> Simpan bukti insiden ke file di luar journal sebelum menjalankan vacuum atau reboot. Jika perlu membaca error boot sebelumnya, gunakan `sudo journalctl -b -1 -p err --no-pager`.

Rujukan untuk pengaturan ini adalah halaman manual `journald.conf(5)` dan `systemd-journald(8)`, serta bagian *Troubleshooting Problems Using Log Files* di https://access.redhat.com/documentation/en-us/red_hat_enterprise_linux/9/html-single/configuring_basic_system_settings/index#troubleshooting-problems-using-log-files_getting-started-with-system-administration.

## Checklist

- [ ] Jelaskan perbedaan `/run/log/journal` dan `/var/log/journal` serta arti `Storage=auto`, `persistent`, `volatile`, dan `none`.
- [ ] Kenali rotasi bulanan dan batas 10 persen atau 15 persen ruang bebas pada journal.
- [ ] Buat drop-in journald dan direktori `/var/log/journal` dengan izin benar.
- [ ] Batasi ukuran serta umur journal dengan `SystemMaxUse` dan `MaxRetentionSec`.
- [ ] Gunakan `--list-boots`, `-b 1`, dan `-b -1` sesuai kebutuhan.
- [ ] Gunakan `--disk-usage` dan `--vacuum-*` dengan hati-hati.

## Referensi

Man page `systemd-journald.conf`(5).

Pelajaran terkait: [Membaca Entri System Journal](/system-administration/147-membaca-entri-system-journal), [Guided Exercise: Menyimpan Journal](/system-administration/150-guided-exercise-menyimpan-journal), dan [Menjaga Waktu Tetap Akurat](/system-administration/151-menjaga-waktu-tetap-akurat).
