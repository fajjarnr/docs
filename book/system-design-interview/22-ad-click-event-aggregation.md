# Ad Click Event Aggregation

Seiring kebangkitan Facebook, YouTube, TikTok, dan ekonomi media online, periklanan digital mengambil porsi makin besar dari total belanja iklan. Akibatnya, melacak event klik iklan sangat penting. Di bab ini, kita menjelajahi cara merancang ad click event aggregation system pada skala Facebook atau Google.

Sebelum masuk ke desain teknis, mari pelajari konsep inti periklanan online agar topik ini lebih mudah dipahami. Salah satu manfaat inti periklanan online adalah kemampuannya diukur, yang dikuantifikasi oleh data real-time.

Periklanan digital punya proses inti bernama Real-Time Bidding (RTB), tempat inventory iklan digital dibeli dan dijual. Gambar 1 menunjukkan cara kerja proses periklanan online.

![Ekosistem programmatic advertising: Demand Side (Advertiser → DSP) dan Supply Side (Publisher → SSP), keduanya bertemu di Ad Exchange.](/system-design/assets/22/fig-01.svg)

*Gambar 1 Proses RTB*

Kecepatan proses RTB penting karena biasanya berlangsung kurang dari satu detik.

Akurasi data juga sangat penting. Ad click event aggregation berperan kritis mengukur efektivitas periklanan online, yang pada dasarnya memengaruhi berapa banyak uang yang dibayar pengiklan. Berdasarkan hasil agregasi klik, manajer kampanye bisa mengendalikan budget atau menyesuaikan strategi bidding, seperti mengubah target audiens, kata kunci, dan sebagainya. Metrik kunci periklanan online, termasuk click-through rate (CTR) [1] dan conversion rate (CVR) [2], bergantung pada data klik iklan teragregasi.

## Langkah 1 - Pahami masalah dan tetapkan cakupan desain

Berikut beberapa pertanyaan untuk memperjelas kebutuhan dan mempersempit cakupan.

**Kandidat**: Apa format data inputnya?
**Pewawancara**: Berupa file log di berbagai server, dan event klik terbaru ditambahkan ke akhir file log. Event punya atribut: *ad_id, click_timestamp, user_id, ip,* dan *country*.

**Kandidat**: Berapa volume datanya?
**Pewawancara**: 1 miliar klik iklan per hari dan total 2 juta iklan. Jumlah event klik iklan tumbuh 30% year-over-year.

**Kandidat**: Query terpenting apa yang harus didukung?
**Pewawancara**: Sistem harus mendukung 3 query berikut:

- Mengembalikan jumlah event klik untuk iklan tertentu dalam *M* menit terakhir.

- Mengembalikan 100 iklan paling banyak diklik dalam 1 menit terakhir. Kedua parameter harus bisa dikonfigurasi. Agregasi terjadi tiap menit.

- Mendukung filtering data berdasarkan *ip*, *user_id,* atau *country* untuk dua query di atas.

**Kandidat**: Apakah perlu memikirkan edge case? Saya bisa membayangkan:

- Ada event yang datang lebih lambat dari perkiraan.

- Ada event duplikat.

- Berbagai bagian sistem bisa down kapan saja, jadi perlu mempertimbangkan recovery sistem.

**Pewawancara**: Daftar yang bagus. Ya, pertimbangkan semua itu.

**Kandidat**: Apa kebutuhan latensinya?
**Pewawancara**: Latensi end-to-end beberapa menit. Catatan: kebutuhan latensi RTB dan agregasi klik iklan sangat berbeda. Latensi RTB biasanya kurang dari satu detik karena kebutuhan responsivitas, sedangkan latensi beberapa menit bisa diterima untuk agregasi klik iklan karena terutama dipakai untuk billing dan pelaporan iklan.

Dari informasi di atas, kita punya kebutuhan fungsional dan non-fungsional.

### Kebutuhan fungsional

- Mengagregasi jumlah klik *ad_id* dalam *M* menit terakhir.

- Mengembalikan top 100 *ad_id* paling banyak diklik tiap menit.

- Mendukung agregasi dengan filter berbagai atribut.

- Volume dataset pada skala Facebook atau Google (lihat estimasi back-of-envelope di bawah untuk kebutuhan skala rinci).

### Kebutuhan non-fungsional

- Kebenaran hasil agregasi penting karena data dipakai untuk RTB dan billing iklan.

- Menangani event yang terlambat atau duplikat dengan tepat.

- Ketangguhan. Sistem harus tahan terhadap kegagalan parsial.

- Kebutuhan latensi. Latensi end-to-end paling banyak beberapa menit.

### Estimasi back-of-the-envelope

Mari lakukan estimasi untuk memahami skala sistem dan tantangan potensial yang perlu ditangani.

- 1 miliar DAU.

- Anggap rata-rata tiap pengguna mengklik 1 iklan per hari. Itu 1 miliar event klik iklan per hari.

- QPS klik iklan = 10^9 event / 10^5 detik dalam sehari = 10.000

- Anggap peak QPS klik iklan lima kali rata-rata. Peak QPS = 50.000 QPS.

- Anggap satu event klik iklan memakan 0,1 KB penyimpanan. Kebutuhan penyimpanan harian: 0,1 KB * 1 miliar = 100 GB. Kebutuhan penyimpanan bulanan sekitar 3 TB.

## Langkah 2 - Usulkan desain tingkat tinggi dan dapatkan persetujuan

Di bagian ini, kita bahas desain query API, model data, dan desain tingkat tinggi.

### Desain query API

Tujuan desain API adalah mencapai kesepakatan antara klien dan server. Di aplikasi consumer, klien biasanya end-user yang memakai produk. Namun dalam kasus ini, klien adalah pengguna dashboard (data scientist, product manager, pengiklan, dan sebagainya) yang menjalankan query ke layanan agregasi.

Mari tinjau kebutuhan fungsional agar API bisa dirancang lebih baik:

- Mengagregasi jumlah klik *ad_id* dalam *M* menit terakhir.

- Mengembalikan top *N* *ad_id* paling banyak diklik dalam *M* menit terakhir.

- Mendukung agregasi dengan filter berbagai atribut.

Kita hanya perlu dua API untuk tiga kasus penggunaan itu karena filtering (kebutuhan terakhir) bisa didukung dengan menambahkan query parameter ke request.

**API 1: Mengagregasi jumlah klik *ad_id* dalam *M* menit terakhir.**

| **API** | **Detail** |
|---|---|
| GET /v1/ads/{:ad_id}/aggregated_count | Mengembalikan jumlah event teragregasi untuk ad_id tertentu |

Tabel 1 API untuk mengagregasi jumlah klik

Request parameter:

