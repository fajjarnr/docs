# Sinyal dan Prioritas Proses

Saat proses bermasalah, administrator harus bisa menghentikannya tanpa merusak data dan mengatur prioritasnya agar sistem tetap responsif. Pelajaran ini membahas sinyal `kill`, perbedaan `SIGTERM` dan `SIGKILL`, pemantauan beban dengan `top`, pengaturan prioritas dengan `nice` dan `renice`, serta urutan triage yang aman.

## Mengirim sinyal dengan kill dan pkill

Sinyal adalah cara mengirim pesan ke proses. Sinyal paling penting adalah `SIGTERM` (15), permintaan berhenti dengan rapi, dan `SIGKILL` (9), penghentian paksa oleh kernel. `SIGTERM` memberi proses kesempatan menyimpan data dan menutup koneksi. `SIGKILL` tidak bisa ditangkap dan tidak memberi kesempatan apa pun.

```bash
kill 1234
kill -TERM 1234
kill -HUP 1234
kill -9 1234
pkill -u budi
pkill -f "python app.py"
pgrep -af nginx
```

`kill` tanpa nomor sinyal mengirim `SIGTERM`. `SIGHUP` sering dipakai untuk meminta proses memuat ulang konfigurasi bila didukung. `pkill` mengirim sinyal ke semua proses yang cocok dengan nama user atau pola baris perintah. Hati-hati dengan `pkill -f`: pola yang terlalu umum bisa mengenai shell Anda sendiri atau proses lain yang tidak dimaksud.

Selalu kirim `SIGTERM` lebih dulu dan beri waktu beberapa detik sebelum memakai `SIGKILL`. Membunuh proses database dengan `SIGKILL` bisa merusak data atau memaksa recovery panjang saat start berikutnya.

> [!CAUTION]
> `SIGKILL` tidak dapat ditangkap dan tidak memberi kesempatan proses menyimpan data. Mengirimnya ke proses database atau penulisan file dapat merusak data; gunakan hanya setelah `SIGTERM` dan jeda singkat gagal.

## top dan beban sistem

`top` menampilkan proses secara langsung dan memperbarui tampilan secara berkala. Baris atas menunjukkan load average, penggunaan CPU, memori, dan swap. Di dalam `top`, tekan `P` untuk urut CPU, `M` untuk urut memori, `k` untuk mengirim sinyal ke PID, dan `q` untuk keluar.

```bash
top
top -u postgres
free -h
nproc
```

Load average adalah rata-rata jumlah proses yang siap berjalan atau menunggu I/O dalam 1, 5, dan 15 menit. Bandingkan angka ini dengan jumlah CPU logis. Server dengan 4 CPU yang load average-nya 8 sedang kelebihan beban; server dengan 16 CPU yang load-nya 8 masih punya ruang. Jika load tinggi tetapi CPU tidak penuh, tersangka utamanya biasanya I/O; periksa proses berstatus `D`.

## Prioritas dengan nice dan renice

`nice` menjalankan perintah dengan prioritas tertentu, dan `renice` mengubah prioritas proses yang sudah berjalan. Nilai nice berkisar dari -20 (prioritas tertinggi) hingga 19 (terendah), dengan default 0. User biasa hanya bisa menurunkan prioritas (menaikkan nilai nice); menaikkan prioritas di atas 0 membutuhkan root.

```bash
nice -n 10 rsync -av /data/ /backup/
renice 10 -p 1234
renice 5 -u budi
```

Gunakan prioritas rendah untuk pekerjaan latar belakang seperti backup atau kompresi agar tidak mengganggu layanan interaktif. Jangan menaikkan prioritas proses secara sembarangan karena bisa membuat proses lain kelaparan.

> [!TIP]
> Beri prioritas rendah (`nice -n 10` atau nilai lebih tinggi) untuk backup dan kompresi. Perubahan prioritas pada proses yang berjalan bisa diperiksa ulang dengan `ps -o pid,ni,cmd -p <PID>`.

## Urutan triage yang aman

Saat server terasa lambat, ikuti urutan sistematis alih-alih langsung membunuh proses. Lihat beban keseluruhan, identifikasi proses terbesar, cek status dan file atau port yang dibukanya, periksa log, baru putuskan tindakan. Dokumentasikan temuan sebelum mengubah apa pun.

```bash
uptime
free -h
ps aux --sort=-%cpu | head
ss -tulpn
journalctl -p err -n 30
```

Contoh output (nilai dapat berbeda):

```text
$ uptime
 08:15:02 up 2 days,  3:12,  2 users,  load average: 5.82, 4.10, 2.35
$ free -h
               total        used        free      shared  buff/cache   available
Mem:           3.8Gi       2.9Gi       214Mi        24Mi       692Mi       620Mi
Swap:          2.0Gi       1.1Gi       912Mi
```

Untuk langkah diagnosis yang lebih rinci, lihat [Mendiagnosis Proses Bermasalah](/system-administration/042-mendiagnosis-proses-bermasalah). Untuk layanan yang dikelola systemd, hentikan atau restart lewat `systemctl` seperti dibahas di [Konsep systemd dan Service](/system-administration/045-systemd-dan-service).

Menangani gejala tanpa memahami penyebab biasanya hanya menunda masalah yang sama muncul lagi.

## Ringkasan

- Gunakan `SIGTERM` lebih dulu; simpan `SIGKILL` sebagai pilihan terakhir.
- Baca load average dan pemakaian memori di `top`, bandingkan dengan jumlah CPU.
- Atur prioritas pekerjaan latar belakang dengan `nice` dan `renice`.
- Triage secara berurutan: beban, proses, port, log, baru tindakan.

Pelajaran terkait: [Memahami Proses dan Job Control](/system-administration/040-memahami-proses-dan-job) dan [Mendiagnosis Proses Bermasalah](/system-administration/042-mendiagnosis-proses-bermasalah).
