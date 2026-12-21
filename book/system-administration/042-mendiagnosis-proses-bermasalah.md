# Mendiagnosis Proses Bermasalah

Server yang lambat belum tentu kekurangan CPU atau memori. Sebelum mengirim sinyal atau me-restart layanan, administrator perlu menentukan proses mana yang bermasalah, apa dampaknya, dan bukti apa yang tersedia. Pelajaran ini membahas diagnosis terarah memakai `ps`, `pgrep`, `/proc`, `free`, dan log, lalu eskalasi sinyal yang aman.

## Membaca beban dan sumber daya

Mulai dari gambaran besar: load average, jumlah CPU, memori, dan swap. Bandingkan load dengan `nproc`. Di sistem dengan 4 CPU, load 1-menit di atas 4 berarti ada antrean. Jika load tinggi tetapi CPU tidak penuh, periksa proses yang menunggu I/O berstatus `D`.

```bash
uptime
nproc
free -h
vmstat 1 5
ps -eo pid,ppid,user,stat,pcpu,pmem,etime,cmd --sort=-pcpu | head -15
ps -eo pid,user,stat,pmem,rss,cmd --sort=-rss | head -10
```

Contoh output (nilai dapat berbeda):

```text
$ ps -eo pid,user,stat,pcpu,pmem,etime,cmd --sort=-pcpu | head -5
    PID USER     STAT %CPU %MEM     ELAPSED CMD
   4210 appuser  R    98.7  1.2       02:14 /opt/app/worker
   3470 mysql    S    12.4  8.5     1-04:22:10 /usr/libexec/mysqld
      1 root     S     0.0  0.1     2-03:12:45 /usr/lib/systemd/systemd
    914 root     S     0.0  1.8     2-03:12:45 /usr/sbin/sshd -D
```

`vmstat` menampilkan antrean runnable (`r`), proses blocked (`b`), waktu CPU, dan aktivitas swap. Swap yang terisi dan terus bertambah sementara `si`/`so` aktif menandakan tekanan memori. Catat angka sesaat sebagai bukti awal sebelum melakukan apa pun. Konsep proses dan `/proc` dibahas lebih awal di [Memahami Proses dan Job Control](/system-administration/040-memahami-proses-dan-job).

## Menyaring proses dan memeriksa /proc

`pgrep` menemukan PID berdasarkan nama atau baris perintah, lalu `/proc` memberi detail tanpa memasang alat tambahan. Untuk proses milik user lain, sebagian file `/proc/<PID>/` hanya bisa dibaca root.

```bash
pgrep -af 'python|java'
ps -o pid,ppid,stat,wchan:24,etime,cmd -p 1234
cat /proc/1234/status | grep -E 'State|Threads|VmRSS'
tr '\0' ' ' < /proc/1234/cmdline; echo
ls -l /proc/1234/fd | wc -l
ls -l /proc/1234/exe
```

`wchan` menunjukkan channel tempat proses tidur. Proses `D` dengan `wchan` yang sama berulang kali biasanya menunggu disk, NFS, atau filesystem lain; sinyal tidak akan menghentikannya sampai I/O selesai. Untuk file dan port yang dibuka, gunakan `/proc`, `ss -tp`, atau `lsof -p` bila paket `lsof` terpasang.

```bash
ss -tulpn
ss -tp state established
lsof -p 1234 2>/dev/null | head
```

Proses `Z` adalah zombie: sudah selesai tetapi belum diambil statusnya oleh induk. Zombie tidak memakai CPU, tetapi menghabiskan slot PID dan tidak bisa dibunuh. Perbaikan ada di induknya.

```bash
ps -eo pid,ppid,stat,cmd | awk '$3 ~ /^Z/'
ps -o pid,ppid,stat,cmd -p <PPID>
```

## Mengeskalasi tindakan dengan aman

Jika proses teridentifikasi dan bukan bagian dari layanan penting, coba turunkan dampaknya dulu dengan `renice`, lalu kirim `SIGTERM`. Beri waktu beberapa detik dan periksa apakah proses benar-benar berhenti. `SIGKILL` hanya dipakai bila `SIGTERM` tidak berhasil dan Anda menerima risiko kehilangan data.

> [!CAUTION]
> `kill -KILL` pada proses database atau penulisan file dapat menyebabkan kehilangan data. Pastikan PID yang dituju benar dan `SIGTERM` sudah diberi waktu sebelum memakai `SIGKILL`.

```bash
renice 15 -p 1234
kill -TERM 1234
ps -p 1234 -o pid,stat,etime,cmd
kill -KILL 1234
```

Untuk layanan yang dikelola systemd, hentikan atau restart lewat `systemctl` agar status unit dan dependensinya konsisten, seperti dibahas di [Konsep systemd dan Service](/system-administration/045-systemd-dan-service). Hindari `kill -9` langsung ke proses database, karena pemulihan transaksi bisa memakan waktu. Sebelum membunuh, pastikan PID yang dituju adalah proses yang benar, bukan shell atau sesi SSH Anda sendiri.

> [!TIP]
> Simpan `date -Is`, PID, command line, dan cuplikan `/proc/<PID>` sebelum menghentikan proses. Bukti singkat ini memudahkan investigasi bila masalah muncul lagi.

## Mengumpulkan bukti di log

Tindakan tanpa bukti sulit ditelusuri. Simpan waktu kejadian, PID, command line, dan cuplikan resource sebelum menghentikan proses. Setelah itu periksa log kernel dan layanan. Panduan lengkap `journalctl` tersedia di [Journald dan journalctl](/system-administration/090-journald-dan-journalctl).

```bash
date -Is
journalctl _PID=1234 -n 50 --no-pager
journalctl -u <nama-layanan> --since "15 min ago" --no-pager
journalctl -k -n 100 --no-pager
journalctl -k | grep -i -E 'out of memory|killed process'
```

Pesan `Out of memory: Killed process` menunjukkan kernel OOM killer menghentikan proses karena memori habis. Itu bukti kuat, bukan sekadar dugaan. Jika masalah berulang, telusuri penyebabnya: konfigurasi layanan, pertumbuhan antrean, atau perubahan beban, bukan hanya mengulang pembunuhan proses.

## Ringkasan

- Mulai dari load, `free`, dan `vmstat`; bandingkan dengan jumlah CPU.
- Identifikasi proses dengan `ps`, `pgrep`, `ss`, dan `/proc/<PID>`.
- Proses `D` menunggu I/O dan tidak merespons sinyal; zombie harus diselesaikan lewat induknya.
- Eskalasi dari `renice` ke `SIGTERM`, baru `SIGKILL`, sambil menyimpan bukti dari `/proc` dan `journalctl`.

Pelajaran terkait: [Sinyal dan Prioritas Proses](/system-administration/041-sinyal-dan-prioritas-proses) dan [Troubleshooting Service](/system-administration/047-dependensi-dan-troubleshooting-service).
