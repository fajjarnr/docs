# Distributed Message Queue

Di bab ini, kita membahas pertanyaan populer dalam wawancara desain sistem: merancang distributed message queue. Dalam arsitektur modern, sistem dipecah menjadi blok bangunan kecil dan independen dengan antarmuka yang jelas di antaranya. Message queue menyediakan komunikasi dan koordinasi untuk blok-blok itu. Apa manfaat message queue?

- Decoupling. Message queue menghilangkan kopling ketat antarkomponen sehingga masing-masing bisa diperbarui secara independen.

- Skalabilitas lebih baik. Producer dan consumer bisa diskalakan independen sesuai beban traffic. Misalnya, pada jam sibuk lebih banyak consumer bisa ditambahkan untuk menangani traffic yang meningkat.

- Ketersediaan lebih tinggi. Jika satu bagian sistem offline, komponen lain tetap bisa berinteraksi dengan queue.

- Performa lebih baik. Message queue membuat komunikasi asinkron mudah. Producer bisa menambahkan pesan ke queue tanpa menunggu respons, dan consumer mengonsumsi pesan kapan pun tersedia. Keduanya tidak perlu saling menunggu.

Gambar 1 menunjukkan beberapa distributed message queue paling populer di pasaran.

![Lima logo: Apache Kafka, RocketMQ, RabbitMQ, Apache Pulsar, dan Apache ActiveMQ.](/system-design/assets/20/fig-01.png)

*Gambar 1 Distributed message queue populer*

**Message queue vs event streaming platform**

Secara ketat, Apache Kafka dan Pulsar bukan message queue karena keduanya event streaming platform. Namun, ada konvergensi fitur yang mulai mengaburkan perbedaan antara message queue (RocketMQ, ActiveMQ, RabbitMQ, ZeroMQ, dan sebagainya) dan event streaming platform (Kafka, Pulsar). Misalnya, RabbitMQ, message queue tipikal, menambahkan fitur streaming opsional untuk memungkinkan konsumsi pesan berulang dan penyimpanan pesan jangka panjang, dan implementasinya memakai append-only log, mirip event streaming platform. Apache Pulsar terutama pesaing Kafka, tetapi juga cukup fleksibel dan berperforma tinggi untuk dipakai sebagai distributed message queue tipikal.

Di bab ini, kita merancang distributed message queue dengan **fitur tambahan seperti penyimpanan data jangka panjang, konsumsi pesan berulang, dan sebagainya**, yang biasanya hanya tersedia di event streaming platform. Fitur tambahan ini membuat desain lebih rumit. Sepanjang bab, kita akan menyoroti bagian di mana desain bisa disederhanakan jika wawancara Anda berpusat pada message queue terdistribusi yang lebih tradisional.

## Langkah 1 - Pahami masalah dan tetapkan cakupan desain

Secara singkat, fungsionalitas dasar message queue lugas: producer mengirim pesan ke queue, dan consumer mengonsumsi pesan darinya. Di luar fungsionalitas dasar ini, ada pertimbangan lain termasuk performa, semantik pengiriman pesan, penyimpanan data, dan sebagainya. Pertanyaan berikut membantu memperjelas kebutuhan dan mempersempit cakupan.

**Kandidat**: Apa format dan ukuran rata-rata pesan? Hanya teks? Apakah multimedia diperbolehkan?
**Pewawancara**: Hanya pesan teks. Pesan umumnya berukuran kilobyte (KB).

**Kandidat**: Apakah pesan bisa dikonsumsi berulang?
**Pewawancara**: Ya, pesan bisa dikonsumsi berulang oleh consumer berbeda. Catatan: ini fitur tambahan. Distributed message queue tradisional tidak menyimpan pesan setelah berhasil dikirim ke consumer. Karena itu, pesan tidak bisa dikonsumsi berulang di queue tradisional.

**Kandidat**: Apakah pesan dikonsumsi dalam urutan yang sama dengan saat diproduksi?
**Pewawancara**: Ya, pesan harus dikonsumsi sesuai urutan produksi. Catatan: ini fitur tambahan. Message queue tradisional biasanya tidak menjamin urutan pengiriman.

**Kandidat**: Apakah data perlu dipersistenkan dan berapa lama disimpan?
**Pewawancara**: Ya, anggap penyimpanan data dua minggu. Ini fitur tambahan. Message queue tradisional tidak menyimpan pesan.

**Kandidat**: Berapa banyak producer dan consumer yang akan didukung?
**Pewawancara**: Semakin banyak semakin baik.

**Kandidat**: Semantik pengiriman data apa yang harus didukung? Misalnya at-most-once, at-least-once, dan exactly once.
**Pewawancara**: Kita pasti ingin mendukung at-least-once. Idealnya semua didukung dan bisa dikonfigurasi.

**Kandidat**: Berapa target throughput dan latensi end-to-end?
**Pewawancara**: Harus mendukung throughput tinggi untuk kasus seperti agregasi log. Juga latensi pengiriman rendah untuk kasus message queue yang lebih tradisional.

Dari percakapan di atas, anggap kita punya kebutuhan fungsional berikut:

- Producer mengirim pesan ke message queue.

- Consumer mengonsumsi pesan dari message queue.

- Pesan bisa dikonsumsi berulang atau hanya sekali.

- Data historis bisa dipangkas.

- Ukuran pesan dalam kisaran kilobyte.

- Kemampuan mengirim pesan ke consumer sesuai urutan saat ditambahkan ke queue.

- Semantik pengiriman data (at-least-once, at-most-once, atau exactly-once) bisa dikonfigurasi pengguna.

### Kebutuhan non-fungsional

- Throughput tinggi atau latensi rendah, bisa dikonfigurasi sesuai kasus penggunaan.

- Scalable. Sistem harus terdistribusi dan mampu mendukung lonjakan volume pesan mendadak.

- Persisten dan durabel. Data harus dipersistenkan di disk dan direplikasi ke beberapa node.

### Penyesuaian untuk message queue tradisional

Message queue tradisional seperti RabbitMQ tidak punya kebutuhan penyimpanan sekuat event streaming platform. Queue tradisional menyimpan pesan di memori cukup lama sampai dikonsumsi. Mereka menyediakan kapasitas overflow di disk [1] yang beberapa orde magnitudo lebih kecil daripada kapasitas event streaming platform. Message queue tradisional biasanya tidak menjaga urutan pesan. Pesan bisa dikonsumsi dalam urutan berbeda dari saat diproduksi. Perbedaan ini sangat menyederhanakan desain, yang akan kita bahas di tempat yang sesuai.

## Langkah 2 - Usulkan desain tingkat tinggi dan dapatkan persetujuan

Pertama, mari bahas fungsionalitas dasar message queue.

Gambar 2 menunjukkan komponen kunci message queue dan interaksi sederhana antarkomponennya.

![Model producer-consumer: Producer → (a. produce) → Message queue → (b2. consume) → Consumer; Consumer juga (b1. subscribe) ke Message queue.](/system-design/assets/20/fig-02.svg)

*Gambar 2 Komponen kunci message queue*

- Producer mengirim pesan ke message queue.

- Consumer berlangganan ke queue dan mengonsumsi pesan yang dilanggan.

- Message queue adalah layanan di tengah yang memisahkan producer dari consumer, memungkinkan keduanya beroperasi dan diskalakan secara independen.

- Producer dan consumer adalah klien dalam model client/server, sedangkan message queue adalah server. Klien dan server berkomunikasi lewat jaringan.

### Model messaging

Model messaging paling populer adalah point-to-point dan publish-subscribe.

#### Point-to-point

Model ini umum ditemukan di message queue tradisional. Pada model point-to-point, pesan dikirim ke queue dan dikonsumsi satu dan hanya satu consumer. Bisa ada banyak consumer yang menunggu untuk mengonsumsi pesan di queue, tetapi tiap pesan hanya bisa dikonsumsi satu consumer. Pada Gambar 3, pesan A hanya dikonsumsi consumer 1.

![Queue: Producer mengirim Message A ke Message Queue; dua panah menuju Consumer 1 dan Consumer 2, tetapi hanya satu consumer yang menerima pesan.](/system-design/assets/20/fig-03.svg)

*Gambar 3 Model point-to-point*

