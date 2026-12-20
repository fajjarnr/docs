# Metrics Monitoring and Alerting System

Di bab ini, kita menjelajahi desain metrics monitoring and alerting system yang scalable. Sistem monitoring dan alerting yang dirancang baik berperan penting memberi visibilitas jelas atas kesehatan infrastruktur untuk memastikan ketersediaan dan keandalan tinggi.

Gambar 1 menunjukkan beberapa layanan metrics monitoring dan alerting paling populer di pasaran. Di bab ini, kita merancang layanan serupa yang bisa dipakai internal perusahaan besar.

![Kumpulan logo alat monitoring dan visualisasi: Datadog, InfluxDB, New Relic, Nagios, Prometheus, Munin, Grafana, Graphite.](/system-design/assets/21/fig-01.webp)

*Gambar 1 Layanan metrics monitoring dan alerting populer*

## Langkah 1 - Pahami masalah dan tetapkan cakupan desain

Metrics monitoring and alerting system bisa berarti banyak hal bagi perusahaan berbeda, jadi penting menetapkan kebutuhan yang tepat lebih dulu bersama pewawancara. Misalnya, Anda tidak ingin merancang sistem yang berfokus pada log seperti error log atau access log web server jika pewawancara hanya membayangkan infrastructure metrics.

Mari pahami dulu masalahnya sepenuhnya dan tetapkan cakupan desain sebelum masuk ke detail.

**Kandidat**: Untuk siapa sistem ini dibangun? Sistem internal untuk perusahaan besar seperti Facebook atau Google, atau layanan SaaS seperti Datadog [1], Splunk [2], dan sebagainya?
**Pewawancara**: Pertanyaan bagus. Kita membangunnya untuk penggunaan internal saja.

**Kandidat**: Metrik apa yang ingin dikumpulkan?
**Pewawancara**: Kita ingin mengumpulkan metrik sistem operasional. Bisa berupa data penggunaan tingkat rendah dari sistem operasi, seperti CPU load, penggunaan memori, dan pemakaian ruang disk. Bisa juga konsep tingkat tinggi seperti request per detik sebuah layanan atau jumlah server yang berjalan di satu web pool. Business metrics tidak termasuk cakupan desain ini.

**Kandidat**: Berapa skala infrastruktur yang dimonitor sistem ini?
**Pewawancara**: 100 juta daily active user, 1.000 server pool, dan 100 mesin per pool.

**Kandidat**: Berapa lama data disimpan?
**Pewawancara**: Anggap retensi 1 tahun.

**Kandidat**: Bolehkah resolusi data metrik dikurangi untuk penyimpanan jangka panjang?
**Pewawancara**: Pertanyaan bagus. Kami ingin data yang baru diterima disimpan 7 hari. Setelah 7 hari, boleh di-roll up ke resolusi 1 menit selama 30 hari. Setelah 30 hari, boleh di-roll up lagi ke resolusi 1 jam.

**Kandidat**: Kanal alert apa yang didukung?
**Pewawancara**: Email, telepon, PagerDuty, atau webhook (endpoint HTTP).

**Kandidat**: Apakah perlu mengumpulkan log, seperti error log atau access log?
**Pewawancara**: Tidak.

**Kandidat**: Apakah perlu mendukung tracing sistem terdistribusi?
**Pewawancara**: Tidak.

### Kebutuhan tingkat tinggi dan asumsi

Sekarang Anda sudah selesai menggali kebutuhan dari pewawancara dan punya cakupan desain yang jelas. Kebutuhannya:

- Infrastruktur yang dimonitor berskala besar.

   - 100 juta daily active user

   - Anggap ada 1.000 server pool, 100 mesin per pool, 100 metrik per mesin => ~10 juta metrik

   - Retensi data 1 tahun

   - Kebijakan retensi data: bentuk mentah 7 hari, resolusi 1 menit 30 hari, resolusi 1 jam 1 tahun.

- Berbagai metrik bisa dipantau, misalnya:

   - Penggunaan CPU

   - Jumlah request

   - Penggunaan memori

   - Jumlah pesan di message queue

### Kebutuhan non-fungsional

- Scalability. Sistem harus scalable untuk mengakomodasi pertumbuhan volume metrik dan alert.

- Latensi rendah. Sistem harus punya latensi query rendah untuk dashboard dan alert.

- Reliability. Sistem harus sangat andal untuk menghindari terlewatnya alert kritis.

- Flexibility. Teknologi terus berubah, jadi pipeline harus cukup fleksibel untuk mudah mengintegrasikan teknologi baru di masa depan.

Kebutuhan mana yang di luar cakupan?

- Log monitoring. Stack Elasticsearch, Logstash, Kibana (ELK) sangat populer untuk mengumpulkan dan memantau log [3].

- Distributed system tracing [4] [5]. Distributed tracing merujuk solusi tracing yang melacak request layanan saat mengalir melalui sistem terdistribusi. Ia mengumpulkan data saat request berpindah dari satu layanan ke layanan lain.

## Langkah 2 - Usulkan desain tingkat tinggi dan dapatkan persetujuan

Di bagian ini, kita bahas dasar membangun sistem, model data, dan desain tingkat tinggi.

### Dasar-dasar

Metrics monitoring and alerting system umumnya berisi lima komponen, seperti diilustrasikan Gambar 2.

![Lima komponen: Data collection, Data transmission, Data storage, Alerting, Visualization.](/system-design/assets/21/fig-02.webp)