| **Field** | **Deskripsi** | **Tipe** |
|---|---|---|
| from | Menit awal (default sekarang dikurangi 1 menit) | long |
| to | Menit akhir (default sekarang) | long |
| filter | Identifier untuk strategi filtering berbeda. Misalnya filter = 001 menyaring klik non-US | long |

Tabel 2 Request parameter untuk /v1/ads/{:ad_id}/aggregated_count

Response:

| **Field** | **Deskripsi** | **Tipe** |
|---|---|---|
| ad_id | Identifier iklan | string |
| count | Jumlah teragregasi antara menit awal dan akhir | long |

Tabel 3 Response untuk /v1/ads/{:ad_id}/aggregated_count

**API 2: Mengembalikan top *N* *ad_id* paling banyak diklik dalam *M* menit terakhir**

| **API** | **Detail** |
|---|---|
| GET /v1/ads/popular_ads | Mengembalikan top *N* iklan paling banyak diklik dalam *M* menit terakhir |

Tabel 4 API untuk /v1/ads/popular_ads

Request parameter:

| **Field** | **Deskripsi** | **Tipe** |
|---|---|---|
| count | Top *N* iklan paling banyak diklik | integer |
| window | Ukuran jendela agregasi (*M*) dalam menit | integer |
| filter | Identifier untuk strategi filtering berbeda | long |

Tabel 5 Request parameter untuk /v1/ads/popular_ads

Response:

| **Field** | **Deskripsi** | **Tipe** |
|---|---|---|
| ad_ids | Daftar iklan paling banyak diklik | array |

Tabel 6 Response untuk /v1/ads/popular_ads

### Model data

Ada dua tipe data dalam sistem: data mentah dan data teragregasi.

#### Data mentah

Berikut tampilan data mentah di file log:

```
[AdClickEvent] ad001, 2021-01-01 00:00:01, user 1, 207.148.22.22, USA
```

Tabel 7 mencantumkan field data secara terstruktur. Data tersebar di berbagai application server.

| **ad_id** | **click_timestamp** | **user** | **ip** | **country** |
|---|---|---|---|---|
| ad001 | 2021-01-01 00:00:01 | user1 | 207.148.22.22 | USA |
| ad001 | 2021-01-01 00:00:02 | user1 | 207.148.22.22 | USA |
| ad002 | 2021-01-01 00:00:02 | user2 | 209.153.56.11 | USA |

Tabel 7 Data mentah

#### Data teragregasi

Anggap event klik iklan diagregasi tiap menit. Tabel 8 menunjukkan hasil agregasinya.

| ad_id | click_minute | count |
|---|---|---|
| ad001 | 202101010000 | 5 |
| ad001 | 202101010001 | 7 |

Tabel 8 Data teragregasi

Untuk mendukung filtering iklan, kita menambahkan field *filter_id* ke tabel. Record dengan *ad_id* dan *click_minute* yang sama dikelompokkan berdasarkan *filter_id* seperti Tabel 9, dan filter didefinisikan di Tabel 10.

| ad_id | click_minute | filter_id | count |
|---|---|---|---|
| ad001 | 202101010000 | *0012* | 2 |
| ad001 | 202101010000 | *0023* | 3 |
| ad001 | 202101010001 | *0012* | 1 |
| ad001 | 202101010001 | *0023* | 6 |

Tabel 9 Data teragregasi dengan filter

| filter_id | region | IP | user_id |
|---|---|---|---|
| 0012 | US | * | * |
| 0013 | * | 123.1.2.3 | * |

Tabel 10 Tabel filter

Untuk mendukung query top *N* iklan paling banyak diklik dalam *M* menit terakhir, struktur berikut dipakai.

| **most_clicked_ads** | | |
|---|---|---|
| window_size | integer | Ukuran jendela agregasi (*M*) dalam menit |
| update_time_minute | timestamp | Timestamp terakhir diperbarui (granularitas 1 menit) |
| most_clicked_ads | array | Daftar ad ID dalam format JSON. |

Tabel 11 Dukungan top N iklan paling banyak diklik dalam M menit terakhir

#### Perbandingan

Perbandingan antara menyimpan data mentah dan data teragregasi:

| | **Hanya data mentah** | **Hanya data teragregasi** |
|---|---|---|
| **Kelebihan** | Dataset lengkap. Mendukung filter data dan perhitungan ulang. | Dataset lebih kecil. Query cepat. |
| **Kekurangan** | Penyimpanan data besar. Query lambat. | Kehilangan data. Ini data turunan. Misalnya 10 entri mungkin diagregasi menjadi 1 entri. |

Tabel 12 Data mentah vs data teragregasi

Haruskah menyimpan data mentah atau data teragregasi? Rekomendasi kami: simpan keduanya. Alasannya:

- Menyimpan data mentah itu ide bagus. Jika ada masalah, data mentah bisa dipakai untuk debugging. Jika data teragregasi rusak karena bug, kita bisa menghitung ulang data teragregasi dari data mentah setelah bug diperbaiki.

- Data teragregasi juga harus disimpan. Ukuran data mentah sangat besar. Ukuran besar membuat query langsung ke data mentah sangat tidak efisien. Untuk meredakannya, query baca dijalankan pada data teragregasi.

- Data mentah berfungsi sebagai data backup. Biasanya kita tidak perlu query data mentah kecuali perlu perhitungan ulang. Data mentah lama bisa dipindah ke cold storage untuk mengurangi biaya.

- Data teragregasi berfungsi sebagai data aktif. Ia disetel untuk performa query.

#### Memilih database yang tepat

Saat memilih database, kita perlu mengevaluasi:

- Seperti apa datanya? Relasional? Dokumen atau blob?

- Alur kerjanya read-heavy, write-heavy, atau keduanya?

- Apakah dukungan transaksi dibutuhkan?

- Apakah query bergantung pada banyak fungsi online analytical processing (OLAP) [3] seperti SUM, COUNT?

Mari periksa data mentah dulu. Meskipun kita tidak perlu meng-query data mentah saat operasi normal, data itu berguna bagi data scientist atau machine learning engineer untuk mempelajari prediksi respons pengguna, behavioral targeting, relevance feedback, dan sebagainya [4].

Seperti di estimasi back-of-the-envelope, rata-rata QPS tulis 10.000 dan peak QPS bisa 50.000, jadi sistem write-heavy. Di sisi baca, data mentah dipakai sebagai backup dan sumber perhitungan ulang, jadi secara teori volume bacanya rendah.

Database relasional bisa mengerjakannya, tetapi menskalakan penulisan bisa menantang. Database NoSQL seperti Cassandra dan InfluxDB lebih cocok karena dioptimalkan untuk penulisan dan query rentang waktu.

