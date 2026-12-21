# Guided Exercise: Job User Tertunda

Latihan ini memandu Anda menjadwalkan skrip sekali jalan dengan `at`, memeriksa antrean, membuktikan hasilnya, lalu membatalkan job lain. Materi konsepnya ada di [Menjadwalkan Job User Tertunda](/system-administration/133-menjadwalkan-job-user-tertunda).

## Tujuan dan persiapan

Setelah latihan ini Anda dapat mengirim job `at`, memeriksa isinya dengan `at -c`, menghapus job dengan `atrm`, dan memverifikasi hasil melalui file log. Gunakan user biasa dengan akses `sudo`.

```bash
rpm -q at || sudo dnf install -y at
sudo systemctl enable --now atd
systemctl is-active atd
mkdir -p ~/latihan-18
```

## Langkah 1: membuat skrip sekali jalan

```bash
cat > ~/latihan-18/sekali.sh <<'EOF'
#!/bin/bash
set -euo pipefail

{
  printf 'Job at selesai pada %s\n' "$(date '+%F %T')"
  printf 'Dijalankan oleh: %s\n' "$(whoami)"
  printf 'Host: %s\n' "$(hostname -s)"
} > "$HOME/latihan-18/at-hasil.txt"
EOF
chmod +x ~/latihan-18/sekali.sh
bash -n ~/latihan-18/sekali.sh && echo "sintaks valid"
```

Skrip menulis sendiri ke `$HOME/latihan-18/at-hasil.txt`, sehingga tidak bergantung pada pengalihan output `at`.

## Langkah 2: menjadwalkan dengan at

```bash
echo "$HOME/latihan-18/sekali.sh" | at now + 2 minutes
atq
```

Catat nomor job dari keluaran `atq`. Periksa isi job sebelum dijalankan:

```bash
at -c <nomor-job> | tail -n 15
```

Checkpoint: `atq` menampilkan satu job dengan waktu sekitar dua menit dari sekarang, dan `at -c` memperlihatkan baris path skrip Anda.

## Langkah 3: memverifikasi eksekusi

Tunggu sampai waktu yang dijadwalkan lewat, lalu periksa antrean dan hasil:

```bash
atq
cat ~/latihan-18/at-hasil.txt
```

Contoh output (nilai dapat berbeda):

```text
$ atq
$ cat ~/latihan-18/at-hasil.txt
Job at selesai pada 2026-12-21 10:42:03
Dijalankan oleh: admin
Host: workstation
```

Checkpoint: job hilang dari `atq` dan file hasil memuat waktu, user, serta hostname.

## Langkah 4: menguji pembatalan

Jadwalkan job yang tidak perlu dijalankan, lalu batalkan:

```bash
echo "echo 'tidak boleh jalan' > $HOME/latihan-18/batal.txt" | at now + 1 day
atq
atrm <nomor-job>
atq
ls ~/latihan-18/batal.txt 2>/dev/null || echo "job dibatalkan"
```

Checkpoint: setelah `atrm`, nomor job hilang dari `atq`. Tidak perlu menunggu sehari; cukup pastikan antrean bersih.

## Kriteria verifikasi

- `systemctl is-active atd` bernilai `active`.
- `~/latihan-18/at-hasil.txt` memuat waktu eksekusi, user, dan hostname.
- `at -c <nomor-job>` sebelum eksekusi menampilkan perintah skrip yang benar.
- Tidak ada job uji tersisa di `atq` setelah pembersihan.

## Pembersihan dan pemulihan

Tidak ada konfigurasi sistem yang berubah selain status layanan `atd`. Batalkan job yang masih tertunda, lalu hapus direktori latihan:

```bash
atq
atrm <nomor-job> 2>/dev/null || true
rm -rf ~/latihan-18
```

Jika `atd` sebelumnya tidak aktif, hentikan kembali dengan `sudo systemctl stop atd` tanpa menonaktifkannya permanen.

Pelajaran terkait: [Menjadwalkan Job User Tertunda](/system-administration/133-menjadwalkan-job-user-tertunda), [Menjadwalkan Job User Berulang](/system-administration/135-menjadwalkan-job-user-berulang), dan [Menjadwalkan Job Sistem Berulang](/system-administration/137-menjadwalkan-job-sistem-berulang).