*Gambar 2 Lima komponen sistem*

- Data collection: mengumpulkan data metrik dari berbagai sumber.

- Data transmission: mentransfer data dari sumber ke sistem monitoring.

- Data storage: mengorganisasi dan menyimpan data masuk.

- Alerting: menganalisis data masuk, mendeteksi anomali, dan menghasilkan alert. Sistem harus bisa mengirim alert ke berbagai kanal komunikasi.

- Visualization: menyajikan data dalam grafik, chart, dan sebagainya. Engineer lebih baik mengenali pola, tren, atau masalah saat data disajikan visual, jadi fitur visualisasi dibutuhkan.

### Model data

Data metrik biasanya dicatat sebagai time series yang berisi sekumpulan nilai beserta timestamp terkait. Series itu sendiri diidentifikasi unik oleh namanya, dan opsional oleh sekumpulan label.

Mari lihat dua contoh.

Contoh 1: Berapa CPU load di instance server produksi i631 pada 20:00?

![Grafik garis CPU load terhadap waktu (18:00–00:30), sumbu Y persen; kotak "avg of cpu.load.i631" dan titik 0.29 di sekitar 20:00.](/system-design/assets/21/fig-03.svg)

*Gambar 3 CPU load*

Data point yang disorot di Gambar 3 bisa direpresentasikan Tabel 1.

| **metric_name** | cpu.load |
|---|---|
| **labels** | host:i631,env:prod |
| **timestamp** | 1613707265 |
| **value** | 0.29 |

Tabel 1 Data point direpresentasikan tabel

Pada contoh ini, time series direpresentasikan oleh nama metrik, label (host:i631,env:prod), dan satu nilai titik pada waktu tertentu.

Contoh 2: Berapa rata-rata CPU load di semua web server di region us-west selama 10 menit terakhir? Secara konsep, kita menarik sesuatu seperti ini dari storage, di mana nama metriknya "CPU.load" dan label region-nya "us-west":

```
CPU.load host=webserver01,region=us-west 1613707265 50
CPU.load host=webserver01,region=us-west 1613707265 62
CPU.load host=webserver02,region=us-west 1613707265 43
CPU.load host=webserver02,region=us-west 1613707265 53
...
CPU.load host=webserver01,region=us-west 1613707265 76
CPU.load host=webserver01,region=us-west 1613707265 83
```

Rata-rata CPU load bisa dihitung dengan merata-ratakan nilai di akhir tiap baris. Format baris pada contoh di atas disebut line protocol. Ini format input umum banyak perangkat lunak monitoring di pasaran. Prometheus [6] dan OpenTSDB [7] adalah dua contohnya.

Tiap time series terdiri dari [8]:

| Nama | Tipe |
|---|---|
| Nama metrik | String |
| Sekumpulan tag/label | Daftar pasangan <key:value> |
| Array nilai beserta timestamp-nya | Array pasangan <value, timestamp> |

Tabel 2 Time series

#### Pola akses data

![Grafik time series error count: sumbu X waktu t1–t9, sumbu Y nama/label series; titik-titik biru tersebar, area coklat menyorot rentang t4–t7; panah dari label http_error_count{...}.](/system-design/assets/21/fig-04.svg)

*Gambar 4 Pola akses data*

Pada Gambar 4, tiap label di sumbu y merepresentasikan time series (diidentifikasi unik oleh nama dan label), sedangkan sumbu x merepresentasikan waktu.

Beban tulis berat. Seperti terlihat, banyak data point time series bisa ditulis setiap saat. Seperti disebut di bagian "Kebutuhan tingkat tinggi", sekitar 10 juta metrik operasional ditulis per hari, dan banyak metrik dikumpulkan berfrekuensi tinggi, jadi traffic jelas write-heavy.

Pada saat yang sama, beban baca bersifat spiky. Layanan visualisasi dan alerting sama-sama mengirim query ke database, dan tergantung pola akses grafik serta alert, volume baca bisa meledak sesekali.

Dengan kata lain, sistem terus-menerus menanggung beban tulis berat, sementara beban baca bersifat spiky.

#### Sistem penyimpanan data

Sistem penyimpanan data adalah jantung desain. Tidak disarankan membangun sendiri sistem penyimpanannya atau memakai sistem penyimpanan general-purpose (misalnya MySQL) untuk pekerjaan ini.

Database general-purpose secara teori bisa mendukung data time series, tetapi butuh tuning tingkat ahli agar bekerja pada skala kita. Khususnya, database relasional tidak dioptimalkan untuk operasi yang umum dilakukan terhadap data time series. Misalnya, menghitung moving average dalam jendela waktu bergulir butuh SQL rumit yang sulit dibaca (ada contohnya di pendalaman desain). Selain itu, untuk mendukung tagging/labeling data, kita perlu menambah index untuk tiap tag. Lebih jauh, database relasional general-purpose tidak berperforma baik di bawah beban tulis berat terus-menerus. Pada skala kita, kita perlu mengeluarkan usaha besar untuk tuning database, dan bahkan begitu pun mungkin tidak berperforma baik.

Bagaimana dengan NoSQL? Secara teori, beberapa database NoSQL di pasaran bisa menangani data time series secara efektif. Misalnya, Cassandra dan Bigtable [9] bisa dipakai untuk data time series. Namun, ini butuh pengetahuan mendalam tentang internal tiap NoSQL untuk menyusun skema yang scalable agar efektif menyimpan dan meng-query data time series. Dengan tersedianya time-series database berskala industri, memakai NoSQL general-purpose tidak menarik.

