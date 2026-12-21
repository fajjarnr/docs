# Lab 09: Menangani Proses yang Macet

Lab ini mensimulasikan dua gangguan umum: proses latar belakang yang memakan CPU terus-menerus dan perintah foreground yang tidak merespons. Anda berlatih menemukan proses, menyimpan bukti, menghentikannya dengan aman, lalu memastikan pembersihan. Jalankan hanya di mesin virtual lab dengan snapshot terbaru.

## Tujuan dan prasyarat

Anda memerlukan RHEL 9 di mesin virtual, satu terminal, dan akses user biasa dengan sudo. Tidak ada reboot, perubahan disk, atau firewall pada lab ini. Tujuan lab: mengidentifikasi proses bermasalah dari `ps`, `top`, dan `/proc`, membedakan kapan `SIGTERM` cukup dan kapan perlu `SIGKILL`, serta membuktikan tidak ada proses latihan yang tertinggal.

## Skenario dan tugas

1. Simulasikan proses pemakan CPU dengan pembatas waktu agar tidak berjalan selamanya:

```bash
timeout 600 yes > /dev/null &
TPID=$!
sleep 1
pgrep -a -P "$TPID"
```

Contoh output (nilai dapat berbeda):

```text
$ pgrep -a -P "$TPID"
2481 yes
$ ps -o pid,ppid,user,stat,pcpu,pmem,etime,cmd -p 2481
    PID    PPID USER     STAT %CPU %MEM     ELAPSED CMD
   2481    2478 budi     R+   99.7  0.0       00:05 yes
```

> [!WARNING]
> Proses `yes` dan loop `trap` membebani CPU. Jalankan hanya di VM lab, gunakan `timeout`, dan pastikan snapshot tersedia sebelum mulai.

PID dari `timeout` adalah pembungkus; proses `yes` adalah anaknya. Temukan PID anak tersebut, lalu kumpulkan bukti sebelum bertindak: waktu, command line, status, pemakaian CPU, dan PPID.

```bash
date -Is
ps -o pid,ppid,user,stat,pcpu,pmem,etime,cmd -p <PID_YES>
cat /proc/<PID_YES>/status | grep -E 'State|Threads|VmRSS'
```

2. Hentikan proses `yes` dengan `SIGTERM`, tunggu beberapa detik, dan buktikan hasilnya. Jika masih ada, catat statusnya lalu putuskan apakah `SIGKILL` diperlukan. Jelaskan alasan setiap langkah dalam catatan.

> [!CAUTION]
> Jangan mengirim `SIGKILL` ke PID yang belum diverifikasi. Cocokkan `pgrep -af` dan `echo $$` agar sinyal tidak mengenai shell Anda atau proses lain di mesin.

3. Simulasikan proses yang mengabaikan `SIGTERM`:

```bash
timeout -s KILL 600 bash -c 'trap "" TERM; while :; do :; done' &
TPID=$!
sleep 1
pgrep -a -P "$TPID"
```

Temukan PID anak `bash` dengan pola yang spesifik, kirim `SIGTERM`, dan amati bahwa proses tetap berjalan. Setelah itu gunakan `SIGKILL` dengan PID yang sudah diverifikasi, bukan pola yang lebar.

4. Simulasikan perintah foreground yang lama tanpa respons:

```bash
sleep 1000
```

Tanpa menutup terminal, tekan `Ctrl+Z` untuk menangguhkan proses dan mengambil alih shell. Periksa `jobs -l`, catat PID dan statusnya, lalu lanjutkan job dengan `bg %1` sebelum mengirim `SIGTERM`. Setelah beberapa saat periksa `jobs` dan pastikan job sudah berhenti.

5. Tunjukkan bukti bahwa semua proses latihan sudah hilang dan terminal kembali normal.

Bandingkan eskalasi `SIGTERM` ke `SIGKILL` dengan urutan diagnosis di [Mendiagnosis Proses Bermasalah](/system-administration/042-mendiagnosis-proses-bermasalah).

## Kriteria verifikasi dan bukti

Sertakan keluaran terminal untuk setiap langkah. Kriteria lulus: PID proses `yes` dan proses `trap` teridentifikasi serta berhenti; proses `sleep 1000` tidak lagi muncul di `jobs` maupun `ps`; tidak ada job berstatus `T`, `R`, atau `S` yang tertinggal dari lab; dan Anda dapat menjelaskan kapan `systemctl` lebih tepat daripada `kill` langsung. Periksa bahwa PID yang Anda kirimi sinyal bukan PID shell Anda sendiri dengan membandingkan `echo $$` dan `ps -o pid,ppid,cmd -p <PID>`.

## Tantangan dan pembersihan

Sebagai tantangan, jalankan proses CPU tinggi dengan `nice -n 19`, bandingkan dampaknya pada `top` dibandingkan proses tanpa `nice`, lalu `renice` proses tersebut ke prioritas lebih rendah saat berjalan. Catat nilai `NI` sebelum dan sesudah.

Jika ada proses yang tertinggal, hentikan dengan PID eksplisit:

```bash
pgrep -af 'yes|trap|sleep 1000'
kill -TERM <PID>
```

Setelah memastikan tidak ada sisa, tutup terminal latihan. Jika sistem terasa berat karena percobaan, kembalikan mesin ke snapshot bersih. Jangan menggunakan pola `pkill -f` yang terlalu umum seperti `pkill -f sleep` di server bersama.

Pelajaran terkait: [Mendiagnosis Proses Bermasalah](/system-administration/042-mendiagnosis-proses-bermasalah) dan [Guided Exercise 09: Memantau dan Menghentikan Proses](/system-administration/043-guided-exercise-09-proses).
