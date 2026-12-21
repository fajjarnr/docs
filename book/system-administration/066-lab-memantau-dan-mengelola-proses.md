# Lab: Memantau dan Mengelola Proses

Lab ini menggabungkan dua kegiatan: mengamati beban buatan lewat `top` sebagai alat pengelolaan proses, dan menangani empat gangguan yang sering muncul, yaitu proses pemakan CPU, proses yang mengabaikan `SIGTERM`, perintah foreground yang menggantung, serta pekerjaan berprioritas rendah. Setiap tindakan diawali pengumpulan bukti dan diakhiri verifikasi.

## Tujuan

Setelah lab, Anda dapat menemukan proses pemakai sumber daya terbesar dengan `top` dan `ps`, memakai tombol `k` untuk mengirim sinyal, membedakan kapan `SIGTERM` cukup dan kapan `SIGKILL` diperlukan, mengelola job, serta mengubah nice. Jalankan di VM lab dengan akses user biasa dan `sudo`.

## Persiapan

Ambil snapshot VM sebelum mulai karena lab menjalankan proses yang membebani CPU. Siapkan dua terminal di `workstation`, lalu masuk ke `serverb`:

```bash
lab start processes-review
ssh student@serverb
```

Di terminal kiri, siapkan direktori bukti dan catat kondisi awal:

```bash
mkdir -p ~/lab-proses
date -Is | tee ~/lab-proses/mulai.txt
uptime | tee -a ~/lab-proses/mulai.txt
nproc | tee -a ~/lab-proses/mulai.txt
free -h | tee -a ~/lab-proses/mulai.txt
```

## Bagian A: Mengamati dan mengelola dari top

### Langkah 1: Membuat pembangkit beban

Buat skrip `process101` di `/home/student/bin`. Skrip ini melakukan lima puluh ribu penambahan setiap putaran, lalu tidur satu detik.

```bash
mkdir -p /home/student/bin
cat > /home/student/bin/process101 <<'EOF'
#!/bin/bash
while true
do
  var=1
  while (( var < 50000 ))
  do
    var=$(( var + 1 ))
  done
  sleep 1
done
EOF
chmod +x /home/student/bin/process101
```

Gunakan Vim bila diminta: tekan `i` untuk mode insert dan `:wq` untuk menyimpan. Di terminal kanan, jalankan `top` dan perbesar jendela setinggi mungkin. Di terminal kiri, hitung CPU logis lalu jalankan skrip di latar belakang:

```bash
grep "model name" /proc/cpuinfo | wc -l
cd /home/student/bin
process101 &
```

```text
2
[1] 1161
```

### Langkah 2: Berpindah antartampilan top

Persentase CPU `process101` biasanya berkisar antara 10 dan 15 persen. Coba urutan tombol berikut di terminal kanan dan amati perubahan tampilannya:

```text
Shift+m  mengurutkan berdasarkan memori, process101 tidak lagi di urutan pertama
m        menampilkan detail memori dalam bentuk bilah
t        menampilkan ringkasan CPU dalam bentuk bilah
Shift+p  kembali mengurutkan berdasarkan pemakaian CPU
```

Bila `process101` tidak muncul di puncak setelah kembali ke urutan CPU, tekan `Shift+p` sekali lagi.

### Langkah 3: Menyimpan konfigurasi top

Tekan `Shift+b` untuk mematikan cetak tebal, lalu `Shift+w` untuk menyimpan pengaturan. `top` menulis file `toprc` di `/home/student/.config/procps/`. Periksa dari terminal kiri:

```bash
ls -l /home/student/.config/procps/toprc
```

Keluar dari `top` dengan `q`, jalankan kembali, lalu pastikan tampilan yang tersimpan dipakai.

### Langkah 4: Menaikkan beban bertahap

Salin skrip dan ubah jumlah penambahan menjadi seratus ribu:

```bash
cp process101 process102
vim process102
process102 &
```

```text
[2] 4023
```

Kedua proses memakai sekitar 25 sampai 35 persen CPU bersamaan. Load average masih di bawah 1:

```text
top - 18:12:49 up 1:52, 2 users, load average: 0.45, 0.38, 0.24
```

Buat salinan ketiga dengan delapan ratus ribu penambahan. Proses ini memakai sekitar 60 sampai 85 persen CPU.

```bash
cp process101 process103
vim process103
process103 &
jobs
```

```text
[3] 5172
[1]   Running                 process101 &
[2]-  Running                 process102 &
[3]+  Running                 process103 &
```

Bisa berjalan beberapa menit sebelum rata-rata beban naik di atas 1:

```text
top - 18:16:07 up 1:56, 2 users, load average: 1.11, 0.77, 0.45
```

### Langkah 5: Menangguhkan dan melanjutkan dari root

Beralih ke `root` dengan `su -`, lalu kirim `SIGSTOP` berdasarkan nama proses:

```bash
su -
pkill -SIGSTOP process101
ps jT
```

