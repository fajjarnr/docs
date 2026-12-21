# Red Hat System Administration I

Seri ini membahas administrasi Red Hat Enterprise Linux 9 dari dasar, mengikuti kerangka Red Hat System Administration I (RH124) dan Red Hat System Administration II (RH134). Fokusnya bukan menghafal perintah, melainkan memahami cara kerja sistem yang Anda operasikan setiap hari: siapa yang boleh mengakses apa, bagaimana layanan berjalan, dari mana paket datang, dan bagaimana mencari tahu saat ada yang salah.

## Mengapa RHEL dipakai di enterprise

RHEL adalah distribusi komersial yang banyak dipakai di pusat data, perbankan, pemerintahan, dan perusahaan yang menuntut stabilitas jangka panjang. Red Hat merilis versi utama secara berkala, lalu memelihara setiap versi selama bertahun-tahun dengan patch keamanan dan perbaikan bug. Anda tidak dipaksa mengganti versi setiap beberapa bulan.

Paket di RHEL berasal dari repositori yang dikurasi dan diuji bersama, bukan campuran dari berbagai sumber. Konsekuensinya, versi paket sering lebih tua daripada di distribusi komunitas, tetapi perilakunya lebih konsisten. Administrator cenderung memilih jalur resmi: paket dari repositori, konfigurasi lewat alat standar, dan perubahan yang terdokumentasi.

## Siklus hidup dan model langganan

RHEL 9 dirilis pada 2022 dan memiliki siklus hidup panjang, dengan masa dukungan penuh sekitar lima tahun lalu diikuti dukungan pemeliharaan. Versi minor seperti 9.4 atau 9.5 adalah rilis kumulatif. Setelah pembaruan, sistem yang sama tetap RHEL 9 dengan kumpulan paket yang lebih baru.

Model bisnis RHEL berbasis langganan. Pelanggan membayar akses ke repositori terpelihara, pembaruan, dan dukungan teknis. Untuk belajar, Red Hat menyediakan Developer Subscription gratis dengan jumlah sistem terbatas. Pada langganan dengan Simple Content Access (SCA), status `Disabled` tetap normal selama sistem terdaftar dan repositori dapat diakses. Materi ini akan banyak menyinggung repositori, jadi pastikan lab Anda memiliki akses ke repo BaseOS dan AppStream sejak awal.

Untuk memastikan sistem yang Anda pakai benar-benar RHEL 9, jalankan:

```bash
cat /etc/redhat-release
rpm -E '%{rhel}'
sudo subscription-manager status
```

Contoh output (nilai dapat berbeda):

```text
Red Hat Enterprise Linux release 9.5 (Plow)
9
Overall Status: Disabled
Content Access Mode is set to Simple Content Access. This host has access to content, regardless of subscription status.
```

Di Rocky Linux atau AlmaLinux 9, `/etc/redhat-release` memuat nama distribusi yang berbeda dan `subscription-manager` tidak tersedia, tetapi `rpm -E '%{rhel}'` tetap mengembalikan `9`.

## Tujuan pembelajaran dan batas klaim

Materi kursus mengikuti tujuan sertifikasi seperti RHCSA dan RHCE, tetapi kursus ini bukan kelas persiapan ujian resmi dan tidak menjamin kelulusan. Silabus vendor dapat berubah, jadi cocokkan daftar tujuan dengan halaman resmi Red Hat sebelum mendaftar ujian. Keterampilan yang dilatih tetap relevan: membaca kondisi sistem, mengelola layanan, dan membuktikan diagnosis dengan perintah.

## Cara kursus ini disusun

Materi dibagi menjadi beberapa bab dengan pola tetap: pelajaran konsep, guided exercise, lab, kuis, dan ringkasan. Bab-bab bergerak bertahap dari fondasi ke operasi lanjutan: lingkungan kelas, command line, file, dan bantuan; user, izin, proses, layanan, dan akses jarak jauh; jaringan, paket, filesystem, dan analisis server; lalu SELinux, storage, boot, keamanan jaringan, instalasi, dan container.

Setiap pelajaran berdiri sendiri tetapi saling merujuk. Kerjakan perintah di lab, jangan hanya membaca. Saat muncul peringatan pada perintah destruktif, berhenti dan pahami apa yang akan dihapus. Kuis singkat di setiap bab menguji pemahaman, bukan menggantikan ujian sertifikasi.

> [!TIP]
> Jalankan semua latihan di mesin virtual lab, bukan di server kerja atau server bersama. Buat snapshot sebelum perubahan berisiko.

## Checklist

- [ ] Siapkan lab RHEL 9 atau distribusi yang kompatibel sebelum melanjutkan.
- [ ] Pahami istilah dan arah seri kursus ini.
- [ ] Biasakan membaca output perintah, bukan hanya menjalankannya.
- [ ] Catat setiap perubahan yang berhasil agar dapat diulang di sistem lain.

Pelajaran terkait: [Orientasi Lingkungan Kelas](/system-administration/001-orientasi-lingkungan-kelas), [Apa Itu Linux?](/system-administration/003-apa-itu-linux), dan [Mengakses Command Line](/system-administration/006-mengakses-command-line).