Ada banyak sistem penyimpanan yang dioptimalkan untuk data time series. Optimasinya memungkinkan kita memakai jauh lebih sedikit server untuk volume data yang sama. Banyak database ini juga punya antarmuka query khusus yang dirancang untuk analisis data time series dan jauh lebih mudah dipakai daripada SQL. Sebagian bahkan menyediakan fitur mengelola retensi dan agregasi data. Berikut beberapa contoh time-series database.

OpenTSDB adalah time-series database terdistribusi, tetapi karena berbasis Hadoop dan HBase, menjalankan klaster Hadoop/HBase menambah kompleksitas. Twitter memakai MetricsDB [10], dan Amazon menawarkan Timestream sebagai time-series database [11]. Menurut DB-engines [12], dua time-series database paling populer adalah InfluxDB [13] dan Prometheus, yang dirancang menyimpan data time series bervolume besar dan cepat melakukan analisis real-time. Keduanya terutama bergantung pada in-memory cache dan penyimpanan on-disk. Keduanya menangani durabilitas dan performa cukup baik. Seperti ditunjukkan Gambar 5, InfluxDB dengan 8 core dan RAM 32GB bisa menangani lebih dari 250.000 tulis per detik.

![Tabel tier resource: vCPU/CPU (2–4, 4–6, 8+), RAM (2–4 GB, 8–32 GB, 32+ GB), IOPS (500, 500–1000, 1000+), Writes per second (<5.000, <250.000, >250.000), Queries per second (<5, <25, >25), Unique series.](/system-design/assets/21/fig-05.png)

*Gambar 5 Benchmark InfluxDB*

Karena time-series database adalah database khusus, Anda tidak diharapkan memahami internalnya dalam wawancara kecuali Anda menyebutnya eksplisit di resume. Untuk tujuan wawancara, penting memahami bahwa data metrik bersifat time series dan kita bisa memilih time-series database seperti InfluxDB untuk menyimpannya.

Fitur lain dari time-series database yang kuat adalah agregasi dan analisis efisien atas data time series berjumlah besar berdasarkan label, yang di sebagian database disebut tag. Misalnya, InfluxDB membangun index pada label untuk memudahkan pencarian cepat time series berdasarkan label [13]. Ia menyediakan panduan best practice jelas tentang cara memakai label tanpa membebani database. Kuncinya adalah memastikan tiap label berkardinalitas rendah (punya himpunan nilai yang mungkin kecil). Fitur ini kritis untuk visualisasi, dan akan butuh banyak usaha membangunnya dengan database general-purpose.

### Desain tingkat tinggi

Diagram desain tingkat tingginya ditunjukkan Gambar 6.

![Arsitektur: Metrics Source → Metrics Collector → Time series DB; Query Service membaca Time series DB untuk Alerting System dan Visualization System; Alerting mengirim ke Email, Text Message, PageDuty, HTTPS Endpoints.](/system-design/assets/21/fig-06.svg)

*Gambar 6 Desain tingkat tinggi*

- **Metrics source.** Bisa berupa application server, database SQL, message queue, dan sebagainya.

- **Metrics collector.** Mengumpulkan data metrik dan menulisnya ke time-series database.

- **Time-series database.** Menyimpan data metrik sebagai time series. Biasanya menyediakan antarmuka query khusus untuk menganalisis dan merangkum data time series berjumlah besar. Ia memelihara index pada label agar pencarian data time series berdasarkan label cepat.

- **Query service.** Memudahkan query dan pengambilan data dari time-series database. Ini seharusnya wrapper yang sangat tipis jika kita memilih time-series database yang baik. Bisa juga sepenuhnya digantikan antarmuka query milik time-series database.

- **Alerting system.** Mengirim notifikasi alert ke berbagai tujuan.

- **Visualization system.** Menampilkan metrik dalam berbagai bentuk grafik/chart.

## Langkah 3 - Pendalaman desain

Dalam wawancara desain sistem, kandidat diharapkan mendalami beberapa komponen atau alur kunci. Di bagian ini kita periksa topik berikut secara rinci:

- Metrics collection

- Penskalaan pipeline transmisi metrik

- Query service

- Lapisan penyimpanan

- Alerting system

- Visualization system

### Metrics collection

Untuk pengumpulan metrik seperti counter atau CPU usage, kehilangan data sesekali bukan akhir dunia. Bisa diterima jika klien fire-and-forget. Mari lihat alur pengumpulan metrik. Bagian sistem ini ada di kotak putus-putus (Gambar 7).

![Alur pengumpulan metrik: Metrics Source → Metrics Collector → Time series DB (disorot dalam kotak putus-putus).](/system-design/assets/21/fig-07.svg)

*Gambar 7 Alur pengumpulan metrik*

#### Model pull vs push

Ada dua cara mengumpulkan data metrik: pull atau push. Debat rutin soal mana yang lebih baik tidak punya jawaban jelas. Mari periksa lebih dekat.

##### Model pull

Gambar 8 menunjukkan pengumpulan data dengan model pull lewat HTTP. Kita punya metrics collector khusus yang secara berkala menarik nilai metrik dari aplikasi yang berjalan.

![Model pull: Metrics Source (Web Servers, DB Clusters, Queue Clusters, Cache Clusters) → Pull metrics → Metrics Collector; Service Discovery (etcd, Zookeeper) di atasnya.](/system-design/assets/21/fig-08.svg)

