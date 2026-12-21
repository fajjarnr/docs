# Ringkasan

Bab ini membahas cara menganalisis server dan mendapatkan dukungan pada RHEL 9. RHEL Web Console (Cockpit) diaktifkan dengan `sudo systemctl enable --now cockpit.socket`, dibuka di firewall melalui layanan `cockpit`, dan diakses lewat HTTPS pada port 9090. Cockpit berguna untuk melihat ringkasan sistem, layanan, log, storage, jaringan, dan terminal, tetapi harus dibatasi ke jaringan manajemen dan memakai sertifikat yang sesuai. Untuk eskalasi, `sudo sos report --batch` mengumpulkan konfigurasi dan log ke arsip `.tar.xz` di `/var/tmp`; isi, ukuran, dan sha256 diverifikasi sebelum arsip ditinjau dan dikirim lewat kanal resmi. Red Hat Insights melangkah lebih awal dengan menganalisis data sistem yang terdaftar melalui `insights-client`, menampilkan temuan Advisor, Vulnerability, dan Patch, serta menuntut persetujuan data dan pengujian sebelum rekomendasi diterapkan.

## Checklist

- [ ] Cockpit aktif, port 9090 terverifikasi, dan akses dibatasi ke jaringan manajemen.
- [ ] Laporan sos dibuat dengan nomor tiket bila ada dan checksum-nya diverifikasi.
- [ ] Isi laporan ditinjau sesuai kebijakan sebelum dikirim.
- [ ] Red Hat Insights diaktifkan hanya dengan persetujuan organisasi.
- [ ] Temuan Insights ditindaklanjuti setelah diuji di staging.

Pelajaran terkait: [Menganalisis dan Mengelola Server Jarak Jauh](/system-administration/112-menganalisis-dan-mengelola-server-jarak-jauh), [Membuat Laporan Diagnostik](/system-administration/114-membuat-laporan-diagnostik), [Mendeteksi dan Menyelesaikan Masalah dengan Red Hat Insights](/system-administration/116-mendeteksi-dan-menyelesaikan-masalah-dengan-red-hat-insights), dan [Memantau Aktivitas Proses](/system-administration/064-memantau-aktivitas-proses) dari materi sebelumnya.
