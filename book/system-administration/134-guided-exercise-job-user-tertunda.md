# Guided Exercise: Job User Tertunda

Latihan ini memandu Anda menjadwalkan skrip sekali jalan dengan `at`, memantau antrean sampai job selesai, memeriksa isi job, lalu membatalkan job lain sebelum waktunya. Materi konsepnya ada di [Menjadwalkan Job User Tertunda](/system-administration/133-menjadwalkan-job-user-tertunda).

## Tujuan dan persiapan

Setelah latihan ini Anda dapat mengirim job `at`, memantau antrean dengan `watch atq`, menjadwalkan secara interaktif ke antrean tertentu, memeriksa isinya dengan `at -c`, menghapus job dengan `atrm`, dan memverifikasi hasil melalui berkas log. Gunakan pengguna biasa dengan akses `sudo`.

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

## Langkah 2: menjadwalkan dan memantau antrean

```bash
echo "$HOME/latihan-18/sekali.sh" | at now + 2 minutes
atq
watch atq
```

`watch atq` menyegarkan daftar antrean setiap dua detik. Setelah `atd` menjalankan job, job hilang dari daftar; tekan Ctrl+C untuk keluar dari `watch` dan kembali ke prompt. Catat nomor job dari keluaran `atq` sebelum job selesai, lalu periksa isinya:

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

Checkpoint: job hilang dari `atq` dan berkas hasil memuat waktu, pengguna, serta hostname. Karena `at` menjalankan perintah dengan `/bin/sh`, path absolut tetap dipakai di dalam skrip.

## Langkah 4: menjadwalkan secara interaktif ke antrean lain

Opsi `-q` memilih salah satu antrean `a` sampai `z`. Jalankan perintah berikut, lalu ketik baris perintahnya dan akhiri dengan Ctrl+D pada baris kosong:

```console
[user@host ~]$ at -q g teatime
warning: commands will be executed using /bin/sh
at> echo "Latihan antrean g selesai" >> "$HOME/latihan-18/antrean-g.txt"
at> Ctrl+d
job 6 at Fri Feb 17 16:00:00 2023
```

Lakukan hal yang sama untuk antrean `b` pada pukul `16:05`:

```console
[user@host ~]$ at -q b 16:05
at> echo "Latihan antrean b selesai" >> "$HOME/latihan-18/antrean-b.txt"
at> Ctrl+d
job 7 at Fri Feb 17 16:05:00 2023
```

`teatime` adalah penulisan alami untuk pukul 16:00. Nomor job dan tanggal di lingkungan Anda pasti berbeda, jadi gunakan nomor yang benar-benar muncul di `atq`.

## Langkah 5: memeriksa dan membatalkan job

```bash
atq
at -c <nomor-job-antrean-g> | tail -n 10
atrm <nomor-job-antrean-g>
atq
```

Checkpoint: `at -c` menampilkan perintah `echo` yang Anda ketik, dan setelah `atrm` nomor job itu hilang dari `atq`. Job antrean `b` boleh dibiarkan atau dibatalkan sesuai kebutuhan; tidak perlu menunggu sampai esok hari.

## Kriteria verifikasi

- `systemctl is-active atd` bernilai `active`.
- `~/latihan-18/at-hasil.txt` memuat waktu eksekusi, pengguna, dan hostname.
- `watch atq` menampilkan job sampai `atd` menghapusnya dari antrean.
- `at -c <nomor-job>` menampilkan perintah yang benar, baik yang dikirim lewat pipe maupun yang diketik interaktif.
- Job di antrean `g` dapat dibatalkan dengan `atrm` sehingga nomornya hilang dari `atq`.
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