Setelah consumer mengakui bahwa pesan dikonsumsi, pesan dihapus dari queue. Tidak ada penyimpanan data di model point-to-point. Sebaliknya, desain kita menyertakan lapisan persistensi yang menyimpan pesan selama dua minggu, memungkinkan pesan dikonsumsi berulang.

Meskipun desain kita bisa menyimulasikan model point-to-point, kemampuannya lebih natural dipetakan ke model publish-subscribe.

#### Publish-subscribe

Pertama, mari perkenalkan konsep baru: topic. Topic adalah kategori yang dipakai mengorganisasi pesan. Tiap topic punya nama yang unik di seluruh layanan message queue. Pesan dikirim ke dan dibaca dari topic tertentu.

Pada model publish-subscribe, pesan dikirim ke topic dan diterima consumer yang berlangganan topic itu. Seperti ditunjukkan Gambar 4, pesan A dikonsumsi consumer 1 dan consumer 2.

![Message queue: Producer mengirim Message A; dua panah menuju Consumer 1 dan Consumer 2, keduanya menerima salinan pesan.](/system-design/assets/20/fig-04.svg)

*Gambar 4 Model publish-subscribe*

Distributed message queue kita mendukung kedua model. Model publish-subscribe diimplementasikan dengan **topic**, dan model point-to-point bisa disimulasikan dengan konsep **consumer group**, yang diperkenalkan di bagian consumer group.

### Topic, partition, dan broker

Seperti disebut sebelumnya, pesan dipersistenkan berdasarkan topic. Bagaimana jika volume data dalam satu topic terlalu besar untuk ditangani satu server?

Salah satu cara menyelesaikannya adalah **partition (sharding)**. Seperti ditunjukkan Gambar 5, topic dibagi menjadi partition dan pesan dikirim merata ke seluruh partition. Anggap partition sebagai subset kecil pesan untuk satu topic. Partition didistribusikan merata ke server-server di klaster message queue. Server yang menyimpan partition disebut **broker**. Distribusi partition di antara broker adalah elemen kunci untuk mendukung skalabilitas tinggi. Kita bisa menskalakan kapasitas topic dengan memperbanyak partition.

![Topic-A dipecah menjadi Partition-1 dan Partition-2, masing-masing berisi beberapa pesan.](/system-design/assets/20/fig-05.svg)

*Gambar 5 Partition*

Tiap partition topic beroperasi sebagai queue dengan mekanisme FIFO (first in, first out). Artinya urutan pesan di dalam satu partition bisa dijaga. Posisi pesan dalam partition disebut **offset**.

Saat producer mengirim pesan, pesan sebenarnya dikirim ke salah satu partition topic. Tiap pesan punya message key opsional (misalnya user ID), dan semua pesan dengan message key sama dikirim ke partition yang sama. Jika message key tidak ada, pesan dikirim acak ke salah satu partition.

Saat consumer berlangganan topic, ia menarik data dari satu atau beberapa partition. Saat ada beberapa consumer yang berlangganan topic, tiap consumer bertanggung jawab atas sebagian partition. Consumer-consumer itu membentuk **consumer group** untuk topic tersebut.

Klaster message queue dengan broker dan partition ditunjukkan Gambar 6.

![Klaster: Producers → (a. produce) → Brokers; Consumers ← (b2. consume) dari Brokers dan (b1. subscribe) ke Brokers.](/system-design/assets/20/fig-06.svg)

*Gambar 6 Klaster message queue*

### Consumer group

Seperti disebut sebelumnya, kita perlu mendukung model point-to-point dan publish-subscribe. **Consumer group** adalah sekumpulan consumer yang bekerja bersama mengonsumsi pesan dari topic.

Consumer bisa diorganisasi menjadi grup. Tiap consumer group bisa berlangganan beberapa topic dan memelihara offset konsumsinya sendiri. Misalnya, consumer dikelompokkan berdasarkan kasus penggunaan: satu grup untuk billing, satu untuk accounting.

Instance dalam grup yang sama bisa mengonsumsi traffic secara paralel, seperti Gambar 7:

- Consumer group 1 berlangganan topic A.

- Consumer group 2 berlangganan topic A dan B.

- Topic A dilanggan kedua consumer group, artinya pesan yang sama dikonsumsi beberapa consumer. Pola ini mendukung model subscribe/publish.

![Topic-A (Partition-1, Partition-2) dan Topic-B (Partition-1) terhubung ke Consumer group-1 (Consumer-1, Consumer-2) dan Consumer group-2 (Consumer-3, Consumer-4).](/system-design/assets/20/fig-07.svg)

*Gambar 7 Consumer groups*

Namun, ada satu masalah. Membaca data secara paralel meningkatkan throughput, tetapi urutan konsumsi pesan dalam partition yang sama tidak bisa dijamin. Misalnya, jika consumer 1 dan consumer 2 sama-sama membaca partition 1, urutan konsumsi pesan di partition 1 tidak bisa dijamin.

Kabar baiknya, ini bisa diperbaiki dengan menambahkan batasan: satu partition hanya bisa dikonsumsi satu consumer dalam grup yang sama. Jika jumlah consumer suatu grup lebih besar daripada jumlah partition topic, sebagian consumer tidak mendapat data dari topic itu. Misalnya pada Gambar 7, consumer 3 di group 2 tidak bisa mengonsumsi pesan dari topic B karena sudah dikonsumsi Consumer-4 di grup yang sama.

Dengan batasan ini, jika semua consumer ditaruh di satu consumer group, pesan dalam partition yang sama hanya dikonsumsi satu consumer, setara model point-to-point. Karena partition adalah unit penyimpanan terkecil, kita bisa mengalokasikan cukup banyak partition di awal untuk menghindari kebutuhan menambah partition secara dinamis. Untuk menangani skala tinggi, kita cukup menambah consumer.

### Arsitektur tingkat tinggi

Gambar 8 menunjukkan desain tingkat tinggi terbaru.

![Desain tingkat tinggi: Producers → Brokers; Brokers berisi Data storage (partisi) dan State storage; Brokers ↔ Metadata storage; Coordination service ↔ Brokers; Consumers ← Brokers.](/system-design/assets/20/fig-08.svg)

*Gambar 8 Desain tingkat tinggi*

Klien:

- Producer: mendorong pesan ke topic tertentu.

- Consumer group: berlangganan topic dan mengonsumsi pesan.

Layanan inti dan penyimpanan:

- Broker: menyimpan beberapa partition. Satu partition menyimpan subset pesan untuk sebuah topic.

- Penyimpanan:

   - Data storage: pesan dipersistenkan di data storage dalam partition.

   - State storage: state consumer dikelola state storage.

   - Metadata storage: konfigurasi dan properti topic dipersistenkan di metadata storage.

- Coordination service:

   - Service discovery: broker mana yang hidup.

   - Leader election: salah satu broker dipilih sebagai controller aktif. Hanya ada satu controller aktif di klaster. Controller aktif bertanggung jawab menetapkan partition.

   - Apache Zookeeper [2] atau etcd [3] umum dipakai untuk memilih controller.

## Langkah 3 - Pendalaman desain

Untuk mencapai throughput tinggi sekaligus memenuhi kebutuhan penyimpanan data besar, kita membuat tiga keputusan desain penting, yang dijelaskan rinci sekarang.

- Kita memilih struktur data on-disk yang memanfaatkan performa akses sekuensial disk berputar dan strategi caching disk agresif sistem operasi modern.

- Kita merancang struktur data pesan agar pesan bisa diteruskan dari producer ke queue dan akhirnya ke consumer tanpa modifikasi. Ini meminimalkan kebutuhan penyalinan yang sangat mahal di sistem bervolume dan traffic tinggi.

- Kita merancang sistem yang mengutamakan batching. I/O kecil adalah musuh throughput tinggi. Karena itu, di mana pun memungkinkan, desain kita mendorong batching. Producer mengirim pesan dalam batch. Message queue mempersistenkan pesan dalam batch yang lebih besar. Consumer mengambil pesan dalam batch jika memungkinkan.

### Penyimpanan data

Sekarang mari jelajahi opsi mempersistenkan pesan lebih rinci. Untuk menemukan pilihan terbaik, pertimbangkan pola traffic message queue:

- Write-heavy, read-heavy.

