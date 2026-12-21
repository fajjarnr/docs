# Database, backup, dan restore

Database sering menyimpan data yang paling sulit diganti. Konfigurasi server bisa dibangun ulang dalam hitungan menit, tetapi data pelanggan yang hilang tidak. Karena itu keputusan tentang cara menjalankan database dan bagaimana backup diuji sama pentingnya dengan skema tabel.

## Managed atau self-hosted

Database terkelola seperti layanan cloud RDS, Cloud SQL, atau managed PostgreSQL menangani backup otomatis, patch, failover, dan pemantauan dasar. Biayanya lebih tinggi dan kontrolnya lebih terbatas, tetapi untuk banyak tim ini mengurangi beban operasi. Self-hosted memberi kendali penuh atas versi, ekstensi, dan tuning, dengan konsekuensi Anda sendiri yang harus mengurus patch, replikasi, dan backup.

Pilihan ini sebaiknya diambil berdasarkan kemampuan tim. Jika belum ada orang yang bisa melakukan restore dan memverifikasi integritas data, database terkelola lebih aman. Jika memilih self-hosted, dokumentasikan arsitektur, prosedur failover, dan siapa yang bertanggung jawab atas backup.

## Isolasi kredensial dan jaringan

Database tidak boleh terbuka ke internet. Tempatkan di subnet privat, lalu batasi akses hanya dari aplikasi dan bastion yang membutuhkan. Aturan firewall jaringan dan firewall host harus sama-sama membatasi port database.

Gunakan pengguna database yang berbeda untuk aplikasi, migrasi, dan administrasi. Aplikasi tidak perlu hak superuser atau hak membuat pengguna baru. Di PostgreSQL, misalnya:

```sql
CREATE ROLE app_user LOGIN PASSWORD '<password-kuat>';
GRANT CONNECT ON DATABASE appdb TO app_user;
GRANT USAGE ON SCHEMA public TO app_user;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO app_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO app_user;
```

Atur `pg_hba.conf` agar koneksi hanya diterima dari host yang tepat dengan metode autentikasi yang sesuai. Password database disimpan di secret manager atau file berizin ketat, bukan di kode aplikasi.

## Backup logis dan fisik

Backup logis mengekspor isi database menjadi pernyataan SQL atau format arsip. `pg_dump` dan `mysqldump` termasuk jenis ini. Keunggulannya portabel antar versi dan mudah dipulihkan sebagian, misalnya satu tabel saja. Kekurangannya untuk database besar prosesnya lambat dan pemulihan bisa memakan waktu lama.

```bash
pg_dump -Fc --no-owner --dbname=appdb > /backup/appdb-$(date +%F).dump
pg_restore --list /backup/appdb-2026-12-21.dump
```

Backup fisik menyalin file data atau blok penyimpanan. Untuk PostgreSQL, `pg_basebackup` mengambil salinan dasar, lalu arsip WAL memungkinkan pemulihan ke titik waktu tertentu atau point-in-time recovery. Metode ini lebih cepat untuk database besar, tetapi terikat pada versi dan arsitektur mesin.

```bash
pg_basebackup -h <primary> -D /backup/base -U replicator -Fp -Xs -P
```

Selain kedua metode itu, snapshot volume bisa menjadi pelengkap, tetapi snapshot tidak otomatis konsisten dengan transaksi database kecuali disiapkan dengan benar. Jangan menganggap snapshot sebagai satu-satunya backup.

## Retensi dan penyimpanan

Tentukan berapa lama backup disimpan dan seberapa sering. Kebijakan umum adalah menyimpan backup harian selama beberapa minggu, backup mingguan lebih lama, dan backup bulanan untuk arsip. Aturan 3-2-1 tetap relevan: minimal tiga salinan, dua media berbeda, satu di lokasi terpisah.

Backup harus dienkripsi, baik saat disimpan maupun saat dikirim ke penyimpanan eksternal. Lindungi juga kunci enkripsi di tempat terpisah dari backup. Uji akses ke backup secara berkala, karena backup yang tidak bisa dibaca saat dibutuhkan sama saja dengan tidak ada backup.

## Latihan restore

Backup baru terbukti setelah berhasil dipulihkan. Jadwalkan latihan restore berkala ke lingkungan terpisah, bukan ke database produksi. Prosedurnya harus mencakup pengambilan backup terbaru, pemulihan ke server uji, verifikasi jumlah baris dan konsistensi relasi, lalu pencatatan waktu yang dibutuhkan.

```bash
createdb -h <server-uji> appdb_restore
pg_restore -h <server-uji> -d appdb_restore --clean --if-exists /backup/appdb-2026-12-21.dump
psql -h <server-uji> -d appdb_restore -c "SELECT count(*) FROM orders;"
```

Hati-hati, `--clean` menghapus objek yang sudah ada di database tujuan. Jangan pernah menjalankan perintah restore ke database produksi tanpa persetujuan dan tanpa memastikan backup yang dipakai benar. Untuk pemulihan bencana, catat juga langkah menghentikan aplikasi, mengganti koneksi ke database baru, dan memeriksa kembali data setelah pulih.

## Ringkasan operasional

- Database berada di jaringan privat dengan kredensial terpisah untuk aplikasi dan administrasi.
- Backup logis dan fisik dipilih sesuai ukuran data dan kebutuhan pemulihan.
- Retensi, enkripsi, dan lokasi penyimpanan ditetapkan tertulis.
- Restore diuji berkala dan hasilnya dicatat, termasuk waktu pemulihan.

Selain itu, periksa ukuran dan checksum file backup setiap kali selesai dibuat. Backup yang ukurannya tiba-tiba nol atau jauh lebih kecil dari biasanya patut dicurigai. Pasang alert untuk kegagalan job backup, karena backup yang berhenti berjalan tanpa ketahuan adalah salah satu penyebab kehilangan data yang paling sering terjadi.
