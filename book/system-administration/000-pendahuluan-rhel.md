# Mengapa RHEL untuk System Administration

Kursus ini membahas administrasi Red Hat Enterprise Linux 9 dari dasar. Fokusnya bukan menghafal perintah, melainkan memahami cara kerja sistem yang Anda operasikan setiap hari: siapa yang boleh mengakses apa, bagaimana layanan berjalan, dari mana paket datang, dan bagaimana mencari tahu saat ada yang salah.

## Mengapa RHEL Dipakai di Enterprise

RHEL adalah distribusi komersial yang banyak dipakai di pusat data, lingkungan perbankan, pemerintahan, dan perusahaan yang menuntut stabilitas jangka panjang. Red Hat merilis versi utama secara berkala, lalu memelihara setiap versi selama bertahun-tahun dengan patch keamanan dan perbaikan bug. Anda tidak dipaksa mengganti versi setiap beberapa bulan.

Paket di RHEL berasal dari repositori yang dikurasi dan diuji bersama, bukan campuran dari berbagai sumber. Konsekuensinya, versi paket sering lebih tua daripada yang tersedia di distribusi komunitas, tetapi perilakunya lebih konsisten. Administrator cenderung memilih jalur resmi: paket dari repositori, konfigurasi lewat alat standar, dan perubahan yang terdokumentasi.

## Siklus Hidup dan Model Langganan

RHEL 9 dirilis pada 2022 dan memiliki siklus hidup panjang, dengan masa dukungan penuh sekitar lima tahun lalu diikuti dukungan pemeliharaan. Versi minor seperti 9.2, 9.4, atau 9.5 adalah rilis kumulatif. Setelah pembaruan, sistem yang sama tetap RHEL 9 dengan kumpulan paket yang lebih baru.

Model bisnis RHEL berbasis langganan. Pelanggan membayar akses ke repositori terpelihara, pembaruan, dan dukungan teknis. Untuk belajar, Red Hat menyediakan Developer Subscription gratis dengan jumlah sistem terbatas. Tanpa langganan, `dnf` tidak dapat mengambil paket dari repositori resmi, sehingga lab sering memakai Rocky Linux 9 atau AlmaLinux 9 yang kompatibel.

## Edisi, Sertifikasi, dan Batas Klaim

RHEL tersedia untuk server dan workstation, termasuk edisi dengan dukungan jangka panjang untuk beban kerja tertentu. Edisi memengaruhi cakupan dukungan dan arsitektur, bukan sintaks perintah dasar yang Anda pelajari di sini.

Materi kursus mengikuti tujuan sertifikasi seperti RHCSA dan RHCE, tetapi kursus ini bukan kelas persiapan ujian resmi dan tidak menjamin kelulusan. Silabus vendor dapat berubah, jadi cocokkan daftar tujuan dengan halaman resmi Red Hat sebelum mendaftar ujian. Keterampilan yang dilatih tetap relevan: membaca kondisi sistem, mengelola layanan, dan membuktikan diagnosis dengan perintah.

## Cara Kursus Ini Disusun

Materi dibagi dalam enam unit yang bergerak dari fondasi ke operasi lanjutan. Unit pertama membahas sistem, command line, file, dan bantuan. Unit kedua membahas user, izin, proses, layanan, dan akses jarak jauh. Unit ketiga mencakup jaringan, paket, filesystem, dan analisis server. Unit keempat membahas produktivitas, tugas terjadwal, log, arsip, dan performa. Unit kelima membahas SELinux, storage, dan NAS. Unit keenam menutup dengan boot, keamanan jaringan, instalasi, dan container.

Setiap pelajaran berdiri sendiri tetapi saling merujuk. Kerjakan perintah di lab, jangan hanya membaca. Saat muncul peringatan pada perintah destruktif, berhenti dan pahami apa yang akan dihapus. Tidak ada ujian di dalam kursus. Yang dinilai adalah kemampuan Anda menjelaskan apa yang terjadi pada sistem dan membuktikannya dengan perintah.

## Checklist Awal

- Siapkan lab RHEL 9 atau distribusi yang kompatibel sebelum melanjutkan.
- Biasakan membaca output perintah, bukan hanya menjalankannya.
- Catat setiap perubahan yang berhasil agar bisa diulang di sistem lain.
- Tandai pelajaran yang perlu diulang setelah praktik.
