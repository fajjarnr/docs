# Ringkasan

Bab ini membahas siklus hidup proses di RHEL 9 dan cara mengelolanya dari terminal. Proses adalah sebuah instance program yang sedang berjalan. `ps` mencantumkan proses beserta state-nya: `R` untuk berjalan atau siap, `S` untuk tidur, `D` untuk tidur tanpa interupsi, `T` untuk dihentikan, dan `Z` untuk zombie. Hubungan induk-anak terbaca dari PID dan PPID.

Setiap terminal memiliki sesi sendiri dengan satu proses foreground dan sejumlah proses background yang berjalan mandiri. Perintah `jobs` menampilkan proses dalam sesi itu, sementara `&`, `Ctrl+Z`, `fg`, dan `bg` memindahkan pekerjaan antarforeground dan latar belakang. Nomor job hanya dikenal di shell yang membuatnya, sedangkan PID berlaku sistem-wide dan tetap bisa dipakai dari terminal lain.

Sinyal adalah interupsi perangkat lunak yang melaporkan peristiwa kepada program yang berjalan. `kill`, `pkill`, dan `killall` mengirim sinyal untuk mengendalikan proses. Mulailah dengan `SIGTERM`, beri waktu, lalu pakai `SIGKILL` hanya bila proses tidak merespons. Proses `D` baru merespons setelah I/O selesai; zombie memerlukan induk yang membaca status keluarnya. Untuk layanan yang dikelola `systemd`, gunakan `systemctl` agar status unit tetap konsisten.

Load average adalah perkiraan seberapa sibuk sistem, mencakup proses yang menunggu CPU maupun I/O. Nilainya bisa dibaca dengan `top`, `uptime`, atau `w`, lalu dibandingkan dengan jumlah CPU logis dari `nproc` atau `lscpu`. Gunakan `nice` dan `renice` untuk menurunkan prioritas pekerjaan latar belakang, dan simpan catatan waktu, PID, serta baris perintah sebelum bertindak supaya gangguan dapat ditelusuri.

## Checklist

- [ ] Saya dapat menjelaskan proses sebagai instance program yang berjalan dan membaca state `R`, `S`, `D`, `T`, dan `Z`.
- [ ] Saya dapat mengelola job dengan `jobs`, `fg`, `bg`, dan `Ctrl+Z` serta membedakan nomor job dan PID.
- [ ] Saya dapat memilih sinyal yang tepat dan mengeskalasi dengan aman lewat `kill`, `pkill`, atau `killall`.
- [ ] Saya dapat memantau beban dengan `top`, `uptime`, dan `w` serta menafsirkannya terhadap jumlah CPU.
- [ ] Saya dapat membersihkan proses latihan dan memverifikasi tidak ada sisa.

Pelajaran terkait: [State dan Siklus Hidup Proses](/system-administration/058-state-dan-siklus-hidup-proses), [Mengontrol Job](/system-administration/060-mengontrol-job), [Menghentikan Proses](/system-administration/062-menghentikan-proses), [Memantau Aktivitas Proses](/system-administration/064-memantau-aktivitas-proses), dan [Mengidentifikasi Proses yang Berjalan Otomatis](/system-administration/068-mengidentifikasi-proses-yang-berjalan-otomatis).