*Gambar 8 Model pull*

Pada pendekatan ini, metrics collector perlu tahu daftar lengkap endpoint layanan untuk ditarik datanya. Pendekatan naif adalah memakai file berisi info DNS/IP tiap endpoint layanan di server metrics collector. Idenya sederhana, tetapi sulit dipelihara di lingkungan berskala besar di mana server sering ditambah atau dihapus, dan kita ingin memastikan collector tidak melewatkan metrik dari server baru mana pun. Kabar baiknya, ada solusi andal, scalable, dan mudah dipelihara lewat Service Discovery, yang disediakan etcd [14], Zookeeper [15], dan sebagainya; layanan mendaftarkan ketersediaannya dan metrics collector bisa dinotifikasi komponen Service Discovery kapan pun ada perubahan.

Service discovery berisi aturan konfigurasi kapan dan di mana metrik dikumpulkan, seperti ditunjukkan Gambar 9.

![Service Discovery berisi etcd dan Zookeeper; di kanan tiga catatan instance terdaftar dengan metadata region (us-west, us-south, us-east), type (mysql), host (10.10.11.1).](/system-design/assets/21/fig-09.svg)

*Gambar 9 Service discovery*

Gambar 10 menjelaskan model pull secara rinci.

![Detail pull: Metrics Collector (1) Discover Targets dari Service Discovery (etcd, Zookeeper); (2) HTTP Requests ke Web Servers (/metrics endpoint).](/system-design/assets/21/fig-10.svg)

*Gambar 10 Model pull secara rinci*

1. Metrics collector mengambil metadata konfigurasi endpoint layanan dari Service Discovery. Metadata mencakup interval pull, alamat IP, parameter timeout dan retry, dan sebagainya.

2. Metrics collector menarik data metrik lewat endpoint HTTP yang telah ditentukan (misalnya /metrics). Untuk mengekspos endpoint, library klien biasanya perlu ditambahkan ke layanan. Pada Gambar 10, layanannya adalah Web Servers.

3. Opsional, metrics collector mendaftarkan notifikasi perubahan event ke Service Discovery agar menerima pembaruan saat endpoint layanan berubah. Alternatifnya, collector bisa melakukan polling perubahan endpoint secara berkala.

Pada skala kita, satu metrics collector tidak akan mampu menangani ribuan server. Kita harus memakai kumpulan metrics collector. Masalah umum saat ada banyak collector adalah beberapa instance mungkin mencoba menarik data dari sumber yang sama dan menghasilkan data duplikat. Harus ada skema koordinasi di antara instance untuk menghindarinya.

Salah satu pendekatan potensial adalah menetapkan tiap collector ke rentang di consistent hash ring, lalu memetakan tiap server yang dimonitor berdasarkan nama uniknya di hash ring. Ini memastikan satu server sumber metrik hanya ditangani satu collector. Mari lihat contohnya.

Seperti ditunjukkan Gambar 11, ada empat collector dan enam server sumber metrik. Tiap collector bertanggung jawab mengumpulkan metrik dari set server yang berbeda. Collector 2 bertanggung jawab mengumpulkan metrik dari server 1 dan server 5.

![Hash ring: S1, S5 pada pita bersama, S2, S4, S6 tersebar; daftar S1–S6 di kanan.](/system-design/assets/21/fig-11.webp)

*Gambar 11 Consistent hashing*

##### Model push

Seperti ditunjukkan Gambar 12, pada model push berbagai sumber metrik seperti web server, database server, dan sebagainya langsung mengirim metrik ke metrics collector.

![Model push: Metrics Source (Web Servers, DB Clusters, Queue Clusters, Cache Clusters) → Push metrics → Metrics Collector.](/system-design/assets/21/fig-12.svg)

*Gambar 12 Model push*

Pada model push, collection agent biasanya dipasang di setiap server yang dimonitor. Collection agent adalah perangkat lunak berjalan lama yang mengumpulkan metrik dari layanan di server dan mendorongnya secara berkala ke metrics collector. Agent juga bisa mengagregasi metrik (terutama counter sederhana) secara lokal sebelum mengirimnya.

Agregasi adalah cara efektif mengurangi volume data yang dikirim ke collector. Jika traffic push tinggi dan collector menolak push dengan error, agent bisa menyimpan buffer kecil secara lokal (mungkin di disk) dan mengirimnya lagi nanti. Namun, jika server berada di auto-scaling group yang sering diganti, menyimpan data lokal (bahkan sementara) bisa berujung kehilangan data saat collector tertinggal.

Untuk mencegah collector tertinggal pada model push, collector sebaiknya berada di klaster auto-scaling dengan load balancer di depannya (Gambar 13). Klaster harus naik-turun sesuai beban CPU server collector.

![Push: Web Servers → Collection Agent (Metrics 1–3) → Push Messages → Load Balancer → Metrics Collectors.](/system-design/assets/21/fig-13.svg)

*Gambar 13 Load balancer*

##### Pull atau push?

Jadi mana yang lebih baik untuk kita? Seperti banyak hal dalam hidup, tidak ada jawaban jelas. Kedua sisi punya kasus penggunaan dunia nyata yang luas.

- Contoh arsitektur pull termasuk Prometheus.

- Contoh arsitektur push termasuk Amazon CloudWatch [16] dan Graphite [17].

Mengetahui kelebihan dan kekurangan tiap pendekatan lebih penting daripada memilih pemenang dalam wawancara. Tabel 3 membandingkan pro dan kontra arsitektur push dan pull [18] [19] [20] [21].

