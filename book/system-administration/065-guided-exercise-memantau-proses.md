# Guided Exercise: Memantau Proses

Latihan ini mengamati dampak satu proses pemakan CPU terhadap beban sistem, lalu membaca detailnya dengan `ps`, `top`, dan `/proc`. Anda menjalankan semuanya sebagai user biasa dengan pembatas waktu agar beban berhenti sendiri.

## Tujuan dan persiapan

Setelah latihan, Anda dapat membaca load average, mengurutkan proses berdasarkan CPU, dan menemukan detail proses di `/proc`. Buka satu terminal bash, lalu lihat kondisi awal sistem.

```bash
uptime
nproc
free -h
```

Catat angka awal untuk dibandingkan. Periksa juga bahwa tidak ada proses `yes` milik Anda yang sedang berjalan dengan `pgrep -af '^yes$'`.

## Langkah 1: Menjalankan beban CPU terbatas

```bash
timeout 90 yes > /dev/null &
TPID=$!
sleep 1
YES_PID=$(pgrep -P "$TPID" yes | head -1)
ps -o pid,ppid,user,stat,pcpu,pmem,etime,cmd -p "$YES_PID"
```

Contoh output (nilai dapat berbeda):

```text
    PID    PPID USER     STAT %CPU %MEM     ELAPSED CMD
   2481    2478 operator  R    99.7  0.0       00:05 yes
```

PID dari `timeout` adalah pembungkus; proses `yes` adalah anaknya. `%CPU` tinggi dan status `R` menunjukkan proses sedang bersaing untuk CPU.

## Langkah 2: Membaca beban dan antrean

Tunggu sekitar 10 detik, lalu bandingkan dengan kondisi awal.

```bash
uptime
free -h
ps -eo pid,user,stat,pcpu,pmem,cmd --sort=-pcpu | head -5
```

Load average 1 menit seharusnya naik. Pada mesin dengan sedikit CPU, angka ini bisa mendekati atau melewati jumlah CPU. Proses `yes` muncul di urutan teratas.

## Langkah 3: Memeriksa dengan top dan /proc

```bash
top -b -n 1 | head -12
cat /proc/"$YES_PID"/status | grep -E 'State|Threads|VmRSS'
tr '\0' ' ' < /proc/"$YES_PID"/cmdline; echo
```

Contoh output (nilai dapat berbeda):

```text
$ cat /proc/2481/status | grep -E 'State|Threads|VmRSS'
State:	R (running)
VmRSS:	    1120 kB
Threads:	1
```

Di `top`, persentase CPU user tinggi karena proses `yes` berputar tanpa henti. Tekan `q` bila Anda menjalankan `top` interaktif.

## Langkah 4: Menghentikan proses dan memastikan pemulihan

```bash
kill -TERM "$YES_PID"
sleep 1
ps -p "$YES_PID" -o pid,stat,cmd
pgrep -P "$TPID" -a
```

Proses `yes` harus hilang, dan pembungkus `timeout` segera berakhir karena anaknya sudah selesai. Jika masih ada proses, hentikan dengan PID eksplisit.

## Kriteria verifikasi

```bash
pgrep -af '^yes$'
jobs -l
uptime
```

Kriteria lulus: load average 1 menit cenderung turun kembali, tidak ada proses `yes` milik Anda yang tersisa, tidak ada job latar belakang latihan, dan Anda dapat menjelaskan hubungan PID `timeout` dengan PID `yes`.

## Pembersihan dan pemulihan

Jika proses `timeout` atau `yes` masih ada, hentikan dengan PID milik Anda dari `pgrep -af`. Latihan ini tidak mengubah file atau konfigurasi. Bila sistem masih terasa berat, tunggu beberapa detik agar load average kembali normal.

Pelajaran terkait: [Memantau Aktivitas Proses](/system-administration/064-memantau-aktivitas-proses), [State dan Siklus Hidup Proses](/system-administration/058-state-dan-siklus-hidup-proses), dan [Lab: Memantau dan Mengelola Proses](/system-administration/066-lab-memantau-dan-mengelola-proses).
