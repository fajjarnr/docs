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

## Urutan triage yang aman

Saat server terasa lambat, ikuti urutan sistematis alih-alih langsung membunuh proses. Lihat beban keseluruhan, identifikasi proses terbesar, cek status dan file atau port yang dibukanya, periksa log, baru putuskan tindakan. Dokumentasikan temuan sebelum mengubah apa pun.

```bash
uptime
free -h
ps aux --sort=-%cpu | head
ss -tulpn
journalctl -p err -n 30
```

Menangani gejala tanpa memahami penyebab biasanya hanya menunda masalah yang sama muncul lagi.

## Ringkasan

- Gunakan `SIGTERM` lebih dulu; simpan `SIGKILL` sebagai pilihan terakhir.
- Baca load average dan pemakaian memori di `top`, bandingkan dengan jumlah CPU.
- Atur prioritas pekerjaan latar belakang dengan `nice` dan `renice`.
- Triage secara berurutan: beban, proses, port, log, baru tindakan.
