# Menyimpan System Journal

Secara default, journal dapat hanya berada di memori dan hilang setelah reboot. Untuk analisis setelah insiden atau reboot, journal perlu disimpan ke disk dan dibatasi ukurannya. Pelajaran ini membahas mode penyimpanan journald, cara mengaktifkan penyimpanan persisten, pengaturan retensi, dan membaca boot sebelumnya.

## Volatile atau persisten

`systemd-journald` menulis journal ke `/run/log/journal` atau `/var/log/journal` sesuai direktif `Storage=` di `/etc/systemd/journald.conf`:

- `auto`: default. Journal persisten jika `/var/log/journal` sudah ada; jika tidak, journal hanya di `/run/log/journal`.
- `persistent`: journal selalu disimpan ke `/var/log/journal` dan direktori dibuat bila belum ada.
- `volatile`: journal hanya disimpan di `/run/log/journal`.
- `none`: journal tidak disimpan ke disk.

`/run` berada di tmpfs, sehingga isinya hilang saat reboot. `/var/log/journal` berada di disk dan dapat dibaca lintas boot. Pengaturan dapat diubah di file utama atau lebih baik lewat drop-in di `/etc/systemd/journald.conf.d/*.conf`.

## Mengaktifkan penyimpanan persisten

Buat direktori journal dengan izin yang benar, lalu aktifkan direktif `Storage=persistent`:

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

`systemd-tmpfiles` menetapkan kepemilikan dan izin direktori karena journal perlu ditulis oleh user `systemd-journal`. Setelah restart, periksa direktori dan daftar boot:

```bash
sudo ls -ld /var/log/journal
sudo ls -l /var/log/journal/$(cat /etc/machine-id) | head
sudo journalctl --list-boots
```

Setelah reboot, `journalctl --list-boots` menampilkan lebih dari satu indeks boot. Indeks `0` adalah boot saat ini, `-1` adalah boot sebelumnya.

Contoh output (nilai dapat berbeda):

```text
$ sudo journalctl --list-boots
IDX BOOT ID                          FIRST ENTRY                 LAST ENTRY
  0 6d0f0c2a4b7e4f7c8e5d1a2b3c4d5e6f Mon 2026-12-21 01:00:00 UTC Mon 2026-12-21 08:15:00 UTC
 -1 5a1e9f8d7c6b5a4f3e2d1c0b9a8f7e6d Sun 2026-12-20 01:00:00 UTC Sun 2026-12-20 09:30:00 UTC
$ sudo journalctl --disk-usage
Archived and active journals take up 208.0M in the file system.
```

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
> Opsi `--vacuum-size`, `--vacuum-time`, dan `--vacuum-files` menghapus file journal lama secara permanen tanpa konfirmasi. Ekspor potongan log yang relevan dengan `sudo journalctl ... --no-pager | sudo tee /root/insiden.txt >/dev/null`, lalu periksa `journalctl --disk-usage` sebelum dan sesudahnya.

## Meneruskan pesan ke rsyslog

Jika rsyslog juga menulis file teks, pastikan journald meneruskan pesan. Direktif `ForwardToSyslog=yes` di bagian `[Journal]` mengaktifkannya. Pengaturan ini berguna ketika Anda memerlukan salinan teks untuk alat lama atau pengiriman ke server pusat, tetapi menambah pemakaian disk karena pesan disimpan di dua tempat. Setelah mengubah konfigurasi journald, selalu jalankan `sudo systemctl restart systemd-journald`.

> [!TIP]
> Simpan bukti insiden ke file di luar journal sebelum menjalankan vacuum atau reboot. Jika Anda perlu membaca error boot sebelumnya, gunakan `sudo journalctl -b -1 -p err --no-pager`.

## Checklist

- [ ] Jelaskan perbedaan `/run/log/journal` dan `/var/log/journal`.
- [ ] Pahami nilai `Storage=auto`, `persistent`, `volatile`, dan `none`.
- [ ] Buat drop-in journald dan direktori `/var/log/journal` dengan izin benar.
- [ ] Batasi ukuran serta umur journal dengan `SystemMaxUse` dan `MaxRetentionSec`.
- [ ] Gunakan `--list-boots`, `--disk-usage`, dan `--vacuum-*` dengan hati-hati.

Pelajaran terkait: [Membaca Entri System Journal](/system-administration/147-membaca-entri-system-journal), [Guided Exercise: Menyimpan Journal](/system-administration/150-guided-exercise-menyimpan-journal), dan [Menjaga Waktu Tetap Akurat](/system-administration/151-menjaga-waktu-tetap-akurat).
