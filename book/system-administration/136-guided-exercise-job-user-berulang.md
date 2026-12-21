# Guided Exercise: Job User Berulang

Latihan ini memandu Anda menambahkan skrip user ke crontab dengan interval satu menit, memverifikasi eksekusi lewat log dan journal `crond`, lalu menghapus hanya baris latihan. Konsepnya ada di [Menjadwalkan Job User Berulang](/system-administration/135-menjadwalkan-job-user-berulang).

## Tujuan dan persiapan

Setelah latihan ini Anda dapat menyusun baris crontab, memakai path absolut dan pengalihan log, memeriksa eksekusi cron, dan membersihkan jadwal uji tanpa menghapus jadwal lain. Gunakan user biasa dengan akses `sudo` untuk membaca log.

```bash
systemctl is-active crond
mkdir -p ~/latihan-18
cat > ~/latihan-18/cron-uji.sh <<'EOF'
#!/bin/bash
set -euo pipefail
printf '%s cron dijalankan oleh %s\n' "$(date '+%F %T')" "$(whoami)"
EOF
chmod +x ~/latihan-18/cron-uji.sh
~/latihan-18/cron-uji.sh
```

Cadangkan crontab yang mungkin sudah ada sebelum menambah jadwal:

```bash
crontab -l > ~/latihan-18/crontab-sebelum.txt 2>/dev/null || true
wc -l ~/latihan-18/crontab-sebelum.txt
```

## Langkah 1: menambahkan baris cron

Alih-alih mengedit manual, gabungkan isi crontab lama dengan satu baris baru, lalu pasang sebagai crontab:

```bash
{
  crontab -l 2>/dev/null || true
  echo "# lab136"
  printf '* * * * * %s/latihan-18/cron-uji.sh >> %s/latihan-18/cron.log 2>&1\n' "$HOME" "$HOME"
} > ~/latihan-18/crontab-baru.txt
cat ~/latihan-18/crontab-baru.txt
crontab ~/latihan-18/crontab-baru.txt
crontab -l
```

Nilai `$HOME` diperluas saat file dibuat, sehingga crontab berisi path absolut. Cron tidak memahami variabel shell seperti `$HOME` di dalam baris perintah.

## Langkah 2: menunggu dan memverifikasi eksekusi

Tunggu satu sampai dua menit, lalu periksa log dan journal:

```bash
tail -n 5 ~/latihan-18/cron.log
sudo journalctl -u crond -n 15 --no-pager
```

Contoh output (nilai dapat berbeda):

```text
$ tail -n 2 ~/latihan-18/cron.log
2026-12-21 10:42:01 cron dijalankan oleh admin
2026-12-21 10:43:01 cron dijalankan oleh admin
```

Checkpoint: `cron.log` memuat minimal satu baris dengan waktu dan nama user, dan journal `crond` mencatat perintah tersebut. Jika belum muncul, periksa `systemctl status crond`, `crontab -l`, dan izin eksekusi skrip.

## Langkah 3: membersihkan hanya baris latihan

> [!CAUTION]
> Jangan memakai `crontab -r` untuk membersihkan satu baris latihan. Perintah itu menghapus seluruh crontab tanpa konfirmasi.

```bash
crontab -l | grep -vE 'lab136|latihan-18' | crontab -
crontab -l
```

Checkpoint: baris `lab136` dan pemanggil `cron-uji.sh` sudah tidak ada, sedangkan jadwal lain tetap utuh. Bandingkan dengan `~/latihan-18/crontab-sebelum.txt` bila perlu.

## Kriteria verifikasi

- `crontab -l` tidak lagi memuat `lab136` atau `latihan-18`.
- Sebelum pembersihan, `~/latihan-18/cron.log` memuat baris berstempel waktu dan user.
- `sudo journalctl -u crond` menunjukkan eksekusi perintah untuk user Anda.
- Jadwal lain yang sudah ada sebelumnya tidak berubah.

## Pembersihan dan pemulihan

Pastikan tidak ada baris latihan tersisa, lalu hapus direktori kerja. Jika sebelumnya Anda memiliki crontab dan ingin memulihkan persis seperti semula, pasang kembali cadangannya:

```bash
crontab ~/latihan-18/crontab-sebelum.txt
rm -rf ~/latihan-18
```

Jika cadangan kosong, perintah itu memasang crontab kosong, setara dengan tidak memiliki jadwal.

Pelajaran terkait: [Menjadwalkan Job User Berulang](/system-administration/135-menjadwalkan-job-user-berulang), [Menjadwalkan Job Sistem Berulang](/system-administration/137-menjadwalkan-job-sistem-berulang), dan [Menjadwalkan Job User Tertunda](/system-administration/133-menjadwalkan-job-user-tertunda).
