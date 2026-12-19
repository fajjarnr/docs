# Estimasi Back-of-the-envelope

Dalam wawancara desain sistem, terkadang Anda diminta memperkirakan kapasitas sistem atau kebutuhan performa memakai estimasi back-of-the-envelope. Menurut Jeff Dean, Google Senior Fellow, "back-of-the-envelope calculations are estimates you create using a combination of thought experiments and common performance numbers to get a good feel for which designs will meet your requirements" [1].

Anda perlu punya pemahaman dasar skalabilitas yang baik untuk melakukan estimasi back-of-the-envelope secara efektif. Konsep berikut sebaiknya dipahami dengan baik: pangkat dua [2], angka latensi yang wajib diketahui setiap programmer, dan angka ketersediaan.

## Pangkat dua

Meskipun volume data bisa sangat besar saat berurusan dengan sistem terdistribusi, perhitungannya tetap bermuara pada dasar. Untuk mendapatkan perhitungan yang benar, penting mengetahui satuan volume data dengan basis 2. Satu byte adalah urutan 8 bit. Satu karakter ASCII memakai satu byte memori (8 bit). Tabel berikut menjelaskan satuan volume data (Tabel 1).

| Pangkat | Nilai perkiraan | Nama lengkap | Nama singkat |
|---|---|---|---|
| 10 | 1 Ribu | 1 Kilobyte | 1 KB |
| 20 | 1 Juta | 1 Megabyte | 1 MB |
| 30 | 1 Miliar | 1 Gigabyte | 1 GB |
| 40 | 1 Triliun | 1 Terabyte | 1 TB |
| 50 | 1 Kuadriliun | 1 Petabyte | 1 PB |

Tabel 1

## Angka latensi yang wajib diketahui setiap programmer

Dr. Dean dari Google mengungkap lama operasi komputer yang tipikal pada 2010 [1]. Sebagian angka sudah kedaluwarsa karena komputer menjadi lebih cepat dan lebih bertenaga. Namun angka-angka itu tetap bisa memberi gambaran cepat-lambatnya berbagai operasi komputer.

| Nama operasi | Waktu |
|---|---|
| Referensi L1 cache | 0,5 ns |
| Salah prediksi cabang (branch mispredict) | 5 ns |
| Referensi L2 cache | 7 ns |
| Kunci/buka kunci mutex | 100 ns |
| Referensi memori utama | 100 ns |
| Kompres 1K byte dengan Zippy | 10.000 ns = 10 µs |
| Kirim 2K byte lewat jaringan 1 Gbps | 20.000 ns = 20 µs |
| Baca 1 MB berurutan dari memori | 250.000 ns = 250 µs |
| Round trip dalam data center yang sama | 500.000 ns = 500 µs |
| Pencarian disk (disk seek) | 10.000.000 ns = 10 ms |
| Baca 1 MB berurutan dari jaringan | 10.000.000 ns = 10 ms |
| Baca 1 MB berurutan dari disk | 30.000.000 ns = 30 ms |
| Kirim paket CA (California) -> Belanda -> CA | 150.000.000 ns = 150 ms |

Tabel 2

Catatan

ns = nanodetik, µs = mikrodetik, ms = milidetik

1 ns = 10^-9 detik

1 µs = 10^-6 detik = 1.000 ns

1 ms = 10^-3 detik = 1.000 µs = 1.000.000 ns

Seorang software engineer Google membuat alat untuk memvisualisasikan angka Dr. Dean. Alat itu juga memperhitungkan faktor waktu. Gambar 1 menampilkan visualisasi angka latensi per 2020 (sumber gambar: bahan referensi [3]).

![Perbandingan durasi operasi komputer dan jaringan sebagai kotak berwarna yang ukurannya proporsional terhadap waktu: referensi L1 cache, branch mispredict, referensi L2 cache, mutex, kirim 2000 byte, SSD random read, baca memori berurutan, round trip data center, dan operasi jaringan lainnya.](/system-design/assets/03/fig-01.svg)

*Gambar 1*

Dengan menganalisis angka pada Gambar 1, kita mendapatkan kesimpulan berikut:

- Memori cepat, tetapi disk lambat.

- Hindari disk seek jika memungkinkan.

- Algoritma kompresi sederhana berjalan cepat.

- Kompres data sebelum dikirim lewat internet jika memungkinkan.

- Data center biasanya berada di region berbeda, dan butuh waktu untuk mengirim data di antaranya.

## Angka ketersediaan

High availability adalah kemampuan sistem untuk terus beroperasi selama periode yang diinginkan. High availability diukur sebagai persentase, dengan 100% berarti layanan tanpa downtime. Sebagian besar layanan berada di antara 99% dan 100%.