| | **Pull** | **Push** |
|---|---|---|
| Easy debugging | Endpoint /metrics di application server untuk pull metrik bisa dipakai melihat metrik kapan saja. Bahkan bisa dilakukan di laptop Anda. **Pull menang**. | Jika metrics collector tidak menerima metrik, masalahnya mungkin karena jaringan. |
| Health check | Jika application server tidak merespons pull, Anda bisa cepat tahu apakah server down. **Pull menang**. | Jika metrics collector tidak menerima metrik, masalahnya mungkin karena jaringan. |
| Short-lived jobs | | Sebagian batch job mungkin berumur pendek dan tidak cukup lama untuk ditarik. **Push menang**. Ini bisa diperbaiki dengan push gateway untuk model pull [22]. |
| Firewall atau jaringan rumit | Server yang menarik metrik mengharuskan semua endpoint metrik bisa dijangkau. Ini berpotensi bermasalah di setup multi data center dan mungkin butuh infrastruktur jaringan lebih rumit. | Jika metrics collector disiapkan dengan load balancer dan auto-scaling group, data bisa diterima dari mana saja. **Push menang.** |
| Performance | Metode pull biasanya memakai TCP. | Metode push biasanya memakai UDP. Artinya push menyediakan transportasi metrik dengan latensi lebih rendah. Bantahannya, usaha membangun koneksi TCP kecil dibandingkan mengirim payload metrik. |
| Data authenticity | Application server sumber metrik didefinisikan lebih dulu di file konfigurasi. Metrik dari server itu dijamin autentik. | Klien apa pun bisa push metrik ke collector. Ini bisa diperbaiki dengan whitelisting server yang metriknya diterima, atau mewajibkan autentikasi. |

Tabel 3 Pull vs push

Seperti disebut di atas, pull vs push adalah topik debat rutin tanpa jawaban jelas. Organisasi besar mungkin perlu mendukung keduanya, terutama dengan populernya serverless [23] saat ini. Mungkin tidak ada cara memasang agent yang mendorong data sejak awal.

### Penskalaan pipeline transmisi metrik

![Pipeline transmisi metrik: Metrics Source → Metrics Collector → Time series DB (kotak putus-putus), dengan Query Service dan seterusnya di kanan.](/system-design/assets/21/fig-14.svg)

*Gambar 14 Pipeline transmisi metrik*

Mari perbesar metrics collector dan time-series database. Baik memakai model push maupun pull, metrics collector adalah klaster server yang menerima data sangat besar. Untuk keduanya, klaster collector disiapkan auto-scaling agar jumlah instance collector cukup menangani permintaan.

Namun, ada risiko kehilangan data jika time-series database tidak tersedia. Untuk meredakannya, kita memperkenalkan komponen queueing seperti ditunjukkan Gambar 15.

![Tambah queue: Metrics Source → Metrics Collector → Kafka → Consumers → Time series DB; Alerting System mengirim alert lewat kanal.](/system-design/assets/21/fig-15.svg)

*Gambar 15 Menambahkan queue*

Pada desain ini, metrics collector mengirim data metrik ke sistem antrean seperti Kafka. Lalu consumer atau layanan stream processing seperti Apache Storm, Flink, dan Spark memproses dan mendorong data ke time-series database. Pendekatan ini punya beberapa keuntungan:

- Kafka dipakai sebagai platform messaging terdistribusi yang sangat andal dan scalable.

- Ini memisahkan layanan pengumpulan dan pemrosesan data.

- Ini mudah mencegah kehilangan data saat database tidak tersedia, dengan menyimpan data di Kafka.

#### Skalabilitas lewat Kafka

Ada beberapa cara memanfaatkan mekanisme partition bawaan Kafka untuk menskalakan sistem:

- Konfigurasikan jumlah partition sesuai kebutuhan throughput.

- Partisi data metrik berdasarkan nama metrik, sehingga consumer bisa mengagregasi data per nama metrik.

![Metrics Collector → Kafka dengan Partition 0 (metric 1), Partition 1 (metric 2), Partition 2 (metric 3), ...](/system-design/assets/21/fig-16.svg)

*Gambar 16 Partition Kafka*

- Partisi lebih lanjut data metrik dengan tag/label.

- Kategorikan dan prioritaskan metrik agar metrik penting diproses lebih dulu.

#### Alternatif Kafka

Mengelola sistem Kafka berskala produksi bukan pekerjaan sepele. Anda mungkin mendapat bantahan dari pewawancara. Ada sistem ingestion monitoring berskala besar yang dipakai tanpa queue perantara. Gorilla [24], time-series database in-memory dari Facebook, adalah contoh utama; ia dirancang tetap tersedia tinggi untuk penulisan bahkan saat kegagalan jaringan parsial. Bisa diperdebatkan desain seperti itu seandal memakai queue perantara seperti Kafka.

### Di mana agregasi bisa dilakukan

Metrik bisa diagregasi di tempat berbeda: di collection agent (sisi klien), di ingestion pipeline (sebelum menulis ke storage), dan di sisi query (setelah menulis ke storage). Mari periksa satu per satu.

**Collection agent**. Agent yang dipasang di klien hanya mendukung logika agregasi sederhana. Misalnya, mengagregasi counter tiap menit sebelum dikirim ke collector.

