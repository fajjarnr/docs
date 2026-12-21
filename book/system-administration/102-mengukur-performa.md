# Mengukur Performa Sebelum dan Sesudah

Tuning tanpa pengukuran tidak bisa dibedakan dari kebetulan. Untuk tahu apakah perubahan benar-benar membantu, catat kondisi awal dengan beban yang mewakili, ubah satu variabel, ukur lagi dengan cara yang sama, lalu bandingkan. Pelajaran ini membahas disiplin baseline dan pembacaan metrik CPU, memori, disk, dan load.

## Baseline dulu

Baseline adalah potret performa sebelum perubahan, diambil saat beban kerja diketahui dan dapat diulang. Tanpa baseline, angka sesudah tuning tidak punya pembanding. Tentukan dulu pertanyaan yang ingin dijawab, misalnya "apakah waktu respons turun" atau "apakah antrean disk berkurang", lalu pilih metrik yang bisa mengukurnya. Catat versi kernel, profil tuned, jumlah CPU, dan beban yang dipakai agar hasil bisa dibandingkan.

## Metrik yang perlu dilihat bersama

Jangan menilai performa dari satu angka. Empat kelompok metrik berikut saling melengkapi:

```bash
uptime
free -h
vmstat 1 5
iostat -xz 1 3
```

Contoh output (nilai dapat berbeda):

```text
$ free -h
              total        used        free      shared  buff/cache   available
Mem:           7.6Gi       2.1Gi       3.2Gi        45Mi       2.3Gi       5.1Gi
Swap:          2.0Gi          0B       2.0Gi
$ uptime
 10:42:17 up 3 days,  2:14,  1 user,  load average: 0.42, 0.55, 0.61
```

- CPU: persentase `us`, `sy`, `wa`, dan `id` dari `vmstat` atau `top`. `wa` tinggi berarti CPU menunggu I/O, bukan sibuk menghitung.
- Memori: `free -h` memisahkan cache dari memori tersedia. Tekanan memori terlihat dari swap yang aktif dan `si`/`so` di `vmstat`.
- Disk: `iostat -xz` menunjukkan `%util`, `await`, dan antrean. Disk bisa menjadi bottleneck walau CPU terlihat longgar.
- Load: load average di `uptime` mencakup proses yang menunggu CPU dan I/O. Load tinggi pada mesin 2 CPU berbeda artinya dengan mesin 16 CPU.

## Satu perubahan dalam satu waktu

Jika dua hal diubah bersamaan, tidak ada cara mengetahui mana yang memberi efek. Ubah prioritas satu proses dengan `renice`, atau satu parameter `sysctl`, lalu jalankan beban yang sama ulang. Contoh dasar prioritas proses ada di [Load, Resource, dan Prioritas](/system-administration/100-load-dan-priority), sedangkan penerapan parameter dibahas di [Tuned dan Tuning Sistem](/system-administration/101-tuned-dan-tuning-sistem). Bandingkan hasil sebelum dan sesudah pada waktu pengamatan yang setara, bukan satu titik. Simpan angka dalam catatan sederhana:

```text
tanggal, beban, metrik, baseline, sesudah, catatan perubahan
```

Hindari menyimpulkan dari satu kali jalan. Variasi normal, cache, atau job latar belakang bisa menutupi efek perubahan kecil. Jika hasilnya tidak berbeda atau lebih buruk, kembalikan perubahan. Itu hasil yang sah.

> [!TIP]
> Simpan baseline dan hasil sesudah dalam file terpisah dengan beban, tanggal, dan perubahan yang diuji. Bandingkan rentang variasinya, bukan satu angka.

## Hindari cargo-cult tuning

Cargo-cult tuning adalah menyalin nilai dari forum atau artikel tanpa memahami beban sendiri. Gejalanya antara lain menaikkan semua batas, mematikan swap, atau menurunkan `vm.swappiness` tanpa alasan. Sebelum mengubah, pastikan metrik menunjukkan bottleneck yang dituju, perubahan bisa dibatalkan, dan ada bukti setelahnya. Proses yang haus resource sering perlu diperbaiki atau dibatasi, bukan diberi lebih banyak.

## Ringkasan

Catat baseline dengan beban yang dapat diulang, pilih metrik yang menjawab pertanyaan, dan baca CPU, memori, disk, serta load bersama-sama. Ubah satu variabel, ukur ulang dengan cara sama, dan simpan hasilnya. Kembalikan perubahan yang tidak terbukti membantu dan hindari tuning tanpa alasan dari metrik.

Pelajaran terkait: [Load, Resource, dan Prioritas](/system-administration/100-load-dan-priority), [Tuned dan Tuning Sistem](/system-administration/101-tuned-dan-tuning-sistem), dan [Guided Exercise 21: Membaca Metrik Performa](/system-administration/103-guided-exercise-21-performa).
