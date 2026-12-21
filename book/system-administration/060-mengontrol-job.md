# Mengontrol Job

Satu jendela terminal bisa menjadi rumah bagi beberapa perintah sekaligus. Bash menyebut setiap pipeline yang diketik di prompt sebagai sebuah job, lalu memberi nomor agar perintah itu bisa dipanggil kembali, ditangguhkan, atau dipindahkan. Memahami hubungan antara job, proses, dan terminal penting karena nomor job hanya hidup di shell yang membuatnya, sedangkan PID dikenal oleh seluruh sistem.

## Job, process group, dan sesi

Satu baris perintah yang Anda ketik membentuk satu job. Bila baris itu memakai pipa, semua proses dalam pipeline tersebut menjadi anggota job yang sama dan tergabung dalam satu process group. Perintah tunggal yang paling sederhana pun dianggap sebagai pipeline beranggotakan satu proses.

Dari semua job yang melekat pada sebuah terminal, hanya satu yang boleh membaca input dan menerima sinyal dari keyboard. Job itulah yang berada di foreground. Job lain disebut background: mereka boleh menulis ke layar, tetapi tidak boleh membaca input atau menerima interupsi keyboard. Bila job background yang sedang berjalan mencoba membaca dari terminal, sistem otomatis menangguhkannya.

Setiap terminal menjalankan sesinya sendiri. Di dalam satu sesi bisa ada satu job foreground dan beberapa job background sekaligus. Kolom `TTY` pada `ps` menunjukkan perangkat terminal pengendali. Proses yang dijalankan sistem, misalnya daemon, tidak termasuk job mana pun dan tidak bisa dibawa ke foreground, sehingga kolom `TTY` mereka berisi tanda `?`.

## Menjalankan dan melihat job

Menambahkan `&` di akhir baris menyuruh shell menjalankannya di latar belakang. Shell langsung menampilkan prompt kembali tanpa menunggu perintah selesai, lalu mencetak nomor job beserta PID:

```bash
grep error /var/log/messages | sort | uniq -c &
jobs
jobs -l
```

Contoh keluaran (nilai dapat berbeda):
```text
$ grep error /var/log/messages | sort | uniq -c &
[1] 5998
$ jobs
[1]+  Running                 grep error /var/log/messages | sort | uniq -c &
```

Pada pipeline, PID yang ditampilkan adalah PID perintah terakhir, tetapi seluruh pipeline tetap merupakan satu job. Nomor `[1]` hanya unik di sesi shell ini.

`jobs` menampilkan job beserta statusnya, sementara `jobs -l` menambahkan PID. Tanda `+` menandai job bawaan yang dipakai `fg`, `bg`, atau `kill %n` bila nomor tidak disebut. Tanda `-` menandai job sebelumnya, yang akan menjadi bawaan setelah job saat ini selesai. Saat job selesai, shell mencetak laporan seperti `[1]+  Done`.

## Berpindah antara foreground dan latar belakang

Perintah `fg %1` memindahkan job nomor 1 ke foreground. Selama job itu berjalan, shell menunggu proses anaknya keluar. Menekan `Ctrl+Z` mengirim permintaan tangguh (`SIGTSTP`) sehingga job berhenti sementara, shell mendapat prompt kembali, dan status job menjadi `Stopped` dengan state `T`.

```bash
sleep 300
```

Tekan `Ctrl+Z`, lalu periksa dan lanjutkan:

```bash
jobs
ps j
bg %1
fg %1
```

Contoh `ps j` ketika job ditangguhkan (nilai dapat berbeda):

```text
 PPID   PID  PGID   SID TTY      TPGID STAT   UID   TIME COMMAND
 2764  2768  2768  2768 pts/0     6377 Ss    1000   0:00 /bin/bash
 2768  5947  5947  2768 pts/0     6377 T     1000   0:00 sleep 300
 2768  6377  6377  2768 pts/0     6377 R+    1000   0:00 ps j
```