Opsi lain menyimpan data di Amazon S3 memakai format data kolumnar seperti ORC [5], Parquet [6], atau AVRO [7]. Kita bisa membatasi ukuran tiap file (misalnya 10 GB) dan stream processor yang menulis data mentah menangani rotasi file saat batas ukuran tercapai. Karena setup ini mungkin asing bagi banyak orang, desain ini memakai Cassandra sebagai contoh.

Untuk data teragregasi, sifatnya time-series dan alur kerjanya read-heavy sekaligus write-heavy. Sebab, untuk tiap iklan kita perlu meng-query database tiap menit untuk menampilkan jumlah agregasi terbaru ke pelanggan. Fitur ini berguna untuk auto-refresh dashboard atau memicu alert tepat waktu. Karena total ada dua juta iklan, alur kerjanya read-heavy. Data diagregasi dan ditulis tiap menit oleh layanan agregasi, jadi write-heavy juga. Kita bisa memakai tipe database yang sama untuk menyimpan data mentah dan data teragregasi.

Sekarang desain query API dan model data sudah dibahas, mari susun desain tingkat tingginya.

### Desain tingkat tinggi

Dalam pemrosesan big data real-time [8], data biasanya mengalir masuk dan keluar sistem pemrosesan sebagai unbounded data stream. Layanan agregasi bekerja dengan cara yang sama; inputnya data mentah (unbounded data stream), dan outputnya hasil teragregasi (Gambar 2).

![Pipeline: Input (Log watcher) → Process (Data aggregation service: Ad count tiap menit, Top 100 most clicked ads tiap menit) → Output (Database) → Display (Query service).](/system-design/assets/22/fig-02.svg)

*Gambar 2 Alur agregasi*

#### Pemrosesan asinkron

Desain saat ini sinkron. Ini tidak baik karena kapasitas producer dan consumer tidak selalu sama. Pertimbangkan kasus berikut: jika terjadi lonjakan traffic mendadak dan jumlah event yang dihasilkan jauh melebihi kemampuan consumer, consumer bisa mengalami out-of-memory atau shutdown tak terduga. Jika satu komponen dalam rantai sinkron down, seluruh sistem berhenti bekerja.

Solusi umumnya memakai message queue (Kafka) untuk memisahkan producer dan consumer. Ini membuat seluruh proses asinkron dan producer/consumer bisa diskalakan independen.

Menggabungkan semua yang telah dibahas, kita sampai pada desain tingkat tinggi seperti Gambar 3. Log watcher, aggregation service, dan database dipisahkan oleh dua message queue. Database writer melakukan polling data dari message queue, mengubahnya ke format database, lalu menulisnya ke database.

![Desain tingkat tinggi: Log Watcher → Message Queue → Data Aggregation Service (Ad count & Top 100 tiap menit) → Message Queue → Database Writer → Aggregation database; Message Queue pertama juga ke Database Writer → Raw data database; Query Service (Dashboard) membaca Aggregation database.](/system-design/assets/22/fig-03.svg)

*Gambar 3 Desain tingkat tinggi*

Apa yang disimpan di message queue pertama? Berisi data event klik iklan seperti Tabel 13.

| **ad_id** | **click_timestamp** | **user_id** | **ip** | **country** |
|---|---|---|---|---|

Tabel 13 Data di message queue pertama

Apa yang disimpan di message queue kedua? Berisi dua tipe data:

1. Jumlah klik iklan teragregasi pada granularitas per menit.

| ad_id | click_minute | count |
|---|---|---|

Tabel 14 Data di message queue kedua

2. Top *N* iklan paling banyak diklik teragregasi pada granularitas per menit.

| update_time_minute | most_clicked_ads |
|---|---|

Tabel 15 Data di message queue kedua

Mungkin Anda bertanya mengapa hasil teragregasi tidak langsung ditulis ke database. Jawaban singkatnya: kita membutuhkan message queue kedua seperti Kafka untuk mencapai semantik exactly-once end-to-end (atomic commit).

![End-to-end exactly once: Log Watcher → Message Queue → Data Aggregation Service → Message Queue → Database Writer → Aggregation database; Message Queue pertama → Database Writer → Raw data database; Query Service (Dashboard) membaca Aggregation database.](/system-design/assets/22/fig-04.svg)

*Gambar 4: End-to-end exactly once*

Berikutnya, mari selami detail layanan agregasi.

#### Aggregation service

Framework MapReduce adalah pilihan bagus untuk mengagregasi event klik iklan. Model directed acyclic graph (DAG) cocok untuk itu [9]. Kunci model DAG adalah memecah sistem menjadi unit komputasi kecil, seperti node Map/Aggregate/Reduce, seperti ditunjukkan Gambar 5.

![Dua arsitektur: "Aggregate every minute" (Input → Map → dua Aggregate → Ad count); "Top 100 aggregation" (Input → Map → dua Aggregate → Reduce → Top 100 Ads).](/system-design/assets/22/fig-05.svg)

*Gambar 5 Aggregation service*

Tiap node bertanggung jawab atas satu tugas dan mengirim hasil pemrosesan ke node hilirnya.

**Map node**

Map node membaca data dari sumber data, lalu memfilter dan mentransformasinya. Misalnya, Map node mengirim iklan dengan *ad_id % 2 = 0* ke node 1, dan sisanya ke node 2, seperti ditunjukkan Gambar 6.

![Map operation: Data Input → Map → Aggregate Node 1 (ad_id %2 = 0) atau Aggregate Node 2 (ad_id %2 = 1).](/system-design/assets/22/fig-06.svg)

*Gambar 6 Operasi Map*

Mungkin Anda bertanya mengapa Map node dibutuhkan. Opsi alternatif adalah menyiapkan partition atau tag Kafka dan membiarkan node agregasi berlangganan Kafka langsung. Ini bisa bekerja, tetapi data input mungkin perlu dibersihkan atau dinormalisasi, dan operasi itu bisa dilakukan Map node. Alasan lain: kita mungkin tidak mengendalikan bagaimana data diproduksi sehingga event dengan *ad_id* yang sama bisa mendarat di partition Kafka berbeda.

**Aggregate node**

Aggregate node menghitung event klik iklan berdasarkan *ad_id* di memori tiap menit. Dalam paradigma MapReduce, Aggregate node adalah bagian dari Reduce. Jadi proses map-aggregate-reduce sebenarnya berarti map-reduce-reduce.

**Reduce node**

Reduce node mereduksi hasil agregasi dari semua node "Aggregate" menjadi hasil akhir. Misalnya, seperti ditunjukkan Gambar 7, ada tiga node agregasi dan masing-masing berisi top 3 iklan paling banyak diklik di node itu. Reduce node mereduksi total iklan paling banyak diklik menjadi 3.