```text
 PPID  PID  PGID  SID  TTY    TPGID STAT UID   TIME COMMAND
 1118 1161  1161  1118 pts/1  5778  T    1000  10:00 /bin/bash /home/student/bin/process101
 1118 4023  4023  1118 pts/1  5778  S    1000   4:19 /bin/bash /home/student/bin/process102
 1118 5172  5172  1118 pts/1  5778  S    1000   3:59 /bin/bash /home/student/bin/process103
```

Di terminal kanan, `process101` hilang dari daftar proses yang berjalan dan jumlah proses stopped menjadi satu. Lanjutkan kembali:

```bash
pkill -SIGCONT process101
```

`top` kembali menampilkan `process101` di antara proses yang berjalan. Setelah selesai mengamati, hentikan ketiga proses dari sesi root:

```bash
pkill process101
pkill process102
pkill process103
```

`top` kini hanya menampilkan proses sistem dengan `%Cpu(s)` kembali ke nilai idle.

## Bagian B: Skenario gangguan tambahan

### Langkah 6: Proses pemakan CPU

Jalankan beban yang dibungkus `timeout`, lalu catat bukti PID dan statusnya:

```bash
timeout 600 yes > /dev/null &
TPID=$!
sleep 1
YES_PID=$(pgrep -P "$TPID" yes | head -1)
ps -o pid,ppid,user,stat,pcpu,pmem,etime,cmd -p "$YES_PID" | tee ~/lab-proses/yes.txt
cat /proc/"$YES_PID"/status | grep -E 'State|Threads|VmRSS' | tee -a ~/lab-proses/yes.txt
kill -TERM "$YES_PID"
sleep 2
ps -p "$YES_PID" -o pid,stat,cmd
pgrep -P "$TPID" -a
```

### Langkah 7: Proses yang mengabaikan SIGTERM

```bash
bash -c 'trap "" TERM; while :; do sleep 1; done' &
STUBBORN_PID=$!
sleep 1
ps -o pid,ppid,user,stat,cmd -p "$STUBBORN_PID" | tee ~/lab-proses/trap.txt
kill -TERM "$STUBBORN_PID"
sleep 2
ps -p "$STUBBORN_PID" -o pid,stat,cmd | tee -a ~/lab-proses/trap.txt
kill -KILL "$STUBBORN_PID"
sleep 1
pgrep -P "$STUBBORN_PID" -a
```

> [!CAUTION]
> Jangan mengirim `SIGKILL` ke PID yang belum diverifikasi. Cocokkan `pgrep -af` dengan `echo $$` agar sinyal tidak mengenai shell Anda atau proses lain.

### Langkah 8: Perintah foreground yang menggantung

Jalankan `sleep 1000`, tekan `Ctrl+Z`, lalu periksa dan hentikan jobnya:

```bash
sleep 1000
jobs -l
bg %+
jobs
kill -TERM %+
jobs
```

`%+` menunjuk job yang baru ditangguhkan. Ganti dengan nomor dari `jobs -l` bila perlu.

### Langkah 9: Prioritas rendah

```bash
nice -n 10 sleep 300 &
NICE_PID=$!
ps -o pid,ni,cmd -p "$NICE_PID" | tee ~/lab-proses/nice.txt
renice 15 -p "$NICE_PID"
ps -o pid,ni,cmd -p "$NICE_PID" | tee -a ~/lab-proses/nice.txt
kill -TERM "$NICE_PID"
```

Nilai `NI` berubah dari 10 menjadi 15. User biasa boleh menaikkan nilai nice proses miliknya sendiri.

## Kriteria verifikasi

```bash
jobs -l
pgrep -af 'process10|yes|trap "" TERM|sleep 1000|sleep 300'
ls -l ~/lab-proses
uptime
```

Lulus bila tidak ada job maupun proses latihan tersisa, direktori bukti berisi `mulai.txt`, `yes.txt`, `trap.txt`, dan `nice.txt`, load average kembali turun, dan Anda dapat menjelaskan kapan `systemctl stop <unit>` lebih tepat daripada `kill` langsung untuk layanan yang dikelola `systemd`.

## Penilaian dan pemulihan

Di `workstation`, minta penilaian lab, lalu perbaiki kegagalan yang dilaporkan dan ulangi sampai berhasil:

```bash
lab grade processes-review
lab finish processes-review
```

Keluar dari `root`, tekan `q` di `top`, lalu keluar dari `serverb`. Hapus direktori bukti dengan `rm -rf ~/lab-proses`. Bila proses masih ada, hentikan dengan PID eksplisit dari `pgrep -af` dan jangan memakai `pkill -f` dengan pola luas. Kembalikan VM ke snapshot bersih bila sistem masih terasa berat.

Pelajaran terkait: [Menghentikan Proses](/system-administration/062-menghentikan-proses), [Memantau Aktivitas Proses](/system-administration/064-memantau-aktivitas-proses), dan [Guided Exercise: Memantau Proses](/system-administration/065-guided-exercise-memantau-proses).
