# Guided Exercise: Menghentikan Proses

Latihan ini memperlihatkan apa yang terjadi ketika sinyal dikirim ke proses yang patuh, proses yang sedang ditangguhkan, dan proses yang sengaja mengabaikan permintaan berhenti. Anda memakai `kill` dengan nomor job maupun PID, lalu memastikan tidak ada proses latihan yang tertinggal. Semua perintah dijalankan sebagai `student` tanpa hak root.

## Tujuan dan persiapan

Setelah latihan, Anda dapat memilih `SIGSTOP`, `SIGCONT`, `SIGTERM`, dan `SIGKILL` sesuai keadaan, membaca status proses setelah sinyal dikirim, serta membersihkan sisa proses. Siapkan dua terminal berdampingan di `workstation`, lalu masuk ke `servera` dari keduanya:

```bash
lab start processes-kill
ssh student@servera
```

Skrip yang dibuat di terminal kiri hanya berlaku di sesi itu, sehingga nomor `%1`, `%2`, dan `%3` juga hanya dikenal di sana.

## Langkah 1: Menyiapkan tiga proses

Buat skrip `instance` di terminal kiri. Skrip ini menambahkan argumennya ke `~/instance_outfile` setiap lima detik sampai dihentikan.

```bash
mkdir -p /home/student/bin
cat > /home/student/bin/instance <<'EOF'
#!/bin/bash
while true; do
  echo -n "$@ " >> ~/instance_outfile
  sleep 5
done
EOF
chmod +x /home/student/bin/instance
```

Anda bisa menulisnya dengan Vim: tekan `i` untuk masuk mode insert dan `:wq` untuk menyimpan. Jalankan tiga proses di latar belakang dengan argumen berbeda:

```bash
instance network &
instance interface &
instance connection &
jobs
```

```text
[1] 3460
[2] 3482
[3] 3516
[1]   Running                 instance network &
[2]-  Running                 instance interface &
[3]+  Running                 instance connection &
```

Di terminal kanan, amati ketiga kata bergantian muncul:

```bash
tail -f ~/instance_outfile
```

```text
network interface network connection interface network connection interface network
```

## Langkah 2: Menangguhkan proses dengan SIGSTOP

Kirim `SIGSTOP` ke job pertama. Sinyal ini tidak bisa ditangani atau diabaikan, jadi statusnya pasti berubah menjadi `Stopped`.

```bash
kill -SIGSTOP %1
jobs
```

```text
[1]+  Stopped                 instance network
[1]+  Stopped                 instance network
[2]   Running                 instance interface &
[3]-  Running                 instance connection &
```

Di terminal kanan, kata `network` tidak muncul lagi. Nomor job memang cocok dipakai di sini karena ketiga proses berasal dari satu shell. Bila bekerja lintas sesi atau dari skrip, cari PPID dan PID dengan `ps aj`, lalu kirim sinyal langsung ke PID.

## Langkah 3: Menghentikan proses dengan SIGTERM

Hentikan job kedua dengan sinyal bawaan yang memberi proses kesempatan berhenti dengan rapi:

```bash
kill -SIGTERM %2
jobs
```

```text
[2]   Terminated              instance interface
[1]+  Stopped                 instance network
[3]-  Running                 instance connection &
```

Di terminal kanan, yang tersisa hanya `connection` yang terus ditulis.

## Langkah 4: Melanjutkan proses dengan SIGCONT

`SIGTERM` tidak akan dijawab oleh proses yang sedang berstate `T`. Karena itu, job pertama harus dilanjutkan lebih dulu dengan `SIGCONT`:

```bash
kill -SIGCONT %1
jobs
```

```text
[1]+  Running                 instance network &
[3]-  Running                 instance connection &
```

Di terminal kanan, `network` muncul kembali berdampingan dengan `connection`.

## Langkah 5: Menghentikan sisa proses

Kirim `SIGTERM` ke dua job yang masih berjalan, lalu periksa daftar job:

```bash
kill -SIGTERM %1
kill -SIGTERM %3
jobs
```

```text
[1]+ Terminated              instance network
[3]+ Terminated              instance connection
```

`jobs` kini tidak menampilkan apa pun, dan `tail` di terminal kanan berhenti mengeluarkan tulisan baru.

## Langkah 6: Pemeriksaan tambahan dengan PID

Untuk melihat beda perilaku `SIGTERM` dan `SIGKILL`, jalankan proses yang memasang trap agar mengabaikan `SIGTERM`:

```bash
bash -c 'trap "" TERM; while :; do sleep 1; done' &
STUBBORN_PID=$!
sleep 1
ps -o pid,stat,cmd -p "$STUBBORN_PID"
kill -TERM "$STUBBORN_PID"
sleep 1
ps -p "$STUBBORN_PID" -o pid,stat,cmd
```

Proses tetap muncul dengan status `S`, membuktikan bahwa `SIGTERM` bisa diabaikan oleh program yang memasang handler. Periksa anaknya dengan `pgrep -P "$STUBBORN_PID" -a`, lalu hentikan induknya dengan `SIGKILL`:

```bash
kill -KILL "$STUBBORN_PID"
sleep 1
ps -p "$STUBBORN_PID" -o pid,stat,cmd
```

Sebagai perbandingan, Anda juga bisa menangguhkan dan melanjutkan proses lewat PID, bukan nomor job:

```bash
sleep 300 &
CONT_PID=$!
kill -STOP "$CONT_PID"
ps -o pid,stat,cmd -p "$CONT_PID"
kill -CONT "$CONT_PID"
ps -o pid,stat,cmd -p "$CONT_PID"
kill -TERM "$CONT_PID"
```

Statenya berubah dari `T` menjadi `S` setelah `SIGCONT`, lalu proses hilang setelah `SIGTERM`.

## Kriteria verifikasi

```bash
jobs -l
pgrep -af 'instance |sleep 300|trap "" TERM'
```

Lulus bila tidak ada job tersisa, tidak ada proses latihan milik Anda yang masih berjalan, dan Anda dapat menjelaskan mengapa `SIGKILL` berhasil pada proses yang mengabaikan `SIGTERM`.

## Pembersihan dan pemulihan

Di terminal kanan, hentikan `tail` dan hapus file hasil latihan:

```bash
ps -ef | grep tail
pkill -SIGTERM tail
rm ~/instance_outfile
```

Perintah `ps -ef | grep tail` memastikan hanya proses `tail` milik Anda yang dihentikan. Bila ada proses tersisa dari langkah lima, gunakan PID eksplisit dari `pgrep -af` dan jangan memakai pola luas seperti `pkill -f sleep`.

Keluar dari `servera`, lalu selesaikan sesi di `workstation`:

```bash
exit
lab finish processes-kill
```

`lab finish` membersihkan sumber daya latihan agar tidak mengganggu latihan berikutnya.

Pelajaran terkait: [Menghentikan Proses](/system-administration/062-menghentikan-proses), [State dan Siklus Hidup Proses](/system-administration/058-state-dan-siklus-hidup-proses), dan [Lab: Memantau dan Mengelola Proses](/system-administration/066-lab-memantau-dan-mengelola-proses).
