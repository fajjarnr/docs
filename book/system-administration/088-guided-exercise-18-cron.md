# Guided Exercise 18: Menjadwalkan Tugas

Latihan ini memandu Anda membuat satu tugas cron per-user dan satu tugas sekali jalan dengan `at`, lalu memastikan keduanya meninggalkan jejak yang bisa diperiksa. Semua pekerjaan dilakukan di VM lab dengan akun biasa dan `sudo` untuk pemasangan paket bila perlu.

## Tujuan

Setelah latihan ini Anda dapat membuat jadwal cron yang menulis ke log, memverifikasi eksekusinya lewat journald dan berkas log, membuat serta membatalkan job `at`, dan membersihkan jadwal uji tanpa menyentuh jadwal lain.

## Persiapan

Pastikan `cronie` dan `at` terpasang serta daemonnya aktif. Buat direktori kerja dan skrip uji:

```bash
sudo dnf install -y cronie at
sudo systemctl enable --now crond atd
mkdir -p ~/latihan18
cat > ~/latihan18/cetak-waktu.sh <<'EOF'
#!/bin/bash
set -euo pipefail
printf '%s cron dijalankan oleh %s\n' "$(date -Is)" "$(whoami)"
EOF
chmod +x ~/latihan18/cetak-waktu.sh
```

Uji skrip sekali secara manual sebelum dijadwalkan: `~/latihan18/cetak-waktu.sh`. Catat isi `crontab -l 2>/dev/null` saat ini dan simpan ke `~/latihan18/crontab-sebelum.txt` agar bisa dibandingkan nanti.

## Langkah 1: cron per-user

Buka crontab dengan `crontab -e`, lalu tambahkan satu baris yang menjalankan skrip setiap menit. Gunakan path absolut dan arahkan output ke log:

```text
* * * * * /home/NAMA_USER/latihan18/cetak-waktu.sh >> /home/NAMA_USER/latihan18/cron.log 2>&1
```

Ganti `NAMA_USER` dengan hasil `whoami`. Simpan dan keluar. Verifikasi isi dengan `crontab -l`, lalu tunggu satu sampai dua menit. Periksa hasilnya:

```bash
tail -n 5 ~/latihan18/cron.log
sudo journalctl -u crond -n 20 --no-pager
```

Checkpoint: berkas log berisi baris dengan stempel waktu dan nama user, dan journal `crond` menunjukkan sesi menjalankan perintah tersebut. Jika log belum muncul setelah dua menit, periksa apakah daemon `crond` aktif dan apakah baris crontab tidak punya salah ketik.

## Langkah 2: job at sekali jalan

Buat skrip terpisah yang menulis bukti unik, lalu jadwalkan dua menit dari sekarang:

```bash
cat > ~/latihan18/sekali.sh <<'EOF'
#!/bin/bash
printf '%s job at selesai di %s\n' "$(date -Is)" "$(hostname)" > /home/NAMA_USER/latihan18/at-hasil.txt
EOF
chmod +x ~/latihan18/sekali.sh
echo "$HOME/latihan18/sekali.sh" | at now + 2 minutes
atq
```

Ganti `NAMA_USER` pada isi skrip dengan user Anda atau gunakan `$HOME` dengan jalur literal. Catat nomor job dari `atq`. Setelah sekitar dua menit, periksa:

```bash
atq
cat ~/latihan18/at-hasil.txt
```

Checkpoint: `atq` tidak lagi menampilkan nomor job tersebut dan berkas `at-hasil.txt` berisi waktu serta hostname. Jika job gagal, `at` biasanya mengirim pesan ke mail lokal; tanpa MTA, periksa dengan menjalankan ulang skrip secara manual dan bandingkan.

## Langkah 3: membersihkan jadwal uji

Hapus baris cron yang baru ditambahkan dengan `crontab -e`, atau pulihkan bila Anda sebelumnya sudah punya crontab lain:

```bash
crontab -l
```

Pastikan baris latihan sudah tidak ada. Jika masih ada job `at` yang tertunda, batalkan dengan `atrm NOMOR`. Matikan daemon uji hanya jika tidak dipakai lab lain: `sudo systemctl disable --now atd` tidak diperlukan untuk latihan ini; cukup pastikan tidak ada job tersisa.

## Troubleshooting

Jika cron tidak berjalan, periksa `systemctl status crond`, `journalctl -u crond -n 50`, dan pastikan baris diakhiri newline. Ingat cron memakai PATH minimal, jadi path absolut penting. Jika `at` menolak job, pastikan `atd` aktif dengan `systemctl is-active atd`. Jangan memakai `crontab -r` untuk membersihkan satu baris; itu menghapus seluruh crontab tanpa konfirmasi.
