# Memantau Aktivitas Proses

Server yang terasa lambat belum tentu kekurangan CPU. Sebelum menghentikan proses atau me-restart layanan, kumpulkan bukti: berapa lama antrean menumpuk, siapa yang memakai CPU, proses mana yang menunggu I/O, dan berapa memori yang benar-benar tersedia. Pelajaran ini menghubungkan angka load average dengan alat seperti `top`, `ps`, `free`, `vmstat`, dan `ss`.

## Apa yang sebenarnya dihitung load average

Kernel mengambil angka beban sistem setiap lima detik dari jumlah proses yang siap berjalan (`R`) dan proses yang menunggu I/O yang tidak bisa diinterupsi (`D`), lalu melaporkannya sebagai rata-rata bergerak eksponensial selama satu, lima, dan lima belas menit terakhir. Angka ini adalah perkiraan kasus, bukan pengukuran persentase pemakaian sumber daya.

Berbeda dengan beberapa sistem UNIX yang hanya melihat pemakaian CPU atau panjang antrean CPU, Linux juga memasukkan proses yang menunggu disk atau jaringan. Proses seperti itu tidak memakai CPU, tetapi tidak bisa berjalan sebelum I/O selesai, sehingga tetap dihitung sebagai beban. Karena itu, load tinggi dengan aktivitas CPU yang rendah mengarah ke disk atau jaringan, bukan ke prosesor.

Antrean kosong bernilai 0. Satu proses yang sedang berjalan menyumbang nilai 1, dan bila berjalan selama satu menit penuh, kontribusinya pada rata-rata satu menit adalah 1. Selama sumber daya belum jenuh, jarang ada proses yang menunggu, sehingga angka tetap di bawah 1. Saat pemakaian mendekati 100 persen, setiap permintaan tambahan mulai menunggu dan angka beban naik.

## Membaca uptime dan jumlah CPU

`uptime` menampilkan waktu saat ini, lama sistem menyala, jumlah sesi pengguna, dan tiga nilai load average:

```bash
uptime
nproc
lscpu
```

```text
$ uptime
 15:29:03 up 14 min,  2 users,  load average: 2.92, 4.48, 5.20
$ nproc
4
```

Nilai `lscpu` menjelaskan asal angka 4 tersebut:

```text
Architecture:        x86_64
CPU op-mode(s):      32-bit, 64-bit
Byte Order:          Little Endian
CPU(s):              4
On-line CPU(s) list: 0-3
Thread(s) per core:  2
Core(s) per socket:  2
Socket(s):           1
NUMA node(s):        1
```

Sistem itu memakai satu soket dua core dengan dua thread per core, sehingga penjadwal memperlakukannya sebagai empat CPU logis. Bila seluruh beban berasal dari proses yang menunggu CPU, bagi angka `uptime` dengan jumlah CPU logis:

```text
                               load average: 2.92, 4.48, 5.20
                  dibagi CPU logis:              4     4     4
                                             ----  ----  ----
                      beban per CPU:          0.73  1.12  1.30
```

Nilai di bawah 1 berarti pemakaian masih wajar dan penundaan kecil. Nilai di atas 1 menandakan saturasi dan ada proses yang menunggu. Pada contoh ini angka cenderung turun: satu menit terakhir sekitar 73 persen pemakaian, lima menit terakhir kelebihan sekitar 12 persen, dan lima belas menit terakhir kelebihan sekitar 30 persen. `nproc` memberi jumlah CPU logis dengan lebih singkat bila detail `lscpu` tidak diperlukan.

## top sebagai tampilan langsung

`top` menyajikan ringkasan sistem dan daftar proses atau thread yang diperbarui berkala. Berbeda dengan `ps` yang statis, Anda bisa mengurutkan, mengubah kolom, menyorot proses, dan menyimpan pengaturan agar dipakai saat `top` dibuka lagi. Kolom bawaan adalah:

- `PID`, ID unik proses.
- `USER`, nama pemilik proses.
- `VIRT`, seluruh memori yang dipetakan proses, termasuk resident, pustaka bersama, dan halaman yang dipetakan atau ditukar. Pada `ps`, kolom ini disebut `VSZ`.
- `RES`, memori fisik yang benar-benar dipakai proses, termasuk objek bersama yang resident. Pada `ps`, disebut `RSS`.
- `S`, state proses: `D` tidur tanpa interupsi, `R` berjalan atau siap, `S` tidur, `T` dihentikan atau dilacak, `Z` zombie.
- `TIME`, total waktu pemrosesan sejak proses dimulai. Nilai ini bisa diubah agar menghitung juga waktu anak-anaknya.
- `COMMAND`, nama perintah proses.

Tombol yang paling berguna di dalam `top`:

| Tombol | Fungsi |
| --- | --- |
| `?` atau `h` | Bantuan daftar tombol interaktif. |
| `l`, `t`, `m` | Menampilkan atau menyembunyikan baris ringkasan beban, thread, dan memori. |
| `1` | Beralih antara ringkasan semua CPU dan tampilan per CPU. |
| `s` | Mengubah laju penyegaran dalam detik desimal, misalnya 0.5, 1, atau 5. |
| `b` | Menyorot balik proses berstatus `Running`; bawaan hanya cetak tebal. |
| `Shift+b` | Mengaktifkan cetak tebal pada tampilan, ringkasan, dan proses `Running`. |
| `Shift+h` | Beralih antara ringkasan proses dan thread per proses. |
| `u`, `Shift+u` | Menyaring berdasarkan nama pengguna efektif atau nama asli. |
| `Shift+m` | Mengurutkan berdasarkan pemakaian memori terbesar. |
| `Shift+p` | Mengurutkan berdasarkan pemakaian processor terbesar. |
| `k` | Mengirim sinyal: masukkan PID, lalu nama atau nomor sinyal. |
| `r` | Mengubah nice: masukkan PID, lalu nilai nice baru. |
| `Shift+w` | Menyimpan konfigurasi tampilan untuk pemakaian berikutnya. |
| `q` | Keluar. |
| `f` | Mengatur kolom yang tampil dan memilih kolom pengurutan. |

Tombol `s`, `k`, dan `r` tidak tersedia bila `top` dijalankan dalam mode aman. Untuk keluaran yang bisa disimpan ke log, pakai mode batch:

```bash
top -b -n 1 | head -5
top -u postgres
```

```text
top - 15:29:03 up 14 min,  2 users,  load average: 2.92, 4.48, 5.20
Tasks: 214 total,   2 running, 212 sleeping,   0 stopped,   0 zombie
%Cpu(s): 92.1 us,  2.0 sy,  0.0 ni,  5.4 id,  0.3 wa,  0.0 hi,  0.2 si,  0.0 st
MiB Mem :   3904.0 total,    214.0 free,   2960.0 used,    730.0 buff/cache
MiB Swap:   2048.0 total,   1100.0 free,    948.0 used.    650.0 avail Mem
```

## Memori, antrean, dan pilihan kolom ps

`free -h` menunjukkan total, terpakai, cache, dan memori yang benar-benar tersedia, termasuk swap. `vmstat 1 5` mengambil lima sampel satu detik dan menambahkan kolom `r` untuk proses yang siap, `b` untuk proses yang menunggu, serta `si` dan `so` untuk aktivitas swap. Swap yang terus bertambah disertai `si`/`so` aktif menandakan tekanan memori.

```bash
free -h
vmstat 1 5
```

```text
$ free -h
               total        used        free      shared  buff/cache   available
Mem:           3.8Gi       2.9Gi       214Mi        24Mi       730Mi       620Mi
Swap:          2.0Gi       1.1Gi       948Mi
```

Gunakan `ps` dengan kolom pilihan dan pengurutan untuk mencari pemakai sumber daya terbesar:

```bash
ps -eo pid,ppid,user,stat,pcpu,pmem,etime,cmd --sort=-pcpu | head -10
ps -eo pid,user,stat,pmem,rss,cmd --sort=-rss | head -10
ps -o pid,stat,wchan:24,etime,cmd -p 1234
```

Kolom `wchan` menunjukkan channel tempat proses tidur. Proses `D` yang terus berada pada `wchan` yang sama biasanya menunggu disk, NFS, atau filesystem lain.

## Detail proses, port, dan jejak OOM

Direktori `/proc/<PID>` menyimpan data proses tanpa perlu alat tambahan. Untuk soket yang dibuka dan pemiliknya, gunakan `ss`; `lsof` bisa dipakai bila terpasang.

```bash
cat /proc/1234/status | grep -E 'State|Threads|VmRSS'
ls -l /proc/1234/fd | wc -l
ss -tulpn
ss -tp state established
sudo journalctl -k | grep -i -E 'out of memory|killed process'
```

Pesan `Out of memory: Killed process` pada log kernel adalah bukti OOM killer menghentikan proses karena memori habis. Catat waktu, PID, dan baris perintah sebelum bertindak supaya insiden yang berulang bisa ditelusuri.

> [!TIP]
> Simpan keluaran `date -Is`, `uptime`, `free -h`, dan `ps` sebelum menghentikan proses atau me-restart layanan. Bukti singkat ini memudahkan pencarian sebab ketika gangguan muncul kembali.

## Checklist

- [ ] Anda dapat menjelaskan bahwa load average mencakup proses `R` dan `D` dan diambil sebagai rata-rata selama satu, lima, dan lima belas menit.
- [ ] Anda dapat membagi angka `uptime` dengan jumlah CPU logis dari `nproc` atau `lscpu` dan menafsirkan hasilnya.
- [ ] Anda dapat membaca kolom bawaan `top`, memakai tombol urut dan filter, serta menyadari batas mode aman.
- [ ] Anda dapat menemukan proses pemakai CPU dan memori terbesar dengan `ps` dan membaca `wchan`.
- [ ] Anda dapat menafsirkan `free -h`, `vmstat`, dan `/proc/<PID>` serta mengenali jejak OOM di `journalctl -k`.

## Referensi

Man page `ps`(1), `top`(1), `uptime`(1), dan `w`(1).

Pelajaran terkait: [State dan Siklus Hidup Proses](/system-administration/058-state-dan-siklus-hidup-proses), [Menghentikan Proses](/system-administration/062-menghentikan-proses), dan [Guided Exercise: Memantau Proses](/system-administration/065-guided-exercise-memantau-proses).
