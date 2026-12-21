# Memantau Aktivitas Proses

Server yang lambat belum tentu kekurangan CPU atau memori. Sebelum menghentikan proses atau me-restart layanan, administrator perlu bukti: siapa yang memakai CPU, proses mana yang menunggu I/O, berapa memori tersisa, dan port apa yang dibuka. Pelajaran ini membahas `uptime`, `top`, `ps`, `free`, `vmstat`, `/proc`, serta `ss` untuk membaca aktivitas sistem.

## Beban sistem dan jumlah CPU

`uptime` menampilkan load average 1, 5, dan 15 menit, yaitu rata-rata jumlah proses yang siap berjalan atau menunggu I/O. Angka ini harus dibandingkan dengan jumlah CPU logis dari `nproc`. Pada sistem 4 CPU, load 1 menit di atas 4 berarti ada antrean; pada sistem 16 CPU, load 8 masih meninggalkan ruang.

```bash
uptime
nproc
```

Contoh output (nilai dapat berbeda):

```text
$ uptime
 08:15:02 up 2 days,  3:12,  2 users,  load average: 5.82, 4.10, 2.35
$ nproc
4
```

Jika load tinggi tetapi CPU tidak penuh, tersangka utama biasanya I/O. Periksa proses berstatus `D` dan aktivitas disk atau filesystem.

## Memantau dengan top

`top` memperbarui tampilan secara berkala. Baris atas menunjukkan load, jumlah task, pemakaian CPU, memori, dan swap. Di dalam `top`, tekan `P` untuk mengurutkan berdasarkan CPU, `M` berdasarkan memori, `k` untuk mengirim sinyal ke PID, `u` untuk memilih user, dan `q` untuk keluar.

```bash
top
top -u postgres
top -b -n 1 -p 1234
```

Opsi `-b -n 1` menghasilkan keluaran batch untuk log atau dokumentasi. Contoh output (nilai dapat berbeda):

```text
$ top -b -n 1 | head -5
top - 08:15:02 up 2 days,  3:12,  2 users,  load average: 5.82, 4.10, 2.35
Tasks: 214 total,   2 running, 212 sleeping,   0 stopped,   0 zombie
%Cpu(s): 92.1 us,  2.0 sy,  0.0 ni,  5.4 id,  0.3 wa,  0.0 hi,  0.2 si,  0.0 st
MiB Mem :   3904.0 total,    214.0 free,   2960.0 used,    730.0 buff/cache
MiB Swap:   2048.0 total,   1100.0 free,    948.0 used.    650.0 avail Mem
```

## Memeriksa memori dan antrean

`free -h` menunjukkan memori total, terpakai, cache, dan tersedia, serta swap. `vmstat` menambahkan antrean runnable (`r`), proses blocked (`b`), waktu CPU, dan aktivitas swap (`si` dan `so`). Swap yang terus bertambah dengan `si`/`so` aktif menandakan tekanan memori.

```bash
free -h
vmstat 1 5
```

Contoh output (nilai dapat berbeda):

```text
$ free -h
               total        used        free      shared  buff/cache   available
Mem:           3.8Gi       2.9Gi       214Mi        24Mi       730Mi       620Mi
Swap:          2.0Gi       1.1Gi       948Mi
```

## Memilih proses dengan ps

Gunakan `ps` dengan kolom pilihan dan pengurutan untuk menemukan pemakai sumber daya terbesar.

```bash
ps -eo pid,ppid,user,stat,pcpu,pmem,etime,cmd --sort=-pcpu | head -10
ps -eo pid,user,stat,pmem,rss,cmd --sort=-rss | head -10
ps -o pid,stat,wchan:24,etime,cmd -p 1234
```

`wchan` menunjukkan channel tempat proses tidur. Proses `D` yang terus berada pada `wchan` yang sama biasanya menunggu disk, NFS, atau filesystem lain.

## Detail proses dan port

`/proc/<PID>` menyediakan data tanpa alat tambahan. Untuk port dan file yang dibuka, gunakan `ss` atau `lsof` bila terpasang.

```bash
cat /proc/1234/status | grep -E 'State|Threads|VmRSS'
ls -l /proc/1234/fd | wc -l
ss -tulpn
ss -tp state established
sudo journalctl -k | grep -i -E 'out of memory|killed process'
```

Pesan `Out of memory: Killed process` di log kernel adalah bukti OOM killer menghentikan proses karena memori habis. Catat waktu, PID, dan command line sebelum bertindak agar investigasi dapat ditelusuri.

> [!TIP]
> Simpan keluaran `date -Is`, `uptime`, `free -h`, dan `ps` sebelum menghentikan proses. Bukti singkat ini memudahkan pencarian penyebab bila gangguan berulang.

## Checklist

- [ ] Anda dapat membandingkan load average dengan jumlah CPU dari `nproc`.
- [ ] Anda dapat membaca baris ringkasan `top` dan menggunakan tombol urutannya.
- [ ] Anda dapat menemukan proses pemakai CPU dan memori terbesar dengan `ps`.
- [ ] Anda dapat membaca `free -h`, `vmstat`, dan `/proc/<PID>`.
- [ ] Anda dapat memeriksa port dengan `ss` dan bukti OOM di `journalctl -k`.

Pelajaran terkait: [State dan Siklus Hidup Proses](/system-administration/058-state-dan-siklus-hidup-proses), [Menghentikan Proses](/system-administration/062-menghentikan-proses), dan [Guided Exercise: Memantau Proses](/system-administration/065-guided-exercise-memantau-proses).