**Ingestion pipeline**. Untuk mengagregasi data sebelum ditulis ke storage, biasanya dibutuhkan stream processing engine seperti Flink. Volume tulis akan berkurang signifikan karena hanya hasil perhitungan yang ditulis ke database. Namun, menangani event yang datang terlambat bisa menantang, dan kekurangan lainnya kita kehilangan presisi data serta sebagian fleksibilitas karena tidak lagi menyimpan data mentah.

**Query side**. Data mentah bisa diagregasi pada periode waktu tertentu saat query. Pendekatan ini tidak kehilangan data, tetapi kecepatan query bisa lebih lambat karena hasil dihitung saat query terhadap seluruh dataset.

### Query service

Query service terdiri dari klaster query server yang mengakses time-series database dan menangani request dari visualization atau alerting system. Adanya set query server khusus memisahkan time-series database dari klien (visualization dan alerting system). Ini memberi kita fleksibilitas mengganti time-series database atau sistem visualisasi/alerting kapan pun diperlukan.

#### Lapisan cache

Untuk mengurangi beban time-series database dan membuat query service lebih berperforma, server cache ditambahkan untuk menyimpan hasil query, seperti ditunjukkan Gambar 17.

![Cache layer: Query Service ↔ Cache, dan Query Service membaca Time series DB; Alerting dan Visualization memakai Query Service.](/system-design/assets/21/fig-17.svg)

*Gambar 17 Lapisan cache*

#### Argumen menentang query service

Mungkin tidak ada kebutuhan mendesak memperkenalkan abstraksi sendiri (query service) karena sebagian besar sistem visual dan alerting berskala industri punya plugin kuat untuk berinteraksi dengan time-series database populer di pasaran. Dan dengan time-series database yang dipilih baik, tidak perlu menambahkan caching sendiri.

#### Bahasa query time-series database

Sebagian besar sistem monitoring metrik populer seperti Prometheus dan InfluxDB tidak memakai SQL dan punya bahasa query sendiri. Salah satu alasan utamanya sulit membangun query SQL untuk data time series. Misalnya, seperti disebut di sini [25], menghitung exponential moving average mungkin tampak seperti ini di SQL:

```
select id,
       temp,
       avg(temp) over (partition by group_nr order by time_read) as rolling_avg
from (
  select id,
        temp,
        time_read,
        interval_group,
        id - row_number() over (partition by interval_group order by time_read) as group_nr
  from (
    select id,
    time_read,
    "epoch"::timestamp + "900 seconds"::interval * (extract(epoch from time_read)::int4 / 900) as interval_group,
    temp
    from readings
  ) t1
) t2
order by time_read;
```

Sementara di Flux, bahasa yang dioptimalkan untuk analisis time series (dipakai InfluxDB), tampak seperti ini. Seperti terlihat, jauh lebih mudah dipahami.

```
from(db:"telegraf")
  |> range(start:-1h)
  |> filter(fn: (r) => r._measurement == "foo")
  |> exponentialMovingAverage(size:-10s)
```

### Lapisan penyimpanan

Sekarang mari mendalami lapisan penyimpanan.

#### Pilih time-series database dengan cermat

Menurut paper riset yang diterbitkan Facebook [24], setidaknya 85% semua query ke operational data store adalah untuk data yang dikumpulkan 26 jam terakhir. Jika memakai time-series database yang memanfaatkan sifat ini, dampaknya ke performa sistem keseluruhan bisa signifikan. Jika tertarik dengan desain storage engine, rujuk dokumen desain storage engine Influx DB [26].

#### Optimasi ruang

Seperti dijelaskan di kebutuhan tingkat tinggi, jumlah data metrik yang disimpan sangat besar. Berikut beberapa strategi.

##### Encoding dan kompresi data

Encoding dan kompresi data bisa signifikan mengurangi ukuran data. Fitur itu biasanya sudah ada di time-series database yang baik. Berikut contoh sederhana.

![Double-delta Encoding: titik data 1610087371, 1610087381, 1610087391, 1610087400, 1610087411 pada T0, selisihnya 10, 10, 9, 11.](/system-design/assets/21/fig-18.svg)

*Gambar 18 Encoding data*

Seperti terlihat, 1610087371 dan 1610087381 hanya berbeda 10 detik, yang hanya butuh 4 bit, bukan timestamp penuh 32 bit. Jadi alih-alih menyimpan nilai absolut, delta nilai disimpan bersama satu nilai dasar seperti: *1610087371, 10, 10, 9, 11*

##### Downsampling

Downsampling adalah proses mengonversi data resolusi tinggi ke resolusi rendah untuk mengurangi pemakaian disk keseluruhan. Karena retensi data 1 tahun, data lama bisa di-downsample. Misalnya, engineer dan data scientist bisa mendefinisikan aturan untuk metrik berbeda:

- Retensi: 7 hari, tanpa sampling

- Retensi: 30 hari, downsample ke resolusi 1 menit

- Retensi: 1 tahun, downsample ke resolusi 1 jam

Contoh konkret lain: mengagregasi data resolusi 10 detik ke 30 detik.

| **metric** | **timestamp** | **hostname** | **Metric_value** |
|---|---|---|---|
| cpu | 2021-10-24T19:00:00Z | host-a | 10 |
| cpu | 2021-10-24T19:00:10Z | host-a | 16 |
| cpu | 2021-10-24T19:00:20Z | host-a | 20 |
| cpu | 2021-10-24T19:00:30Z | host-a | 30 |
| cpu | 2021-10-24T19:00:40Z | host-a | 20 |
| cpu | 2021-10-24T19:00:50Z | host-a | 30 |

