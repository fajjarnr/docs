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

Contoh output (nilai dapat berbeda):

```text
Available Upgrades
openssl-1:3.0.7-28.el9_4.x86_64  rhel-9-for-x86_64-baseos-rpms
kernel-5.14.0-503.el9.x86_64      rhel-9-for-x86_64-baseos-rpms
```

> [!TIP]
> Uji pembaruan pada VM atau server uji yang mewakili produksi, dengan snapshot dan catatan rollback. Jika `dnf check-update --security` keluar dengan kode 100, itu tanda ada pembaruan, bukan kegagalan perintah.

Hak langganan dan repositori dibahas di [Registrasi, Subscription, dan Repositori](/system-administration/006-registrasi-dan-repositori), sedangkan latihan registrasi ada di [Lab 02: Registrasi dan Verifikasi Repositori](/system-administration/009-lab-02-registrasi-sistem).

Simpan keputusan irama di runbook tim: siapa yang menyetujui, kapan jendela pemeliharaan, bagaimana verifikasi, dan kapan rollback dilakukan. Dengan begitu pembaruan tidak bergantung pada ingatan satu administrator.

## Checklist

- [ ] Edisi RHEL sudah dicocokkan dengan beban kerja dan kebutuhan dukungan.
- [ ] Tanggal akhir dukungan dan ketersediaan EUS dicek di halaman resmi Red Hat.
- [ ] Setiap sistem tercatat di inventaris langganan beserta pemiliknya.
- [ ] Irama pembaruan, jendela pengujian, dan rencana rollback tertulis di runbook.

Pelajaran terkait: [Arsitektur dan Siklus Rilis RHEL](/system-administration/005-arsitektur-dan-siklus-rhel), [Registrasi, Subscription, dan Repositori](/system-administration/006-registrasi-dan-repositori), dan [Lab 02: Registrasi dan Verifikasi Repositori](/system-administration/009-lab-02-registrasi-sistem).
