# Guided Exercise: Memantau Proses

Latihan ini menaikkan beban CPU secara bertahap sambil mengamati `top` dari terminal lain. Anda akan melihat bahwa tiga proses kecil belum cukup membebani mesin dua CPU, bahwa rata-rata beban baru berubah setelah beberapa waktu, dan bagaimana menghentikan proses langsung dari dalam `top`.

## Tujuan dan persiapan

Setelah latihan, Anda dapat menghasilkan beban buatan, membaca persentase CPU dan load average, memakai tombol `l`, `t`, dan `m`, serta mengirim sinyal lewat tombol `k`. Siapkan dua terminal di `workstation` bernama kiri dan kanan, lalu masuk ke `servera`:

```bash
ssh student@servera
```

Semua perintah dijalankan sebagai `student`. Skrip pembangkit beban dibuat sendiri di langkah satu.

## Langkah 1: Membuat pembangkit beban

Di terminal kiri, buat direktori dan skrip `monitor`. Skrip ini melakukan enam puluh ribu operasi penambahan, tidur satu detik, lalu mengulanginya tanpa henti.

```bash
mkdir -p /home/student/bin
cat > /home/student/bin/monitor <<'EOF'
#!/bin/bash
while true
do
  var=1
  while (( var < 60000 ))
  do
    var=$(( var + 1 ))
  done
  sleep 1
done
EOF
chmod a+x /home/student/bin/monitor
```

Anda boleh menulisnya dengan Vim, tekan `i` untuk masuk mode insert dan `:wq` untuk menyimpan. Periksa jumlah CPU logis yang dipakai penjadwal:

```bash
lscpu
```

```text
Architecture:        x86_64
CPU op-mode(s):      32-bit, 64-bit
Byte Order:          Little Endian
CPU(s):              2
```

## Langkah 2: Membaca keadaan awal dari top

Di terminal kanan, jalankan `top` dan perbesar jendela agar seluruh baris terlihat:

```bash
top
```

```text
top - 12:13:03 up 11 days, 58 min,  3 users,  load average: 0.00, 0.00, 0.00
Tasks: 113 total,   2 running, 111 sleeping,   0 stopped,   0 zombie
%Cpu(s):  0.2 us,  0.0 sy,  0.0 ni, 99.8 id,  0.0 wa,  0.0 hi,  0.0 si,  0.0 st
MiB Mem :   1829.4 total,   1377.3 free,    193.9 used,    258.2 buff/cache
MiB Swap:   1024.0 total,   1024.0 free,      0.0 used.   1476.1 avail Mem
```

Tekan sekali tombol `l`, lalu `t` dan `m`, untuk mematikan lalu menghidupkan kembali baris-header beban, thread, dan memori. Sebelum langkah berikutnya, kembalikan ketiga header itu agar tampil semua.

## Langkah 3: Satu proses pembangkit beban

Jalankan satu `monitor` di latar belakang dari terminal kiri:

```bash
monitor &
```

```text
[1] 6071
```

Di terminal kanan, cari PID `monitor` dan persentase CPU-nya. Angka biasanya berkisar antara 15 sampai 25 persen.

```text
   PID USER      PR  NI    VIRT    RES    SHR S  %CPU  %MEM     TIME+ COMMAND
  6071 student   20   0  222448   2964   2716 S  18.7   0.2   0:27.35 monitor
```

Load average satu menit masih di bawah 1:

```text
top - 12:23:45 up 11 days,  1:09,  3 users,  load average: 0.21, 0.14, 0.05
```

Bisa jadi angka yang terbaca ikut terpengaruh mesin virtual lain atau host yang sama-sama berebut sumber daya.

## Langkah 4: Proses kedua

Tambahkan proses kedua:

```bash
monitor &
```

```text
[2] 6498
```

Masing-masing dari kedua proses menyumbang kurang lebih 15 sampai 25 persen pemakaian CPU. Beri jeda minimal satu menit supaya nilai rata-rata sempat menyesuaikan dengan beban yang bertambah:

```text
top - 12:27:39 up 11 days,  1:13,  3 users,  load average: 0.36, 0.25, 0.11
```

## Langkah 5: Menambah beban sampai melewati satu

Lanjutkan dengan proses ketiga. Tiga proses, termasuk yang baru dijalankan ini, masih terlalu ringan untuk membebani sistem yang hanya memiliki dua CPU.

```bash
monitor &
```

```text
[3] 6881
```

Tambahkan tiga proses lagi dari terminal kiri:

```bash
monitor &
monitor &
monitor &
```

```text
[4] 10708
[5] 11122
[6] 11338
```

Tunggu lagi minimal satu menit, lalu baca load average di `top`. Kini angka satu menit berada di atas 1:

```text
top - 12:42:32 up 11 days,  1:28,  3 users,  load average: 1.23, 2.50, 1.54
```

## Langkah 6: Menghentikan proses dari dalam top

Di terminal kanan, tekan `k`. `top` meminta PID dan mengusulkan PID yang berada di puncak daftar:

```text
PID to signal/kill [default pid = 11338]
```

Tekan `Enter` untuk menerima usulan itu, lalu tekan `Enter` lagi pada permintaan sinyal:

```text
Send pid 11338 signal [15/sigterm]
```

Periksa apakah PID tersebut hilang dari daftar. Bila masih ada, ulangi langkah dan jawab `9` saat diminta sinyal agar `SIGKILL` dikirim. Ulangi untuk setiap proses `monitor` yang tersisa sampai tidak ada lagi yang tampil di `top`. Tekan `q` untuk keluar.

## Variasi singkat: beban sesaat dengan timeout

Sebagai perbandingan, jalankan beban yang berhenti sendiri setelah 90 detik:

```bash
timeout 90 yes > /dev/null &
TPID=$!
sleep 1
YES_PID=$(pgrep -P "$TPID" yes | head -1)
ps -o pid,ppid,user,stat,pcpu,pmem,etime,cmd -p "$YES_PID"
cat /proc/"$YES_PID"/status | grep -E 'State|Threads|VmRSS'
tr '\0' ' ' < /proc/"$YES_PID"/cmdline; echo
```

PID `timeout` adalah pembungkus, sedangkan `yes` adalah anaknya. Kolom `%CPU` yang mendekati 100 dengan state `R` menunjukkan proses berputar terus menunggu CPU. Hentikan dengan `kill -TERM "$YES_PID"` bila ingin mengakhiri lebih awal.

## Kriteria verifikasi

```bash
pgrep -af 'monitor|yes'
jobs -l
uptime
```

Lulus bila tidak ada proses `monitor` maupun `yes` milik Anda, `jobs` kosong, load average mulai turun, dan Anda dapat menjelaskan mengapa enam proses diperlukan untuk melewati angka 1 pada mesin dua CPU.

## Pembersihan dan pemulihan

Keluar dari `servera`. Tidak ada sumber daya lain yang perlu dipulihkan. Bila ada proses yang tertinggal, gunakan PID eksplisit dari `pgrep -af`, bukan pola luas yang bisa mengenai proses lain.

Pelajaran terkait: [Memantau Aktivitas Proses](/system-administration/064-memantau-aktivitas-proses), [State dan Siklus Hidup Proses](/system-administration/058-state-dan-siklus-hidup-proses), dan [Lab: Memantau dan Mengelola Proses](/system-administration/066-lab-memantau-dan-mengelola-proses).