Tabel 4 Data resolusi 10 detik

Rollup dari resolusi 10 detik ke 30 detik.

| **metric** | **timestamp** | **hostname** | **Metric_value (avg)** |
|---|---|---|---|
| cpu | 2021-10-24T19:00:00Z | host-a | 19 |
| cpu | 2021-10-24T19:00:30Z | host-a | 25 |

Tabel 5 Data resolusi 30 detik

##### Cold storage

Cold storage adalah penyimpanan data tidak aktif yang jarang dipakai. Biaya finansial cold storage jauh lebih rendah.

Singkatnya, kita mungkin sebaiknya memakai sistem visualisasi dan alerting pihak ketiga, bukan membangun sendiri.

### Alerting system

Untuk tujuan wawancara, mari lihat alerting system pada Gambar 19.

![Alerting system: (1) Rule config files → Cache; (2) Cache → Alert Manager; (3) Alert Manager → Query Service; (4) Alert store ↔ Alert Manager; (5) Alert Manager → Kafka; (6) Kafka → Alert Consumer; (7) Alert Consumer → Email, Text Message, PagerDuty, HTTPS Endpoints.](/system-design/assets/21/fig-19.svg)

*Gambar 19 Alerting system*

Alur alert bekerja sebagai berikut:

1. Muat file konfigurasi ke server cache. Aturan didefinisikan sebagai file konfigurasi di disk. YAML [27] adalah format umum untuk mendefinisikan aturan. Berikut contoh aturan alert:

```
- name: instance_down
  rules:

  # Alert untuk instance yang tidak bisa dijangkau >5 menit.
  - alert: instance_down
    expr: up == 0
    for: 5m
    labels:
      severity: page
```

2. Alert manager mengambil konfigurasi alert dari cache.

3. Berdasarkan aturan konfigurasi, alert manager memanggil query service pada interval yang telah ditentukan. Jika nilai melanggar ambang, event alert dibuat. Alert manager bertanggung jawab atas:

- Menyaring, menggabungkan, dan mendeduplikasi alert. Contoh penggabungan alert yang terpicu dalam satu instance dalam waktu singkat (instance1) ada di Gambar 20.

![Merge alert: Event 1, 2, 3 masing-masing "Instance 1, disk_usage > 90%" digabung menjadi "1 alert on Instance 1".](/system-design/assets/21/fig-20.svg)

*Gambar 20 Menggabungkan alert*

- Kontrol akses. Untuk menghindari kesalahan manusia dan menjaga keamanan, akses operasi manajemen alert tertentu harus dibatasi ke orang berwenang.

- Retry. Alert manager memeriksa state alert dan memastikan notifikasi terkirim setidaknya sekali.

4. Alert store adalah database key-value seperti Cassandra yang menyimpan state semua alert (inactive, pending, firing, resolved). Ini memastikan notifikasi terkirim setidaknya sekali.

5. Alert yang memenuhi syarat dimasukkan ke Kafka.

6. Alert consumer menarik event alert dari Kafka.

7. Alert consumer memproses event dan mengirim notifikasi ke kanal berbeda seperti email, SMS, PagerDuty, atau endpoint HTTP.

#### Alerting system - build vs buy

Ada banyak alerting system berskala industri yang siap pakai, dan sebagian besar terintegrasi erat dengan time-series database populer. Banyak di antaranya terintegrasi baik dengan kanal notifikasi yang ada, seperti email dan PagerDuty. Di dunia nyata, sulit membenarkan membangun alerting system sendiri. Dalam wawancara, terutama untuk posisi senior, bersiaplah membenarkan keputusan Anda.

### Visualization system

Visualisasi dibangun di atas lapisan data. Metrik bisa ditampilkan di dashboard metrik pada berbagai skala waktu dan alert ditampilkan di dashboard alert. Gambar 21 menunjukkan dashboard yang menampilkan beberapa metrik seperti request server saat ini, utilisasi memori/CPU, page load time, traffic, dan info login [28].

![Dashboard Grafana: panel server requests (time series empat web server), Memory/CPU, client side full page load (bar chart persentil), dan panel lainnya.](/system-design/assets/21/fig-21.webp)

*Gambar 21 UI Grafana*

Sistem visualisasi berkualitas tinggi sulit dibangun. Argumen memakai sistem siap pakai sangat kuat. Misalnya, Grafana bisa jadi sistem yang sangat baik untuk tujuan ini. Ia terintegrasi baik dengan banyak time-series database populer yang bisa Anda beli.

## Langkah 4 - Penutup

Di bab ini, kita menyajikan desain metrics monitoring and alerting system. Pada tingkat tinggi, kita bahas pengumpulan data, time-series database, alert, dan visualisasi. Lalu kita mendalami beberapa teknik/komponen penting:

- Model pull vs push untuk mengumpulkan data metrik.

- Memanfaatkan Kafka untuk menskalakan sistem.

- Memilih time-series database yang tepat.

- Memakai downsampling untuk mengurangi ukuran data.

- Opsi build vs buy untuk sistem alerting dan visualisasi.

Kita melewati beberapa iterasi menyempurnakan desain, dan desain final kita tampak seperti ini:

![Desain final: Metrics Source → Metrics Collector → Kafka → Consumers → Time series DB → Query Service (dengan Cache) → Alerting System/Visualization System; kanal alert: Email, Text Message, PageDuty, HTTPS Endpoints.](/system-design/assets/21/fig-22.svg)

