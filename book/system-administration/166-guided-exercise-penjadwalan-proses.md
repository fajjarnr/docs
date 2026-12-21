# Guided Exercise: Penjadwalan Proses

Latihan ini menyamakan jumlah beban CPU dengan jumlah core yang tersedia, lalu memasukkan satu proses yang lebih sopan. Perubahan prioritas hanya terlihat ketika CPU benar-benar diperebutkan, karena itu urutannya: bangun beban, amati, ubah nice, amati lagi, kemudian bersihkan.

Di lingkungan kelas RH134, jalankan `lab start tuning-procscheduling` lebih dulu agar sumber daya latihan tersedia, lalu `lab finish tuning-procscheduling` setelah selesai. Di VM mandiri, kedua perintah itu digantikan pemeriksaan manual di bawah.

## Tujuan dan batas latihan

Anda akan memakai `nproc`, `nice`, `renice`, `ps`, `pgrep`, dan `jobs`. Semua proses uji dijalankan di VM lab RHEL 9 dan wajib dihentikan sebelum latihan berakhir. Perintah checksum yang dipakai di sini melakukan perhitungan tanpa henti pada file perangkat dan sengaja menyita CPU, jadi jangan menjalankannya di server bersama.

```bash
nproc
grep -c '^processor' /proc/cpuinfo
```

Jika `nproc` melaporkan dua core, jalankan dua proses checksum per core seperti contoh di bawah. Sesuaikan jumlah iterasi dengan mesin Anda.

## Langkah 1: Bangun beban sesuai jumlah core

Jalankan checksum pada `/dev/zero` dua kali per core yang terdeteksi, lalu pastikan semua pekerjaan latar belakang hidup:

```bash
for i in {1..4}; do sha1sum /dev/zero & done
jobs
```

```text
[1]   Running                 sha1sum /dev/zero &
[2]   Running                 sha1sum /dev/zero &
[3]-  Running                 sha1sum /dev/zero &
[4]+  Running                 sha1sum /dev/zero &
```

Periksa porsi CPU tiap proses dengan `ps` dan `pgrep`:

```bash
ps u $(pgrep sha1sum)
```

```text
USER      PID %CPU %MEM    VSZ   RSS TTY     STAT START   TIME COMMAND
student  1132 49.6  0.1 225336  2288 pts/0   R    11:40   2:40 sha1sum /dev/zero
student  1133 49.6  0.1 225336  2296 pts/0   R    11:40   2:40 sha1sum /dev/zero
student  1134 49.6  0.1 225336  2264 pts/0   R    11:40   2:40 sha1sum /dev/zero
student  1135 49.6  0.1 225336  2280 pts/0   R    11:40   2:40 sha1sum /dev/zero
```

Empat proses berebut dua core sehingga masing-masing mendapat sekitar separuh waktu satu core.

## Langkah 2: Hentikan beban sebelum menguji nice

Bersihkan beban pertama supaya pengukuran berikutnya tidak tercampur:

```bash
pkill sha1sum
jobs
```

Perintah `jobs` tidak boleh menampilkan pekerjaan lagi. Periksa juga dengan `pgrep sha1sum`.

## Langkah 3: Jalankan proses biasa dan proses ber-nice 10

Jalankan tiga checksum biasa, lalu satu checksum dengan nilai nice `10`. Simpan PID proses terakhir supaya tidak tertukar saat diubah nanti:

```bash
for i in {1..3}; do sha1sum /dev/zero & done
nice -n 10 sha1sum /dev/zero &
echo $! > ~/nice-low.pid
sleep 2
ps -o pid,pcpu,nice,comm $(pgrep sha1sum)
```

```text
  PID %CPU  NI COMMAND
 1207 64.2   0 sha1sum
 1208 65.0   0 sha1sum
 1209 63.9   0 sha1sum
 1210  8.2  10 sha1sum
```

Proses ber-nice `10` mendapat porsi CPU jauh lebih kecil ketika yang lain memenuhi core. Kolom `NI` menunjukkan nilai yang diatur, kolom `%CPU` menunjukkan dampaknya.

## Langkah 4: Naikkan prioritas dengan hak root

Turunkan nice proses tersebut dari `10` menjadi `5` memakai `sudo`, lalu ukur ulang:

```bash
low=$(cat ~/nice-low.pid)
sudo renice -n 5 "$low"
ps -o pid,pcpu,nice,comm $(pgrep sha1sum)
```

```text
1210 (process ID) old priority 10, new priority 5
  PID %CPU  NI COMMAND
 1207 62.9   0 sha1sum
 1208 63.2   0 sha1sum
 1209 63.2   0 sha1sum
 1210 10.9   5 sha1sum
```

Porsi CPU proses itu naik setelah prioritasnya dinaikkan. Bandingkan dengan nilai sebelum `renice`, bukan dengan angka mutlak satu pengukuran.

## Langkah 5: Coba menurunkan nice tanpa sudo

Proses dari langkah 4 sudah ber-nice `5`, jadi siapkan satu proses baru dengan nice `10` untuk mencoba menaikkan prioritas tanpa hak root:

```bash
nice -n 10 sha1sum /dev/zero &
other=$!
renice -n 5 -p "$other"
```

```text
renice: failed to set priority for 1211 (process ID): Permission denied
```

Hasil ini sesuai aturan: pengguna biasa hanya boleh menaikkan nice, yaitu menurunkan prioritas. Menaikkan prioritas memerlukan `root`. `pkill` pada langkah berikutnya juga akan menghentikan proses tambahan ini.

## Langkah 6: Hentikan seluruh beban uji

Hentikan proses berdasarkan PID yang dicatat, lalu pastikan tidak ada yang tertinggal:

```bash
pkill sha1sum
rm -f ~/nice-low.pid
pgrep -x sha1sum || echo "tidak ada proses sha1sum"
jobs
```

Gunakan `pkill sha1sum` hanya jika semua proses `sha1sum` di VM memang milik latihan ini. Jika ada proses lain yang memakai nama sama, hentikan satu per satu dengan `kill` pada PID yang Anda catat.

## Kriteria verifikasi

- Jumlah instance checksum sesuai dengan jumlah core yang terdeteksi, dan `jobs` menampilkan semuanya sebagai `Running`.
- Proses ber-nice `10` menunjukkan `%CPU` lebih rendah daripada proses ber-nice `0` saat CPU penuh.
- `sudo renice -n 5` berhasil dan `ps` menampilkan `NI 5`.
- Percobaan menurunkan nice tanpa `sudo` ditolak dengan `Permission denied`.
- Tidak ada proses `sha1sum` atau pekerjaan latar belakang yang tersisa.

## Pembersihan dan pemulihan

Ulangi pemeriksaan setelah beban dihentikan:

```bash
pgrep -af 'sha1sum|nice' || true
rm -f ~/nice-low.pid
```

Latihan ini tidak menyentuh konfigurasi permanen, sehingga tidak ada profil atau file sistem yang perlu dipulihkan. Jika ragu dengan keadaan VM, kembalikan dari snapshot sebelum latihan berikutnya.

Pelajaran terkait: [Mempengaruhi Penjadwalan Proses](/system-administration/165-mempengaruhi-penjadwalan-proses), [Menyesuaikan Profil Tuning](/system-administration/163-menyesuaikan-profil-tuning), dan [Lab: Menyetel Performa Sistem](/system-administration/167-lab-menyetel-performa-sistem).
