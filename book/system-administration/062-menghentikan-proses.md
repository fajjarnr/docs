# Menghentikan Proses

Sebuah proses tidak selalu bisa disuruh berhenti dengan satu cara yang sama. Sinyal adalah interupsi perangkat lunak yang dikirim kernel atau proses lain untuk memberi tahu sebuah program bahwa ada peristiwa: kesalahan, permintaan I/O, timer yang habis, atau perintah eksplisit dari administrator. Memilih sinyal yang tepat menentukan apakah program sempat menyimpan data atau harus mati seketika.

## Sinyal untuk pengelolaan proses

Daftar lengkap sinyal ada di `kill -l`. Delapan sinyal berikut paling sering dipakai administrator:

| Sinyal | Nomor pada x86_64 | Arti |
| --- | --- | --- |
| `SIGHUP` | 1 | Terminal pengendali berakhir; banyak daemon menafsirkannya sebagai perintah memuat ulang konfigurasi tanpa mati. |
| `SIGINT` | 2 | Interupsi keyboard `Ctrl+C`; menghentikan program dan bisa diblokir atau ditangani. |
| `SIGQUIT` | 3 | Tombol quit `Ctrl+\`; seperti `SIGINT`, tetapi menyertakan dump memori saat program keluar. |
| `SIGKILL` | 9 | Penghentian paksa; tidak bisa diblokir, diabaikan, atau ditangani dan selalu berakibat fatal. |
| `SIGTERM` | 15 | Nilai bawaan `kill`; permintaan berhenti rapi yang memberi program kesempatan menyelesaikan pekerjaan dan membersihkan diri. |
| `SIGCONT` | 18 | Melanjutkan proses yang ditangguhkan; tidak bisa diblokir dan selalu membuat proses berjalan lagi. |
| `SIGSTOP` | 19 | Menangguhkan proses; tidak bisa diblokir maupun ditangani. |
| `SIGTSTP` | 20 | Permintaan berhenti dari keyboard `Ctrl+Z`; berbeda dari `SIGSTOP`, sinyal ini boleh diabaikan atau ditangani. |

Nomor sinyal berbeda antararsitektur perangkat keras, tetapi nama dan maknanya standar. Karena itu, sebut sinyal dengan nama (`-HUP`, `-SIGHUP`) daripada angka (`-1`) kecuali Anda memang bekerja di x86_64.

Setiap sinyal memiliki aksi bawaan: `Term` menghentikan program segera, `Core` menyimpan citra memori program lebih dulu lalu menghentikannya, dan `Stop` menangguhkan program sampai ada perintah lanjut. Program bisa memasang handler untuk mengabaikan, mengganti, atau memperluas aksi bawaan itu. Itulah sebabnya `SIGTERM` bisa gagal pada proses yang memasang trap.

## Mengirim sinyal

`kill` mengirim sinyal ke PID. Meski bernama kill, perintah ini bisa mengirim sinyal apa pun, bukan hanya penghentian. Tanpa opsi, sinyal yang dikirim adalah `SIGTERM`.

```bash
kill -l
kill 5194
kill -9 5199
kill -SIGTERM 5205
kill -HUP <PID>
```

Daftar sinyal dari `kill -l` terlihat seperti ini (dipotong):

```text
 1) SIGHUP       2) SIGINT       3) SIGQUIT      4) SIGILL
 9) SIGKILL     15) SIGTERM     18) SIGCONT     19) SIGSTOP
