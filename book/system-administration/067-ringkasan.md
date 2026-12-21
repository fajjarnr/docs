# Ringkasan

Bab ini membahas cara RHEL 9 menjalankan, memantau, dan menghentikan proses. Anda mempelajari siklus hidup proses dengan PID, PPID, serta keadaan `R`, `S`, `D`, `T`, dan `Z`; job control shell dengan `&`, `Ctrl+Z`, `jobs`, `fg`, dan `bg`; pengiriman sinyal dengan `kill` serta `pkill`; dan pemantauan beban dengan `uptime`, `top`, `ps`, `free`, `vmstat`, `/proc`, serta `ss`.

Alur kerja yang perlu diingat: kumpulkan bukti beban dan identitas proses terlebih dahulu, verifikasi PID, kirim `SIGTERM`, beri waktu, lalu gunakan `SIGKILL` hanya jika perlu. Untuk proses `D`, tunggu I/O selesai; untuk zombie, periksa induknya. Untuk layanan yang dikelola `systemd`, gunakan `systemctl` agar status unit tetap konsisten.

Gunakan `nice` dan `renice` untuk menurunkan prioritas pekerjaan latar belakang, dan simpan catatan waktu, PID, serta command line sebelum bertindak agar gangguan dapat ditelusuri.

## Checklist

- [ ] Saya dapat membaca keadaan proses dan hubungan induk-anak.
- [ ] Saya dapat mengelola job dengan `jobs`, `fg`, `bg`, dan `Ctrl+Z`.
- [ ] Saya dapat memilih sinyal yang tepat dan mengeskalasi dengan aman.
- [ ] Saya dapat memantau beban CPU, memori, dan proses dengan `top`, `ps`, serta `/proc`.
- [ ] Saya dapat membersihkan proses latihan dan memverifikasi tidak ada sisa.

Pelajaran terkait: [State dan Siklus Hidup Proses](/system-administration/058-state-dan-siklus-hidup-proses), [Mengontrol Job](/system-administration/060-mengontrol-job), [Menghentikan Proses](/system-administration/062-menghentikan-proses), [Memantau Aktivitas Proses](/system-administration/064-memantau-aktivitas-proses), dan [Mengidentifikasi Proses yang Berjalan Otomatis](/system-administration/068-mengidentifikasi-proses-yang-berjalan-otomatis).