- Tidak ada operasi update atau delete. Catatan: message queue tradisional tidak mempersistenkan pesan kecuali queue tertinggal; dalam kasus itu ada operasi "delete" saat queue mengejar. Yang kita bicarakan di sini adalah persistensi platform data streaming.

- Akses baca/tulis terutama sekuensial.

Opsi 1: Database

Opsi pertama adalah memakai database.

- Database relasional: buat tabel topic dan tulis pesan ke tabel sebagai baris.

- Database NoSQL: buat collection sebagai topic dan tulis pesan sebagai dokumen.

Database bisa menangani kebutuhan penyimpanan, tetapi tidak ideal karena sulit merancang database yang mendukung pola akses write-heavy dan read-heavy sekaligus pada skala besar. Solusi database tidak cocok dengan pola penggunaan data kita.

Artinya database bukan pilihan terbaik dan bisa menjadi bottleneck sistem.

Opsi 2: Write-ahead log (WAL)

Opsi kedua adalah write-ahead log (WAL). WAL hanyalah file biasa tempat entri baru ditambahkan ke append-only log. WAL dipakai banyak sistem, seperti redo log di MySQL dan WAL di ZooKeeper.

Kita merekomendasikan mempersistenkan pesan sebagai file log WAL di disk. WAL punya pola akses baca/tulis murni sekuensial. Performa disk untuk akses sekuensial sangat baik [4]. Selain itu, disk berputar punya kapasitas besar dan cukup terjangkau.

Seperti ditunjukkan Gambar 9, pesan baru ditambahkan ke ekor partition dengan offset yang naik monoton. Opsi termudah adalah memakai nomor baris file log sebagai offset. Namun, file tidak bisa tumbuh tanpa batas, jadi ide bagus membaginya menjadi segment.

Dengan segment, pesan baru hanya ditambahkan ke segment aktif. Saat segment aktif mencapai ukuran tertentu, segment aktif baru dibuat untuk menerima pesan baru, dan segment yang tadinya aktif menjadi non-aktif seperti segment lain. Segment non-aktif hanya melayani request baca. File segment non-aktif lama bisa dipangkas jika melewati batas retensi atau kapasitas.

![Partition-1 dari Topic-A sebagai urutan 16 segment bernomor 0-15; panah "1st record" ke segment 0, "Next record written" ke segment 15.](/system-design/assets/20/fig-09.svg)

*Gambar 9 Menambahkan pesan baru*

File segment dari partition yang sama diorganisasi dalam folder bernama "Partition-{:partition_id}". Strukturnya ditunjukkan Gambar 10.

![Topic-A dibagi Partition-1 (segment-1, segment-3, ...) dan Partition-2 (segment-1, segment-2, ...).](/system-design/assets/20/fig-10.svg)

*Gambar 10 Distribusi file segment data di partition topic*

**Catatan tentang performa disk**

Untuk memenuhi kebutuhan penyimpanan data besar, desain kita sangat bergantung pada disk drive untuk menyimpan banyak data. Ada kesalahpahaman umum bahwa disk berputar lambat, tetapi itu hanya untuk akses acak. Untuk beban kerja kita, selama struktur data on-disk dirancang memanfaatkan pola akses sekuensial, disk drive modern dalam konfigurasi RAID (disk digabung untuk performa lebih tinggi) bisa dengan nyaman mencapai beberapa ratus MB/detik kecepatan baca dan tulis. Ini lebih dari cukup untuk kebutuhan kita, dan struktur biayanya menguntungkan.

Selain itu, sistem operasi modern meng-cache data disk di memori utama secara sangat agresif, sampai-sampai memakai semua memori bebas untuk meng-cache data disk. WAL juga memanfaatkan caching disk OS yang berat ini.

### Struktur data pesan

Struktur data pesan adalah kunci throughput tinggi. Ia mendefinisikan kontrak antara producer, message queue, dan consumer. Desain kita mencapai performa tinggi dengan menghilangkan penyalinan data yang tidak perlu selama pesan transit dari producer ke queue dan akhirnya ke consumer. Jika ada bagian sistem yang tidak sepakat dengan kontrak ini, pesan harus diubah, yang melibatkan penyalinan mahal. Itu bisa serius merusak performa sistem.

Berikut contoh skema struktur data pesan:

| Nama Field | Tipe Data |
|---|---|
| **key** | byte[] |
| **value** | byte[] |
| topic | string |
| partition | integer |
| offset | long |
| timestamp | long |
| size | integer |
| crc [5] | integer |

Tabel 1 Skema data pesan

#### Message key

Key pesan dipakai menentukan partition pesan. Jika key tidak didefinisikan, partition dipilih acak. Jika tidak, partition dipilih dengan *hash(key) % numPartitions*. Jika butuh fleksibilitas lebih, producer bisa mendefinisikan algoritma pemetaan sendiri. Perlu dicatat key tidak sama dengan nomor partition.

Key bisa berupa string atau angka. Biasanya membawa informasi bisnis. Nomor partition adalah konsep message queue yang tidak boleh diekspos eksplisit ke klien.

Dengan algoritma pemetaan yang tepat, jika jumlah partition berubah, pesan tetap bisa dikirim merata ke semua partition.

#### Message value

Message value adalah payload pesan. Bisa teks biasa atau blok biner terkompresi.

| Pengingat |
|---|
| Key dan value pesan berbeda dari key-value pair di key-value (KV) store. Di KV store, key unik, dan value bisa ditemukan lewat key. Pada pesan, key tidak perlu unik. Kadang bahkan tidak wajib, dan kita tidak perlu menemukan value lewat key. |

#### Field lain pesan

- Topic: nama topic tempat pesan berada.

- Partition: ID partition tempat pesan berada.

- Offset: posisi pesan di partition. Pesan bisa ditemukan lewat kombinasi tiga field: topic, partition, offset.

- Timestamp: waktu pesan disimpan.

- Size: ukuran pesan.

- CRC: Cyclic redundancy check (CRC) dipakai memastikan integritas data mentah.

Untuk mendukung fitur tambahan, beberapa field opsional bisa ditambahkan sesuai kebutuhan. Misalnya, pesan bisa difilter berdasarkan tag jika tag menjadi bagian field opsional.

### Batching

Batching menyebar di desain ini. Kita membatch pesan di producer, consumer, dan message queue itu sendiri. Batching kritis untuk performa sistem. Di bagian ini, kita terutama fokus pada batching di message queue. Batching untuk producer dan consumer dibahas lebih rinci sebentar lagi.

Batching kritis untuk meningkatkan performa karena:

- Memungkinkan sistem operasi mengelompokkan pesan dalam satu network request dan mengamortisasi biaya round trip jaringan yang mahal.

- Broker menulis pesan ke append log dalam potongan besar, yang menghasilkan blok tulis sekuensial lebih besar dan blok disk cache berurutan lebih besar yang dikelola sistem operasi. Keduanya berujung pada throughput akses disk sekuensial jauh lebih besar.

Ada tradeoff antara throughput dan latensi. Jika sistem diterapkan sebagai message queue tradisional di mana latensi mungkin lebih penting, sistem bisa disetel memakai batch lebih kecil. Performa disk akan sedikit menurun. Jika disetel untuk throughput, mungkin perlu lebih banyak partition per topic untuk mengimbangi throughput tulis disk sekuensial yang lebih lambat.

Sejauh ini kita telah membahas subsistem penyimpanan disk utama dan struktur data on-disk terkait. Sekarang mari beralih dan membahas alur producer dan consumer. Setelah itu kita kembali menyelesaikan pendalaman bagian lain message queue.

### Alur producer

Jika producer ingin mengirim pesan ke sebuah partition, ke broker mana ia harus terhubung? Opsi pertama adalah memperkenalkan routing layer. Semua pesan yang dikirim ke routing layer dirutekan ke broker yang "tepat". Jika broker direplikasi, broker "tepat" adalah leader replica. Replikasi dibahas nanti.

![Routing layer: Producer → Routing → Broker-1 dan Broker-2, masing-masing berisi partition Topic-A.](/system-design/assets/20/fig-11.svg)

*Gambar 11 Routing layer*

Seperti ditunjukkan Gambar 11, producer mencoba mengirim pesan ke partition 1 topic A.

1. Producer mengirim pesan ke routing layer.

2. Routing layer membaca rencana distribusi replica dari metadata storage dan meng-cache-nya secara lokal. Saat pesan datang, ia merutekan pesan ke leader replica partition 1, yang disimpan di broker 1.

