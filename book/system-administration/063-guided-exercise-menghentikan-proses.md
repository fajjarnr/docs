# Guided Exercise: Menghentikan Proses

Latihan ini membandingkan `SIGTERM` dan `SIGKILL`, mencoba menangguhkan serta melanjutkan proses, dan memastikan hanya PID yang sudah diverifikasi yang menerima sinyal. Jalankan sebagai user biasa di terminal lab; tidak perlu akses root.

## Tujuan dan persiapan

Setelah latihan, Anda dapat memilih sinyal yang tepat, membaca status proses setelah sinyal dikirim, dan membersihkan sisa proses latihan. Buka satu terminal bash dan periksa identitas Anda.

```bash
whoami
echo $$
```

## Langkah 1: Menghentikan proses normal dengan SIGTERM

```bash
sleep 300 &
NORMAL_PID=$!
ps -o pid,stat,cmd -p "$NORMAL_PID"
kill -TERM "$NORMAL_PID"
sleep 1
ps -p "$NORMAL_PID" -o pid,stat,cmd
```

Perintah `ps` terakhir harus tidak menampilkan proses. Ini adalah respons normal terhadap `SIGTERM`.

## Langkah 2: Proses yang mengabaikan SIGTERM

Jalankan proses yang memasang trap untuk mengabaikan `SIGTERM`.

```bash
bash -c 'trap "" TERM; while :; do sleep 1; done' &
STUBBORN_PID=$!
sleep 1
ps -o pid,stat,cmd -p "$STUBBORN_PID"
kill -TERM "$STUBBORN_PID"
sleep 1
ps -p "$STUBBORN_PID" -o pid,stat,cmd
```

Proses masih muncul dengan status `S`. Periksa apakah masih ada proses `sleep` anaknya dengan `pgrep -P "$STUBBORN_PID" -a` sebelum melanjutkan. Ini bukti bahwa `SIGTERM` dapat diabaikan.

## Langkah 3: Menghentikan paksa dengan SIGKILL

Pastikan PID yang dituju adalah proses latihan Anda, lalu kirim `SIGKILL`.

```bash
kill -KILL "$STUBBORN_PID"
sleep 1
ps -p "$STUBBORN_PID" -o pid,stat,cmd
pgrep -P "$STUBBORN_PID" -a
```

Proses utama harus hilang. Proses `sleep` anak dapat berakhir sendiri dalam waktu paling lama satu detik. Jika masih ada, hentikan dengan PID eksplisit.

## Langkah 4: Menangguhkan dan melanjutkan proses

```bash
sleep 300 &
CONT_PID=$!
kill -STOP "$CONT_PID"
sleep 1
ps -o pid,stat,cmd -p "$CONT_PID"
kill -CONT "$CONT_PID"
sleep 1
ps -o pid,stat,cmd -p "$CONT_PID"
kill -TERM "$CONT_PID"
```

Status pertama harus `T`, lalu kembali `S` setelah `SIGCONT`, dan proses berhenti setelah `SIGTERM`.

## Kriteria verifikasi

```bash
jobs -l
pgrep -af 'sleep 300|trap "" TERM'
```

Kriteria lulus: tidak ada job latar belakang tersisa, tidak ada proses latihan milik Anda yang masih berjalan, dan Anda dapat menjelaskan mengapa `SIGKILL` berhasil pada proses yang mengabaikan `SIGTERM`. Bandingkan urutan ini dengan penjelasan di [Menghentikan Proses](/system-administration/062-menghentikan-proses).

## Pembersihan dan pemulihan

Jika masih ada proses tersisa, hentikan dengan PID eksplisit. Jangan memakai pola lebar seperti `pkill -f sleep`.

```bash
pgrep -af 'sleep 300|trap "" TERM'
kill -TERM <PID>
```

Ganti `<PID>` dengan PID milik Anda dari keluaran `pgrep`. Tidak ada file atau konfigurasi yang diubah dalam latihan ini.

Pelajaran terkait: [Menghentikan Proses](/system-administration/062-menghentikan-proses), [State dan Siklus Hidup Proses](/system-administration/058-state-dan-siklus-hidup-proses), dan [Lab: Memantau dan Mengelola Proses](/system-administration/066-lab-memantau-dan-mengelola-proses).
