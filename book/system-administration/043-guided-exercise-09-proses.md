# Guided Exercise 09: Memantau dan Menghentikan Proses

Latihan ini melatih job control shell, pengiriman sinyal, pengaturan prioritas, dan pemeriksaan hubungan induk-anak sebelum menghentikan proses. Semua perintah aman dijalankan sebagai user biasa di terminal lab; tidak perlu akses root.

## Tujuan dan Persiapan

Setelah latihan, Anda dapat menempatkan proses di latar belakang, menangguhkan dan melanjutkan job, menemukan PID dengan benar, serta menghentikan proses dengan sinyal yang tepat. Buka satu terminal bash. Catat nomor job dan PID yang muncul; nomor job hanya berlaku di shell yang sama.

## Langkah

1. Lihat identitas shell Anda, lalu jalankan proses latar belakang.

```bash
echo $$
ps -o pid,ppid,stat,cmd -p $$
sleep 300 &
jobs -l
```

`$!` menyimpan PID proses terakhir yang dijalankan di latar belakang. Periksa proses itu dan bandingkan PPID-nya, lalu hentikan agar job berikutnya memakai nomor `%1`.

```bash
ps -o pid,ppid,stat,etime,cmd -p $!
kill -TERM $!
sleep 1
jobs
```

2. Uji penangguhan dan kelanjutan job foreground.

```bash
sleep 300
```

Tekan `Ctrl+Z`. Shell kembali dengan pesan `Stopped`. Periksa lalu lanjutkan di latar belakang.

```bash
jobs
bg %1
jobs
fg %1
```

Tekan `Ctrl+C` untuk menghentikan job foreground. Jika `%1` bukan job yang benar, sesuaikan nomor dengan keluaran `jobs`.

3. Uji sinyal pada job latar belakang. Jalankan proses baru, kirim `SIGTERM`, lalu pastikan hilang.

```bash
sleep 300 &
JOB_PID=$!
kill -TERM "$JOB_PID"
sleep 1
ps -p "$JOB_PID" -o pid,stat,cmd
jobs
```

Jika proses masih ada, periksa statusnya. Job berstatus `T` (stopped) perlu dilanjutkan dengan `bg` atau `kill -CONT` sebelum sinyal biasa diproses. Untuk paksaan pada job yang benar-benar macet, `kill -KILL "$JOB_PID"` dapat dipakai.

4. Amati hubungan induk dan anak. Jalankan shell yang melahirkan dua proses anak, catat PID induk dan anak, lalu hentikan dari bawah ke atas.

```bash
bash -c 'sleep 300 & sleep 300 & wait' &
PARENT=$!
sleep 1
CHILDREN=$(pgrep -P "$PARENT")
printf 'induk=%s anak=%s\n' "$PARENT" "$CHILDREN"
ps -o pid,ppid,stat,cmd -p "$PARENT" --ppid "$PARENT"
kill -TERM "$PARENT"
sleep 1
ps -o pid,ppid,stat,cmd -p $CHILDREN
kill -TERM $CHILDREN
sleep 1
ps -p "$PARENT" -o pid,stat,cmd
```

Perhatikan bahwa membunuh induk tidak otomatis membunuh anak; anak diadopsi proses lain dan tetap berjalan sampai Anda menghentikannya sendiri.

5. Uji prioritas dengan `nice` dan `renice`.

```bash
nice -n 10 sleep 300 &
NICE_PID=$!
ps -o pid,ni,cmd -p "$NICE_PID"
renice 15 -p "$NICE_PID"
ps -o pid,ni,cmd -p "$NICE_PID"
kill -TERM "$NICE_PID"
```

Nilai `NI` awal harus 10 lalu berubah menjadi 15. User biasa boleh menaikkan nilai nice (menurunkan prioritas) pada prosesnya sendiri.

## Verifikasi

Jalankan `jobs` dan pastikan tidak ada job latar belakang tersisa dari latihan. Periksa `ps -p "$PARENT"` dan `ps -p "$NICE_PID"` tidak menemukan proses. Untuk memeriksa sisa `sleep 300`, gunakan `pgrep -af 'sleep 300'`, lalu pastikan setiap PID yang tersisa bukan milik terminal atau proses lain.

## Troubleshooting

Pesan `No such process` berarti PID sudah berhenti sebelum sinyal dikirim. Pesan `Operation not permitted` pada `renice` terjadi bila Anda mencoba menaikkan prioritas proses atau menyentuh proses milik user lain. Jika `%1` menunjuk job yang salah, lihat `jobs -l` lalu gunakan PID secara eksplisit. Jangan memakai `pkill -f sleep` secara membabi buta karena dapat mengenai proses tidur milik layanan atau user lain.
