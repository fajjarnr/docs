# SLI, SLO, dan error budget

Reliability bukan soal sistem yang tidak pernah gagal, melainkan soal seberapa sering dan seberapa lama layanan gagal dari sudut pandang pengguna. Tiga alat utama untuk membuat percakapan itu terukur adalah SLI, SLO, dan error budget. Tanpa ketiganya, diskusi reliabilitas cenderung berubah menjadi debat opini antara tim produk yang ingin rilis cepat dan tim operasi yang ingin perubahan seminimal mungkin.

## Dari pengguna ke indikator

Titik awal selalu user journey, bukan metrik infrastruktur. Pengguna tidak peduli apakah CPU node 80 persen atau apakah pod restart. Mereka peduli apakah halaman muncul, apakah login berhasil, apakah checkout selesai. Tuliskan journey utama layanan, misalnya:

- Pengguna membuka halaman katalog dan melihat daftar produk dalam waktu wajar.
- Pengguna menambahkan item ke keranjang dan checkout berhasil.
- Pengguna mencari produk dan menerima hasil yang relevan.

Untuk tiap journey, pilih satu atau dua sinyal yang paling dekat dengan pengalaman pengguna. Sinyal ini disebut Service Level Indicator (SLI). SLI yang baik biasanya berupa rasio kejadian baik terhadap total kejadian valid, diukur pada jendela waktu yang jelas.

## Rumus SLI yang umum

### Availability

SLI ketersediaan adalah proporsi request yang berhasil. Definisi "berhasil" harus eksplisit, biasanya status HTTP di bawah 500, bukan termasuk 4xx yang memang kesalahan klien.

```
availability = request_berhasil / request_valid
```

### Latency

Latency hampir selalu harus diukur sebagai proporsi request di bawah ambang, bukan rata-rata. Rata-rata menutupi pengguna yang mengalami ekor lambat.

```
latency_good = request_dengan_latency_di_bawah_300ms / request_valid
```

### Kualitas data dan freshness

Untuk pipeline data atau laporan, SLI bisa berupa persentase baris yang datang dalam jendela waktu yang dijanjikan, atau persentase record yang lolos validasi.

```
freshness = jumlah_tabel_tepat_waktu / total_tabel
```

Pilih SLI yang bisa diukur dari data yang sudah ada, misalnya log akses atau metrics load balancer. Jangan mulai dari alat baru jika sumber data yang ada sudah cukup.

## Service Level Objective

Service Level Objective (SLO) adalah target untuk SLI dalam periode tertentu, misalnya "99,9 persen request katalog berhasil dalam 30 hari" atau "95 persen request checkout selesai di bawah 500 ms dalam 7 hari". SLO bukan janji kontrak ke pelanggan. Kontrak ke pelanggan disebut SLA dan biasanya punya konsekuensi komersial. SLO adalah target internal yang membantu tim mengambil keputusan.

Beberapa pedoman memilih SLO:

- Mulai dari performa saat ini. Jika sistem Anda stabil di 99,95 persen, tetapkan target 99,9 persen dulu, bukan langsung 99,99 persen.
- Pilih jendela waktu yang sesuai ritme bisnis. Layanan yang ramai di akhir pekan mungkin cocok dengan jendela 28 hari bergulir, sedangkan batch harian mungkin cukup 7 hari.
- Buat SLO untuk hal yang benar-benar memengaruhi pengguna. SLO untuk uptime database internal tidak sepenting SLO untuk checkout.
- Jumlah SLO harus sedikit. Terlalu banyak SLO membuat fokus tim pecah.

Perlu diingat bahwa angka 99,99 persen terdengar sederhana tetapi berarti downtime yang sangat kecil. Dalam 30 hari, 99,9 persen mengizinkan sekitar 43 menit gangguan, sedangkan 99,99 persen hanya sekitar 4 menit. Pastikan target sepadan dengan biaya arsitektur dan proses yang harus disiapkan.

## Error budget

Error budget adalah jumlah kegagalan yang diizinkan oleh SLO. Jika SLO ketersediaan 99,9 persen selama 30 hari, budget-nya 0,1 persen dari total request atau waktu. Budget ini mengubah reliabilitas menjadi sumber daya yang bisa dibelanjakan untuk perubahan.

```
error_budget = 1 - SLO
```

Jika selama separuh bulan konsumsi budget sudah mencapai 80 persen, tim tahu harus melambat. Jika budget masih banyak, tim bisa mengambil risiko rilis yang lebih agresif. Error budget juga menjadi bahasa bersama: alih-alih berkata "sepertinya sistem tidak stabil", tim berkata "budget kita sudah terpakai 70 persen minggu ini".

## Burn rate

Melihat konsumsi budget secara kumulatif saja sering terlambat. Burn rate mengukur seberapa cepat budget terkuras dibanding laju normal. Burn rate 1 berarti budget habis tepat di akhir jendela SLO. Burn rate 10 berarti budget habis sepuluh kali lebih cepat, sehingga dalam 30 hari baru digunakan tiga hari budget sudah habis.

Salah satu pendekatan populer adalah multi-window alerting:

- Jendela panjang (misalnya 1 jam) dengan burn rate tinggi menunjukkan masalah serius.
- Jendela pendek (misalnya 5 menit) dengan burn rate tinggi menunjukkan masalah yang sedang berlangsung dan perlu dicek segera.
- Kombinasi keduanya mengurangi alert palsu dan tetap mendeteksi insiden cepat.

Contoh perhitungan: SLO 99,9 persen berarti budget 0,1 persen. Jika dalam 1 jam dari total 1.000.000 request ada 10.000 request gagal (1 persen), burn rate pada jam itu adalah 1 persen dibagi 0,1 persen, yaitu 10.

## Kebijakan saat budget habis

Error budget hanya berguna jika ada konsekuensi. Sepakati di awal apa yang terjadi ketika budget habis atau terpakai sangat cepat. Contoh kebijakan yang lazim:

- Jika budget terpakai lebih dari 50 persen dalam separuh jendela, hentikan perubahan berisiko tinggi dan fokus ke perbaikan reliabilitas.
- Jika budget habis total, hanya perbaikan bug dan perubahan yang meningkatkan reliabilitas yang boleh masuk produksi sampai budget pulih.
- Jika layanan rutin melebihi SLO dengan margin besar, tim boleh menaikkan target atau mempercepat rilis fitur.

Kebijakan ini sebaiknya disepakati bersama pemilik produk dan tim teknik, bukan ditetapkan sepihak oleh tim operasi. Dokumentasikan dalam satu halaman yang bisa dirujuk saat insiden.

## Ringkasan praktik

1. Identifikasi tiga sampai lima user journey terpenting.
2. Definisikan SLI sebagai rasio kejadian baik terhadap total, dengan ambang yang eksplisit.
3. Tetapkan SLO yang realistis dan jendela waktu yang sesuai.
4. Hitung error budget dan burn rate dari data yang sama.
5. Sepakati kebijakan yang dipicu oleh konsumsi budget.
6. Tinjau SLO secara berkala, bukan sekali lalu dilupakan.

Tanpa langkah kebijakan, SLO hanya menjadi dashboard yang tidak mengubah keputusan. Dengan kebijakan, error budget menjadi alat negosiasi yang jernih antara kecepatan dan stabilitas.
