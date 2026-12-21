# Ringkasan

Bab ini membahas analisis server dan jalur dukungan pada RHEL 9. RHEL Web Console dibangun di atas layanan Cockpit, diaktifkan dengan `sudo systemctl enable --now cockpit.socket`, dibuka lewat layanan `cockpit` di firewall, dan diakses melalui HTTPS pada port 9090. Antarmuka ini menyajikan grafik kinerja, alat grafis untuk konfigurasi, penelusuran log, dan terminal interaktif, tetapi aksesnya harus dibatasi ke jaringan manajemen dengan sertifikat yang sesuai.

Untuk eskalasi, `sudo sos report --batch` mengumpulkan konfigurasi dan log ke arsip `.tar.xz` di `/var/tmp`. Nama, ukuran, dan sha256 diverifikasi sebelum isi arsip ditinjau sesuai kebijakan dan dikirim lewat Portal Pelanggan atau opsi `--upload`. Portal itu juga menyediakan dokumentasi, unduhan, alat optimasi, manajemen kasus, serta pengelolaan langganan dan entitlement.

Red Hat Insights adalah alat analitik prediktif berbasis SaaS untuk ancaman terhadap keamanan, kinerja, ketersediaan, dan stabilitas. Klien mengirim metadata sistem ke platform, hasilnya tampil di console, lalu administrator menindaklanjuti rekomendasi setelah menguji dampak dan perubahan risikonya.

## Checklist

- [ ] Cockpit aktif, port 9090 terverifikasi, dan akses dibatasi ke jaringan manajemen.
- [ ] Laporan sos dibuat dengan nomor tiket bila ada dan checksum-nya diverifikasi.
- [ ] Isi laporan ditinjau sesuai kebijakan sebelum dikirim.
- [ ] Red Hat Insights diaktifkan hanya dengan persetujuan organisasi.
- [ ] Temuan Insights ditindaklanjuti setelah diuji di staging.

Pelajaran terkait: [Menganalisis dan Mengelola Server Jarak Jauh](/system-administration/112-menganalisis-dan-mengelola-server-jarak-jauh), [Membuat Laporan Diagnostik](/system-administration/114-membuat-laporan-diagnostik), [Mendeteksi dan Menyelesaikan Masalah dengan Red Hat Insights](/system-administration/116-mendeteksi-dan-menyelesaikan-masalah-dengan-red-hat-insights), dan [Memantau Aktivitas Proses](/system-administration/064-memantau-aktivitas-proses) dari materi sebelumnya.
