# Deploy dan operasi aplikasi di cloud

Setelah infrastruktur terdefinisi dan image tersedia, pekerjaan berikutnya adalah menjalankan aplikasi secara andal: mengonfigurasi tiap environment, memakai database terkelola, menyediakan health check, mengumpulkan log dan metrik, memilih strategi rilis, serta mengendalikan biaya. Bab ini membahas praktik operasional yang membuat aplikasi cloud bisa dirawat jangka panjang.

## Konfigurasi per environment

Kode aplikasi sebaiknya sama di semua environment; yang berbeda hanyalah konfigurasi. Pisahkan konfigurasi berdasarkan sumbernya: nilai yang mengubah perilaku aplikasi (misalnya ukuran pool koneksi) dan nilai yang menghubungkan ke layanan lain (URL database, endpoint cache). Keduanya sebaiknya datang dari environment variable atau secret manager, bukan dari file yang di-commit per environment.

```bash
# Contoh konfigurasi yang diinjeksi saat deploy
APP_ENV=production
DATABASE_URL=postgres://app:${DB_PASSWORD}@db.internal:5432/app
CACHE_URL=redis://cache.internal:6379
LOG_LEVEL=info
```

Jangan memakai nama environment sebagai percabangan logika di dalam kode jika bisa dihindari. Jika aplikasi berperilaku berbeda antara staging dan produksi, bug yang hanya muncul di produksi akan sulit dilacak. Validasi konfigurasi saat startup: jika variabel wajib hilang atau formatnya salah, hentikan proses dengan pesan yang jelas daripada gagal diam-diam saat request pertama.

## Database terkelola

Database terkelola menangani backup, patching, failover, dan monitoring dasar, sehingga tim bisa fokus ke aplikasi. Saat memakai database terkelola, perhatikan hal berikut:

- Tempatkan database di subnet privat dan batasi akses hanya dari security group aplikasi.
- Aktifkan backup otomatis dan uji proses restore secara berkala; backup yang belum pernah diuji belum bisa diandalkan.
- Gunakan multi-AZ untuk produksi jika anggaran memungkinkan.
- Kelola koneksi dengan pool di sisi aplikasi. Jumlah koneksi ke database terbatas, dan lonjakan instance aplikasi bisa menghabiskan kuota koneksi.
- Untuk migrasi skema, gunakan tool migrasi yang tercatat dan jalankan sebagai langkah terpisah sebelum aplikasi baru menerima traffic. Rancang migrasi yang kompatibel dengan versi aplikasi sebelumnya agar rollback tetap mungkin.

## Health check

Health check memberi tahu load balancer atau orkestrator apakah instance layak menerima traffic. Bedakan dua jenis:

- Liveness check: apakah proses masih hidup dan tidak macet. Jika gagal, platform akan me-restart instance.
- Readiness check: apakah instance siap menerima traffic. Jika gagal, instance dikeluarkan dari rotasi tanpa di-restart.

Endpoint readiness sebaiknya memeriksa dependensi kritis seperti koneksi database, tetapi jangan membuatnya terlalu berat. Jika readiness memanggil banyak layanan eksternal, satu gangguan kecil bisa mengeluarkan semua instance dari rotasi sekaligus. Sebaliknya, liveness tidak boleh bergantung pada dependensi eksternal, karena kegagalan database akan menyebabkan restart berulang tanpa memperbaiki masalah.

```yaml
# Ilustrasi probe pada deployment container
livenessProbe:
  httpGet:
    path: /healthz
    port: 8080
  initialDelaySeconds: 10
  periodSeconds: 15

readinessProbe:
  httpGet:
    path: /readyz
    port: 8080
  periodSeconds: 5
```

## Logging dan metrik

Log dan metrik adalah dua sinyal yang saling melengkapi. Log menjawab apa yang terjadi pada satu request atau kejadian, sedangkan metrik menunjukkan tren agregat seperti laju request, error rate, dan latensi. Tulis log terstruktur (JSON) ke stdout agar mudah dikumpulkan platform, dan sertakan ID request agar bisa ditelusuri lintas layanan. Hindari mencatat data pribadi atau rahasia di log.

Untuk metrik, fokus pada empat sinyal dasar: latensi, traffic, error, dan saturasi. Tambahkan metrik bisnis bila perlu, misalnya jumlah transaksi berhasil. Buat dashboard dan alert yang dapat ditindaklanjuti; alert yang terlalu sensitif akan diabaikan, sedangkan alert yang tidak pernah berbunyi tidak berguna. Tentukan ambang berdasarkan perilaku normal, bukan angka yang ditebak.

## Strategi rilis: rolling dan blue-green

Rolling deployment mengganti instance lama dengan instance baru secara bertahap. Keuntungannya hemat resource dan tidak membutuhkan infrastruktur ganda. Risikonya, selama transisi, versi lama dan baru berjalan bersamaan, sehingga perubahan skema atau kontrak API harus kompatibel dengan kedua versi.

Blue-green deployment menjalankan dua lingkungan penuh: biru (versi lama) dan hijau (versi baru). Traffic dialihkan setelah versi baru sehat, dan rollback cukup dengan mengembalikan traffic ke lingkungan lama. Keuntungannya rollback cepat dan pengujian bisa dilakukan sebelum pengalihan. Biayanya, resource berlipat selama transisi dan database tetap perlu kompatibel jika kedua lingkungan berbagi data.

Apa pun strateginya, sediakan cara untuk mengembalikan versi sebelumnya dengan cepat, dan pastikan deployment tidak menghapus kapasitas lama sebelum versi baru terbukti sehat. Untuk perubahan yang berisiko, pertimbangkan canary release: kirim sebagian kecil traffic ke versi baru, pantau error dan latensi, lalu tingkatkan persentasenya.

## Kesadaran biaya

Biaya cloud cenderung tumbuh diam-diam dari resource yang lupa dihapus. Beberapa kebiasaan yang membantu:

- Beri tag pada semua resource (environment, pemilik, proyek) agar biaya bisa dipisahkan dan ditelusuri.
- Matikan atau hapus resource pengembangan di luar jam kerja.
- Pilih ukuran instance berdasarkan metrik nyata, lalu evaluasi secara berkala.
- Waspadai layanan dengan biaya per request atau per GB, seperti NAT gateway dan penyimpanan objek, karena biayanya mengikuti traffic.
- Aktifkan budget alert di akun cloud untuk mendeteksi lonjakan.

Saat lingkungan sementara tidak lagi dipakai, hancurkan lewat pipeline atau `terraform destroy`, lalu pastikan resource yang tidak dikelola Terraform juga tidak tertinggal.

## Ringkasan praktik

- Injeksikan konfigurasi dari environment atau secret manager, dan validasi saat startup.
- Gunakan database privat, backup yang teruji, dan migrasi yang kompatibel mundur.
- Bedakan liveness dan readiness check dengan benar.
- Tulis log terstruktur dan pantau metrik latensi, traffic, error, serta saturasi.
- Pilih strategi rilis sesuai risiko, dan pastikan rollback cepat tersedia.
- Tag resource, pasang budget alert, dan bersihkan resource sementara.
