# Red Hat System Administration I

Materi ini ditujukan untuk profesional IT yang belum pernah mengelola Linux. Fokusnya adalah keterampilan bertahan di lapangan: pekerjaan administrasi inti yang harus bisa dilakukan orang yang baru menangani RHEL, mulai dari instalasi, konektivitas jaringan, pengelolaan storage fisik, hingga keamanan dasar. Konsep command line dan alat-alat tingkat enterprise yang diperkenalkan di sini diperdalam lagi di Red Hat System Administration II (RH134).

## Sasaran yang dikejar

RHEL banyak dipakai di pusat data, perbankan, pemerintahan, dan organisasi yang menginginkan stabilitas dalam jangka panjang. Red Hat merilis versi mayor secara berkala lalu merawatnya bertahun-tahun lewat patch keamanan dan perbaikan bug, sehingga sistem tidak harus diganti setiap beberapa bulan.

Salah satu sasaran utama kursus ini adalah membangun keterampilan dasar yang dibutuhkan administrator RHEL bersertifikat RHCSA. Bersama kemampuan melakukan tugas administrasi inti, fondasi ini membekali Anda yang berencana bekerja penuh waktu sebagai administrator Linux.

Tidak ada prasyarat formal untuk mengikuti materi ini. Pengalaman administrasi di sistem operasi lain memang membantu, tetapi tidak diwajibkan. Karena itu penjelasan dimulai dari perilaku dasar sistem, bukan dari asumsi bahwa Anda sudah familiar dengan shell.

## Mengapa RHEL dipilih sebagai contoh

RHEL banyak dipakai di pusat data, perbankan, pemerintahan, dan organisasi yang mengingungkan stabilitas dalam jangka panjang. Red Hat merilis versi mayor secara berkala lalu merawatnya bertahun-tahun lewat patch keamanan dan perbaikan bug, sehingga sistem tidak harus diganti setiap beberapa bulan.

Paketnya berasal dari repositori yang dikurasi dan diuji sebagai satu kesatuan, bukan kumpulan sumber acak. Versi paket memang bisa lebih tua dibanding distribusi komunitas, tetapi perilakunya lebih konsisten. Kebiasaan yang baik adalah memakai jalur resmi: paket dari repositori, konfigurasi dengan alat standar, dan setiap perubahan dicatat.

## Versi, siklus hidup, dan langganan

RHEL 9 dirilis tahun 2022. Masa dukungan penuhnya berlangsung sekitar lima tahun, kemudian dilanjutkan dukungan pemeliharaan. Rilis minor seperti 9.4 atau 9.5 mengumpulkan patch, perbaikan, dan fitur yang sudah stabil; setelah pembaruan, mesin tetap RHEL 9 dengan kumpulan paket yang lebih baru.

Model bisnisnya berbasis langganan. Yang dibayar pelanggan adalah akses ke repositori terpelihara, pembaruan, dan dukungan teknis, bukan lisensi perangkat lunaknya. Red Hat menyediakan Developer Subscription gratis untuk keperluan belajar dengan batas jumlah sistem tertentu. Pelanggan cloud bisa memakai image resmi melalui Red Hat Cloud Access. Pada langganan dengan Simple Content Access, Status `Disabled` bukan masalah selama mesin terdaftar dan repo dapat diakses.

Sebelum mengikuti saran dari internet, cek dulu sistem yang Anda pakai:

```bash
cat /etc/redhat-release
rpm -E '%{rhel}'
sudo subscription-manager status
sudo dnf repolist
```

Contoh keluaran (nilai dapat berbeda):

```text
Red Hat Enterprise Linux release 9.5 (Plow)
9
Overall Status: Disabled
Content Access Mode is set to Simple Content Access. This host has access to content, regardless of subscription status.
rhel-9-for-x86_64-baseos-rpms   Red Hat Enterprise Linux 9 for x86_64 - BaseOS (RPMs)
rhel-9-for-x86_64-appstream-rpms   Red Hat Enterprise Linux 9 for x86_64 - AppStream (RPMs)
```

## Peta materi

Pengurutan bab bergerak dari fondasi ke operasi yang makin kompleks:

1. Lingkungan kelas, command line, filesystem, dan bantuan.
2. User, izin, proses, layanan, dan akses jarak jauh.
3. Jaringan, paket, filesystem lanjutan, dan analisis server.
4. SELinux, storage, proses boot, keamanan jaringan, instalasi, dan container.

Setiap bab memakai pola yang sama: pelajaran konsep, guided exercise, lab, kuis, lalu ringkasan. Pelajaran dapat dibaca sendiri, tetapi saling merujuk, jadi kerjakan perintah di lab daripada hanya membaca. Kuis singkat menguji pemahaman dan tidak menggantikan ujian sertifikasi.

> [!TIP]
> Jalankan latihan di mesin virtual lab, bukan di server produksi atau server bersama. Buat snapshot sebelum perubahan berisiko.

## Checklist

- [ ] Saya memahami untuk siapa kursus ini dirancang dan ke mana lanjutannya.
- [ ] Saya dapat menyebut dua sasaran utama kursus ini.
- [ ] Saya mengetahui siklus hidup RHEL 9 dan arti Developer Subscription.
- [ ] Saya memeriksa versi sistem dengan `cat /etc/redhat-release` dan `rpm -E '%{rhel}'` sebelum memakai tutorial.
- [ ] Saya mengerjakan contoh di VM lab dan membuat snapshot lebih dulu.

Pelajaran terkait: [Orientasi Lingkungan Kelas](/system-administration/001-orientasi-lingkungan-kelas), [Apa Itu Linux?](/system-administration/003-apa-itu-linux), dan [Mengakses Command Line](/system-administration/006-mengakses-command-line).
