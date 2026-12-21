# Lab: Memantau dan Mengelola Proses

Lab ini mensimulasikan gangguan proses yang umum: proses latar belakang pemakan CPU, proses yang mengabaikan `SIGTERM`, perintah foreground yang menggantung, dan pekerjaan dengan prioritas. Anda mengumpulkan bukti, menghentikan proses dengan aman, lalu memastikan tidak ada sisa.

## Tujuan

Setelah lab, Anda dapat mengidentifikasi proses bermasalah dengan `ps`, `top`, dan `/proc`, membedakan kapan `SIGTERM` cukup dan kapan `SIGKILL` diperlukan, mengelola job, serta menurunkan prioritas proses. Semua langkah dijalankan di mesin virtual lab dengan akses user biasa dan `sudo`.

## Persiapan

Ambil snapshot VM sebelum mulai karena lab menjalankan proses yang membebani CPU. Siapkan satu terminal bash dan direktori bukti.

```bash
mkdir -p ~/lab-proses
date -Is | tee ~/lab-proses/mulai.txt
uptime | tee -a ~/lab-proses/mulai.txt
nproc | tee -a ~/lab-proses/mulai.txt
free -h | tee -a ~/lab-proses/mulai.txt
```

## Langkah 1: Menangani proses pemakan CPU

```bash
timeout 600 yes > /dev/null &
TPID=$!
sleep 1
YES_PID=$(pgrep -P "$TPID" yes | head -1)
ps -o pid,ppid,user,stat,pcpu,pmem,etime,cmd -p "$YES_PID" | tee ~/lab-proses/yes.txt
cat /proc/"$YES_PID"/status | grep -E 'State|Threads|VmRSS' | tee -a ~/lab-proses/yes.txt
```

PID dari `timeout` adalah pembungkus. Temukan PID anak `yes`, catat bukti, lalu hentikan dengan `SIGTERM`.

```bash
kill -TERM "$YES_PID"
sleep 2
ps -p "$YES_PID" -o pid,stat,cmd
pgrep -P "$TPID" -a
```

Jika proses sudah hilang, tulis satu kalimat di catatan mengapa `SIGTERM` cukup untuk proses ini.

## Langkah 2: Menangani proses yang mengabaikan SIGTERM

```bash
bash -c 'trap "" TERM; while :; do sleep 1; done' &
STUBBORN_PID=$!
sleep 1
ps -o pid,ppid,user,stat,cmd -p "$STUBBORN_PID" | tee ~/lab-proses/trap.txt
kill -TERM "$STUBBORN_PID"
sleep 2
ps -p "$STUBBORN_PID" -o pid,stat,cmd | tee -a ~/lab-proses/trap.txt
```

Proses masih hidup setelah `SIGTERM`. Verifikasi PID sebelum eskalasi, lalu kirim `SIGKILL` dan periksa proses anaknya.

```bash
kill -KILL "$STUBBORN_PID"
sleep 1
ps -p "$STUBBORN_PID" -o pid,stat,cmd
pgrep -P "$STUBBORN_PID" -a
```

> [!CAUTION]
> Jangan mengirim `SIGKILL` ke PID yang belum diverifikasi. Cocokkan `pgrep -af` dan `echo $$` agar sinyal tidak mengenai shell Anda atau proses lain.

## Langkah 3: Menangani perintah foreground yang menggantung

Jalankan `sleep 1000`, tekan `Ctrl+Z`, lalu periksa dan lanjutkan job.

```bash
sleep 1000
```

Setelah shell kembali:

```bash
jobs -l
bg %+
jobs
kill -TERM %+
jobs
```

`%+` menunjuk job yang baru saja ditangguhkan. Ganti dengan nomor dari `jobs -l` bila perlu. Job harus hilang dari daftar setelah `kill -TERM`.

## Langkah 4: Mengatur prioritas

```bash
nice -n 10 sleep 300 &
NICE_PID=$!
ps -o pid,ni,cmd -p "$NICE_PID" | tee ~/lab-proses/nice.txt
renice 15 -p "$NICE_PID"
ps -o pid,ni,cmd -p "$NICE_PID" | tee -a ~/lab-proses/nice.txt
kill -TERM "$NICE_PID"
```

Nilai `NI` awal harus `10`, lalu berubah menjadi `15`. User biasa boleh menaikkan nilai nice pada prosesnya sendiri.

## Kriteria verifikasi

```bash
jobs -l
pgrep -af 'yes|trap "" TERM|sleep 1000|sleep 300'
ls -l ~/lab-proses
uptime
```

Kriteria lulus: tidak ada job atau proses latihan yang tersisa, direktori `~/lab-proses` memuat catatan baseline, `yes`, `trap`, dan `nice`, load average kembali normal, dan Anda dapat menjelaskan kapan `systemctl stop <unit>` lebih tepat daripada `kill` langsung untuk layanan yang dikelola `systemd`.

## Pembersihan dan pemulihan

Hentikan sisa proses dengan PID eksplisit milik Anda. Jangan memakai `pkill -f` dengan pola lebar.

```bash
pgrep -af 'yes|trap "" TERM|sleep 1000|sleep 300'
kill -TERM <PID>
rm -rf ~/lab-proses
```

Bila sistem masih terasa berat atau ada proses yang tidak dapat dihentikan, kembalikan VM ke snapshot bersih.

Pelajaran terkait: [Menghentikan Proses](/system-administration/062-menghentikan-proses), [Memantau Aktivitas Proses](/system-administration/064-memantau-aktivitas-proses), dan [Guided Exercise: Memantau Proses](/system-administration/065-guided-exercise-memantau-proses).
