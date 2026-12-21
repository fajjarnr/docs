# Mengapa RHEL untuk System Administration

Kursus ini membahas administrasi Red Hat Enterprise Linux 9 dari dasar. Fokusnya bukan menghafal perintah, melainkan memahami cara kerja sistem yang Anda operasikan setiap hari: siapa yang boleh mengakses apa, bagaimana layanan berjalan, dari mana paket datang, dan bagaimana mencari tahu saat ada yang salah.

## Mengapa RHEL dipakai di enterprise

RHEL adalah distribusi komersial yang banyak dipakai di pusat data, lingkungan perbankan, pemerintahan, dan perusahaan yang menuntut stabilitas jangka panjang. Red Hat merilis versi utama secara berkala, lalu memelihara setiap versi selama bertahun-tahun dengan patch keamanan dan perbaikan bug. Anda tidak dipaksa mengganti versi setiap beberapa bulan.

Paket di RHEL berasal dari repositori yang dikurasi dan diuji bersama, bukan campuran dari berbagai sumber. Konsekuensinya, versi paket sering lebih tua daripada yang tersedia di distribusi komunitas, tetapi perilakunya lebih konsisten. Administrator cenderung memilih jalur resmi: paket dari repositori, konfigurasi lewat alat standar, dan perubahan yang terdokumentasi.

## Siklus hidup dan model langganan

RHEL 9 dirilis pada 2022 dan memiliki siklus hidup panjang, dengan masa dukungan penuh sekitar lima tahun lalu diikuti dukungan pemeliharaan. Versi minor seperti 9.2, 9.4, atau 9.5 adalah rilis kumulatif. Setelah pembaruan, sistem yang sama tetap RHEL 9 dengan kumpulan paket yang lebih baru.

Model bisnis RHEL berbasis langganan. Pelanggan membayar akses ke repositori terpelihara, pembaruan, dan dukungan teknis. Untuk belajar, Red Hat menyediakan Developer Subscription gratis dengan jumlah sistem terbatas. Tanpa langganan, `dnf` tidak dapat mengambil paket dari repositori resmi, sehingga lab sering memakai Rocky Linux 9 atau AlmaLinux 9 yang kompatibel. Alur pendaftaran dan verifikasi repositori dibahas lebih rinci di [Registrasi, Subscription, dan Repositori](/system-administration/006-registrasi-dan-repositori).

Untuk memastikan sistem yang Anda pakai benar-benar RHEL 9, jalankan:

```bash
cat /etc/redhat-release
rpm -E '%{rhel}'
```

Contoh output (nilai dapat berbeda):

```text
Red Hat Enterprise Linux release 9.5 (Plow)
9
```

Di Rocky Linux atau AlmaLinux 9, `/etc/redhat-release` memuat nama distribusi yang berbeda, tetapi `rpm -E '%{rhel}'` tetap mengembalikan `9`. Pahami juga [Arsitektur dan Siklus Rilis RHEL](/system-administration/005-arsitektur-dan-siklus-rhel) sebelum merencanakan pembaruan.

## Edisi, sertifikasi, dan batas klaim

RHEL tersedia untuk server dan workstation, termasuk edisi dengan dukungan jangka panjang untuk beban kerja tertentu. Edisi memengaruhi cakupan dukungan dan arsitektur, bukan sintaks perintah dasar yang Anda pelajari di sini.

Materi kursus mengikuti tujuan sertifikasi seperti RHCSA dan RHCE, tetapi kursus ini bukan kelas persiapan ujian resmi dan tidak menjamin kelulusan. Silabus vendor dapat berubah, jadi cocokkan daftar tujuan dengan halaman resmi Red Hat sebelum mendaftar ujian. Keterampilan yang dilatih tetap relevan: membaca kondisi sistem, mengelola layanan, dan membuktikan diagnosis dengan perintah.

## Cara kursus ini disusun

Materi dibagi menjadi 30 bab, masing-masing lima pelajaran: tiga pelajaran konsep, satu guided exercise, dan satu lab. Bab-bab bergerak bertahap dari fondasi ke operasi lanjutan: sistem, command line, file, dan bantuan; user, izin, proses, layanan, dan akses jarak jauh; jaringan, paket, filesystem, dan analisis server; produktivitas, tugas terjadwal, log, arsip, dan performa; SELinux, storage, dan NAS; lalu boot, keamanan jaringan, instalasi, dan container.

Setiap pelajaran berdiri sendiri tetapi saling merujuk. Kerjakan perintah di lab, jangan hanya membaca. Saat muncul peringatan pada perintah destruktif, berhenti dan pahami apa yang akan dihapus. Setiap bab diakhiri kuis singkat untuk menguji pemahaman, namun tidak ada ujian sertifikasi resmi di dalam kursus. Yang dinilai adalah kemampuan Anda menjelaskan apa yang terjadi pada sistem dan membuktikannya dengan perintah.

## Checklist awal

> [!TIP]
> Jalankan semua latihan di mesin virtual lab, bukan di server kerja atau server bersama. Buat snapshot sebelum perubahan berisiko.

- [ ] Siapkan lab RHEL 9 atau distribusi yang kompatibel sebelum melanjutkan.
- [ ] Biasakan membaca output perintah, bukan hanya menjalankannya.
- [ ] Catat setiap perubahan yang berhasil agar bisa diulang di sistem lain.
- [ ] Tandai pelajaran yang perlu diulang setelah praktik.

Pelajaran terkait: [Menyiapkan Lab RHEL 9](/system-administration/001-lab-rhel-9), [Kebiasaan Kerja dan Pencatatan di Lab RHEL](/system-administration/002-kebiasaan-kerja-di-lab), dan [Arsitektur dan Siklus Rilis RHEL](/system-administration/005-arsitektur-dan-siklus-rhel).
