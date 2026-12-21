# Mempengaruhi Penjadwalan Proses

Bayangkan sebuah server yang menerima ribuan permintaan setiap detik, sementara jumlah core CPU jauh lebih sedikit daripada jumlah utas yang menunggu. Semua utas tidak mungkin berjalan bersamaan secara harfiah. Kernel memberi setiap proses giliran, dan administrator bisa memengaruhi giliran itu lewat nilai nice. Pelajaran ini menjelaskan cara kerja penjadwalan, cara membaca prioritas, dan batas pengaruh `nice` serta `renice`.

## Kenapa proses bergantian memakai CPU

Laju komputasi sekarang tidak lagi bertumpu pada satu jalur eksekusi. Processor desktop memuat banyak core dan setiap core menghidupkan beberapa thread, sementara supercomputer terbesar menyatukan ratusan sampai ribuan CPU dengan ratusan core dan struktur thread per CPU, sehingga jutaan utas bisa berjalan paralel. Beban datang dari dua arah: satu pengguna yang membuka terlalu banyak aplikasi pada workstation, atau ratusan sampai ribuan permintaan per detik pada server enterprise dan internet. Workstation yang diukur dengan tepat biasanya sepadan dengan pekerjaan pemiliknya; server publik tidak punya kemewahan itu dan CPU-nya mudah jenuh.

Ketika jumlah utas melebihi unit pemroses yang tersedia, sistem memakai time slicing atau multitasking. Penjadwal proses berpindah cepat dari satu utas ke utas lain di setiap core CPU. Pengguna melihat kesan banyak proses berjalan bersamaan, padahal kernel sedang bergiliran.

## Kebijakan penjadwalan dan CFS

Prioritas proses menyatakan tingkat kepentingannya. Kebijakan penjadwalan adalah aturan yang menentukan proses mana yang lebih dulu mendapat waktu CPU. Ada kebijakan untuk permintaan aplikasi interaktif, untuk pemrosesan batch noninteraktif, dan untuk kebutuhan real-time. Kebijakan real-time tetap memakai prioritas dan antrean.

Kebijakan normal, yaitu semua kebijakan yang bukan real-time, memakai Completely Fair Scheduler (CFS). CFS menata proses yang menunggu CPU dalam pohon biner pencarian. Kebijakan bawaan disebut `SCHED_NORMAL` atau `SCHED_OTHER`. Proses di bawah `SCHED_NORMAL` menerima prioritas real-time statis `0` agar seluruh proses real-time tetap lebih tinggi. Nilai statis itu tidak ikut dipertimbangkan CFS saat menyusun utas normal. Yang dipakai adalah waktu pemakaian CPU kumulatif: utas dengan total waktu terpakai paling sedikit berada di awal pohon, utas dengan waktu terbesar di akhir.

## Nilai nice dan arah pengaruhnya

CFS juga mempertimbangkan nilai nice, atribut per proses yang bisa diubah pengguna. Rentangnya `-20` sampai `19` dengan nilai default `0`. Proses baru mewarisi nice dari induknya; proses yang dimulai dari shell mewarisi nice shell, sehingga umumnya mulai dari `0`.

Menaikkan nilai nice berarti membuat proses lebih "baik" terhadap proses lain: prioritas turun dan posisinya di pohon turun. Menurunkan nilai nice berarti membuatnya kurang baik: prioritas naik dan posisinya naik. Semua pengguna boleh menaikkan nice proses miliknya sendiri, tetapi hanya `root` yang boleh menurunkannya. Pengguna biasa tidak dapat menaikkan prioritas prosesnya sendiri, apalagi mengubah proses pengguna lain.

Ada satu hal yang mudah terlewat. Prioritas memengaruhi jumlah waktu CPU secara tidak langsung. Pada sistem yang belum jenuh, setiap proses langsung mendapat CPU selama yang ia butuhkan, sehingga nilai nice hampir tak terasa. Pada sistem yang jenuh, utas dengan nice rendah ditempatkan lebih dulu sampai semua unit CPU sibuk, sementara utas dengan nice tinggi menunggu di pohon. CFS terus menyesuaikan pohon dengan mempertimbangkan kepentingan proses, nilai nice, dan waktu kumulatif agar semua tetap mendapat bagian adil.

