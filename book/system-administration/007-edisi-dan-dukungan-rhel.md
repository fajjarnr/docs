# Memilih Edisi dan Merencanakan Dukungan RHEL

Keputusan tentang edisi, siklus hidup, dan langganan memengaruhi berapa lama server boleh berjalan dan bagaimana tim melakukan pembaruan. Keputusan ini tidak mengubah sintaks perintah, tetapi menentukan batas dukungan dan risiko operasional.

## Edisi dan beban kerja

RHEL tersedia terutama sebagai Server dan Workstation. Server dipakai untuk layanan, aplikasi, dan beban kerja pusat data. Workstation ditujukan untuk mesin kerja teknis dengan aplikasi grafis dan alat pengembangan. Ada juga varian khusus untuk beban kerja tertentu, misalnya RHEL for SAP Solutions dan penawaran untuk edge.

Pilih edisi berdasarkan kebutuhan dukungan dan sertifikasi, bukan berdasarkan tampilan perintah. Aplikasi komersial seperti SAP atau database tertentu sering mensyaratkan edisi, versi, atau konfigurasi resmi. Periksa matriks dukungan vendor sebelum membeli atau memasang. Untuk latihan, RHEL Server sudah cukup karena hampir semua perintah administrasi yang dipelajari sama.

## Siklus hidup dan rencana migrasi

RHEL 9 memiliki fase dukungan penuh dan fase pemeliharaan. Secara umum fase penuh berlangsung sekitar lima tahun, lalu pemeliharaan sekitar lima tahun berikutnya. Tanggal pasti dan kebijakan tambahan harus dicek di halaman siklus hidup Red Hat karena dapat berubah.

Beberapa rilis minor ditetapkan sebagai Extended Update Support atau EUS. EUS memperpanjang dukungan untuk rilis minor tertentu, sehingga tim dapat bertahan lebih lama di minor yang sudah diuji. Tidak semua minor otomatis mendapat EUS, jadi periksa daftar resmi sebelum menstandarkan versi. Setelah siklus standar berakhir, ada add-on dukungan tambahan, tetapi biaya dan cakupannya mengikuti ketentuan Red Hat.

Rencana migrasi sebaiknya dibuat jauh sebelum tanggal akhir dukungan. Catat versi mayor dan minor setiap server, pemilik aplikasi, tanggal uji, dan tanggal migrasi. Jangan menunggu pengumuman akhir dukungan untuk mulai menguji versi berikutnya.

## Hak langganan dalam tim

Langganan adalah hak atas repositori, pembaruan, dan dukungan, bukan sekadar akun untuk mengunduh ISO. Setiap sistem yang memakai repositori resmi perlu terdaftar dan memiliki hak yang sesuai. Untuk tim, gunakan akun organisasi atau mekanisme activation key agar sistem tidak bergantung pada akun pribadi satu orang.

Catat sistem mana yang memakai langganan, siapa pemiliknya, dan kapan sistem akan dihapus. Lepaskan sistem yang sudah tidak dipakai dengan `subscription-manager unregister` agar tidak menghabiskan kuota. Developer Subscription gratis cocok untuk belajar dan pengembangan, bukan untuk beban kerja produksi.

## Irama pembaruan dan pengujian

Tentukan irama pembaruan secara tertulis. Pembaruan keamanan biasanya lebih mendesak daripada pembaruan fitur, sementara kenaikan minor perlu pengujian lebih luas. Di RHEL 9, daftar pembaruan keamanan dapat diperiksa dengan:

```bash
sudo dnf check-update --security
sudo dnf updateinfo list --security
```

Perintah `check-update` dapat keluar dengan kode 100 jika ada pembaruan tersedia; itu bukan kerusakan. Terapkan pembaruan lebih dulu di VM atau server uji yang mewakili produksi, dengan snapshot dan catatan rollback. Baca catatan rilis, jadwalkan reboot, lalu verifikasi layanan setelah pembaruan.

Simpan keputusan irama di runbook tim: siapa yang menyetujui, kapan jendela pemeliharaan, bagaimana verifikasi, dan kapan rollback dilakukan. Dengan begitu pembaruan tidak bergantung pada ingatan satu administrator.