![Reduce node: tiga aggregate (ad1:12, ad3:5, ad2:3; ad7:9, ad10:4, ad8:3; ad13:8, ad11:4, ad15:3) → Reduce → Output "Top 3 most clicked ads ... are ad1, ad7 and ad13".](/system-design/assets/22/fig-07.svg)

*Gambar 7 Reduce node*

Model DAG merepresentasikan paradigma MapReduce yang terkenal. Ia dirancang mengambil big data dan memakai komputasi terdistribusi paralel untuk mengubahnya menjadi data kecil atau berukuran biasa.

Pada model DAG, data perantara bisa disimpan di memori dan node berbeda berkomunikasi lewat TCP (node di proses berbeda) atau shared memory (node di thread berbeda).

#### Kasus penggunaan utama

Sekarang kita paham cara kerja MapReduce pada tingkat tinggi, mari lihat bagaimana ia dipakai mendukung kasus penggunaan utama:

- Mengagregasi jumlah klik *ad_id* dalam *M* menit terakhir.

- Mengembalikan top *N* *ad_id* paling banyak diklik dalam *M* menit terakhir.

- Filtering data.

##### Kasus penggunaan 1: mengagregasi jumlah klik

Seperti ditunjukkan Gambar 8, event input dipartisi berdasarkan ad_id (ad_id % 3) di Map node, lalu diagregasi Aggregate node.

![Event stream "All Events" → Map memisah berdasarkan ad_id → Aggregate menghitung → Output "ad3 clicked 4 times in past 1 minute", dst.](/system-design/assets/22/fig-08.svg)

*Gambar 8 Mengagregasi jumlah klik*

##### Kasus penggunaan 2: mengembalikan top *N* iklan paling banyak diklik

Gambar 9 menunjukkan desain sederhana untuk mendapat top 3 iklan paling banyak diklik, yang bisa diperluas ke top *N*. Event input dipetakan berdasarkan ad_id dan tiap Aggregate node memelihara struktur data heap untuk mendapat top 3 iklan di node itu secara efisien. Di langkah terakhir, Reduce node mereduksi 9 iklan (top 3 dari tiap aggregate node) menjadi top 3 iklan paling banyak diklik setiap menit.

![Top 3 most clicked ads: All Events → tiga Map (event terbagi per ad) → tiga Aggregate (ad3:12, ad6:5, ...) → Reduce → "Top 3 most clicked ads".](/system-design/assets/22/fig-09.svg)

*Gambar 9 Mengembalikan top N iklan paling banyak diklik*

##### Kasus penggunaan 3: filtering data

Untuk mendukung filtering seperti "tampilkan jumlah klik teragregasi untuk ad001 hanya di USA", kita bisa mendefinisikan kriteria filter lebih dulu dan mengagregasi berdasarkan kriteria itu. Misalnya, hasil agregasi untuk ad001 dan ad002 tampak seperti ini:

| **ad_id** | **click_minute** | **country** | **count** |
|---|---|---|---|
| ad001 | 202101010001 | USA | 100 |
| ad001 | 202101010001 | GPB | 200 |
| ad001 | 202101010001 | others | 3000 |
| ad002 | 202101010001 | USA | 10 |
| ad002 | 202101010001 | GPB | 25 |
| ad002 | 202101010001 | others | 12 |

Tabel 16 Hasil agregasi (filter berdasarkan country)

Teknik ini disebut star schema [11], yang banyak dipakai di data warehouse. Field filter disebut dimension. Pendekatan ini punya kelebihan:

- Mudah dipahami dan dibangun.

- Layanan agregasi yang ada bisa dipakai ulang untuk membuat lebih banyak dimension di star schema. Tidak perlu komponen tambahan.

- Akses data berdasarkan kriteria filter cepat karena hasilnya sudah dihitung lebih dulu.

Keterbatasannya, pendekatan ini menciptakan jauh lebih banyak bucket dan record, terutama jika kriteria filter banyak.

## Langkah 3 - Pendalaman desain

Di bagian ini, kita mendalami:

- Streaming vs batching

- Waktu dan jendela agregasi

- Jaminan pengiriman

- Penskalaan sistem

- Monitoring dan kebenaran data

- Diagram desain final

- Fault tolerance

### Streaming vs batching

Arsitektur tingkat tinggi di Gambar 3 adalah salah satu tipe sistem stream processing. Tabel 17 membandingkan tiga tipe sistem [12]:

| | **Services (sistem online)** | **Batch system (sistem offline)** | **Streaming system (sistem near real-time)** |
|---|---|---|---|
| **Responsiveness** | Merespons klien dengan cepat | Tidak perlu merespons klien | Tidak perlu merespons klien |
| **Input** | Request pengguna | Input bounded berukuran terbatas. Data sangat besar | Input tanpa batas (stream tak hingga) |
| **Output** | Respons ke klien | Materialized view, metrik teragregasi, dsb. | Materialized view, metrik teragregasi, dsb. |
| **Pengukuran performa** | Availability, latency | Throughput | Throughput, latency |
| **Contoh** | Belanja online | MapReduce | Flink [13] |

Tabel 17 Perbandingan tiga tipe sistem

Desain kita memakai stream processing dan batch processing. Stream processing dipakai memproses data saat datang dan menghasilkan hasil teragregasi secara near real-time. Batch processing dipakai untuk backup data historis.

Untuk sistem yang secara bersamaan berisi dua jalur pemrosesan (batch dan streaming), arsitekturnya disebut lambda [14]. Kekurangan arsitektur lambda adalah dua jalur pemrosesan, artinya dua basis kode yang harus dipelihara. Arsitektur kappa [15], yang menggabungkan batch dan streaming dalam satu jalur, menyelesaikan masalah itu. Ide kuncinya: menangani pemrosesan data real-time dan pemrosesan ulang data berkelanjutan dengan satu stream processing engine. Gambar 10 membandingkan arsitektur lambda dan kappa.

![Arsitektur Lambda (ingestion → Batch Layer/Batch Engine dan Streaming Layer/Real-time Engine → Serving Layer → Query; hasil dan raw data) vs Kappa (hanya streaming engine → Serving Layer → Query).](/system-design/assets/22/fig-10.svg)

*Gambar 10 Arsitektur Lambda dan Kappa*

Desain tingkat tinggi kita memakai arsitektur Kappa, di mana pemrosesan ulang data historis juga melewati layanan agregasi real-time. Lihat bagian "Data recalculation" di bawah.

**Data recalculation**

Kadang data teragregasi harus dihitung ulang, juga disebut historical data replay. Misalnya, jika ditemukan bug besar di layanan agregasi, kita perlu menghitung ulang data teragregasi dari data mentah mulai titik bug diperkenalkan. Gambar 11 menunjukkan alur perhitungan ulang data:

1. Recalculation service mengambil data dari raw data storage. Ini batched job.

