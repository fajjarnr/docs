# Ringkasan

Layanan `tuned` mengubah pengaturan perangkat secara otomatis mengikuti profil yang dipilih. Profil awal dicatat dengan `tuned-adm active`, profil baru diterapkan dengan `sudo tuned-adm profile`, dan ringkasannya dibaca dengan `tuned-adm profile_info`. Untuk membatalkan efek profil, pindah ke profil lain atau nonaktifkan layanan `tuned`; perubahan tidak diukur dari satu angka, melainkan dari perbandingan baseline pada beban yang sama.

Penjadwalan CPU memakai nilai nice dari `-20` sampai `19`. `nice -n` menetapkan prioritas saat proses dimulai, sementara `renice -n -p` mengubah proses yang sudah berjalan. Pengguna biasa hanya dapat menaikkan nice proses miliknya sendiri; `root` dapat menurunkannya. Nice berguna untuk pekerjaan latar belakang, tetapi tidak memperbaiki bottleneck I/O, memori, atau aplikasi.

Gunakan `ps -o pid,ni,pri,comm`, `top`, `uptime`, dan `vmstat` untuk memverifikasi dampak perubahan. Catat keputusan, angka, dan cara rollback.

## Checklist

- [ ] Layanan `tuned` aktif dan profil awal dicatat sebelum perubahan.
- [ ] Baseline dan hasil sesudah diukur pada beban yang sebanding.
- [ ] `nice` atau `renice` dipakai hanya dengan alasan yang jelas.
- [ ] Proses uji dihentikan dan profil awal dapat dipulihkan.

Pelajaran terkait: [Menyesuaikan Profil Tuning](/system-administration/163-menyesuaikan-profil-tuning), [Mempengaruhi Penjadwalan Proses](/system-administration/165-mempengaruhi-penjadwalan-proses), dan [Lab: Menyetel Performa Sistem](/system-administration/167-lab-menyetel-performa-sistem).