*Gambar 22 Desain final*

Selamat karena sudah sampai sejauh ini! Tepuk punggung sendiri. Kerja bagus!

## Ringkasan bab

![Mind map Metric Monitoring: Langkah 1 kebutuhan fungsional (kumpulkan metrik, alert, visualisasi) dan non-fungsional (skala besar, keandalan, fleksibilitas); Langkah 2 lima komponen (pengumpulan, transmisi, penyimpanan, alert, visualisasi); Langkah 3 desain (model data write-heavy/read-bursty, time-series DB, metrics collection pull vs push, pipeline Kafka, query service cache, storage layer, alerting, visualization); Langkah 4 penutup dan referensi.](/system-design/assets/21/fig-23.webp)

## Bahan referensi

[1] Datadog: [https://www.datadoghq.com/](https://www.datadoghq.com/)

[2] Splunk: [https://www.splunk.com/](https://www.splunk.com/)

[3] Elastic stack: [https://www.elastic.co/elastic-stack](https://www.elastic.co/elastic-stack)

[4] Dapper, a Large-Scale Distributed Systems Tracing Infrastructure: [https://research.google/pubs/pub36356/](https://research.google/pubs/pub36356/)

[5] Distributed Systems Tracing with Zipkin: [https://blog.twitter.com/engineering/en_us/a/2012/distributed-systems-tracing-with-zipkin.html](https://blog.twitter.com/engineering/en_us/a/2012/distributed-systems-tracing-with-zipkin.html)

[6] Prometheus: [https://prometheus.io/docs/introduction/overview/](https://prometheus.io/docs/introduction/overview/)

[7] OpenTSDB - A Distributed, Scalable Monitoring System: [http://opentsdb.net/](http://opentsdb.net/)

[8] Data model: [https://prometheus.io/docs/concepts/data_model/](https://prometheus.io/docs/concepts/data_model/)

[9] Schema design for time-series data | Cloud Bigtable Documentation: [https://cloud.google.com/bigtable/docs/schema-design-time-series](https://cloud.google.com/bigtable/docs/schema-design-time-series)

[10] MetricsDB: TimeSeries Database for storing metrics at Twitter: [https://blog.twitter.com/engineering/en_us/topics/infrastructure/2019/metricsdb.html](https://blog.twitter.com/engineering/en_us/topics/infrastructure/2019/metricsdb.html)

[11] Amazon Timestream: [https://aws.amazon.com/timestream/](https://aws.amazon.com/timestream/)

[12] DB-Engines Ranking of time-series DBMS: [https://db-engines.com/en/ranking/time+series+dbms](https://db-engines.com/en/ranking/time+series+dbms)

[13] InfluxDB: [https://www.influxdata.com/](https://www.influxdata.com/)

[14] etcd: [https://etcd.io](https://etcd.io/)

[15] Service Discovery with Zookeeper: [https://cloud.spring.io/spring-cloud-zookeeper/1.2.x/multi/multi_spring-cloud-zookeeper-discovery.html](https://cloud.spring.io/spring-cloud-zookeeper/1.2.x/multi/multi_spring-cloud-zookeeper-discovery.html)

[16] Amazon CloudWatch: [https://aws.amazon.com/cloudwatch/](https://aws.amazon.com/cloudwatch/)

[17] Graphite: [https://graphiteapp.org/](https://graphiteapp.org/)

[18] Push vs Pull: [http://bit.ly/3aJEPxE](http://bit.ly/3aJEPxE)

[19] Pull doesn't scale - or does it?: [https://prometheus.io/blog/2016/07/23/pull-does-not-scale-or-does-it/](https://prometheus.io/blog/2016/07/23/pull-does-not-scale-or-does-it/)

[20] Monitoring Architecture: [https://developer.lightbend.com/guides/monitoring-at-scale/monitoring-architecture/architecture.html](https://developer.lightbend.com/guides/monitoring-at-scale/monitoring-architecture/architecture.html)

[21] Push vs Pull in Monitoring Systems: [https://giedrius.blog/2019/05/11/push-vs-pull-in-monitoring-systems/](https://giedrius.blog/2019/05/11/push-vs-pull-in-monitoring-systems/)

[22] Pushgateway: [https://github.com/prometheus/pushgateway](https://github.com/prometheus/pushgateway)

[23] Building Applications with Serverless Architectures: [https://aws.amazon.com/lambda/serverless-architectures-learn-more/](https://aws.amazon.com/lambda/serverless-architectures-learn-more/)

[24] Gorilla: A Fast, Scalable, In-Memory Time Series Database: [http://www.vldb.org/pvldb/vol8/p1816-teller.pdf](http://www.vldb.org/pvldb/vol8/p1816-teller.pdf)

[25] Why We're Building Flux, a New Data Scripting and Query Language: [https://www.influxdata.com/blog/why-were-building-flux-a-new-data-scripting-and-query-language/](https://www.influxdata.com/blog/why-were-building-flux-a-new-data-scripting-and-query-language/)

[26] InfluxDB storage engine: [https://docs.influxdata.com/influxdb/v2.0/reference/internals/storage-engine/](https://docs.influxdata.com/influxdb/v2.0/reference/internals/storage-engine/)

[27] YAML: [https://en.wikipedia.org/wiki/YAML](https://en.wikipedia.org/wiki/YAML)

[28] Grafana Demo: [https://play.grafana.org/](https://play.grafana.org/)