3. Leader replica menerima pesan dan follower replica menarik data dari leader.

4. Saat cukup banyak replica telah menyinkronkan pesan, leader meng-commit data (dipersistenkan di disk), artinya data bisa dikonsumsi. Lalu ia merespons producer.

Mungkin Anda bertanya mengapa butuh leader dan follower replica sekaligus. Alasannya fault tolerance. Proses ini dibahas mendalam di bagian "In-sync replicas".

Pendekatan ini bekerja, tetapi punya beberapa kekurangan:

- Routing layer baru berarti latensi jaringan tambahan akibat overhead dan hop jaringan tambahan.

- Batching request adalah salah satu pendorong efisiensi terbesar. Desain ini belum mempertimbangkannya.

Gambar 12 menunjukkan desain yang ditingkatkan.

![Producer dengan buffer dan routing internal → Broker-1/Broker-2 yang menyimpan Topic-A Partition-1.](/system-design/assets/20/fig-12.svg)

*Gambar 12 Producer dengan buffer dan routing*

Routing layer dibungkus ke producer dan komponen buffer ditambahkan ke producer. Keduanya bisa dipasang di producer sebagai bagian library klien producer. Perubahan ini membawa beberapa manfaat:

- Lebih sedikit hop jaringan berarti latensi lebih rendah.

- Producer bisa punya logika sendiri untuk menentukan partition tujuan pesan.

- Batching membuffer pesan di memori dan mengirim batch lebih besar dalam satu request. Ini meningkatkan throughput.

Pilihan ukuran batch adalah tradeoff klasik antara throughput dan latensi (Gambar 13). Dengan batch besar, throughput meningkat tetapi latensi lebih tinggi karena waktu menunggu akumulasi batch lebih lama. Dengan batch kecil, request dikirim lebih cepat sehingga latensi lebih rendah, tetapi throughput menurun. Producer bisa menyetel ukuran batch sesuai kasus penggunaan.

![Grafik sumbu horizontal Throughput (Low–High) dan vertikal Latency (Low–High): garis putus-putus naik dari kiri bawah ke kanan atas, dengan label Batch size.](/system-design/assets/20/fig-13.svg)

*Gambar 13 Pilihan ukuran batch*

### Alur consumer

Consumer menentukan offset-nya di sebuah partition dan menerima kembali potongan event mulai dari posisi itu. Contohnya ditunjukkan Gambar 14.

![Partition 0-15: Consumer 1 telah mengonsumsi sampai offset 6; Consumer 2 sampai offset 13.](/system-design/assets/20/fig-14.svg)

*Gambar 14 Alur consumer*

#### Push vs pull

Pertanyaan penting: apakah broker harus mendorong data ke consumer, atau consumer menarik data dari broker?

**Model push**

Kelebihan:

- Latensi rendah. Broker bisa mendorong pesan ke consumer segera setelah diterima.

Kekurangan:

- Jika laju konsumsi lebih rendah dari laju produksi, consumer bisa kewalahan.

- Sulit menangani consumer dengan daya pemrosesan beragam karena broker mengendalikan laju transfer data.

**Model pull**

Kelebihan:

- Consumer mengendalikan laju konsumsi. Kita bisa punya satu set consumer yang memproses pesan real-time dan set lain yang memproses batch.

- Jika laju konsumsi lebih rendah dari laju produksi, kita bisa menambah consumer, atau sekadar mengejar saat mampu.

- Model pull lebih cocok untuk batch processing. Pada model push, broker tidak tahu apakah consumer akan bisa memproses pesan segera. Jika broker mengirim satu pesan pada satu waktu dan consumer tertinggal, pesan baru menumpuk di buffer. Model pull menarik semua pesan tersedia setelah posisi consumer saat ini di log (atau sampai batas ukuran maksimum yang bisa dikonfigurasi). Ini cocok untuk batching data yang agresif.

Kekurangan:

- Saat tidak ada pesan di broker, consumer mungkin tetap terus menarik data, membuang resource. Untuk mengatasinya, banyak message queue mendukung mode long polling, yang memungkinkan pull menunggu sejumlah waktu tertentu untuk pesan baru [6].

Berdasarkan pertimbangan itu, sebagian besar message queue memilih model pull.

Gambar 15 menunjukkan alur model pull consumer.

![Model pull: Consumer bergabung dengan consumer group-1 dan berlangganan topic-A (1) ke Broker-1 (koordinator group-1); (2) koordinator menetapkan partition-2 ke consumer; (3) consumer mengambil pesan dari partition-2 di Broker-2; (4) consumer meng-commit offset.](/system-design/assets/20/fig-15.svg)

*Gambar 15 Model pull*

1. Consumer baru ingin bergabung dengan group 1 dan berlangganan topic A. Ia menemukan node broker yang sesuai dengan meng-hash nama group. Dengan begitu, semua consumer dalam grup yang sama terhubung ke broker yang sama, yang juga disebut koordinator consumer group ini. Meskipun namanya mirip, koordinator consumer group berbeda dari coordination service di Gambar 8. Koordinator ini mengoordinasi consumer group, sedangkan coordination service tadi mengoordinasi klaster broker.

2. Koordinator memastikan consumer sudah bergabung dan menetapkan partition 2 ke consumer. Ada berbagai strategi penugasan partition termasuk round-robin, range, dan sebagainya [7].

3. Consumer mengambil pesan dari offset terakhir yang dikonsumsi, yang dikelola state storage.

4. Consumer memproses pesan dan meng-commit offset ke broker. Urutan pemrosesan data dan commit offset memengaruhi semantik pengiriman pesan, yang dibahas sebentar lagi.

### Rebalancing consumer

Rebalancing consumer menentukan consumer mana yang bertanggung jawab atas subset partition mana. Proses ini bisa terjadi saat consumer bergabung, keluar, crash, atau partition disesuaikan.

Saat rebalancing consumer terjadi, koordinator berperan penting. Mari lihat apa itu koordinator. Koordinator adalah salah satu broker yang bertanggung jawab berkomunikasi dengan consumer untuk mencapai rebalancing. Koordinator menerima heartbeat dari consumer dan mengelola offset mereka pada partition.

Mari pakai contoh untuk memahami cara koordinator dan consumer bekerja bersama.

![Koordinator consumer group: Consumer-1..3 di Group-1 terhubung ke Broker-1 (koordinator Group-1); Consumer-4 di Group-2 terhubung ke Broker-2 (koordinator Group-2).](/system-design/assets/20/fig-16.svg)

*Gambar 16 Koordinator consumer group*

- Seperti ditunjukkan Gambar 16, tiap consumer milik sebuah grup. Ia menemukan koordinator khusus dengan meng-hash nama grup. Semua consumer dari grup yang sama terhubung ke koordinator yang sama.

- Koordinator memelihara daftar consumer yang bergabung. Saat daftar berubah, koordinator memilih leader baru grup.

- Sebagai leader baru, ia membuat rencana dispatch partition baru dan melaporkannya ke koordinator. Koordinator menyiarkan rencana itu ke consumer lain di grup.

Di sistem terdistribusi, consumer bisa mengalami berbagai masalah: jaringan, crash, restart, dan sebagainya. Dari sudut pandang koordinator, mereka berhenti mengirim heartbeat. Saat itu terjadi, koordinator memicu proses rebalance untuk mendistribusikan ulang partition seperti diilustrasikan Gambar 17.

![Sebelum dan sesudah rebalance: pesan dari queue dibagi ulang di antara Consumer-1..4 dalam satu grup secara lebih seimbang.](/system-design/assets/20/fig-17.svg)

*Gambar 17 Rebalance consumer*

Mari simulasikan beberapa skenario rebalance. Anggap ada 2 consumer di grup dan 4 partition di topic yang dilanggan. Gambar 18 menunjukkan alur saat consumer B baru bergabung.

![Sequence diagram consumer baru bergabung: Consumer A heartbeat (1a/1b); Consumer B join group (2); heartbeat A (3a) → rebalance (3b) → A rejoin (4a) sebagai follower (4b); B join sebagai leader (4b); A menunggu dispatch partition (5); (6) partition 1 dan 3 untuk A, partition 2 dan 4 untuk B.](/system-design/assets/20/fig-18.svg)

