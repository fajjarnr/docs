# Memahami Proses dan Job Control

Proses adalah program yang sedang berjalan beserta sumber dayanya: memori, file yang dibuka, dan identitas user yang menjalankannya. Di RHEL 9, hampir semua yang bisa diamati tentang proses tersedia lewat `/proc` dan perangkat seperti `ps` serta `pgrep`. Pelajaran ini membahas model proses, cara memantau, dan job control di shell.

## Model proses dan /proc

Setiap proses punya PID unik dan, kecuali proses pertama, satu parent process ID (PPID). Proses pertama adalah `systemd` dengan PID 1, yang menjadi induk dari seluruh proses lain setelah boot. Ketika sebuah proses membuat proses baru, terjadi fork lalu exec: anak mewarisi lingkungan induk, kemudian menjalankan program lain.

Direktori `/proc` adalah filesystem virtual yang isinya dibuat kernel saat diakses. Setiap PID punya direktori sendiri. Informasi seperti `/proc/<PID>/status`, `/proc/<PID>/fd`, dan `/proc/<PID>/environ` sering membantu saat mencari proses yang bermasalah. Beberapa file hanya bisa dibaca root karena berisi data sensitif.

```bash
ls /proc/1
cat /proc/1/cmdline | tr '\0' ' '
ls -l /proc/1/exe
cat /proc/meminfo | head -5
```

## Melihat daftar proses dengan ps dan pgrep

Perintah `ps aux` menampilkan semua proses dari semua user dalam format BSD. Kolom pentingnya adalah `USER`, `PID`, `%CPU`, `%MEM`, `STAT`, dan `COMMAND`. Varian `ps -ef` menampilkan format System V dengan PPID, cocok untuk melihat hubungan induk dan anak.

```bash
ps aux
ps -ef
ps aux --sort=-%mem | head -10
ps -u www-data -o pid,ppid,stat,cmd
ps -p 1234 -o pid,ppid,stat,etime,cmd
pgrep -af nginx
```

Kolom `STAT` menunjukkan status: `R` berjalan, `S` tidur, `D` menunggu I/O, `Z` zombie, dan `T` dihentikan. Proses `D` yang menumpuk biasanya pertanda masalah disk atau filesystem. Zombie adalah proses yang sudah selesai tetapi belum diambil statusnya oleh induknya; zombie tidak memakai CPU atau memori, tetapi tetap menghabiskan slot PID. `pgrep` mencari PID berdasarkan nama proses, dan `-a` menampilkan baris perintahnya.

## Job control di shell

Shell interaktif menyediakan job control. Tanda `&` menjalankan perintah di latar belakang, `Ctrl+Z` menghentikan sementara proses foreground, dan `bg` melanjutkannya di latar belakang. Setiap job punya nomor job (`%1`) yang berbeda dari PID.

```bash
rsync -av /data/ /backup/ &
jobs
fg %1
bg %1
kill %1
```

`fg` memindahkan job ke foreground, `bg` melanjutkannya di latar belakang, dan `kill %1` mengirim sinyal ke job berdasarkan nomor job. `jobs -l` menampilkan PID job.

## Proses latar belakang yang bertahan

Saat shell ditutup, job latar belakang bisa ikut dihentikan kecuali dijalankan dengan `nohup` atau `disown`. Untuk pekerjaan panjang, lebih baik gunakan `tmux` atau systemd unit agar tidak bergantung pada satu sesi terminal.

```bash
nohup long-job.sh > ~/long-job.log 2>&1 &
disown
```

Dengan `nohup`, sinyal hangup diabaikan dan output dialihkan ke file log. `disown` menghapus job dari daftar shell agar tidak ikut dihentikan saat shell keluar. Tetap periksa log karena proses latar belakang tidak lagi menampilkan keluarannya di terminal.

## Ringkasan

- PID 1 adalah `systemd`; `/proc/<PID>` menyediakan informasi proses.
- Gunakan `ps` untuk daftar proses, `pgrep` untuk mencari PID, dan perhatikan kolom `STAT`.
- Kelola job dengan `&`, `Ctrl+Z`, `fg`, `bg`, dan `jobs`.
- Untuk tugas panjang, gunakan `nohup`, `tmux`, atau systemd agar proses tidak bergantung pada sesi shell.
