# Guided Exercise: System Journal

Latihan ini melatih pencarian journal berdasarkan PID, UID, prioritas, rentang waktu, unit, dan metadata, lalu mengikuti entri baru secara langsung. Anda memerlukan akses sudo dan `systemd-journald` yang aktif. Semua perintah hanya membaca journal atau mengirim pesan uji. Konsepnya ada di [Membaca Entri System Journal](/system-administration/147-membaca-entri-system-journal).

## Tujuan dan persiapan

Setelah latihan ini Anda dapat menyeleksi entri memakai field `_PID` dan `_UID`, membatasi hasil dengan `-p` dan `--since`, serta menemukan kembali pesan uji memakai tag. Siapkan dua terminal untuk mode follow.

```bash
sudo systemctl is-active systemd-journald
date '+%Y-%m-%d %H:%M:%S'
sudo journalctl --disk-usage
```

Tekan `q` setiap kali journal berada di dalam pager.

## Langkah 1: Filter berdasarkan PID dan UID

Proses `systemd` selalu berjalan sebagai PID 1. Tampilkan hanya entri yang berasal dari proses itu:

```bash
sudo journalctl _PID=1 -n 10 --no-pager
```

Field `_UID` menyaring entri berdasarkan UID pemilik proses. Nilai 81 adalah UID yang dipakai layanan `dbus-broker-lau` pada sistem yang memakai bus tersebut:

```bash
sudo journalctl _UID=81 --no-pager | head -n 10
```

Hasil bisa kosong pada sistem yang tidak menjalankan layanan dengan UID tersebut. Itu bukan kesalahan; pilih UID proses lain yang sedang berjalan jika ingin melihat bentuk filternya.

## Langkah 2: Filter prioritas atau unit dan prioritas

Prioritas `warning` ke atas biasanya sudah cukup untuk melihat masalah tanpa dibanjiri pesan rutin:

```bash
sudo journalctl -p warning --no-pager | tail -n 20
sudo journalctl -u sshd -b -n 10 --no-pager
sudo journalctl -u sshd -p err -b --no-pager | tail -n 10
```

Jika hasil kosong, ulangi dengan `-p notice` atau hapus filter prioritasnya.

## Langkah 3: Batasi rentang waktu

Tiga bentuk waktu yang berguna:

```bash
sudo journalctl --since "-10min" --no-pager | tail -n 10
sudo journalctl --since 9:00:00 _SYSTEMD_UNIT="sshd.service" --no-pager
sudo journalctl -u chronyd --since "1 hour ago" -p warning --no-pager
```

Ketika jam saja yang ditulis, journal menganggap tanggalnya hari ini. Perlu diingat bahwa kelas sering memakai zona waktu UTC; jika Anda ingin hasil mulai pukul 09:00 waktu setempat, sesuaikan nilai `--since` dengan selisih offset terhadap UTC, atau terima bahwa pukul 09:00 mengacu pada zona waktu mesin.

## Langkah 4: Ikuti journal secara langsung

Di terminal pertama, ikuti entri berprioritas `notice` ke atas:

```bash
sudo journalctl -f -p notice
```

Di terminal kedua, kirim dua pesan uji:

```bash
logger -p notice -t latihan-journal "uji notice $(date +%T)"
logger -p err -t latihan-journal "uji error $(date +%T)"
```

Kedua pesan harus muncul di terminal pertama. Tekan Ctrl+C untuk berhenti.

## Langkah 5: Cari kembali dan periksa metadata

```bash
sudo journalctl -t latihan-journal --since "5 minutes ago" -o short-iso --no-pager
sudo journalctl -p err --since "5 minutes ago" --grep latihan-journal --no-pager
sudo journalctl -t latihan-journal -o verbose --no-pager | head -n 30
sudo journalctl _COMM=logger --since "5 minutes ago" --no-pager | tail -n 5
```

Contoh output (nilai dapat berbeda):

```text
2026-12-21T09:25:10+0700 servera latihan-journal[3512]: uji notice 09:25:10
2026-12-21T09:25:10+0700 servera latihan-journal[3513]: uji error 09:25:10
```

Format `verbose` menampilkan field seperti `_PID`, `_UID`, `_COMM`, `SYSLOG_IDENTIFIER`, dan `PRIORITY`. Filter `_COMM=logger` menampilkan entri yang dikirim proses `logger`.

## Kriteria verifikasi

Latihan berhasil jika:

- `journalctl _PID=1` menampilkan entri dari proses systemd dengan PID 1.
- `journalctl _UID=81` menampilkan entri layanan yang memakai UID itu, atau hasil kosong yang wajar.
- `journalctl -p warning` hanya menampilkan peringatan dan prioritas lebih berat.
- Pesan `uji notice` dan `uji error` muncul saat mode follow berjalan.
- `journalctl -t latihan-journal` menemukan kedua pesan dengan timestamp ISO.
- `journalctl -p err --grep latihan-journal` hanya menampilkan pesan error.
- Anda dapat menjelaskan perbedaan `-b`, `-u`, `-p`, `-t`, `--since`, dan `-o short-iso`.

## Pembersihan dan pemulihan

Tidak ada file konfigurasi yang diubah. Entri uji tetap berada di journal sebagai catatan latihan. Pastikan tidak ada sesi `journalctl -f` yang masih berjalan dengan menekan Ctrl+C. Untuk membersihkan journal, pulihkan snapshot VM, jangan hapus isinya secara manual.

Pelajaran terkait: [Membaca Entri System Journal](/system-administration/147-membaca-entri-system-journal), [Guided Exercise: Menyimpan Journal](/system-administration/150-guided-exercise-menyimpan-journal), dan [Lab: Analisis dan Penyimpanan Log](/system-administration/153-lab-analisis-dan-penyimpanan-log).
