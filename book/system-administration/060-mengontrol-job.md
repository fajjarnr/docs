# Mengontrol Job

Shell Bash interaktif menyediakan job control untuk menjalankan, menangguhkan, memindahkan, dan menghentikan perintah dari satu terminal. Job berbeda dari proses: satu job dapat terdiri dari beberapa proses dalam satu pipeline, dan nomor job hanya berlaku di shell yang membuatnya. Pelajaran ini membahas `&`, `Ctrl+Z`, `jobs`, `fg`, `bg`, serta cara menjaga proses tetap hidup setelah logout.

## Nomor job dan PID

Menambahkan `&` di akhir perintah menjalankannya di latar belakang. Shell memberi nomor job seperti `[1]` dan menyimpan PID proses terakhir di variabel `$!`. Nomor job berbeda dari PID.

```bash
sleep 300 &
jobs
jobs -l
ps -o pid,ppid,stat,cmd -p $!
```

Contoh output (nilai dapat berbeda):

```text
$ sleep 300 &
[1] 2145
$ jobs -l
[1]+  2145 Running                 sleep 300 &
```

`jobs` menampilkan daftar job beserta statusnya. `jobs -l` menambahkan PID. Tanda `+` menandai job yang menjadi bawaan untuk `fg` dan `bg` tanpa argumen, sedangkan `-` menandai job sebelumnya. Saat job selesai, shell mencetak laporan seperti `[1]+  Done`. Untuk pipeline, nomor job mewakili seluruh pipeline.

## Menangguhkan dan melanjutkan job

`Ctrl+Z` mengirim `SIGTSTP` ke job foreground sehingga job berhenti sementara dan shell mengambil alih terminal. Job berstatus `Stopped` dan tetap tercatat di daftar job.

```bash
sleep 300
```

Tekan `Ctrl+Z`, lalu periksa dan lanjutkan:

```bash
jobs
bg %1
fg %1
```

`bg %1` melanjutkan job nomor 1 di latar belakang, sedangkan `fg %1` memindahkannya ke foreground. Saat job berada di foreground, `Ctrl+C` mengirim `SIGINT` untuk menghentikannya. `%1` dapat diganti dengan `%` untuk job bawaan, `%-` untuk job sebelumnya, atau `%<string>` untuk job yang baris perintahnya diawali string tersebut.

Untuk mengirim sinyal ke job tanpa memindahkannya, gunakan `kill %1`. Sinyal dan jenisnya dibahas di [Menghentikan Proses](/system-administration/062-menghentikan-proses).

> [!TIP]
> Biasakan memeriksa `jobs -l` sebelum memakai `fg`, `bg`, atau `kill %n`. Nomor job hanya berlaku di shell tersebut, sedangkan PID dapat dipakai dari terminal lain.

## Menutup shell dan job latar belakang

Saat shell interaktif keluar, shell mengirim `SIGHUP` ke job yang masih berjalan. Job yang dihentikan dengan `Ctrl+Z` akan berhenti permanen. Ada dua cara umum agar pekerjaan panjang bertahan: `nohup` dan `disown`, atau menjalankannya di dalam `tmux`.

```bash
nohup rsync -av /data/ /backup/ > ~/backup.log 2>&1 &
disown
```

`nohup` membuat proses mengabaikan `SIGHUP` dan mengalihkan keluarannya ke `nohup.out` bila tidak diarahkan. `disown` menghapus job dari daftar shell sehingga shell tidak mengirim `SIGHUP` saat keluar. Proses yang di-`disown` tidak lagi muncul di `jobs`, jadi catat PID-nya dan periksa lewat `ps` atau `pgrep`.

> [!WARNING]
> Job latar belakang tetap terikat pada sesi login dan terminal. Untuk pekerjaan yang harus berjalan lama atau dimulai otomatis, gunakan unit systemd seperti dibahas di bab layanan.

## Batasan job control

Job control hanya aktif pada shell interaktif, tidak di dalam skrip non-interaktif. Shell non-interaktif tidak memiliki terminal kendali untuk mengatur job foreground dan latar belakang. Selain itu, nomor job tidak dapat dipakai dari shell lain atau dari terminal SSH kedua. Jika proses sudah tidak terlihat di `jobs`, gunakan `ps` dan PID.

## Checklist

- [ ] Anda dapat menjalankan perintah di latar belakang dengan `&` dan membaca `jobs -l`.
- [ ] Anda dapat menangguhkan job dengan `Ctrl+Z`, lalu melanjutkannya dengan `bg` dan `fg`.
- [ ] Anda dapat menghentikan job dengan `kill %n` dan `Ctrl+C` sesuai konteks.
- [ ] Anda memahami perbedaan nomor job dan PID serta batas berlakunya.
- [ ] Anda dapat menjaga proses tetap berjalan dengan `nohup` atau `disown`.

Pelajaran terkait: [State dan Siklus Hidup Proses](/system-administration/058-state-dan-siklus-hidup-proses), [Guided Exercise: Mengontrol Job](/system-administration/061-guided-exercise-mengontrol-job), dan [Menghentikan Proses](/system-administration/062-menghentikan-proses).