2. Data yang diambil dikirim ke layanan agregasi khusus agar pemrosesan real-time tidak terdampak replay data historis.

3. Hasil teragregasi dikirim ke message queue kedua, lalu diperbarui di aggregation database.

![Recalculation service: Log Watcher → Message Queue → Data Aggregation Service → Message Queue; Raw data database → Recalculation Service → Data Aggregation Service (recalculation only) → Database Writer; Query Service membaca Aggregation database.](/system-design/assets/22/fig-11.svg)

*Gambar 11 Recalculation service*

Proses perhitungan ulang memakai ulang layanan agregasi tetapi dengan sumber data berbeda (data mentah).

### Waktu

Kita perlu timestamp untuk melakukan agregasi. Timestamp bisa dihasilkan di dua tempat berbeda:

- Event time: saat klik iklan terjadi.

- Processing time: waktu sistem dari server agregasi yang memproses event klik.

Karena penundaan jaringan dan lingkungan asinkron (data melewati message queue), selisih antara event time dan processing time bisa besar. Seperti ditunjukkan Gambar 12, event 1 tiba di layanan agregasi sangat terlambat (5 jam kemudian).

![Perbandingan Event Time dan Processing Time: event 1, 2, 3 pada 30, 60, 90 detik; event 1 baru diproses 5 jam kemudian.](/system-design/assets/22/fig-12.svg)

*Gambar 12 Event terlambat*

Jika memakai event time untuk agregasi, kita harus menangani event yang terlambat. Jika memakai processing time, hasil agregasi mungkin tidak akurat. Tidak ada solusi sempurna, jadi pertimbangkan tradeoff-nya.

| | **Kelebihan** | **Kekurangan** |
|---|---|---|
| Event time | Hasil agregasi lebih akurat karena klien tahu persis kapan iklan diklik | Bergantung timestamp yang dihasilkan di sisi klien. Klien mungkin punya waktu salah, atau timestamp dibuat pengguna jahat |
| Processing time | Timestamp server lebih andal | Timestamp tidak akurat jika event sampai ke sistem jauh lebih lambat |

Tabel 18: Event time vs processing time

Karena akurasi data sangat penting, kami merekomendasikan event time untuk agregasi. Bagaimana menangani event terlambat dengan tepat dalam kasus ini? Teknik bernama "watermark" umum dipakai menangani event yang sedikit terlambat.

Pada Gambar 13, event klik iklan diagregasi dalam tumbling window satu menit (lihat bagian "Aggregation window"). Jika event time dipakai menentukan apakah event masuk jendela, window 1 melewatkan event 2, dan window 3 melewatkan event 5, karena keduanya tiba sedikit setelah akhir jendela agregasinya.

![Gantt chart: Event Time 0-180 detik dengan event 1-5; Processing Time; Window 1 (0-60), Window 2 (60-120), Window 3 (120-180).](/system-design/assets/22/fig-13.svg)

*Gambar 13 Event terlewat dalam jendela agregasi*

Salah satu cara meredakannya adalah memakai "watermark" (persegi panjang diperpanjang di Gambar 14), yang dianggap perpanjangan jendela agregasi. Ini meningkatkan akurasi hasil agregasi. Dengan memperpanjang jendela agregasi 15 detik (bisa disesuaikan), window 1 bisa mencakup event 2, dan window 3 bisa mencakup event 5.

Nilai watermark bergantung kebutuhan bisnis. Watermark panjang bisa menangkap event yang datang sangat terlambat, tetapi menambah latensi sistem. Watermark pendek berarti data kurang akurat tetapi latensi lebih rendah.

![Gantt chart watermark: jendela agregasi diperpanjang 15 detik sehingga event yang terlambat masuk ke jendelanya.](/system-design/assets/22/fig-14.svg)

*Gambar 14 Watermark*

Perhatikan teknik watermark tidak menangani event yang tertunda lama. Bisa diperdebatkan bahwa desain rumit untuk event berprobabilitas rendah tidak sepadan return on investment (ROI)-nya. Ketidakakuratan kecil selalu bisa dikoreksi dengan rekonsiliasi akhir hari (lihat bagian Reconciliation). Satu tradeoff: watermark meningkatkan akurasi data tetapi menambah latensi keseluruhan karena waktu tunggu lebih panjang.

### Jendela agregasi

Menurut buku "Designing data-intensive applications" karya Martin Kleppmann [16], ada empat tipe window function: tumbling (juga disebut fixed) window, hopping window, sliding window, dan session window. Kita bahas tumbling window dan sliding window karena paling relevan dengan sistem kita.

Pada tumbling window (disorot di Gambar 15), waktu dibagi menjadi potongan sepanjangnya sama yang tidak tumpang tindih. Tumbling window cocok untuk mengagregasi event klik iklan tiap menit (kasus penggunaan 1).

![Tumbling window: garis waktu menit 1-5, tiap menit satu kotak "Aggregate click count".](/system-design/assets/22/fig-15.svg)

*Gambar 15 Tumbling window*

Pada sliding window (disorot di Gambar 16), event dikelompokkan dalam jendela yang bergeser sepanjang data stream sesuai interval tertentu. Sliding window bisa tumpang tindih. Ini strategi bagus untuk kasus penggunaan kedua kita: top *N* iklan paling banyak diklik dalam *M* menit terakhir.

![Sliding window: dua kotak "Top ads from last 3 minutes" yang tumpang tindih, mulai menit 1-4 dan 2-5; dijalankan tiap menit.](/system-design/assets/22/fig-16.svg)

*Gambar 16 Sliding window*

### Jaminan pengiriman

Karena hasil agregasi dipakai untuk billing, akurasi dan kelengkapan data sangat penting. Sistem harus bisa menjawab:

- Bagaimana menghindari pemrosesan event duplikat?

- Bagaimana memastikan semua event diproses?

Message queue seperti Kafka biasanya menyediakan tiga semantik pengiriman: at-most once, at-least once, dan exactly once.

**Metode pengiriman mana yang dipilih?**

Dalam sebagian besar keadaan, at-least once sudah cukup jika persentase duplikat kecil bisa diterima.

Namun tidak untuk sistem kita. Selisih beberapa persen pada data point bisa berujung selisih jutaan dolar. Karena itu, kami merekomendasikan exactly-once delivery. Jika tertarik mempelajari sistem agregasi iklan nyata, lihat cara Yelp mengimplementasikannya [17].

### Deduplikasi data

Salah satu masalah kualitas data paling umum adalah data duplikat. Data duplikat bisa berasal dari berbagai sumber; di bagian ini kita bahas dua sumber umum.

- Sisi klien. Misalnya klien mengirim ulang event yang sama beberapa kali. Event duplikat yang dikirim dengan niat jahat paling baik ditangani komponen ad fraud/risk control. Jika tertarik, rujuk bahan referensi [18].

