# Load, Resource, dan Prioritas

Server yang terasa lambat bisa disebabkan CPU penuh, memori habis, disk sibuk, atau aplikasi yang tidak efisien. Menebak penyebabnya sering memperburuk keadaan. Pelajaran ini membahas cara membaca load dan sumber daya di RHEL 9, lalu mengatur prioritas proses tanpa menebak.

## Ukur sebelum mengubah

Catat kondisi awal sebelum menyentuh konfigurasi: waktu respons aplikasi, load average, CPU, memori, dan I/O. Jalankan beban yang mewakili pekerjaan nyata, lalu simpan angka dasarnya.

```bash
uptime
free -h
vmstat 1 5
iostat -xz 1 3
```

Contoh output (nilai dapat berbeda):

```text
$ uptime
 10:42:17 up 3 days,  2:14,  1 user,  load average: 0.42, 0.55, 0.61
$ vmstat 1 3
procs -----------memory---------- ---swap-- -----io---- -system-- -------cpu-------
 r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st
 1  0      0 812344  18120 1048576    0    0     2    18   45   92  2  1 97  0  0
 0  0      0 812100  18120 1048680    0    0     0    12   38   71  1  0 99  0  0
```

`uptime` menampilkan load average 1, 5, dan 15 menit. Load tinggi tidak selalu berarti CPU penuh; bisa juga banyak proses menunggu disk atau I/O. `vmstat` memisahkan CPU, memori, dan I/O. `iostat` menunjukkan utilisasi dan antrean per perangkat. Baca angka secara bersama-sama, bukan satu metrik.

## Alat investigasi cepat

Saat kondisi sedang berlangsung, periksa proses yang menonjol.

```bash
top
ps aux --sort=-%cpu | head
ps aux --sort=-%mem | head
lsof -p 1234
```

`top` memperbarui pemakaian sumber daya secara langsung. `ps` dengan sort membantu menemukan proses teratas, sedangkan `lsof` memperlihatkan file dan socket yang dibuka sebuah proses. Untuk melihat pemakai disk:

```bash
iotop
pidstat -d 1 3
```

`iotop` membutuhkan paket `iotop` dan hak root. Jika tidak tersedia, `pidstat` dari paket `sysstat` sudah cukup membantu. `top` dan `ps` hanya snapshot; tren beberapa menit biasanya lebih penting daripada satu angka.

## Prioritas CPU dengan nice

`nice` mengatur prioritas CPU dengan rentang -20 (tertinggi) sampai 19 (terendah). Pengguna biasa hanya dapat menaikkan nilai nice, artinya menurunkan prioritas. Root dapat menurunkan nilai nice.

```bash
nice -n 10 /usr/local/bin/backup.sh
renice -n 15 -p 1234
```

`renice` mengubah proses yang sudah berjalan. Gunakan prioritas rendah untuk job batch seperti backup atau kompilasi agar layanan interaktif tetap responsif. Hindari nilai negatif kecuali ada alasan jelas, karena proses lain bisa kelaparan. Efek `nice` hanya terasa saat CPU benar-benar menjadi bottleneck. Dasar sinyal dan prioritas proses dibahas di [Sinyal dan Prioritas Proses](/system-administration/041-sinyal-dan-prioritas-proses).

> [!WARNING]
> Jangan memberi nilai nice negatif pada proses aplikasi tanpa pengukuran. Proses prioritas tinggi dapat membuat layanan lain kelaparan, terutama saat CPU penuh.

> [!TIP]
> Catat baseline sebelum mengubah prioritas dan bandingkan dengan beban yang sama setelahnya, seperti dijelaskan di [Mengukur Performa Sebelum dan Sesudah](/system-administration/102-mengukur-performa).

## Prioritas I/O dengan ionice

`ionice` mengatur prioritas I/O. Kelas `3` adalah idle: proses hanya memakai disk saat tidak ada proses lain yang membutuhkan. Kelas `2` adalah best-effort dengan level 0 sampai 7.

```bash
ionice -c 3 -p 1234
ionice -c 2 -n 7 /usr/local/bin/backup.sh
```

Opsi ini berguna agar backup tidak mengganggu pembacaan layanan. Hasilnya bergantung pada scheduler I/O dan beban, jadi ukur perbedaannya. Pada storage dengan batas bandwidth atau RAID tertentu, `ionice` bisa kurang terasa dibanding menurunkan konkurensi job.

## Ringkasan

- Ukur baseline dengan `uptime`, `free`, `vmstat`, dan `iostat` sebelum mengubah apa pun.
- Temukan proses penyebab dengan `top`, `ps --sort`, `lsof`, dan `pidstat`.
- Turunkan prioritas job nonkritis memakai `nice`, `renice`, dan `ionice`.
- Ubah satu hal, jalankan beban yang sama, lalu bandingkan dengan baseline.
- Perbaiki aplikasi yang boros sebelum menambah sumber daya.

Pelajaran terkait: [Sinyal dan Prioritas Proses](/system-administration/041-sinyal-dan-prioritas-proses), [Tuned dan Tuning Sistem](/system-administration/101-tuned-dan-tuning-sistem), dan [Mengukur Performa Sebelum dan Sesudah](/system-administration/102-mengukur-performa).