*Gambar 18 Consumer baru bergabung*

1. Awalnya hanya consumer A di grup. Ia mengonsumsi semua partition dan menjaga heartbeat dengan koordinator.

2. Consumer B mengirim request untuk bergabung.

3. Koordinator tahu saatnya rebalance, jadi ia memberi tahu semua consumer secara pasif. Saat heartbeat A diterima, koordinator meminta A bergabung ulang.

4. Setelah semua consumer bergabung ulang, koordinator memilih salah satunya sebagai leader dan memberi tahu semua consumer hasil pemilihannya.

5. Leader consumer membuat rencana dispatch partition dan mengirimnya ke koordinator. Consumer follower menanyakan rencana itu ke koordinator.

6. Consumer mulai mengonsumsi pesan dari partition yang baru ditetapkan.

Gambar 19 menunjukkan alur saat consumer A yang sudah ada keluar dari grup.

![Sequence diagram consumer keluar: heartbeat A/B (1a/1b); LeaveGroup A (2a) → goodbye (2b); B diminta rebalance (3b); B join group (4a) → leader (4b); SyncGroup (5); assign partition (6).](/system-design/assets/20/fig-19.svg)

*Gambar 19 Consumer yang ada keluar*

1. Consumer A dan B berada di consumer group yang sama.

2. Consumer A akan dimatikan, jadi ia meminta keluar dari grup.

3. Koordinator tahu saatnya rebalance. Saat heartbeat B diterima, koordinator meminta B bergabung ulang.

4. Langkah berikutnya sama seperti Gambar 18.

Gambar 20 menunjukkan alur saat consumer A yang ada crash.

![Sequence diagram consumer crash: heartbeat A/B (1a/1b); A tidak mengirim heartbeat → rebalance (2); B diberi tahu (3b); B JoinGroup (4a) → leader (4b); SyncGroup (5); assign partition 1-4 (6).](/system-design/assets/20/fig-20.svg)

*Gambar 20 Consumer yang ada crash*

1. Consumer A dan B menjaga heartbeat dengan koordinator.

2. Consumer A crash, jadi tidak ada heartbeat yang dikirim ke koordinator. Karena koordinator tidak menerima sinyal heartbeat dari A dalam batas waktu tertentu, ia menandai A mati.

3. Koordinator memicu proses rebalance.

4. Langkah berikutnya sama seperti skenario sebelumnya.

Sekarang penyimpangan soal alur producer dan consumer selesai, mari kembali dan menyelesaikan pendalaman bagian lain broker message queue.

### State storage

Di broker message queue, state storage menyimpan:

- Pemetaan antara partition dan consumer.

- Offset terakhir yang dikonsumsi consumer group untuk tiap partition. Seperti ditunjukkan Gambar 21, offset terakhir yang dikonsumsi consumer group 1 adalah 6 dan consumer group 2 adalah 13.

![Partition-1 dengan offset 0-15: group-1 telah mengonsumsi sampai offset 6, group-2 sampai offset 13.](/system-design/assets/20/fig-21.svg)

*Gambar 21 Offset terakhir yang dikonsumsi consumer group*

Misalnya, consumer di group 1 mengonsumsi pesan dari partition secara berurutan dan meng-commit offset 6. Artinya semua pesan sebelum dan pada offset 6 sudah dikonsumsi. Jika consumer crash, consumer baru di group yang sama akan melanjutkan konsumsi dengan membaca offset terakhir dari state storage.

Pola akses data untuk state consumer:

- Operasi baca dan tulis sering, tetapi volumenya tidak tinggi.

- Data sering diperbarui dan jarang dihapus.

- Operasi baca dan tulis acak.

- Konsistensi data penting.

Banyak solusi penyimpanan bisa dipakai. Mengingat kebutuhan konsistensi data dan baca/tulis cepat, KV store seperti Zookeeper adalah pilihan bagus. Kafka memindahkan penyimpanan offset dari Zookeeper ke broker Kafka. Pembaca yang tertarik bisa merujuk bahan referensi [8].

### Metadata storage

Metadata storage menyimpan konfigurasi dan properti topic, termasuk jumlah partition, periode retensi, dan distribusi replica.

Metadata tidak sering berubah dan volume datanya kecil, tetapi kebutuhan konsistensinya tinggi. Zookeeper adalah pilihan bagus untuk menyimpan metadata.

### ZooKeeper

Dari bagian sebelumnya, Anda mungkin sudah merasa Zookeeper sangat membantu merancang distributed message queue. Jika belum familiar, Zookeeper adalah layanan esensial untuk sistem terdistribusi yang menawarkan hierarchical key-value store. Ia umum dipakai menyediakan distributed configuration service, synchronization service, dan naming registry [2].

ZooKeeper dipakai menyederhanakan desain kita seperti ditunjukkan Gambar 22.

![Arsitektur dengan ZooKeeper: Producers → Brokers (Data Storage); Brokers ↔ ZooKeeper (Metadata Storage, State Storage, Coordination service); Brokers → Consumers.](/system-design/assets/20/fig-22.svg)

*Gambar 22 Zookeeper*

Mari bahas perubahannya singkat:

- Metadata dan state storage dipindah ke Zookeeper.

- Broker kini hanya perlu memelihara data storage untuk pesan.

- Zookeeper membantu leader election klaster broker.

### Replikasi

Di sistem terdistribusi, masalah perangkat keras umum dan tidak bisa diabaikan. Data hilang saat disk rusak atau gagal permanen. Replikasi adalah solusi klasik untuk mencapai ketersediaan tinggi.

Seperti pada Gambar 23, tiap partition punya 3 replica yang tersebar di node broker berbeda.

Untuk tiap partition, replica yang disorot adalah leader dan sisanya follower. Producer hanya mengirim pesan ke leader replica. Follower terus menarik pesan baru dari leader. Setelah pesan tersinkron ke cukup banyak replica, leader mengembalikan acknowledgement ke producer. Cara mendefinisikan "cukup" dibahas rinci di bagian In-sync Replicas berikutnya.

![Distribusi data di empat broker: Topic-A Partition-1/2 dan Topic-B Partition-1 tersebar, dengan replica leader disorot hijau.](/system-design/assets/20/fig-23.svg)

*Gambar 23 Replikasi*

Distribusi replica tiap partition disebut rencana distribusi replica. Misalnya, rencana distribusi pada Gambar 23 bisa dijelaskan sebagai:

- Partition 1 topic A: 3 replica, leader di broker 1, follower di broker 2 dan 3;

- Partition 2 topic A: 3 replica, leader di broker 2, follower di broker 3 dan 4;

- Partition 1 topic B: 3 replica, leader di broker 3, follower di broker 4 dan 1.

Siapa yang membuat rencana distribusi replica? Cara kerjanya: dengan bantuan coordination service, salah satu node broker dipilih sebagai leader. Ia membuat rencana distribusi replica dan mempersistenkannya di metadata storage. Semua broker lalu bekerja sesuai rencana.

Jika tertarik mengetahui lebih banyak tentang replikasi, lihat "Chapter 5. Replication" pada buku "Design Data-Intensive Applications" [9].

#### In-sync replicas

Kita menyebut pesan dipersistenkan di beberapa partition untuk menghindari kegagalan satu node, dan tiap partition punya beberapa replica. Pesan hanya ditulis ke leader, dan follower menyinkronkan data dari leader. Satu masalah yang perlu diselesaikan adalah menjaga sinkronisasi.

In-sync replicas (ISR) merujuk replica yang "in-sync" dengan leader. Definisi "in-sync" bergantung konfigurasi topic. Misalnya, jika nilai replica.lag.max.messages adalah 4, artinya selama follower tertinggal dari leader tidak lebih dari 3 pesan, ia tidak dikeluarkan dari ISR [10]. Leader secara default ISR.

Mari pakai contoh pada Gambar 24 untuk menunjukkan cara ISR bekerja.

- Committed offset di leader replica adalah 13. Dua pesan baru ditulis ke leader tetapi belum di-commit. Committed offset berarti semua pesan sebelum dan pada offset itu sudah tersinkron ke semua replica di ISR.

- Replica-2 dan replica-3 sudah sepenuhnya mengejar leader, jadi keduanya ISR dan bisa mengambil pesan baru.

