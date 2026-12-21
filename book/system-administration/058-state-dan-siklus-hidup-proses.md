# State dan Siklus Hidup Proses

Program yang hanya berupa berkas di disk belum melakukan apa pun. Ia menjadi proses ketika dijalankan, dan sejak saat itu membawa ruang alamat, identitas keamanan, utas eksekusi, sumber daya, serta keadaan yang terus berubah. Pelajaran ini memetakan siklus itu dan menjelaskan apa yang sebenarnya dikatakan kolom `STAT` pada `ps`. Pemahaman ini diperlukan sebelum mengontrol job, mengirim sinyal, atau mendiagnosis proses yang macet.

## Apa yang dibawa sebuah proses

Proses adalah instance dari program yang sedang berjalan. Yang dimilikinya:

- Ruang alamat memori yang dialokasikan.
- Sifat keamanan berupa kredensial kepemilikan dan hak istimewa.
- Satu atau lebih utas eksekusi kode program.
- Sebuah keadaan yang berubah mengikuti keadaan sistem.

Lingkungan proses memuat variabel lokal dan global, konteks penjadwalan saat ini, serta sumber daya yang dialokasikan seperti file descriptor dan port jaringan. Semua ini ikut menentukan bagaimana proses berperilaku.

## PID, PPID, fork, dan exec

Setiap proses memperoleh Process ID unik untuk pelacakan dan keamanan. Kecuali proses pertama, ia juga memiliki Parent Process ID. Di RHEL, `systemd` adalah proses pertama dengan PID 1 dan leluhur dari seluruh proses lain.

Proses induk membuat anak dengan menduplikasi ruang alamatnya, suatu operasi yang disebut `fork`. Anak mewarisi identitas keamanan, file descriptor lama dan yang sedang dipakai, hak atas port dan sumber daya, variabel lingkungan, serta kode program. Setelah itu anak dapat menjalankan kode sendiri lewat `exec`.

```bash
ps -p 1 -o pid,ppid,user,comm
```

```text
    PID    PPID USER     COMMAND
      1       0 root     systemd
```

Siklus lengkapnya berurutan. Induk biasanya tidur dan memasang permintaan `wait` agar diberi tahu ketika anak selesai. Anak yang keluar menutup atau membuang sumber daya dan lingkungannya, tetapi masih menyisakan satu entri di tabel proses. Induk lalu dibangunkan, membersihkan entri itu dan membebaskan sumber daya terakhir, kemudian melanjutkan kodenya sendiri.

Rangkaian fork, exec, dan pembersihan anak:

```mermaid
flowchart LR
  P["Proses induk"] -->|"fork"| C["Proses anak"]
  P -->|"wait"| W["Induk menunggu"]
  C -->|"exec"| E["Anak jalankan program baru"]
  E -->|"exit"| Z["Zombie"]
  W -->|"baca status"| B["Entri dibersihkan"]
  Z --> B
  B --> N["Induk lanjut"]
```

Kernel menyediakan direktori virtual `/proc/<PID>` untuk tiap proses. Isinya dibuat saat dibaca, sehingga selalu menggambarkan keadaan terkini.

```bash
ls /proc/1
tr '\0' ' ' < /proc/1/cmdline; echo
head -5 /proc/1/status
```

Beberapa berkas di `/proc`, misalnya environment proses, hanya dapat dibaca root karena memuat data sensitif.

## Keadaan proses

Pada sistem multitasking, setiap CPU atau inti CPU mengerjakan satu proses pada satu waktu. Kebutuhan proses berubah-ubah, maka kernel memberinya keadaan yang mengikuti keadaan itu. Kolom `S` pada `top` dan kolom `STAT` pada `ps` menampilkannya.

| Nama | Flag | Keadaan kernel dan artinya |
| --- | --- | --- |
| Running | `R` | TASK_RUNNING: sedang dieksekusi di CPU atau antre untuk dijalankan, baik di kode user maupun rutin kernel. |
| Sleeping | `S` | TASK_INTERRUPTIBLE: menunggu kondisi seperti permintaan perangkat keras, akses sumber daya, atau sinyal; kembali ke Running saat kondisi terpenuhi. |
| Uninterruptible | `D` | TASK_UNINTERRUPTIBLE: juga tidur, tetapi tidak merespons sinyal karena interupsi bisa menghasilkan keadaan perangkat yang tidak terduga. |
| Killable | `K` | TASK_KILLABLE: mirip `D`, tetapi mengizinkan proses yang menunggu merespons sinyal kill. Utilitas sering menampilkannya sebagai `D`. |
| Idle | `I` | TASK_REPORT_IDLE: bagian dari `D` untuk thread kernel, tidak dihitung dalam load average, membawa flag TASK_NOLOAD, dan menerima sinyal fatal. |
| Stopped | `T` | TASK_STOPPED: dihentikan sementara, biasanya karena sinyal dari user atau proses lain, dan dapat dilanjutkan dengan sinyal lain. |
| Traced | `T` | TASK_TRACED: proses yang sedang di-debug juga berhenti sementara dan memakai flag `T`. |
| Zombie | `Z` | EXIT_ZOMBIE: anak memberi tanda kepada induk saat keluar; semua sumber daya kecuali identitas proses dilepaskan. |
| Dead | `X` | EXIT_DEAD: setelah induk membersihkan struktur yang tersisa, proses benar-benar hilang. Keadaan ini tidak terlihat di utilitas daftar proses. |