20) SIGTSTP
```

Anda boleh menghentikan proses milik sendiri; proses milik user lain memerlukan root. Sinyal juga bisa dikirim lewat papan ketik ke proses foreground: `Ctrl+Z` menangguhkan, `Ctrl+C` menghentikan, dan `Ctrl+\` menghasilkan dump.

Untuk memilih beberapa proses sekaligus, pakai kriteria seperti nama perintah, pemilik, atau terminal. `pgrep` bekerja seperti `pkill`, tetapi hanya mencantumkan PID tanpa mengirim sinyal.

```bash
pgrep -af control
pgrep -l -u bob
pkill -TERM -u bob
pkill -SIGKILL -u bob
pkill -TERM -f 'python app.py'
```

Pemimpin sesi login, biasanya shell Bash, dirancang untuk menangani permintaan penghentian sesi dan mengabaikan sinyal keyboard yang tidak disengaja. Karena itu, menghentikan seluruh proses seorang user sering memerlukan `SIGKILL`. Periksa dulu siapa yang akan terkena: `pgrep -af` melihat calon target sebelum `pkill -f` dipakai. Pola yang terlalu luas seperti `pkill -f python` bisa mengenai shell Anda sendiri.

`killall` memilih proses berdasarkan nama perintah, misalnya `killall control` untuk menghentikan semua proses bernama `control`. Untuk job di shell yang sama, cukup sebut nomor job dengan tanda persen:

```bash
jobs
kill -SIGTERM %1
```

## Memilih terminal, sesi, dan hubungan induk-anak

Perintah `w` menampilkan sesi login beserta kolom `TTY` dan `FROM`. Nama `pts/N` berarti pseudo-terminal dari jendela grafis atau koneksi jarak jauh, sedangkan `ttyN` adalah konsol sistem, konsol alternatif, atau terminal yang tersambung langsung.

```bash
w -u bob
pkill -t tty3
pkill -SIGKILL -t tty3
```

Opsi `-t` mencocokkan proses berdasarkan ID terminal. `pkill -t tty3` menghentikan proses dalam sesi itu tetapi shell login biasanya tetap hidup karena sempat menangani sinyal. `pkill -SIGKILL -t tty3` mengakhiri seluruh sesi termasuk shell-nya.

Hubungan induk-anak juga bisa dipakai sebagai kriteria. `pstree -p` menampilkan pohon proses untuk sistem atau satu user, lalu `pkill -P <PID>` menghentikan anak-anak proses induk itu tanpa menyentuh induknya.

```bash
pstree -p bob
pkill -P 8391
pgrep -l -u bob
```

## Urutan eskalasi yang aman

Red Hat menyarankan `SIGTERM` terlebih dahulu, lalu `SIGINT` bila proses tidak merespons, dan baru `SIGKILL` jika keduanya gagal. `SIGKILL` memang selalu fatal, tetapi tidak memberi proses kesempatan menjalankan rutinitas pembersihan.

```bash
ps -o pid,user,stat,cmd -p 5194
kill -TERM 5194
sleep 3
ps -p 5194 -o pid,stat,cmd
kill -INT 5194
sleep 3
ps -p 5194 -o pid,stat,cmd
kill -KILL 5194
```

Baca status proses sebelum bertindak. Proses berstate `T` sedang ditangguhkan dan tidak merespons `SIGTERM` yang dikirim `pkill` maupun `killall`, sehingga tetap muncul di `top` dan `ps`. Lanjutkan dengan `SIGCONT` atau `bg` agar sinyal berhenti bisa diproses. Proses `D` menunggu I/O yang tidak bisa diinterupsi dan baru merespons setelah I/O selesai, termasuk terhadap `SIGKILL`. Proses `Z` sudah mati; yang perlu diperbaiki adalah induk yang belum membaca status keluarnya.

> [!CAUTION]
> `SIGKILL` pada database atau proses yang sedang menulis file dapat merusak data. Catat PID dan baris perintah sebelum bertindak, lalu utamakan `SIGTERM`.

Untuk layanan yang dikelola `systemd`, gunakan `systemctl stop <unit>` atau `systemctl restart <unit>` agar status unit dan dependensinya tetap konsisten. Keduanya dibahas di bab layanan.

## Mengakhiri sesi pengguna

Ada kalanya administrator harus mengeluarkan user lain dari sistem, misalnya karena pelanggaran keamanan, pemakaian sumber daya berlebih, sistem yang tidak responsif, atau akses terhadap bahan yang tidak semestinya. Langkah pertama adalah mencari sesi yang bersangkutan:

```bash
w -f
```

```text
 12:43:06 up 27 min,  5 users,  load average: 0.03, 0.17, 0.66
USER     TTY      FROM             LOGIN@   IDLE   JCPU   PCPU WHAT
root     tty2                      12:26   14:58   0.04s  0.04s -bash
bob      tty3                      12:28   14:42   0.02s  0.02s -bash
user     pts/1    desktop.example.com 12:41   2.00s  0.03s  0.03s w
```

Kolom `LOGIN@` memberi tahu sudah berapa lama user masuk. `JCPU` menghitung CPU yang dipakai seluruh pekerjaan sesi, termasuk tugas latar belakang dan proses anak, sedangkan `PCPU` hanya proses foreground saat ini. Setelah sesi teridentifikasi, gunakan `pkill -t` seperti di atas untuk menghentikannya.

## Prioritas dengan nice dan renice

Nilai nice berkisar dari `-20` dengan prioritas tertinggi sampai `19` dengan prioritas terendah; nilai bawaan adalah `0`. User biasa hanya boleh menaikkan nilai nice proses miliknya sendiri. Menurunkan nilai nice agar proses mendapat lebih banyak CPU memerlukan root.

```bash
nice -n 10 rsync -av /data/ /backup/
renice 15 -p 5194
ps -o pid,ni,cmd -p 5194
```

Berikan prioritas rendah pada backup, kompresi, atau pemindaian supaya pekerjaan interaktif tetap responsif. Jangan menaikkan prioritas sembarangan karena proses lain bisa kekurangan CPU.

> [!TIP]
> Setelah `renice`, periksa kolom `NI` dengan `ps -o pid,ni,cmd -p <PID>` untuk memastikan nilai baru benar-benar berlaku.

## Checklist

- [ ] Anda dapat menjelaskan arti `SIGHUP`, `SIGINT`, `SIGQUIT`, `SIGTERM`, `SIGKILL`, `SIGCONT`, `SIGSTOP`, dan `SIGTSTP`.
- [ ] Anda dapat membedakan aksi bawaan `Term`, `Core`, dan `Stop` serta peran handler sinyal.
- [ ] Anda dapat mengirim sinyal dengan `kill`, `pkill`, `killall`, `pgrep`, dan nomor job.
- [ ] Anda memilih target dengan `-u`, `-t`, `-P`, atau `-f` setelah memeriksanya lebih dulu.
- [ ] Anda memakai urutan `SIGTERM`, `SIGINT`, lalu `SIGKILL` dan memahami perilaku proses `D`, `T`, dan `Z`.
- [ ] Anda dapat membaca sesi login dari `w` dan menurunkan prioritas kerja latar belakang dengan `nice` dan `renice`.

## Referensi

Man page `kill`(1), `killall`(1), `pgrep`(1), `pkill`(1), `pstree`(1), `signal`(7), dan `w`(1).

Pelajaran terkait: [State dan Siklus Hidup Proses](/system-administration/058-state-dan-siklus-hidup-proses), [Guided Exercise: Menghentikan Proses](/system-administration/063-guided-exercise-menghentikan-proses), dan [Memantau Aktivitas Proses](/system-administration/064-memantau-aktivitas-proses).