## Membaca nice dan prioritas

Nilai nice dipetakan ke nilai prioritas. Di `top`, nice `-20` tampil sebagai prioritas `0`, sedangkan nice `19` tampil sebagai prioritas `39`. Kolom `PR` menampilkan prioritas, kolom `NI` menampilkan nice. Penomoran `top` menampilkan prioritas proses real-time sebagai angka negatif, warisan algoritma internal lama.

Perbedaan utama terlihat pada pemetaan prioritas real-time dan nilai nice berikut:

```mermaid
flowchart LR
  RT["Proses real-time - prioritas 100 sampai 1"]
  RTPR["Kolom top PR - rt"]
  RTNI["Kolom top NI - tidak ada"]
  N0["nice -20 - PR 0"]
  N20["nice 0 - PR 20"]
  N39["nice 19 - PR 39"]
  RT --> RTPR
  RT --> RTNI
  RT -->|"selalu lebih tinggi"| N0
  N0 -->|"prioritas menurun"| N20
  N20 -->|"prioritas menurun"| N39
```

Contoh ringkasan dan sebagian daftar proses di `top`:

```text
Tasks: 192 total,   1 running, 191 sleeping,   0 stopped,   0 zombie
%Cpu(s):  0.0 us,  1.6 sy,  0.0 ni, 96.9 id,  0.0 wa,  0.0 hi,  1.6 si,  0.0 st
MiB Mem :   5668.6 total,   4655.6 free,    470.1 used,    542.9 buff/cache
MiB Swap:      0.0 total,      0.0 free,      0.0 used.   4942.6 avail Mem

    PID USER      PR  NI    VIRT    RES    SHR S  %CPU  %MEM     TIME+ COMMAND
      1 root      20   0  172180  16232  10328 S   0.0   0.3   0:01.49 systemd
      2 root      20   0       0      0      0 S   0.0   0.0   0:00.01 kthreadd
      3 root       0 -20       0      0      0 I   0.0   0.0   0:00.00 rcu_gp
      4 root       0 -20       0      0      0 I   0.0   0.0   0:00.00 rcu_par_gp
```

`ps` juga menampilkan nice dengan format bawaan. Perintah berikut mengurutkan proses dari nice tertinggi ke terendah:

```bash
ps axo pid,comm,nice,cls --sort=-nice
```

```text
  PID COMMAND          NI CLS
   33 khugepaged       19  TS
   32 ksmd              5  TS
  814 rtkit-daemon      1  TS
    1 systemd           0  TS
    2 kthreadd          0  TS
    5 kworker/0:0-cgr   0  TS
    7 kworker/0:1-rcu   0  TS
    8 kworker/u4:0-ev   0  TS
   15 migration/0       -  FF
```

Kolom `CLS` menyatakan kelas penjadwalan. `TS` singkatan time sharing, nama lain kebijakan normal termasuk `SCHED_NORMAL`. Nilai `FF` (first in first out) dan `RR` (round robin) menandakan proses real-time. Proses real-time tidak diberi nilai nice, maka kolom `NI` berisi tanda `-`. Kebijakan lanjutan dibahas dalam kursus RH442.

## Memulai proses dengan nice

Sebuah proses mewarisi nice induknya. Proses yang dimulai dari command line mewarisi nilai shell, sehingga biasanya berjalan dengan `0`. Perintah `sleep` dipakai di contoh ini karena konsumsi sumber dayanya rendah:

```bash
sleep 60 &
ps -o pid,comm,nice 2667
```

```text
  PID COMMAND          NI
 2667 sleep            0
```

Memanggil `nice` tanpa `-n` menambah `10` pada nilai saat ini. Pekerjaan latar belakang jadi lebih rendah prioritasnya daripada shell yang sedang dipakai, sehingga lebih kecil kemungkinannya mengganggu sesi interaktif:

```bash
nice sleep 60 &
ps -o pid,comm,nice 2736
```

```text
  PID COMMAND          NI
 2736 sleep           10
```

Gunakan `-n` jika nilai tertentu diinginkan:

```bash
nice -n 15 sleep 60 &
ps -o pid,comm,nice 2740
```

```text
  PID COMMAND          NI
 2740 sleep           15
```

Pola yang sama dipakai untuk pekerjaan nyata. Arsip data di bawah ini berjalan di latar belakang dengan nice `10` agar tidak merebut CPU dari layanan interaktif:

```bash
nice -n 10 tar -czf /tmp/data-backup.tar.gz /srv/data &
pid=$!
ps -o pid,ni,pri,comm -p "$pid"
```

```text
    PID  NI PRI COMMAND
   4821  10  29 tar
```

`NI` adalah nilai nice, sedangkan `PRI` adalah prioritas yang dihitung kernel.

## Mengubah proses yang berjalan

`renice` mengubah nilai nice proses yang sudah ada. Contoh ini mengubah nice `15` menjadi `19`:

```bash
renice -n 19 2740
```

```text
2740 (process ID) old priority 15, new priority 19
```

Untuk proses `tar` tadi, perubahan diverifikasi dengan `ps`:

```bash
sudo renice -n 15 -p 4821
ps -o pid,ni,pri,comm -p 4821
```

```text
4821 (process ID) old priority 10, new priority 15
    PID  NI PRI COMMAND
   4821  15  34 tar
```

Selain `-p` untuk PID, `renice` menerima `-u` untuk seluruh proses milik pengguna dan `-g` untuk process group. Menurunkan nice ke nilai negatif membutuhkan hak root, dan efeknya sebaiknya dikembalikan setelah pengujian:

```bash
sudo renice -n -5 -p 4821
sudo renice -n 10 -p 4821
```

Di `top`, tekan tombol `r`, masukkan PID, lalu masukkan nilai nice baru. Cara ini berguna untuk perubahan sekali jalan tanpa mengetik PID di command line.

> [!TIP]
> Simpan PID proses uji sebelum mengubahnya, lalu periksa ulang dengan `ps -o pid,ni,pri,comm`. Perubahan tanpa verifikasi mudah salah sasaran, terutama ketika banyak proses serupa berjalan.

## Batas pengaruh nice

Nice mengatur pembagian CPU, bukan sumber daya lain. Proses yang menunggu disk atau jaringan tidak menjadi lebih cepat ketika nice-nya diturunkan. Perbaiki aplikasi yang boros, kurangi beban, atau tambah kapasitas bila bottleneck ada pada I/O atau memori.

> [!WARNING]
> Nilai nice negatif membuat proses lebih agresif memperebutkan CPU. Pada sistem sibuk, satu proses prioritas tinggi bisa membuat proses lain kekurangan waktu. Uji di lab, batasi durasinya, dan kembalikan nilai semula setelah selesai. Jangan mengubah prioritas database atau layanan produksi tanpa alasan dan pengukuran.

Untuk pendalaman, lihat halaman manual `nice(1)`, `renice(1)`, `top(1)`, dan `sched_setscheduler(2)`.

## Checklist

- [ ] Time slicing, kebijakan normal, dan peran CFS dipahami sebelum mengubah prioritas.
- [ ] Rentang nice, arah pengaruhnya, dan batas hak pengguna diketahui.
- [ ] `nice -n` dipakai untuk memulai pekerjaan latar belakang dengan prioritas lebih rendah.
- [ ] `renice` diarahkan ke PID yang benar dan diverifikasi dengan `ps` atau `top`.
- [ ] Nilai nice negatif hanya diberikan dengan hak root dan alasan terukur, lalu dikembalikan.

Pelajaran terkait: [Menyesuaikan Profil Tuning](/system-administration/163-menyesuaikan-profil-tuning), [Guided Exercise: Penjadwalan Proses](/system-administration/166-guided-exercise-penjadwalan-proses), dan [Menghentikan Proses](/system-administration/062-menghentikan-proses).