- Server outage. Jika node layanan agregasi down di tengah agregasi dan layanan upstream belum menerima acknowledgment, event yang sama mungkin dikirim dan diagregasi lagi. Mari periksa lebih dekat.

Gambar 17 menunjukkan bagaimana outage node agregasi (Aggregator) menimbulkan data duplikat. Aggregator mengelola status konsumsi data dengan menyimpan offset di Kafka upstream.

![Sequence diagram data duplikat: Upstream → Aggregator (1 poll events, 2 consume), (3 aggregate events), (4 send aggregated), (5 ack back), (6 ack upstream).](/system-design/assets/22/fig-17.svg)

*Gambar 17 Data duplikat*

Jika langkah 6 gagal, mungkin karena Aggregator outage, event 100–110 sudah dikirim ke downstream, tetapi offset baru 110 tidak dipersistenkan di Kafka upstream. Akibatnya Aggregator baru akan mengonsumsi lagi dari offset 100 meskipun event itu sudah diproses, menghasilkan data duplikat.

Solusi paling lugas (Gambar 18) adalah memakai penyimpanan file eksternal seperti HDFS atau S3 untuk mencatat offset. Namun solusi ini juga punya masalah.

![Record the offset: Aggregator (3.1 verify offset, 3.2 save offset) ke HDFS/S3; alur lain sama.](/system-design/assets/22/fig-18.svg)

*Gambar 18 Mencatat offset*

Pada langkah 3, aggregator memproses event 100–110 hanya jika offset terakhir yang tersimpan di storage eksternal adalah 100. Jika offset yang tersimpan 110, aggregator mengabaikan event sebelum 110.

Tetapi desain ini punya masalah besar: offset disimpan ke HDFS/S3 (langkah 3.2) sebelum hasil agregasi dikirim ke downstream. Jika langkah 4 gagal karena Aggregator outage, event 100–110 tidak akan pernah diproses node aggregator baru, karena offset yang tersimpan di storage eksternal 110.

Untuk menghindari kehilangan data, offset harus disimpan setelah menerima acknowledgment dari downstream. Desain terbarunya ditunjukkan Gambar 19.

![Save offset after ack: (3.1 verify offset), (3 aggregate), (4 send result, 5 ack back), (5.1 save offset) ke HDFS/S3.](/system-design/assets/22/fig-19.svg)

*Gambar 19 Menyimpan offset setelah menerima ack*

Dalam desain ini, jika Aggregator down sebelum langkah 5.1, event 100–110 dikirim ke downstream lagi. Untuk mencapai pemrosesan "exactly-once", operasi langkah 4–6 harus berada dalam satu distributed transaction. Distributed transaction adalah transaksi yang bekerja di beberapa node. Jika salah satu operasi gagal, seluruh transaksi di-rollback.

![Distributed transaction: Aggregator mengirim hasil ke downstream dan menyimpan offset ke HDFS/S3 dalam satu transaksi](/system-design/assets/22/fig-20.svg)

*Gambar 20 Distributed transaction*

Seperti terlihat, deduplikasi data di sistem skala besar tidak mudah. Cara mencapai exactly-once processing adalah topik lanjutan. Jika tertarik detailnya, rujuk bahan referensi [19].

### Penskalaan sistem

Dari estimasi back-of-the-envelope, bisnis tumbuh 30% per tahun, artinya traffic berlipat dua tiap 3 tahun. Bagaimana menangani pertumbuhan ini?

Sistem kita terdiri dari tiga komponen independen: message queue, aggregation service, dan database. Karena terpisah, masing-masing bisa diskalakan sendiri.

#### **Penskalaan message queue**

Cara menskalakan message queue sudah dibahas luas di bab "Distributed Message Queue", jadi kita singgung beberapa poin saja.

**Producer**. Jumlah instance producer tidak dibatasi, jadi skalabilitas producer mudah dicapai.

**Consumer**. Di dalam consumer group, mekanisme rebalancing membantu menskalakan consumer dengan menambah atau menghapus node. Seperti ditunjukkan Gambar 21, dengan menambah dua consumer, tiap consumer hanya memproses event dari satu partition.

![Rebalance: awalnya Consumer 0 → Partition 0,1 dan Consumer 1 → Partition 2,3; setelah rebalance Consumer 0–3 masing-masing menangani satu partition.](/system-design/assets/22/fig-21.svg)

*Gambar 21 Menambah consumer*

Saat ada ratusan consumer Kafka, rebalance bisa cukup lambat, beberapa menit bahkan lebih. Karena itu, jika perlu menambah consumer, lakukan pada jam sepi untuk meminimalkan dampaknya.

**Broker**

- **Hashing key**

   > Pakai *ad_id* sebagai hashing key partition Kafka agar event dari *ad_id* yang sama tersimpan di partition yang sama. Dengan begitu, layanan agregasi bisa berlangganan semua event *ad_id* yang sama dari satu partition.

- **Jumlah partition**

   > Jika jumlah partition berubah, event *ad_id* yang sama bisa dipetakan ke partition berbeda. Karena itu, alokasikan cukup banyak partition di awal untuk menghindari penambahan partition dinamis di produksi.

- **Sharding fisik topic**

   > Satu topic biasanya tidak cukup. Data bisa dipisah berdasarkan geografi (topic_north_america, topic_europe, topic_asia, dan sebagainya) atau tipe bisnis (topic_web_ads, topic_mobile_ads, dan sebagainya).

   - Kelebihan: memotong data ke topic berbeda bisa meningkatkan throughput. Dengan consumer lebih sedikit per topic, waktu rebalance consumer group berkurang.

   - Kekurangan: menambah kompleksitas dan biaya pemeliharaan.

#### Penskalaan aggregation service

Di desain tingkat tinggi, layanan agregasi adalah operasi map/reduce. Gambar 22 menunjukkan cara semuanya terhubung.

![MapReduce terdistribusi: tiga Kafka → tiga Aggregation Server; tiap server menjalankan Map, hasil antara didistribusikan ke semua server, lalu tiap server menjalankan Reduce dan menghasilkan output.](/system-design/assets/22/fig-22.svg)

*Gambar 22 Aggregation service*

Aggregation service bisa diskalakan horizontal dengan menambah atau menghapus node. Pertanyaan menarik: bagaimana meningkatkan throughput layanan agregasi? Ada dua opsi.

Opsi 1: Alokasikan event dengan ad_id berbeda ke thread berbeda, seperti ditunjukkan Gambar 23.

![Multi-threading: Aggregation Service Node menerima event ad_id 1–3, lalu thread_id 1 menangani ad_id 1, thread 2 ad_id 2, thread 3 ad_id 3.](/system-design/assets/22/fig-23.svg)