- Replica-4 tidak sepenuhnya mengejar leader dalam waktu lag yang dikonfigurasi, jadi bukan ISR. Saat mengejar lagi, ia bisa ditambahkan ke ISR.

![Empat replica: leader replica-1 (log 10-15, committed offset 13, 14-15 kuning); replica-2 sampai 14, replica-3 sampai 13, replica-4 hanya 11 ("not caught up"); ISR: {replica-1, replica-2, replica-3}.](/system-design/assets/20/fig-24.svg)

*Gambar 24 Cara kerja ISR*

Mengapa ISR dibutuhkan? Karena ISR mencerminkan tradeoff antara performa dan durabilitas. Jika producer tidak ingin kehilangan pesan, cara teraman adalah memastikan semua replica sudah sinkron sebelum mengirim acknowledgment. Tetapi replica lambat akan membuat seluruh partition lambat atau tidak tersedia.

Sekarang mari lihat pengaturan acknowledgment. Producer bisa memilih menerima acknowledgment sampai *K* ISR menerima pesan, di mana *K* bisa dikonfigurasi.

**ACK=all**

Gambar 25 mengilustrasikan kasus ACK=all. Dengan ACK=all, producer mendapat ACK saat semua ISR menerima pesan. Ini memakan waktu lebih lama karena menunggu ISR paling lambat, tetapi memberi durabilitas pesan terkuat.

![ack=all: producer (1. produce) → leader replica-2 di Broker-2; follower replica-1 di Broker-1 (2. fetch, 3. synced); (4. ack) dikirim setelah ISR {replica-1, replica-2} tersinkron; replica-3 "not caught up".](/system-design/assets/20/fig-25.svg)

*Gambar 25 ack=all*

**ACK=1**

Dengan ACK=1, producer menerima ACK setelah leader mempersistenkan pesan. Latensi membaik karena tidak menunggu sinkronisasi data. Jika leader gagal tepat setelah pesan di-ack tetapi sebelum direplikasi follower, pesan hilang. Pengaturan ini cocok untuk sistem latensi rendah yang bisa menerima kehilangan data sesekali.

![ack=1: producer → leader replica-2; fetch ke replica-1; ack setelah leader menulis; ISR {replica-1, replica-2}.](/system-design/assets/20/fig-26.svg)

*Gambar 26 ack=1*

**ACK=0**

Producer terus mengirim pesan ke leader tanpa menunggu acknowledgment, dan tidak pernah retry. Metode ini memberi latensi terendah dengan risiko kehilangan pesan. Pengaturan ini baik untuk kasus seperti mengumpulkan metrik atau data logging karena volume data tinggi dan kehilangan sesekali bisa diterima.

![ack=0: producer mengirim tanpa ack ke leader replica-2; replica-1 tersinkron; replica-3 "not caught up".](/system-design/assets/20/fig-27.svg)

*Gambar 27 ack=0*

ACK yang bisa dikonfigurasi memungkinkan kita menukar durabilitas dengan performa.

Sekarang sisi consumer. Setup termudah adalah membiarkan consumer terhubung ke leader replica untuk mengonsumsi pesan.

Mungkin Anda bertanya apakah leader replica akan kewalahan dan mengapa pesan tidak dibaca dari ISR. Alasannya:

- Kesederhanaan desain dan operasional.

- Karena pesan di satu partition hanya dikirim ke satu consumer dalam consumer group, jumlah koneksi ke leader replica terbatas.

- Jumlah koneksi ke leader replica biasanya tidak besar selama topic tidak super panas.

- Jika topic panas, kita bisa menskalakan dengan memperbanyak partition dan consumer.

Pada sebagian skenario, membaca dari leader replica mungkin bukan pilihan terbaik. Misalnya, jika consumer berada di data center berbeda dari leader replica, performa baca menurun. Dalam kasus itu, layak memungkinkan consumer membaca dari ISR terdekat. Pembaca yang tertarik bisa merujuk bahan referensi [11].

ISR sangat penting. Bagaimana menentukan apakah replica ISR atau tidak? Biasanya leader tiap partition melacak daftar ISR dengan menghitung lag tiap replica terhadap dirinya. Untuk algoritma rinci, Anda bisa menemukan implementasinya di bahan referensi [12] [13].

### Skalabilitas

Sampai di sini kita sudah sangat maju merancang sistem distributed message queue. Berikutnya, mari evaluasi skalabilitas berbagai komponen:

- Producer

- Consumer

- Broker

- Partition

**Producer**

Producer secara konsep jauh lebih sederhana daripada consumer karena tidak butuh koordinasi grup. Skalabilitas producer mudah dicapai dengan menambah atau menghapus instance producer.

**Consumer**

Consumer group terisolasi satu sama lain, jadi mudah menambah atau menghapus consumer group. Di dalam consumer group, mekanisme rebalancing membantu menangani kasus consumer ditambah, dihapus, atau crash. Dengan consumer group dan mekanisme rebalance, skalabilitas serta fault tolerance consumer tercapai.

**Broker**

Sebelum membahas skalabilitas di sisi broker, pertimbangkan dulu failure recovery broker.

![Reassign partition saat broker crash: empat broker dengan Topic-A Partition-1/2 dan Topic-B Partition-1; Broker-3 ditandai X lalu partition dipindah ulang ke broker lain.](/system-design/assets/20/fig-28.svg)

*Gambar 28 Node broker crash*

Mari pakai contoh pada Gambar 28 untuk menjelaskan cara failure recovery bekerja.

1. Anggap ada 4 broker dan rencana distribusi partition (replica) seperti ini:

   - Partition 1 topic A: replica di broker 1 (leader), 2, dan 3.

   - Partition 2 topic A: replica di broker 2 (leader), 3, dan 4.

   - Partition 1 topic B: replica di broker 3 (leader), 4, dan 1.

2. Broker 3 crash, artinya semua partition di node itu hilang. Rencana distribusi partition berubah menjadi:

   - Partition 1 topic A: replica di broker 1 (leader) dan 2.

   - Partition 2 topic A: replica di broker 2 (leader) dan 4.

   - Partition 1 topic B: replica di broker 4 dan 1.

3. Controller broker mendeteksi broker 3 mati dan membuat rencana distribusi partition baru untuk node broker yang tersisa:

   - Partition 1 topic A: replica di broker 1 (leader), 2, dan 4 (baru).

   - Partition 2 topic A: replica di broker 2 (leader), 4, dan 1 (baru).

   - Partition 1 topic B: replica di broker 4 (leader), 1, dan 2 (baru).

4. Replica baru bekerja sebagai follower dan mengejar leader.

Untuk membuat broker fault-tolerant, ada pertimbangan tambahan:

- Minimum jumlah ISR menentukan berapa replica yang harus diterima producer sebelum pesan dianggap berhasil di-commit. Semakin tinggi, semakin aman. Namun kita perlu menyeimbangkan latensi dan keamanan.

- Jika semua replica sebuah partition berada di node broker yang sama, kita tidak bisa mentoleransi kegagalan node itu. Mereplikasi data di node yang sama juga membuang resource. Karena itu replica tidak boleh di node yang sama.

- Jika semua replica sebuah partition crash, data partition itu hilang selamanya. Saat memilih jumlah dan lokasi replica, ada tradeoff antara keamanan data, biaya resource, dan latensi. Lebih aman menyebar replica ke beberapa data center, tetapi ini menimbulkan latensi dan biaya jauh lebih besar untuk menyinkronkan data antarreplica. Sebagai solusi, data mirroring bisa membantu menyalin data lintas data center, tetapi itu di luar cakupan. Bahan referensi [14] membahas topik ini.

Sekarang mari kembali membahas skalabilitas broker. Solusi paling sederhana adalah mendistribusikan ulang replica saat node broker ditambah atau dihapus.

Namun, ada pendekatan lebih baik. Controller broker bisa sementara mengizinkan lebih banyak replica di sistem daripada jumlah replica di file konfigurasi. Saat broker baru sudah mengejar, replica yang tidak dibutuhkan lagi dihapus. Mari pakai contoh pada Gambar 29.

![Tiga tahap menambah broker: (1) 3 broker dengan Topic-A Partition-1/2; (2) Broker-4 ditambahkan, Partition-2 punya replica di broker 2,3,4; (3) setelah replica broker 4 mengejar, replica berlebih di broker 1 dihapus.](/system-design/assets/20/fig-29.svg)

