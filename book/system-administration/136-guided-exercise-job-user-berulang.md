# Guided Exercise: Job User Berulang

Latihan ini memandu Anda menambahkan skrip user ke crontab dengan interval satu menit, menunggu hasilnya memakai loop, memverifikasi eksekusi lewat log dan journal `crond`, lalu membersihkan hanya baris latihan. Konsepnya ada di [Menjadwalkan Job User Berulang](/system-administration/135-menjadwalkan-job-user-berulang).

## Tujuan dan persiapan

Setelah latihan ini Anda dapat menyusun baris crontab dengan rentang hari, memakai path absolut dan pengalihan log, menunggu hasil dengan `while` dan `sleep`, memeriksa eksekusi cron, dan membersihkan jadwal uji tanpa menghapus jadwal lain. Gunakan pengguna biasa dengan akses `sudo` untuk membaca log.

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

## Langkah 1: menentukan rentang hari

Bila jadwal hanya boleh berjalan dari sehari sebelum sampai sehari sesudah hari ini, ambil nama harinya lebih dulu. Opsi `-d` pada `date` menerima tanggal relatif dan `%a` mencetak singkatannya:

```bash
date
date -d "last day" +%a
date -d "next day" +%a
```

Gunakan tiga nama itu sebagai rentang pada kolom hari. Misalnya, bila hasilnya `Selasa`, `Rabu`, `Kamis` dalam bahasa Indonesia, sesuaikan dengan nama tiga huruf yang dikenal cron, seperti `Tue-Thu`.

## Langkah 2: menambahkan baris cron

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

Bila Anda menyunting lewat `crontab -e`, tekan Esc lalu ketik `:wq`; editor akan menutup dengan pesan `crontab: installing new crontab`. Nilai `$HOME` diperluas saat berkas dibuat, sehingga crontab berisi path absolut. Cron tidak memahami variabel shell seperti `$HOME` di dalam baris perintah.

## Langkah 3: menunggu dan memverifikasi eksekusi

Tunggu sampai berkas hasil muncul. Loop berikut memeriksa keberadaan berkas setiap satu detik dan berhenti begitu berkas dibuat:

```bash
while ! test -f "$HOME/latihan-18/cron.log"; do sleep 1s; done
tail -n 5 ~/latihan-18/cron.log
sudo journalctl -u crond -n 15 --no-pager
```

Contoh keluaran (nilai dapat berbeda):

```text
$ tail -n 2 ~/latihan-18/cron.log
2026-12-21 10:42:01 cron dijalankan oleh admin
2026-12-21 10:43:01 cron dijalankan oleh admin
```

Checkpoint: `cron.log` memuat minimal satu baris dengan waktu dan nama pengguna, dan journal `crond` mencatat perintah tersebut. Bila tidak muncul, periksa `systemctl status crond`, `crontab -l`, dan izin eksekusi skrip.

## Langkah 4: membersihkan hanya baris latihan

> [!CAUTION]
> Jangan memakai `crontab -r` untuk membersihkan satu baris latihan bila masih ada jadwal lain. Perintah itu menghapus seluruh crontab tanpa konfirmasi. Bila crontab hanya berisi job uji, `crontab -r` boleh dipakai dan `crontab -l` akan menjawab `no crontab for <user>`.

```bash
crontab -l | grep -vE 'lab136|latihan-18' | crontab -
crontab -l
```

Checkpoint: baris `lab136` dan pemanggil `cron-uji.sh` sudah tidak ada, sedangkan jadwal lain tetap utuh. Bandingkan dengan `~/latihan-18/crontab-sebelum.txt` bila perlu.

## Kriteria verifikasi

- Rentang hari dari `date -d "last day" +%a` sampai `date -d "next day" +%a` dapat dinyatakan dalam kolom hari crontab.
- `crontab -l` tidak lagi memuat `lab136` atau `latihan-18`.
- Sebelum pembersihan, `~/latihan-18/cron.log` memuat baris berstempel waktu dan pengguna.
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
