# Guided Exercise: Mengontrol Job

Latihan ini melihat job control dari dua sisi: shell yang mengatur job dan terminal lain yang mengamati hasilnya. Anda akan membuat skrip kecil yang menulis ke sebuah file setiap detik, lalu menghentikan dan melanjutkan tulisan itu lewat `Ctrl+Z`, `bg`, `fg`, `kill %n`, dan `Ctrl+C`. Seluruh langkah dijalankan sebagai `student` dan tidak memerlukan hak root.

## Tujuan dan persiapan

Setelah latihan, Anda dapat membaca keluaran `jobs`, membedakan status `Running` dan `Stopped`, memindahkan job antarforeground dan background, serta menjelaskan beda nomor job dan PID. Siapkan dua terminal berdampingan di `workstation`, sebut saja kiri dan kanan, lalu masuk ke `servera` dari keduanya:

```bash
lab start processes-control
ssh student@servera
```

Perintah `lab start` menyiapkan sumber daya latihan. Nomor job yang muncul hanya berlaku di terminal kiri tempat job dibuat.

## Langkah 1: Membuat skrip penguji

Di terminal kiri, buat direktori `~/bin`, isi skrip `control`, lalu beri hak eksekusi:

```bash
mkdir -p /home/student/bin
cat > /home/student/bin/control <<'EOF'
#!/bin/bash
while true; do
  echo -n "$@ " >> ~/control_outfile
  sleep 1
done
EOF
chmod +x /home/student/bin/control
```

Skrip ini berjalan terus dan menambahkan argumennya ke `~/control_outfile` setiap satu detik. Anda juga bisa menulisnya dengan Vim: tekan `i` untuk masuk mode insert dan `:wq` untuk menyimpan.

Jalankan `control technical` di terminal kiri, lalu amati file dari terminal kanan:

```bash
control technical
```

```bash
tail -f ~/control_outfile
```

```text
technical technical technical technical
...keluaran berikutnya...
```

## Langkah 2: Menangguhkan dan melanjutkan tulisan

Tekan `Ctrl+Z` di terminal kiri saat skrip masih berjalan. Shell menampilkan nomor job dan pesan `Stopped`, sementara `tail` di terminal kanan berhenti menambah baris.

```text
^Z
[1]+  Stopped                 control technical
```

Periksa job, lalu lanjutkan di latar belakang dengan `bg` tanpa argumen karena job ini menjadi job bawaan:
```bash
jobs
bg
jobs
```

```text
[1]+  Stopped                 control technical
[1]+ control technical &
[1]+  Running                 control technical &
```

Di terminal kanan, kata `technical` mulai muncul lagi.

## Langkah 3: Menambah dua job dan membaca status

Jalankan dua proses lagi di terminal kiri dengan argumen berbeda agar mudah dibedakan:

```bash
control documents &
control database &
jobs
```

```text
[2] 6579
[3] 6654
[1]   Running                 control technical &
[2]-  Running                 control documents &
[3]+  Running                 control database &
```

Tanda `+` menandai job bawaan, tanda `-` menandai job sebelumnya. Di terminal kanan, ketiga kata kini bergantian muncul:

```text
technical documents database technical documents database technical documents database
```

## Langkah 4: Menghentikan satu job dan menangguhkan job lain

Pindahkan `control technical` ke foreground, tekan `Ctrl+Z`, lalu verifikasi statusnya. Setelah itu, pindahkan `control documents` ke foreground dan tekan `Ctrl+C`.

```bash
fg %1
```

```text
^Z
[1]+  Stopped                 control technical
```

```bash
jobs
fg %2
```

```text
^C
```

```bash
jobs
```

```text
[1]+  Stopped                 control technical
[3]-  Running                 control database &
```

Di terminal kanan, `technical` dan `documents` tidak muncul lagi; yang tersisa hanya `database`.

## Langkah 5: Membaca state dari ps

Gunakan `ps jT` di terminal kiri untuk melihat bahwa job yang ditangguhkan berstate `T`, sedangkan job background yang masih berjalan berstate `S`:

```bash
ps jT
```

```text
 PPID   PID  PGID   SID TTY      TPGID STAT   UID   TIME COMMAND
 27278 27278 27278 27278 pts/1    28702 Ss    1000   0:00 -bash
 27278 28234 28234 27278 pts/1    28702 T     1000   0:00 /bin/bash /home/student/bin/control technical
 27278 28251 28251 27278 pts/1    28702 S     1000   0:00 /bin/bash /home/student/bin/control database
 28234 28316 28234 27278 pts/1    28702 T     1000   0:00 sleep 1
 28251 28701 28251 27278 pts/1    28702 S     1000   0:00 sleep 1
```

Kolom `PGID` menunjukkan process group tiap job dan `SID` menunjuk shell sebagai pemimpin sesi. Proses `sleep` anak mengikuti state induknya.

Lanjutkan dengan memindahkan job terakhir ke foreground dan menghentikannya dengan `Ctrl+C`:

```bash
fg %3
```

```text
^C
```

```bash
jobs
```

Hasilnya hanya job `control technical` yang masih `Stopped`. Hentikan itu pula dengan `kill %1`, lalu pastikan `jobs` kosong.

## Langkah 6: Membandingkan PID dan nomor job

Nomor job tidak dikenal di terminal kanan. Jalankan satu proses lagi di terminal kiri, simpan PID-nya dari `$!`, lalu hentikan lewat PID:

```bash
sleep 300 &
JOB_PID=$!
jobs -l
ps -o pid,ppid,stat,cmd -p "$JOB_PID"
kill -TERM "$JOB_PID"
sleep 1
ps -p "$JOB_PID" -o pid,stat,cmd
```

PPID `sleep` adalah PID shell Anda. Perintah `ps` terakhir tidak boleh menampilkan proses tersebut, membuktikan PID tetap berguna meski job sudah hilang dari daftar shell.

## Kriteria verifikasi

```bash
jobs
pgrep -af 'control |sleep 300'
```

Lulus bila `jobs` kosong, tidak ada proses `control` atau `sleep 300` milik Anda, dan Anda dapat menjelaskan mengapa `%1` tidak bisa dipakai dari terminal lain.

## Pembersihan dan pemulihan

Di terminal kanan, tekan `Ctrl+C` untuk menghentikan `tail`, lalu hapus file hasil latihan:

```bash
rm ~/control_outfile
```

Keluar dari `servera` di kedua terminal, lalu di `workstation` jalankan:

```bash
lab finish processes-control
```

Langkah `lab finish` penting agar sisa sumber daya latihan tidak mengganggu latihan berikutnya. Bila masih ada proses tersisa, hentikan dengan PID eksplisit dari `pgrep -af` dan periksa kepemilikannya dengan `ps -o pid,user,cmd -p <PID>`.

Pelajaran terkait: [Mengontrol Job](/system-administration/060-mengontrol-job), [Menghentikan Proses](/system-administration/062-menghentikan-proses), dan [Lab: Memantau dan Mengelola Proses](/system-administration/066-lab-memantau-dan-mengelola-proses).
