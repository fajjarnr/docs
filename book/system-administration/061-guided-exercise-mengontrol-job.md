# Guided Exercise: Mengontrol Job

Latihan ini melatih job control shell: menjalankan perintah di latar belakang, menangguhkan job foreground, melanjutkannya, dan menghentikannya berdasarkan nomor job atau PID. Semua perintah dijalankan sebagai user biasa di satu terminal bash; akses root tidak diperlukan.

## Tujuan dan persiapan

Setelah latihan, Anda dapat membaca keluaran `jobs -l`, memakai `bg` dan `fg`, serta menghentikan job dengan benar. Buka satu terminal dan catat nomor job yang muncul. Nomor job hanya berlaku di shell ini.

## Langkah 1: Menjalankan job latar belakang

```bash
echo $$
sleep 300 &
jobs -l
ps -o pid,ppid,stat,cmd -p $!
kill %1
jobs
```

Contoh output (nilai dapat berbeda):

```text
$ sleep 300 &
[1] 2145
$ jobs -l
[1]+  2145 Running                 sleep 300 &
$ ps -o pid,ppid,stat,cmd -p $!
    PID    PPID STAT CMD
   2145    2100 S    sleep 300
```

Perhatikan bahwa PPID proses `sleep` adalah PID shell Anda. Tanda `+` pada `jobs -l` menandai job bawaan. Hentikan job ini dengan `kill %1` sebelum melanjutkan.

## Langkah 2: Menangguhkan dan melanjutkan job foreground

Jalankan perintah berikut, lalu tekan `Ctrl+Z` saat perintah masih berjalan. Shell akan kembali dan menampilkan pesan `Stopped`.

```bash
sleep 300
```

Periksa job, lanjutkan di latar belakang, lalu pindahkan kembali ke foreground dan hentikan dengan `Ctrl+C`.

```bash
jobs
bg %+
jobs
fg %+
```

`%+` menunjuk job saat ini, yaitu job yang baru saja ditangguhkan. Setelah `Ctrl+C`, jalankan `jobs` dan pastikan job sudah hilang.

## Langkah 3: Menghentikan job dengan nomor job

```bash
sleep 300 &
jobs -l
kill %+
jobs
```

`%+` menunjuk job terbaru, atau ganti dengan nomor dari keluaran `jobs -l`. Jika job berstatus `Running`, `kill %+` mengirim `SIGTERM` dan job berhenti. Jika statusnya `Stopped`, lanjutkan dulu dengan `bg %+` atau gunakan `kill -KILL %+` setelah memahami risikonya.

## Langkah 4: Membandingkan PID dan nomor job

```bash
sleep 300 &
JOB_PID=$!
jobs -l
ps -o pid,ppid,stat,cmd -p "$JOB_PID"
kill -TERM "$JOB_PID"
sleep 1
ps -p "$JOB_PID" -o pid,stat,cmd
```

`ps` pada akhir langkah harus tidak menampilkan proses tersebut. Ini menunjukkan PID dapat dipakai walaupun job sudah tidak ada di daftar shell.

## Kriteria verifikasi

```bash
jobs
pgrep -af 'sleep 300'
```

Kriteria lulus: `jobs` tidak menampilkan job dari latihan, tidak ada proses `sleep 300` milik Anda yang tersisa, dan Anda dapat menjelaskan perbedaan nomor job dengan PID.

## Pembersihan dan pemulihan

Jika masih ada proses latihan, hentikan dengan PID eksplisit dari `pgrep -af 'sleep 300'`:

```bash
kill -TERM <PID>
```

Pastikan PID tersebut milik Anda dengan memeriksa keluaran `ps -o pid,user,cmd -p <PID>`. Latihan ini tidak membuat file atau mengubah konfigurasi. Perubahan job dan status proses hanya berlaku di sesi terminal ini.

Pelajaran terkait: [Mengontrol Job](/system-administration/060-mengontrol-job), [Menghentikan Proses](/system-administration/062-menghentikan-proses), dan [Lab: Memantau dan Mengelola Proses](/system-administration/066-lab-memantau-dan-mengelola-proses).