*Gambar 29 Menambah node broker baru*

1. Setup awal: 3 broker, 2 partition, dan 3 replica untuk tiap partition.

2. Broker 4 ditambahkan. Anggap controller mengubah distribusi replica partition 2 ke broker (2, 3, 4). Replica baru di broker 4 mulai menyalin data dari leader broker 2. Kini jumlah replica partition 2 sementara lebih dari 3.

3. Setelah replica di broker 4 mengejar, partition berlebih di broker 1 dihapus dengan mulus.

Dengan proses ini, kehilangan data saat menambah broker bisa dihindari. Proses serupa berlaku untuk menghapus broker dengan aman.

**Partition**

Karena berbagai alasan operasional, seperti menskalakan topic, menyetel throughput, dan menyeimbangkan availability/throughput, jumlah partition mungkin diubah. Saat jumlah partition berubah, producer diberi tahu setelah berkomunikasi dengan broker mana pun, dan consumer memicu rebalancing consumer. Jadi aman bagi producer maupun consumer.

Sekarang pertimbangkan lapisan penyimpanan data saat jumlah partition berubah. Seperti pada Gambar 30, kita menambahkan partition ke topic.

![Sebelum dan sesudah pesan baru: Partition-1 dan Partition-2 berisi pesan tersimpan; setelah pesan baru datang, Partition-3 muncul dan pesan baru tersebar di tiga partition.](/system-design/assets/20/fig-30.svg)

*Gambar 30 Penambahan partition*

- Pesan yang sudah tersimpan tetap di partition lama, jadi tidak ada migrasi data.

- Setelah partition baru (Partition-3) ditambahkan, pesan baru dipersistenkan di ketiga partition.

Jadi mudah menskalakan topic dengan menambah partition.

**Mengurangi jumlah partition**

Mengurangi partition lebih rumit, seperti diilustrasikan Gambar 31.

![Sebelum dan sesudah pesan baru dengan Partition-1, 2, 3; Partition-3 dinonaktifkan dan hanya menerima satu pesan baru, sementara Partition-1/2 terus menerima.](/system-design/assets/20/fig-31.svg)

*Gambar 31 Pengurangan partition*

- Partition-3 dinonaktifkan sehingga pesan baru hanya diterima partition tersisa (Partition-1 dan Partition-2).

- Partition yang dinonaktifkan tidak bisa langsung dihapus karena data mungkin masih dikonsumsi consumer untuk jangka waktu tertentu. Hanya setelah periode retensi yang dikonfigurasi lewat, data bisa dipangkas dan ruang penyimpanan dibebaskan. Mengurangi partition bukan jalan pintas untuk mengklaim kembali ruang data.

- Selama masa transisi (saat Partition-3 dinonaktifkan), producer hanya mengirim pesan ke dua partition tersisa, tetapi consumer masih bisa mengonsumsi dari ketiga partition. Setelah retensi partition nonaktif berakhir, consumer group perlu rebalancing.

### Semantik pengiriman data

Sekarang kita paham berbagai komponen distributed message queue, mari bahas semantik pengiriman: at-most once, at-least once, dan exactly once.

#### At-most once

Sesuai namanya, at-most once berarti pesan dikirim tidak lebih dari sekali. Pesan mungkin hilang tetapi tidak dikirim ulang. Tingkat tinggi cara kerjanya:

- Producer mengirim pesan secara asinkron ke topic tanpa menunggu acknowledgment (ack=0). Jika pengiriman gagal, tidak ada retry.

- Consumer mengambil pesan dan meng-commit offset sebelum data diproses. Jika consumer crash tepat setelah commit offset, pesan tidak dikonsumsi ulang.

![Producer → Message queue → Consumer, dengan label "may lose msg" pada kedua panah.](/system-design/assets/20/fig-32.svg)

*Gambar 32 At-most once*

Ini cocok untuk kasus seperti memantau metrik, di mana sedikit kehilangan data bisa diterima.

#### At-least once

Dengan semantik ini, pesan boleh dikirim lebih dari sekali, tetapi tidak boleh ada yang hilang. Cara kerjanya pada tingkat tinggi:

- Producer mengirim pesan secara sinkron atau asinkron dengan callback respons, menetapkan ack=1 atau ack=all, untuk memastikan pesan sampai ke broker. Jika pengiriman gagal atau timeout, producer terus mencoba ulang.

- Consumer mengambil pesan dan meng-commit offset hanya setelah data berhasil diproses. Jika gagal memproses, pesan dikonsumsi ulang sehingga tidak ada data hilang. Sebaliknya, jika consumer memproses pesan tetapi gagal meng-commit offset ke broker, pesan dikonsumsi ulang saat consumer restart, menghasilkan duplikat.

- Pesan mungkin dikirim lebih dari sekali ke broker dan consumer.

![Producer → Message queue → Consumer dengan label "may have duplicate" pada panah-panahnya.](/system-design/assets/20/fig-33.svg)

*Gambar 33 At-least once*

Kasus penggunaan: dengan at-least once, pesan tidak hilang tetapi pesan yang sama mungkin dikirim beberapa kali. Meskipun tidak ideal dari sudut pandang pengguna, semantik ini biasanya cukup untuk kasus di mana duplikasi data bukan masalah besar atau deduplikasi bisa dilakukan di sisi consumer. Misalnya, dengan unique key di tiap pesan, pesan bisa ditolak saat menulis data duplikat ke database.

#### Exactly once

Exactly once adalah semantik pengiriman tersulit diimplementasikan. Ramah bagi pengguna, tetapi mahal bagi performa dan kompleksitas sistem.

![Producer → Message queue → Consumer dengan label "guaranteed once" pada panah-panahnya.](/system-design/assets/20/fig-34.svg)

*Gambar 34 Exactly once*

Kasus penggunaan: yang berkaitan dengan keuangan (pembayaran, trading, akuntansi, dan sebagainya). Exactly once terutama penting saat duplikasi tidak bisa diterima dan layanan hilir atau pihak ketiga tidak mendukung idempotensi.

### Fitur lanjutan

Di bagian ini kita bahas singkat beberapa fitur lanjutan, seperti message filtering, delayed message, dan scheduled message.

#### Message filtering

Topic adalah abstraksi logis yang berisi pesan sejenis. Namun, sebagian consumer group mungkin hanya ingin mengonsumsi pesan subtipe tertentu. Misalnya, sistem pemesanan mengirim semua aktivitas terkait order ke satu topic, tetapi sistem pembayaran hanya peduli pesan terkait checkout dan refund.

Salah satu opsi adalah membuat topic khusus untuk sistem pembayaran dan topic lain untuk sistem pemesanan. Cara ini sederhana, tetapi bisa menimbulkan beberapa kekhawatiran:

- Bagaimana jika sistem lain meminta subtipe pesan berbeda? Haruskah kita membuat topic khusus untuk setiap request consumer?

- Membuang resource karena menyimpan pesan yang sama di beberapa topic.

- Producer harus berubah setiap kali ada kebutuhan consumer baru, karena producer dan consumer kini terkopel ketat.

Karena itu, kita perlu menyelesaikan kebutuhan ini dengan pendekatan berbeda. Untungnya, message filtering datang menyelamatkan.

Solusi naif untuk message filtering adalah consumer mengambil seluruh pesan lalu menyaring yang tidak perlu saat pemrosesan. Pendekatan ini fleksibel tetapi menimbulkan traffic tak perlu yang memengaruhi performa.

Solusi lebih baik adalah memfilter pesan di sisi broker sehingga consumer hanya mendapat pesan yang relevan. Implementasinya perlu pertimbangan hati-hati. Jika pemfilteran data membutuhkan dekripsi atau deserialisasi, performa broker menurun. Selain itu, jika pesan berisi data sensitif, data itu tidak boleh bisa dibaca di message queue.

Karena itu, logika filter di broker tidak boleh mengekstrak payload pesan. Lebih baik menaruh data yang dipakai untuk filtering di metadata pesan, yang bisa dibaca broker secara efisien. Misalnya, kita bisa menempelkan tag ke tiap pesan. Dengan tag, broker bisa memfilter pesan pada dimensi itu. Jika lebih banyak tag ditempel, pesan bisa difilter dalam beberapa dimensi. Jadi daftar tag bisa mendukung sebagian besar kebutuhan filtering. Untuk mendukung logika lebih kompleks seperti rumus matematika, broker butuh grammar parser atau script executor, yang mungkin terlalu berat untuk message queue.

