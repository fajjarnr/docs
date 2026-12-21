# Guided Exercise: System Journal

Latihan ini melatih penggunaan `journalctl` untuk memfilter unit, prioritas, waktu, dan metadata, serta mengikuti entri baru secara langsung. Anda memerlukan akses sudo dan `systemd-journald` yang aktif. Semua perintah hanya membaca journal atau mengirim pesan uji. Pelajari konsepnya di [Membaca Entri System Journal](/system-administration/147-membaca-entri-system-journal).

## Tujuan dan persiapan

Setelah latihan ini Anda dapat membaca journal berdasarkan unit dan prioritas, mengikuti entri baru, serta menemukan kembali pesan uji memakai tag dan rentang waktu. Siapkan dua terminal untuk mode follow.

```bash
sudo systemctl is-active systemd-journald
date '+%Y-%m-%d %H:%M:%S'
sudo journalctl --disk-usage
```

## Langkah 1: Filter unit dan prioritas

```bash
sudo journalctl -u sshd -b -n 10 --no-pager
sudo journalctl -u sshd -p err -b --no-pager | tail -n 10
sudo journalctl -u chronyd -p warning --since "1 hour ago" --no-pager
```

Opsi `-u sshd` hanya menampilkan pesan unit tersebut, sedangkan `-p err` menyaring prioritas. Jika hasil kosong, ulangi dengan `-p warning` atau hapus `-p`.

## Langkah 2: Ikuti journal secara langsung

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

## Langkah 3: Cari kembali dan periksa metadata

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

- `sudo journalctl -u sshd -b -n 10` menampilkan entri SSH atau output kosong yang wajar.
- Pesan `uji notice` dan `uji error` muncul saat mode follow berjalan.
- `sudo journalctl -t latihan-journal` menemukan kedua pesan dengan timestamp ISO.
- `sudo journalctl -p err --grep latihan-journal` hanya menampilkan pesan error.
- Anda dapat menjelaskan perbedaan `-b`, `-u`, `-p`, `-t`, `--since`, dan `-o short-iso`.

## Pembersihan dan pemulihan

Tidak ada file konfigurasi yang diubah. Entri uji tetap berada di journal sebagai catatan latihan. Pastikan tidak ada sesi `journalctl -f` yang masih berjalan dengan menekan Ctrl+C. Untuk membersihkan journal, pulihkan snapshot VM, jangan hapus isinya secara manual.

Pelajaran terkait: [Membaca Entri System Journal](/system-administration/147-membaca-entri-system-journal), [Guided Exercise: Menyimpan Journal](/system-administration/150-guided-exercise-menyimpan-journal), dan [Lab: Analisis dan Penyimpanan Log](/system-administration/153-lab-analisis-dan-penyimpanan-log).
