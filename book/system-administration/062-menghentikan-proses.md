# Menghentikan Proses

Menghentikan proses yang bermasalah memerlukan pilihan sinyal yang tepat. `SIGTERM` meminta proses berhenti dengan rapi, sedangkan `SIGKILL` menghentikannya paksa tanpa memberi kesempatan menyimpan data. Pelajaran ini membahas sinyal umum, `kill` dan `pkill`, urutan eskalasi yang aman, serta pengaturan prioritas dengan `nice` dan `renice`.

## Jenis sinyal yang umum

Sinyal adalah pesan singkat dari kernel atau proses lain. Daftar lengkap dapat dilihat dengan `kill -l`. Beberapa sinyal yang paling sering dipakai administrator:

| Sinyal | Nomor | Efek |
| --- | --- | --- |
| `SIGHUP` | 1 | Banyak daemon memuat ulang konfigurasi; shell mengirimnya saat logout |
| `SIGINT` | 2 | Permintaan berhenti dari keyboard, biasanya `Ctrl+C` |
| `SIGKILL` | 9 | Penghentian paksa oleh kernel, tidak dapat ditangkap |
| `SIGTERM` | 15 | Permintaan berhenti dengan rapi, dapat ditangani proses |
| `SIGSTOP` | 19 | Menghentikan proses sementara, tidak dapat ditangkap |
| `SIGCONT` | 18 | Melanjutkan proses yang dihentikan |

Nomor sinyal dapat berbeda antar arsitektur. Biasakan memakai nama sinyal seperti `-TERM` atau `-KILL` agar perintah terbaca dan portabel.

## Mengirim sinyal dengan kill dan pkill

`kill` mengirim sinyal ke PID. Tanpa argumen sinyal, `kill` mengirim `SIGTERM`. Proses milik user lain memerlukan root.

```bash
kill 1234
kill -TERM 1234
kill -HUP 1234
kill -9 1234
kill -l
```

`pkill` mengirim sinyal ke semua proses yang cocok dengan nama, user, atau pola baris perintah. `pgrep` membantu melihat calon target sebelum mengirim sinyal.

```bash
pgrep -af nginx
sudo pkill -TERM -u apache
sudo pkill -TERM -f 'python app.py'
```

> [!WARNING]
> `pkill -f` mencocokkan seluruh baris perintah. Pola yang terlalu umum, misalnya `pkill -f python`, dapat mengenai proses lain atau shell Anda sendiri. Selalu periksa target dengan `pgrep -af` lebih dulu dan gunakan PID eksplisit bila ragu.

## Urutan eskalasi yang aman

Mulai dengan `SIGTERM`, beri waktu beberapa detik, lalu periksa apakah proses benar-benar berhenti. Gunakan `SIGKILL` hanya jika proses tidak merespons dan Anda menerima risiko kehilangan data.

```bash
ps -o pid,user,stat,cmd -p 1234
kill -TERM 1234
sleep 3
ps -p 1234 -o pid,stat,cmd
kill -KILL 1234
```

Contoh output (nilai dapat berbeda):

```text
$ ps -p 1234 -o pid,stat,cmd
    PID STAT CMD
   1234 S    /usr/local/bin/worker
```

Proses berstatus `D` menunggu I/O dan tidak akan merespons sinyal sampai I/O selesai, termasuk `SIGKILL`. Proses `T` harus dilanjutkan dengan `SIGCONT` atau `bg` agar dapat diproses. Proses `Z` sudah mati dan tidak dapat dibunuh; perbaikannya ada pada induk yang belum membaca status keluarnya.

> [!CAUTION]
> `SIGKILL` pada proses database atau proses yang sedang menulis file dapat merusak data. Simpan bukti PID dan command line sebelum bertindak, dan utamakan `SIGTERM`.

Untuk layanan yang dikelola `systemd`, gunakan `systemctl stop <unit>` atau `systemctl restart <unit>` agar status unit dan dependensinya konsisten. Keduanya dibahas di bab layanan.

## Prioritas dengan nice dan renice

Nilai nice berkisar dari `-20` (prioritas tertinggi) sampai `19` (terendah), dengan default `0`. User biasa hanya dapat menaikkan nilai nice atau menurunkan prioritas prosesnya sendiri; menurunkan nilai nice memerlukan root.

```bash
nice -n 10 rsync -av /data/ /backup/
renice 15 -p 1234
ps -o pid,ni,cmd -p 1234
```

Gunakan prioritas rendah untuk backup, kompresi, atau pemindaian agar pekerjaan interaktif tetap responsif. Jangan menaikkan prioritas proses secara sembarangan karena proses lain dapat kekurangan CPU.

> [!TIP]
> Periksa nilai `NI` dengan `ps -o pid,ni,cmd -p <PID>` setelah `renice` untuk memastikan perubahan diterapkan.

## Checklist

- [ ] Anda dapat menyebutkan efek `SIGHUP`, `SIGINT`, `SIGTERM`, `SIGKILL`, dan `SIGCONT`.
- [ ] Anda dapat mengirim sinyal dengan `kill`, `pkill`, dan nomor job.
- [ ] Anda selalu memulai dari `SIGTERM` dan memverifikasi hasil sebelum `SIGKILL`.
- [ ] Anda memahami perilaku proses `D`, `T`, dan `Z` terhadap sinyal.
- [ ] Anda dapat menurunkan prioritas pekerjaan latar belakang dengan `nice` dan `renice`.

Pelajaran terkait: [State dan Siklus Hidup Proses](/system-administration/058-state-dan-siklus-hidup-proses), [Guided Exercise: Menghentikan Proses](/system-administration/063-guided-exercise-menghentikan-proses), dan [Memantau Aktivitas Proses](/system-administration/064-memantau-aktivitas-proses).