Dengan tag di tiap pesan, consumer bisa berlangganan pesan berdasarkan tag tertentu, seperti ditunjukkan Gambar 35. Pembaca yang tertarik bisa merujuk bahan referensi [15].

![Broker berisi delapan queue bernomor dengan pesan berwarna; Tag filter menyaring sesuai "subscribe with tags" dari Consumer.](/system-design/assets/20/fig-35.svg)

*Gambar 35 Message filtering berdasarkan tag*

#### Delayed message & Scheduled message

Kadang Anda ingin menunda pengiriman pesan ke consumer untuk periode tertentu. Misalnya, order harus ditutup jika tidak dibayar dalam 30 menit setelah dibuat. Pesan verifikasi tertunda (cek apakah pembayaran selesai) dikirim segera tetapi diterima consumer 30 menit kemudian. Saat menerima pesan, consumer memeriksa status pembayaran. Jika belum selesai, order ditutup. Jika tidak, pesan diabaikan.

Berbeda dengan mengirim pesan instan, kita bisa mengirim delayed message ke temporary storage di sisi broker alih-alih langsung ke topic, lalu mengirimkannya ke topic saat waktunya tiba. Desain tingkat tingginya ditunjukkan Gambar 36.

![Producer mengirim instant messages langsung ke Broker, delayed messages ke Temporary storage, lalu "deliver when time's up" ke Broker.](/system-design/assets/20/fig-36.svg)

*Gambar 36 Delayed messages*

Komponen inti sistem mencakup temporary storage dan fungsi pewaktuan.

- Temporary storage bisa satu atau lebih topic pesan khusus.

- Fungsi pewaktuan di luar cakupan, tetapi ada 2 solusi populer:

   - Delay queue khusus dengan level delay yang telah ditentukan [16]. Misalnya, RocketMQ tidak mendukung delayed message dengan presisi waktu sembarang, tetapi mendukung delayed message dengan level tertentu. Level delay pesan adalah 1s, 5s, 10s, 30s, 1m, 2m, 3m, 4m, 6m, 8m, 9m, 10m, 20m, 30m, 1h, dan 2h.

   - Hierarchical time wheel [17].

Scheduled message berarti pesan harus dikirim ke consumer pada waktu yang dijadwalkan. Desain keseluruhannya sangat mirip delayed message.

## Langkah 4 - Penutup

Di bab ini, kita menyajikan desain distributed message queue dengan beberapa fitur lanjutan yang umum ditemukan di data streaming platform. Jika ada waktu tambahan di akhir wawancara, berikut beberapa poin diskusi tambahan:

- Protocol: mendefinisikan aturan, sintaks, dan API pertukaran informasi dan transfer data antar node berbeda. Di distributed message queue, protokol harus mampu:

   - Mencakup semua aktivitas seperti produksi, konsumsi, heartbeat, dan sebagainya.

   - Mentranspor data bervolume besar secara efektif.

   - Memverifikasi integritas dan kebenaran data.

   Beberapa protokol populer adalah Advanced Message Queuing Protocol (AMQP) [18] dan Kafka protocol [19].

- Retry consumption. Jika sebagian pesan gagal dikonsumsi, operasinya perlu dicoba ulang. Agar tidak memblokir pesan masuk, bagaimana mencoba ulang setelah jangka waktu tertentu? Salah satu ide: kirim pesan yang gagal ke retry topic khusus agar dikonsumsi nanti.

- Arsip data historis. Anggap ada mekanisme retensi log berbasis waktu atau kapasitas. Jika consumer perlu memutar ulang pesan historis yang sudah dipangkas, bagaimana caranya? Salah satu solusi: pakai sistem penyimpanan berkapasitas besar seperti HDFS atau object storage untuk menyimpan data historis.

Selamat karena sudah sampai sejauh ini! Tepuk punggung sendiri. Kerja bagus!

## Ringkasan bab

![Ringkasan desain Message Queue: Langkah 1 kebutuhan fungsional dan non-fungsional; Langkah 2 desain tingkat tinggi (model pesan point-to-point dan publish-subscribe, topic, partition, broker, producer/consumer, penyimpanan data/state/metadata, coordination service); Langkah 3 pendalaman (alur producer/consumer, push vs pull, rebalancing, penyimpanan, replikasi, ISR, ACK, skalabilitas, semantik pengiriman, fitur lanjutan); Langkah 4 penutup dan referensi.](/system-design/assets/20/fig-37.webp)

## Bahan referensi
[1] Queue Length Limit: [https://www.rabbitmq.com/docs/maxlength](https://www.rabbitmq.com/docs/maxlength)

[2] Apache ZooKeeper - Wikipedia: [https://en.wikipedia.org/wiki/Apache_ZooKeeper](https://en.wikipedia.org/wiki/Apache_ZooKeeper)

[3] etcd: [https://etcd.io/](https://etcd.io/)

[4] Comparison of disk and memory performance: [https://deliveryimages.acm.org/10.1145/1570000/1563874/jacobs3.jpg](https://deliveryimages.acm.org/10.1145/1570000/1563874/jacobs3.jpg)

[5] Cyclic redundancy check: [https://en.wikipedia.org/wiki/Cyclic_redundancy_check](https://en.wikipedia.org/wiki/Cyclic_redundancy_check)

[6] Push vs. pull: [https://kafka.apache.org/documentation/#design_pull](https://kafka.apache.org/documentation/#design_pull)

[7] Kafka 2.0 Documentation: [https://kafka.apache.org/20/documentation.html#consumerconfigs](https://kafka.apache.org/20/documentation.html#consumerconfigs)

[8] Kafka No Longer Requires ZooKeeper: [https://towardsdatascience.com/kafka-no-longer-requires-zookeeper-ebfbf3862104](https://towardsdatascience.com/kafka-no-longer-requires-zookeeper-ebfbf3862104)

[9] Martin Kleppmann. (2017). 'Replication' in *Designing Data-Intensive Applications*. O'Reilly Media. pp. 151-197

[10] ISR in Apache Kafka: [https://www.cloudkarafka.com/docs/dictionary.html](https://www.cloudkarafka.com/docs/dictionary.html)

[11] Apache Kafka allow consumers fetch from closest replica: [https://cwiki.apache.org/confluence/display/KAFKA/KIP-392%3A+Allow+consumers+to+fetch+from+closest+replica](https://cwiki.apache.org/confluence/display/KAFKA/KIP-392%3A+Allow+consumers+to+fetch+from+closest+replica)

[12] Hands-free Kafka Replication: [https://www.confluent.io/blog/hands-free-kafka-replication-a-lesson-in-operational-simplicity/](https://www.confluent.io/blog/hands-free-kafka-replication-a-lesson-in-operational-simplicity/)

[13] Kafka high watermark: [https://rongxinblog.wordpress.com/2016/07/29/kafka-high-watermark/](https://rongxinblog.wordpress.com/2016/07/29/kafka-high-watermark/)

[14] Kafka mirroring: [https://cwiki.apache.org/confluence/pages/viewpage.action?pageId=27846330](https://cwiki.apache.org/confluence/pages/viewpage.action?pageId=27846330)

[15] Message filtering in RocketMQ: [https://partners-intl.aliyun.com/help/doc-detail/29543.htm](https://partners-intl.aliyun.com/help/doc-detail/29543.htm)

[16] Scheduled messages and delayed messages in Apache RocketMQ: [https://partners-intl.aliyun.com/help/doc-detail/43349.htm](https://partners-intl.aliyun.com/help/doc-detail/43349.htm)

[17] Hashed and hierarchical timing wheels: [http://www.cs.columbia.edu/~nahum/w6998/papers/sosp87-timing-wheels.pdf](http://www.cs.columbia.edu/~nahum/w6998/papers/sosp87-timing-wheels.pdf)

[18] Advanced Message Queuing Protocol: [https://en.wikipedia.org/wiki/Advanced_Message_Queuing_Protocol](https://en.wikipedia.org/wiki/Advanced_Message_Queuing_Protocol)

[19] Kafka protocol guide: [https://kafka.apache.org/protocol](https://kafka.apache.org/protocol)