Pada sistem satu CPU, beberapa proses sekaligus boleh berstatus `R` walaupun tidak semuanya benar-benar memakai inti pada saat yang sama; sebagian sedang antre. Sinyal dipakai untuk menangguhkan, menghentikan, melanjutkan, mengakhiri, atau menginterupsi proses. Proses dapat menerima sinyal dari kernel, proses lain, maupun user lain di sistem yang sama.

Huruf tambahan di belakang kode utama memberi konteks: `s` session leader, `l` multi-threaded, `+` anggota foreground process group, dan `<` prioritas tinggi. Thread kernel yang dijadwalkan biasanya tampil dalam tanda kurung siku di bagian atas daftar.

Perpindahan antarkeadaan proses:

```mermaid
flowchart LR
  R["Running - R"] -->|"preempt"| Q["Runnable - antre"]
  Q -->|"dijadwalkan"| R
  R -->|"exit"| Z["Zombie - Z"]
  Z -->|"induk membersihkan"| X["Dead - X"]
  R -->|"tunggu I/O"| S["Sleeping - S D K I"]
  S -->|"kondisi terpenuhi"| Q
  R -->|"stop"| T["Stopped - T"]
  T -->|"continue"| Q
```

## Membaca daftar proses

`ps` menampilkan identifikasi user yang menentukan hak proses, PID unik, pemakaian CPU dan waktu berjalan, memori yang dialokasikan, lokasi `stdout` yang disebut controlling terminal, serta keadaan proses.

```bash
ps aux
ps lax
ps -ef
ps -o pid,ppid,stat,etime,cmd -u dimas
ps --ppid 1 -o pid,stat,cmd
```

Contoh output (nilai dapat berbeda):

```text
$ ps -ef | head -4
UID        PID  PPID  C STIME TTY          TIME CMD
root         1     0  0 08:00 ?        00:00:02 /usr/lib/systemd/systemd --switched-root --system --deserialize 31
root       802     1  0 08:00 ?        00:00:00 /usr/sbin/sshd -D
dimas     1240  1180  0 08:03 pts/0    00:00:00 -bash
```

Versi Linux `ps` menerima tiga bentuk opsi: opsi UNIX atau POSIX yang dikelompokkan dan diawali tanda dash, opsi BSD yang dikelompokkan tanpa dash, serta opsi panjang GNU dengan dua dash. Karena itu `ps -aux` tidak sama dengan `ps aux`. Opsi `aux` menampilkan semua proses termasuk yang tanpa controlling terminal. Opsi `lax` memberi lebih banyak detail dan lebih cepat karena tidak melakukan pencarian nama user. Opsi `-ef` adalah padanan UNIX untuk daftar lengkap.

Tanpa opsi, `ps` hanya memilih proses dengan effective user ID Anda saat ini yang masih terhubung ke terminal yang dipakai. Proses zombie diberi label `exiting` atau `defunct`. Opsi `--forest` menampilkan hubungan induk dan anak dalam bentuk pohon.

Urutan bawaan `ps` mengikuti nomor PID, bukan kronologi, karena kernel menggunakan kembali entri tabel proses ketika proses mati dan muncul yang baru. Gunakan `-O` atau `--sort` bila Anda memerlukan pengurutan tertentu.

```bash
pgrep -a sshd
pgrep -P 1
```

`pgrep -P <PID>` mencari anak dari induk tertentu.

## Orphan, zombie, dan proses D

Bila induk berhenti lebih dulu, anak-anaknya diadopsi oleh `systemd` atau subreaper lain dan tetap berjalan. Sebaliknya, anak yang selesai menunggu induk membaca status keluarnya. Selama status belum diambil, ia tetap tercatat sebagai zombie. Proses seperti ini sudah mati, tidak memakai CPU atau memori besar, tetapi menghabiskan slot PID dan tidak bisa dibunuh. Perbaikannya ada pada induk: induk harus membaca status anak, atau dihentikan dan dijalankan ulang agar anak diadopsi.

Proses berstatus `D` tidak merespons sinyal sampai operasi I/O selesai, sehingga `kill -9` pun tidak langsung berhasil. Memaksanya biasanya tidak membantu; yang perlu diperiksa adalah perangkat atau sumber daya yang ditunggunya.

> [!TIP]
> Proses `T` dapat dilanjutkan dengan `kill -CONT <PID>` atau `bg`, sedangkan zombie tidak dapat dibunuh. Selalu periksa `STAT` sebelum memilih tindakan.

## Referensi

`info libc signal` bagian 24, Signal Handling, dan `info libc processes` bagian 26, Processes. Lihat pula man page `ps`(1) dan `signal`(7).

## Checklist

- [ ] Anda dapat menjelaskan perbedaan PID dan PPID serta peran `systemd` sebagai PID 1.
- [ ] Anda dapat menyebutkan arti kode `R`, `S`, `D`, `T`, dan `Z` pada kolom `STAT`.
- [ ] Anda dapat mencari proses dengan `ps`, `pgrep`, dan `/proc/<PID>`.
- [ ] Anda dapat menjelaskan bagaimana proses orphan dan zombie terjadi.
- [ ] Anda tahu bahwa proses `D` dan `Z` memerlukan penanganan khusus.

Pelajaran terkait: [Mengontrol Job](/system-administration/060-mengontrol-job), [Menghentikan Proses](/system-administration/062-menghentikan-proses), dan [Memantau Aktivitas Proses](/system-administration/064-memantau-aktivitas-proses).