*Gambar 23 Multi-threading*

Opsi 2: Terapkan node layanan agregasi pada resource provider seperti Apache Hadoop YARN [21]. Anggap pendekatan ini memanfaatkan multi-processing.

Opsi 1 lebih mudah diimplementasikan dan tidak bergantung resource provider. Namun di dunia nyata opsi 2 lebih banyak dipakai karena sistem bisa diskalakan dengan menambah resource komputasi.

#### Penskalaan database

Cassandra secara native mendukung penskalaan horizontal, dengan cara yang mirip consistent hashing.

![Ring tanpa virtual node (enam node A–F, satu elemen per node) vs ring dengan virtual node (enam node, empat elemen per node, A–P).](/system-design/assets/22/fig-24.png)

*Gambar 24 Virtual nodes [22]*

Data didistribusikan merata ke tiap node dengan replication factor yang tepat. Tiap node menyimpan bagian ring-nya sendiri berdasarkan nilai hash dan juga menyimpan salinan dari virtual node lain.

Jika node baru ditambahkan ke klaster, virtual node secara otomatis di-rebalance di semua node. Tidak perlu resharding manual. Lihat dokumentasi resmi Cassandra [22] untuk detail.

#### Masalah hotspot

Shard atau layanan yang menerima jauh lebih banyak data daripada yang lain disebut hotspot. Ini terjadi karena perusahaan besar punya budget iklan jutaan dolar dan iklannya lebih sering diklik. Karena event dipartisi berdasarkan *ad_id*, sebagian node layanan agregasi bisa menerima event klik jauh lebih banyak dan berpotensi kelebihan beban.

Masalah ini bisa diredakan dengan mengalokasikan lebih banyak node agregasi untuk memproses iklan populer. Mari lihat contoh pada Gambar 25. Anggap tiap node agregasi hanya bisa menangani 100 event.

1. Karena ada 300 event di node agregasi (melebihi kapasitas), node meminta resource tambahan melalui resource manager.

2. Resource manager mengalokasikan lebih banyak resource (misalnya menambah dua node agregasi) agar node asli tidak kelebihan beban.

3. Node asli membagi event menjadi 3 grup dan tiap node menangani 100 event.

4. Hasilnya ditulis kembali ke node agregasi asli.

![Alokasi node tambahan: Aggregate menerima ad1 300 events → (1) minta resource → (2) resource dialokasikan → (3) pecah 3x100 → tiga Aggregate → (4) Reduce kembali ke Aggregate awal → Aggregated Output.](/system-design/assets/22/fig-25.svg)

*Gambar 25 Mengalokasikan lebih banyak node agregasi*

Ada cara lebih canggih, seperti Global-Local Aggregation atau Split Distinct Aggregation. Untuk informasi lebih lanjut, rujuk [23].

### Fault tolerance

Mari bahas fault tolerance layanan agregasi. Karena agregasi terjadi di memori, saat node agregasi down hasil agregasinya ikut hilang. Hitungan bisa dibangun ulang dengan memutar ulang event dari broker Kafka upstream.

Memutar ulang data dari awal Kafka lambat. Praktik baiknya menyimpan "status sistem" seperti offset upstream ke snapshot dan pulih dari status terakhir yang tersimpan. Dalam desain kita, "status sistem" lebih dari sekadar offset upstream karena kita perlu menyimpan data seperti top *N* iklan paling banyak diklik dalam *M* menit terakhir.

Gambar 26 menunjukkan contoh sederhana isi snapshot.

![Snapshot top 3 dari 5 menit terakhir: ad1 total 12 (1,3,2,3,3), ad3 5, ad2 3, beserta sumbu waktu per menit.](/system-design/assets/22/fig-26.svg)

*Gambar 26 Data dalam snapshot*

Dengan snapshot, proses failover layanan agregasi cukup sederhana. Jika satu node gagal, nyalakan node baru dan pulihkan data dari snapshot terbaru (Gambar 27). Jika ada event baru setelah snapshot terakhir, node agregasi baru menariknya dari broker Kafka untuk diputar ulang.

![Failover: External Nodes → Primary aggregation node (putus, X merah); Primary → Snapshot Storage; New aggregation node memulihkan dari Snapshot Storage, lalu memutar ulang dari External Nodes.](/system-design/assets/22/fig-27.svg)

*Gambar 27 Failover node agregasi*

### Monitoring dan kebenaran data

Seperti disebut, hasil agregasi bisa dipakai RTB dan billing. Monitoring kesehatan sistem dan memastikan kebenaran data sangat kritis.

#### Monitoring berkelanjutan

Beberapa metrik yang mungkin dipantau:

- Latency. Karena latensi bisa muncul di tiap tahap, mencatat timestamp saat event mengalir melalui bagian berbeda sangat berharga. Selisih timestamp itu bisa diekspos sebagai metrik latensi.

- Ukuran message queue. Jika ukuran queue melonjak tiba-tiba, mungkin perlu menambah node agregasi. Karena Kafka adalah message queue yang diimplementasikan sebagai distributed commit log, pantau metrik records-lag.

- Resource sistem di node agregasi: CPU, disk, JVM, dan sebagainya.

#### Rekonsiliasi

Rekonsiliasi berarti membandingkan kumpulan data berbeda untuk memastikan integritas data. Berbeda dari rekonsiliasi di industri perbankan yang bisa membandingkan catatan Anda dengan catatan bank, hasil agregasi klik iklan tidak punya hasil pihak ketiga untuk dibandingkan.

Yang bisa dilakukan: mengurutkan event klik iklan berdasarkan event time di tiap partition pada akhir hari memakai batch job, lalu merekonsiliasinya dengan hasil agregasi real-time. Jika butuh akurasi lebih tinggi, bisa dipakai jendela agregasi lebih kecil, misalnya satu jam. Catatan: apa pun jendela agregasinya, hasil batch job mungkin tidak persis sama dengan hasil real-time karena sebagian event tiba terlambat (lihat bagian Waktu).

Gambar 28 menunjukkan diagram desain final dengan dukungan rekonsiliasi.

![Desain final: Log Watcher → Message Queue → Data Aggregation Service → Message Queue → Database Writer → Aggregation database; Raw data database → Recalculation Service → Data Aggregation Service (recalculation only) → Database Writer; Reconciliation membaca Aggregation database dan Raw data; Query Service (Dashboard) membaca Aggregation database.](/system-design/assets/22/fig-28.svg)

*Gambar 28 Desain final*

### Desain alternatif