Kolom `PGID` adalah PID pemimpin process group, biasanya proses pertama dalam pipeline. `SID` adalah PID pemimpin sesi, yaitu shell interaktif yang bersanding dengan terminal pengendali. `TPGID` menunjukkan process group yang sedang berada di foreground.

`bg %1` menyuruh job yang ditangguhkan berjalan lagi di latar belakang, sedangkan `fg %1` mengembalikannya ke foreground. Di foreground, `Ctrl+C` mengirim `SIGINT` untuk menghentikannya. Penunjuk job bisa ditulis `%1`, `%` untuk job bawaan, `%-` untuk job sebelumnya, atau `%<string>` untuk job yang baris perintahnya diawali string tertentu.

```bash
kill %1
```

Perintah itu mengirim sinyal tanpa memindahkan job. Jenis-jenis sinyal dibahas di [Menghentikan Proses](/system-administration/062-menghentikan-proses).

## Saat shell ditutup

Ketika shell interaktif keluar, ia mengirim `SIGHUP` kepada job yang masih berjalan. Job yang sedang ditangguhkan akan ikut mati. Shell biasanya memberi peringatan saat Anda mencoba keluar dengan job berstatus stopped; bila Anda tetap keluar untuk kedua kalinya, job-job itu dihentikan.

Agar pekerjaan panjang tetap hidup, pakai `nohup`, `disown`, atau jalankan di dalam `tmux`:

```bash
nohup rsync -av /data/ /backup/ > ~/backup.log 2>&1 &
disown
```

`nohup` membuat proses mengabaikan `SIGHUP` dan mengalihkan keluarannya ke `nohup.out` bila tidak diarahkan. `disown` menghapus job dari daftar shell sehingga tidak ada `SIGHUP` yang dikirim saat logout. Proses yang sudah di-`disown` tidak muncul lagi di `jobs`, jadi simpan PID-nya dan pantau dengan `ps` atau `pgrep`.

> [!TIP]
> Jalankan `jobs -l` sebelum memakai `fg`, `bg`, atau `kill %n`. Nomor job hanya dikenal oleh shell tempat job itu dibuat. Dari terminal lain, gunakan PID yang diperoleh dari `ps` atau `pgrep`.

## Batasan job control

Job control hanya bekerja pada shell interaktif yang memiliki terminal pengendali. Di dalam skrip non-interaktif tidak ada konsep job foreground dan background seperti ini. Nomor job juga tidak bisa dipakai dari shell lain atau sesi SSH kedua. Bila sebuah proses sudah tidak terdaftar di `jobs` dalam shell Anda, carilah dengan `ps` lalu gunakan PID-nya.

> [!WARNING]
> Job latar belakang tetap terikat pada sesi login. Untuk tugas yang harus berjalan lama atau dimulai otomatis, lebih tepat memakai unit systemd seperti dibahas di bab layanan.

## Checklist

- [ ] Anda dapat menjelaskan hubungan pipeline, job, process group, dan sesi terminal.
- [ ] Anda dapat membedakan proses foreground dan background, termasuk perilaku bila job background membaca terminal.
- [ ] Anda dapat menjalankan perintah dengan `&` dan membaca nomor job serta PID dari `jobs -l`.
- [ ] Anda dapat menangguhkan job dengan `Ctrl+Z`, melanjutkannya dengan `bg`, dan memindahkannya dengan `fg`.
- [ ] Anda dapat membaca kolom `PGID`, `SID`, dan `TPGID` dari `ps j`.
- [ ] Anda dapat menjaga proses tetap hidup dengan `nohup` atau `disown` dan memahami peringatan saat logout dengan job berstatus stopped.

## Referensi

Info page Bash bagian 7 (Job Control) serta man page `bash`(1), `builtins`(1), `ps`(1), dan `sleep`(1).

Pelajaran terkait: [State dan Siklus Hidup Proses](/system-administration/058-state-dan-siklus-hidup-proses), [Guided Exercise: Mengontrol Job](/system-administration/061-guided-exercise-mengontrol-job), dan [Menghentikan Proses](/system-administration/062-menghentikan-proses).
