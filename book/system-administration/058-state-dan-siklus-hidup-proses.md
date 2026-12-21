# State dan Siklus Hidup Proses

Program yang disimpan di disk baru menjadi proses ketika dijalankan. Proses membawa identitas, memori, file yang dibuka, dan status yang berubah selama hidupnya. Pelajaran ini membahas model proses Linux, keadaan yang dilaporkan `ps`, serta hubungan induk dan anak. Pemahaman ini menjadi dasar untuk mengontrol job, mengirim sinyal, dan mendiagnosis proses bermasalah.

## Proses, PID, dan induknya

Setiap proses memiliki Process ID (PID) unik dan, kecuali proses pertama, satu Parent Process ID (PPID). Setelah boot, `systemd` berjalan sebagai PID 1 dan menjadi induk dari seluruh proses lain melalui pohon proses. Ketika sebuah proses membuat proses baru, kernel menjalankan `fork` untuk menyalin proses induk, lalu `exec` untuk mengganti isinya dengan program baru.

Kernel menyediakan direktori virtual `/proc/<PID>` untuk setiap proses. Isinya dibuat saat diakses, sehingga selalu mencerminkan keadaan saat itu.

```bash
ps -p 1 -o pid,ppid,user,comm
ls /proc/1
tr '\0' ' ' < /proc/1/cmdline; echo
cat /proc/1/status | head -5
```

Beberapa file di `/proc` hanya dapat dibaca root karena memuat data sensitif, misalnya environment proses.

## Keadaan proses

Kolom `STAT` pada `ps` menunjukkan keadaan proses. Huruf utama yang perlu dikenali:

| Kode | Keadaan | Arti |
| --- | --- | --- |
| `R` | Running | Sedang berjalan atau siap dijalankan CPU |
| `S` | Sleeping | Menunggu kejadian, misalnya input atau timer |
| `D` | Uninterruptible sleep | Menunggu I/O, tidak merespons sinyal |
| `T` | Stopped | Dihentikan sementara, misalnya oleh `Ctrl+Z` atau `SIGSTOP` |
| `Z` | Zombie | Sudah selesai, statusnya belum diambil induk |
| `I` | Idle | Thread kernel yang tidak aktif |

Huruf tambahan memberi konteks: `s` berarti session leader, `l` berarti multi-threaded, `+` berarti bagian dari foreground process group, dan `<` berarti prioritas tinggi.

## Membaca daftar proses

`ps aux` menampilkan semua proses dalam format BSD, sedangkan `ps -ef` menampilkan format System V dengan PPID. Pilih kolom yang relevan dengan `-o` agar keluaran mudah dibaca.

```bash
ps aux
ps -ef | head
ps -o pid,ppid,stat,etime,cmd -u operator
ps --ppid 1 -o pid,stat,cmd
pgrep -a sshd
pgrep -P <PID>
```

Contoh output (nilai dapat berbeda):

```text
$ ps -ef | head -4
UID        PID  PPID  C STIME TTY          TIME CMD
root         1     0  0 08:00 ?        00:00:02 /usr/lib/systemd/systemd --switched-root --system --deserialize 31
root       802     1  0 08:00 ?        00:00:00 /usr/sbin/sshd -D
operator  1240  1180  0 08:03 pts/0    00:00:00 -bash
```

Proses dengan PPID 1 adalah proses yang induknya sudah berakhir atau layanan sistem yang dikelola `systemd`. `pgrep -P <PID>` mencari anak dari induk tertentu.

## Induk, anak, orphan, dan zombie

Ketika induk berhenti lebih dulu, anak-anaknya diadopsi oleh `systemd` atau subreaper lain. Anak tetap berjalan walaupun induknya sudah tidak ada. Sebaliknya, ketika anak selesai, ia menunggu induk membaca status keluarnya. Selama status belum diambil, proses tetap tercatat sebagai zombie (`Z`) dan tidak bisa dibunuh karena sudah mati.

Zombie tidak memakai CPU atau memori besar, tetapi menghabiskan slot PID. Perbaikannya ada pada induk: induk harus membaca status anak atau dihentikan dan dijalankan ulang. Proses berstatus `D` juga tidak merespons sinyal sampai operasi I/O selesai, sehingga `kill -9` pun tidak langsung berhasil.

> [!TIP]
> Proses `T` dapat dilanjutkan dengan `kill -CONT <PID>` atau `bg`, sedangkan zombie tidak dapat dibunuh. Selalu periksa `STAT` sebelum memilih tindakan.

## Checklist

- [ ] Anda dapat menjelaskan perbedaan PID dan PPID serta peran `systemd` sebagai PID 1.
- [ ] Anda dapat menyebutkan arti kode `R`, `S`, `D`, `T`, dan `Z` pada kolom `STAT`.
- [ ] Anda dapat mencari proses dengan `ps`, `pgrep`, dan `/proc/<PID>`.
- [ ] Anda dapat menjelaskan bagaimana proses orphan dan zombie terjadi.
- [ ] Anda tahu bahwa proses `D` dan `Z` memerlukan penanganan khusus.

Pelajaran terkait: [Mengontrol Job](/system-administration/060-mengontrol-job), [Menghentikan Proses](/system-administration/062-menghentikan-proses), dan [Memantau Aktivitas Proses](/system-administration/064-memantau-aktivitas-proses).