Dalam wawancara desain sistem umum, Anda tidak diharapkan mengetahui internal berbagai perangkat lunak khusus di pipeline big data. Menjelaskan alur berpikir dan membahas tradeoff sangat penting, itulah sebabnya kita mengusulkan solusi generik. Opsi lain adalah menyimpan data klik iklan di Hive dengan lapisan ElasticSearch untuk query lebih cepat. Agregasi biasanya dilakukan di database OLAP seperti ClickHouse [24] atau Druid [25]. Gambar 29 menunjukkan arsitekturnya.

![Desain alternatif: Log Watcher → Message Queue → Risk Control Engine → Hive → ElasticSearch (dari Data Scientist Queries) dan ClickHouse → Merchant Facing Analytics.](/system-design/assets/22/fig-29.svg)

*Gambar 29 Desain alternatif*

Untuk detail lebih lanjut, rujuk bahan referensi [26].

## Langkah 4 - Penutup

Di bab ini, kita melewati proses merancang ad click event aggregation system pada skala Facebook atau Google. Kita membahas:

- Model data dan desain API.

- Paradigma MapReduce untuk mengagregasi event klik iklan.

- Penskalaan message queue, layanan agregasi, dan database.

- Meredakan masalah hotspot.

- Monitoring sistem berkelanjutan.

- Rekonsiliasi untuk memastikan kebenaran data.

- Fault tolerance.

Ad click event aggregation system adalah sistem pemrosesan big data tipikal. Akan lebih mudah dipahami dan dirancang jika Anda punya pengetahuan atau pengalaman dengan solusi standar industri seperti Apache Kafka, Apache Flink, atau Apache Spark.

Selamat karena sudah sampai sejauh ini! Tepuk punggung sendiri. Kerja bagus!

## Ringkasan bab

![Mind map Ads Aggregation: Langkah 1 kebutuhan fungsional (agregasi count, top 100, filtering, kebenaran) dan non-fungsional (event terlambat, ketangguhan, latensi menit), estimasi (1 miliar klik, peak 50K QPS, 100 GB penyimpanan/hari); Langkah 2 desain API, model data (mentah dan teragregasi, perbandingan, pemilihan DB), desain tingkat tinggi (pemrosesan asinkron MapReduce, 3 kasus penggunaan); Langkah 3 streaming vs batching, waktu, jendela, jaminan pengiriman, deduplikasi, penskalaan, hotspot, fault tolerance, monitoring, rekonsiliasi, desain final; Langkah 4 penutup dan referensi.](/system-design/assets/22/fig-30.png)

## Bahan referensi

[1] Clickthrough rate (CTR): Definition: [https://support.google.com/google-ads/answer/2615875?hl=en](https://support.google.com/google-ads/answer/2615875?hl=en)

[2] Conversion rate: Definition: [https://support.google.com/google-ads/answer/2684489?hl=en](https://support.google.com/google-ads/answer/2684489?hl=en)

[3] OLAP functions: [https://docs.oracle.com/database/121/OLAXS/olap_functions.htm#OLAXS169](https://docs.oracle.com/database/121/OLAXS/olap_functions.htm#OLAXS169)

[4] Display Advertising with Real-Time Bidding (RTB) and Behavioural Targeting: [https://arxiv.org/pdf/1610.03013.pdf](https://arxiv.org/pdf/1610.03013.pdf)

[5] LanguageManual ORC: [https://cwiki.apache.org/confluence/display/hive/languagemanual+orc](https://cwiki.apache.org/confluence/display/hive/languagemanual+orc)

[6] Parquet: [https://databricks.com/glossary/what-is-parquet](https://databricks.com/glossary/what-is-parquet)

[7] What is avro: [https://www.ibm.com/topics/avro](https://www.ibm.com/topics/avro)

[8] Big Data: [https://www.datakwery.com/techniques/big-data/](https://www.datakwery.com/techniques/big-data/)

[9] DAG model: [https://en.wikipedia.org/wiki/Directed_acyclic_graph](https://en.wikipedia.org/wiki/Directed_acyclic_graph)

[10] Java stream: [https://docs.oracle.com/javase/8/docs/api/java/util/stream/Stream.html](https://docs.oracle.com/javase/8/docs/api/java/util/stream/Stream.html)

[11] Understand star schema and the importance for Power BI: [https://docs.microsoft.com/en-us/power-bi/guidance/star-schema](https://docs.microsoft.com/en-us/power-bi/guidance/star-schema)

[12] Martin Kleppmann, "Designing Data-Intensive Applications", 2017

[13] Apache Flink: [https://flink.apache.org/](https://flink.apache.org/)

[14] Lambda architecture: [https://databricks.com/glossary/lambda-architecture](https://databricks.com/glossary/lambda-architecture)

[15] Kappa architecture: [https://hazelcast.com/glossary/kappa-architecture/](https://hazelcast.com/glossary/kappa-architecture/)

[16] Martin Kleppmann, "Stream Processing, Designing Data-Intensive Applications", 2017

[17] End-to-end Exactly-once Aggregation Over Ad Streams: [https://www.youtube.com/watch?v=hzxytnPcAUM](https://www.youtube.com/watch?v=hzxytnPcAUM)

[18] Ad traffic quality: [https://www.google.com/ads/adtrafficquality](https://www.google.com/ads/adtrafficquality/)

[19] An Overview of End-to-End Exactly-Once Processing in Apache Flink: [https://flink.apache.org/features/2018/03/01/end-to-end-exactly-once-apache-flink.html](https://flink.apache.org/features/2018/03/01/end-to-end-exactly-once-apache-flink.html)

[20] Understanding MapReduce in Hadoop: [https://www.section.io/engineering-education/understanding-map-reduce-in-hadoop/](https://www.section.io/engineering-education/understanding-map-reduce-in-hadoop/)

[21] Flink on Apache Yarn: [https://ci.apache.org/projects/flink/flink-docs-release-1.13/docs/deployment/resource-providers/yarn/](https://ci.apache.org/projects/flink/flink-docs-release-1.13/docs/deployment/resource-providers/yarn/)

[22] How data is distributed across a cluster (using virtual nodes): [https://docs.datastax.com/en/cassandra-oss/3.0/cassandra/architecture/archDataDistributeDistribute.html](https://docs.datastax.com/en/cassandra-oss/3.0/cassandra/architecture/archDataDistributeDistribute.html)

[23] Flink performance tuning: [https://nightlies.apache.org/flink/flink-docs-master/docs/dev/table/tuning/](https://nightlies.apache.org/flink/flink-docs-master/docs/dev/table/tuning/)

[24] ClickHouse: [https://clickhouse.com/](https://clickhouse.com/)

[25] Druid: [https://druid.apache.org/](https://druid.apache.org/)

[26] Real-Time Exactly-Once Ad Event Processing with Apache Flink, Kafka, and Pinot: [https://eng.uber.com/real-time-exactly-once-ad-event-processing/](https://eng.uber.com/real-time-exactly-once-ad-event-processing)