Service level agreement (SLA) adalah istilah yang umum dipakai penyedia layanan. Ini adalah kesepakatan antara Anda (penyedia layanan) dan pelanggan Anda, yang secara formal mendefinisikan tingkat uptime yang akan diberikan layanan. Penyedia cloud Amazon [4], Google [5], dan Microsoft [6] menetapkan SLA mereka pada 99,9% atau lebih. Uptime secara tradisional diukur dalam satuan "nines". Semakin banyak nines, semakin baik. Seperti ditunjukkan Tabel 3, jumlah nines berkorelasi dengan perkiraan downtime sistem.

| **Ketersediaan %** | **Downtime per hari** | **Downtime per minggu** | **Downtime per bulan** | **Downtime per tahun** |
| 99% | 14,40 menit | 1,68 jam | 7,31 jam | 3,65 hari |
| 99,99% | 8,64 detik | 1,01 menit | 4,38 menit | 52,60 menit |
| 99,999% | 864,00 milidetik | 6,05 detik | 26,30 detik | 5,26 menit |
| 99,9999% | 86,40 milidetik | 604,80 | 2,63 detik | 31,56 detik |

Tabel 3

## Contoh: memperkirakan QPS dan kebutuhan penyimpanan Twitter

Perlu dicatat bahwa angka berikut hanya untuk latihan ini karena bukan angka nyata dari Twitter.

Asumsi:

- 300 juta pengguna aktif bulanan.

- 50% pengguna memakai Twitter setiap hari.

- Pengguna rata-rata memposting 2 tweet per hari.

- 10% tweet berisi media.

- Data disimpan selama 5 tahun.

Perkiraan:

Estimasi query per detik (QPS):

- Daily active users (DAU) = 300 juta * 50% = 150 juta

- QPS tweet = 150 juta * 2 tweet / 24 jam / 3600 detik = ~3500

- Peak QPS = 2 * QPS = ~7000

Di sini kita hanya memperkirakan penyimpanan media.

- Ukuran tweet rata-rata:

- tweet_id 64 byte

- teks 140 byte

- media 1 MB

- Penyimpanan media: 150 juta * 2 * 10% * 1 MB = 30 TB per hari

- Penyimpanan media 5 tahun: 30 TB * 365 * 5 = ~55 PB

## Tips

Back-of-the-envelope estimation adalah soal prosesnya. Menyelesaikan masalah lebih penting daripada hasil yang diperoleh. Pewawancara mungkin menguji kemampuan pemecahan masalah Anda. Berikut beberapa tips:

- Pembulatan dan aproksimasi. Operasi matematika rumit sulit dikerjakan saat wawancara. Misalnya, apa hasil dari "99987 / 9.1"? Tidak perlu menghabiskan waktu berharga untuk soal matematika rumit. Presisi tidak diharapkan. Manfaatkan angka bulat dan aproksimasi. Soal pembagian itu bisa disederhanakan menjadi "100.000 / 10".

- Tuliskan asumsi Anda. Sebaiknya tuliskan asumsi agar bisa dirujuk nanti.

- Beri label satuan. Saat menulis "5", apakah itu 5 KB atau 5 MB? Anda bisa bingung sendiri. Tuliskan satuannya karena "5 MB" menghilangkan ambiguitas.

- Estimasi back-of-the-envelope yang sering ditanyakan: QPS, peak QPS, penyimpanan, cache, jumlah server, dan sebagainya. Anda bisa berlatih perhitungan ini saat mempersiapkan wawancara. Latihan membuat sempurna.

Selamat karena sudah sampai sejauh ini! Tepuk punggung sendiri. Kerja bagus!

## Bahan referensi

[1] J. Dean. Google Pro Tip: Use Back-Of-The-Envelope-Calculations To Choose The Best Design: [http://highscalability.com/blog/2011/1/26/google-pro-tip-use-back-of-the-envelope-calculations-to-choo.html](http://highscalability.com/blog/2011/1/26/google-pro-tip-use-back-of-the-envelope-calculations-to-choo.html)

[2] System design primer: [https://github.com/donnemartin/system-design-primer](https://github.com/donnemartin/system-design-primer)

[3] Latency Numbers Every Programmer Should Know: [https://colin-scott.github.io/personal_website/research/interactive_latency.html](https://colin-scott.github.io/personal_website/research/interactive_latency.html)

[4] Amazon Compute Service Level Agreement: [https://aws.amazon.com/compute/sla/](https://aws.amazon.com/compute/sla/)

[5] Compute Engine Service Level Agreement (SLA): [https://cloud.google.com/compute/sla](https://cloud.google.com/compute/sla)

[6] SLA summary for Azure services: [https://azure.microsoft.com/en-us/support/legal/sla/summary/](https://azure.microsoft.com/en-us/support/legal/sla/summary/)
