# Guided Exercise 21: Membaca Metrik Performa

Latihan ini melatih membaca metrik dasar di RHEL 9 sebelum melakukan tuning apa pun. Anda akan mengambil snapshot `uptime`, `free`, `vmstat`, `iostat`, dan `pidstat`, menemukan proses dengan pemakaian CPU dan memori terbesar, lalu mengamati efek perubahan prioritas nice pada beban ringan.

## Tujuan

Setelah latihan ini Anda dapat menjelaskan arti kolom utama `vmstat` dan `iostat`, menemukan proses teratas, serta menunjukkan bahwa `nice` hanya berpengaruh saat CPU diperebutkan.

## Persiapan

Gunakan lab VM. Beberapa perintah membutuhkan paket `sysstat` untuk `iostat` dan `pidstat`:

```bash
rpm -q sysstat || sudo dnf install sysstat
uptime
free -h
```

Jika `sysstat` belum terpasang dan tidak ada akses repo, lewati bagian `iostat`/`pidstat` dan gunakan `top` serta `ps`; catat keterbatasan ini di laporan.

## Langkah 1: baca kondisi dasar

Jalankan metrik ringkas dan catat angkanya:

```bash
uptime
free -h
vmstat 1 5
iostat -xz 1 3
```

Untuk `vmstat`, catat kolom `r` (proses antre CPU), `si`/`so` (swap), `us`/`sy`/`id`/`wa` (CPU), dan `bi`/`bo` (blok I/O). Untuk `iostat`, catat `%util` dan `await` pada disk utama. Simpan keluaran pertama sebagai baseline di file:

```bash
{ uptime; free -h; vmstat 1 3; } > ~/baseline-performa.txt 2>&1
```

Contoh output (nilai dapat berbeda):

```text
$ vmstat 1 3
procs -----------memory---------- ---swap-- -----io---- -system-- -------cpu-------
 r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st
 1  0      0 812344  18120 1048576    0    0     2    18   45   92  2  1 97  0  0
 0  0      0 812100  18120 1048680    0    0     0    12   38   71  1  0 99  0  0
```

## Langkah 2: temukan proses teratas

Cari proses dengan CPU dan memori terbesar:

```bash
ps aux --sort=-%cpu | head -n 6
ps aux --sort=-%mem | head -n 6
pidstat 1 3
```

Catat PID, nama proses, dan persentase. Pilih satu proses yang aman untuk diuji, misalnya proses yang Anda jalankan sendiri.

## Langkah 3: amati efek nice

Jalankan beban CPU ringan di latar belakang, lihat perilakunya, lalu turunkan prioritasnya. Di VM dengan lebih dari satu CPU, efek nice bisa sulit terlihat jika tidak ada kontensi; amati tetap catat kolom prioritas di `top` atau `ps`:

```bash
yes > /dev/null & echo "PID beban: $!"
ps -o pid,ni,pcpu,comm -p $!
sudo renice -n 15 -p $!
ps -o pid,ni,pcpu,comm -p $!
```

Di terminal lain, buka `top` dan pastikan nilai `NI` berubah. Hentikan beban uji dengan `kill %1` atau `sudo kill <PID>` setelah selesai. Jangan biarkan proses `yes` berjalan lama.

Contoh output (nilai dapat berbeda):

```text
$ ps -o pid,ni,pcpu,comm -p 4821
    PID  NI %CPU COMMAND
   4821   0 99.7 yes
$ ps -o pid,ni,pcpu,comm -p 4821
    PID  NI %CPU COMMAND
   4821  15 99.7 yes
```

Dasar prioritas dan sinyal dijelaskan di [Sinyal dan Prioritas Proses](/system-administration/041-sinyal-dan-prioritas-proses) dan [Load, Resource, dan Prioritas](/system-administration/100-load-dan-priority).

> [!WARNING]
> Hentikan proses `yes` setelah pengamatan. Beban uji yang dibiarkan berjalan dapat memanaskan VM atau mengganggu layanan lab lain.

## Langkah 4: bandingkan dengan baseline

Ambil snapshot kedua setelah beban dihentikan, lalu bandingkan dengan baseline:

```bash
{ uptime; free -h; vmstat 1 3; } > ~/sesudah-performa.txt 2>&1
diff -y ~/baseline-performa.txt ~/sesudah-performa.txt | head -n 30
```

Kriteria: Anda dapat menyebut perbedaan angka yang terlihat dan menjelaskan apakah itu disebabkan beban uji, variasi normal, atau perubahan prioritas.

## Verifikasi

Tunjukkan keluaran yang memuat: baseline tersimpan, proses dengan `NI` berubah dari 0 ke 15 setelah `renice`, beban `yes` sudah dihentikan, dan penjelasan singkat perbedaan antara baseline dan sesudah. Pastikan `pgrep -x yes` tidak mengembalikan proses tersisa.

## Troubleshooting

Jika `iostat` atau `pidstat` tidak ditemukan, pasang `sysstat` atau gunakan alternatif yang disebut. Jika `renice` ditolak, pastikan Anda memakai `sudo` atau menurunkan prioritas proses milik sendiri; pengguna biasa boleh menaikkan nilai nice (menurunkan prioritas) tetapi tidak menurunkannya. Jika `kill %1` tidak menemukan job karena terminal berbeda, pakai `pkill -x yes` atau PID yang dicatat. Ingat bahwa `nice` tidak berefek pada sistem yang CPU-nya menganggur.

## Pembersihan dan pemulihan

Pastikan beban uji sudah berhenti dan tidak ada proses `yes` tersisa:

```bash
pgrep -x yes && pkill -x yes
pgrep -af 'yes'
```

Periksa daftar sebelum menghentikan apa pun; hanya hentikan proses milik latihan. Opsi `nice` dan `renice` tidak ditulis ke konfigurasi permanen, sehingga tidak ada sysctl atau layanan yang perlu dipulihkan. Hapus file baseline dan pembanding di home bila tidak diperlukan lagi.

Pelajaran terkait: [Load, Resource, dan Prioritas](/system-administration/100-load-dan-priority), [Mengukur Performa Sebelum dan Sesudah](/system-administration/102-mengukur-performa), dan [Lab 21: Tuning dengan Baseline Terukur](/system-administration/104-lab-21-tuning-terukur).
