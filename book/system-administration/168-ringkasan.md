# Ringkasan

Penyetelan performa dimulai dari pengukuran, bukan dari menyalin parameter. Layanan `tuned` menyediakan profil untuk beban kerja umum; profil awal dicatat dengan `tuned-adm active`, profil baru diterapkan dengan `sudo tuned-adm profile`, dan hasilnya dibandingkan dengan baseline pada beban yang sama. Profil yang tidak membantu dikembalikan.

Penjadwalan CPU diatur dengan nilai nice dari `-20` sampai `19`. `nice -n` memulai proses dengan prioritas tertentu, sedangkan `renice -n -p` mengubah proses yang berjalan. User biasa hanya dapat menaikkan nilai nice untuk prosesnya sendiri; root dapat menurunkan nilai nice. Prioritas rendah berguna untuk pekerjaan latar belakang, tetapi nice tidak memperbaiki bottleneck I/O, memori, atau aplikasi.

Gunakan `ps -o pid,ni,pri,comm`, `top`, `uptime`, dan `vmstat` untuk memverifikasi efek perubahan. Catat keputusan, angka, dan rollback.

## Checklist

- [ ] Profil tuned awal dicatat sebelum perubahan.
- [ ] Baseline dan hasil sesudah diukur pada beban yang sebanding.
- [ ] `nice` atau `renice` dipakai hanya dengan alasan yang jelas.
- [ ] Proses uji dihentikan dan profil awal dapat dipulihkan.

Pelajaran terkait: [Menyesuaikan Profil Tuning](/system-administration/163-menyesuaikan-profil-tuning), [Mempengaruhi Penjadwalan Proses](/system-administration/165-mempengaruhi-penjadwalan-proses), dan [Lab: Menyetel Performa Sistem](/system-administration/167-lab-menyetel-performa-sistem).
