# Stock Exchange

Di bab ini, kita merancang electronic stock exchange system.

Fungsi dasar bursa adalah memfasilitasi pencocokan pembeli dan penjual secara efisien. Fungsi fundamental ini tidak berubah sepanjang waktu. Sebelum komputer, orang bertukar barang dengan barter dan saling berteriak agar cocok. Kini order diproses diam-diam oleh superkomputer, dan orang berdagang bukan hanya untuk bertukar produk tetapi juga untuk spekulasi dan arbitrase. Teknologi sangat mengubah lanskap perdagangan dan melipatgandakan volume perdagangan pasar elektronik.

Saat membahas bursa saham, banyak orang membayangkan pemain besar seperti The New York Stock Exchange (NYSE) atau Nasdaq yang sudah ada lebih dari lima puluh tahun. Faktanya ada banyak tipe bursa lain. Sebagian berfokus pada segmentasi vertikal industri keuangan dan mengutamakan teknologi [1], sebagian lain menekankan keadilan [2]. Sebelum masuk desain, penting bertanya ke pewawancara tentang skala dan karakteristik bursa yang dimaksud.

Sebagai gambaran besarnya masalah: NYSE mencocokkan miliaran order per hari [3], dan HKEX sekitar 200 miliar saham per hari [4]. Gambar 1 menunjukkan bursa besar dalam "klub triliun dolar" berdasarkan kapitalisasi pasar.

![Peta dunia dengan hexagon berbagai warna dan ukuran yang mewakili bursa terbesar: NASDAQ-US, NYSE, TMX (Amerika Utara), Deutsche Boerse, Euronext, SIX Swiss Exchange, NASDAQ OMX Nordic (Eropa), Shenzhen, Shanghai, Korea Exchange, Japan Exchange Group, HKEX (Asia), dan ASX (Australia).](/system-design/assets/29/fig-01.webp)

*Gambar 1 Bursa saham terbesar (Sumber: [5])*

## Langkah 1 - Pahami masalah dan tetapkan cakupan desain

Bursa modern adalah sistem rumit dengan kebutuhan ketat pada latensi, throughput, dan ketangguhan. Sebelum mulai, ajukan beberapa pertanyaan klarifikasi.

**Kandidat**: Sekuritas apa yang diperdagangkan? Saham, opsi, atau futures?
**Pewawancara**: Agar sederhana, hanya saham.

**Kandidat**: Tipe operasi order apa yang didukung: pasang order baru, batalkan, atau ganti? Perlu mendukung limit order, market order, atau conditional order?
**Pewawancara**: Perlu mendukung: memasang order baru dan membatalkan order. Untuk tipe order, hanya limit order.

**Kandidat**: Apakah perlu mendukung after-hours trading?
**Pewawancara**: Tidak, cukup jam perdagangan normal.

**Kandidat**: Bisa jelaskan fungsi dasar bursa dan skalanya, misalnya jumlah pengguna, simbol, dan order?
**Pewawancara**: Klien bisa memasang limit order baru atau membatalkannya, dan menerima hasil pencocokan real-time. Klien bisa melihat order book real-time (daftar buy dan sell order). Bursa harus mendukung setidaknya puluhan ribu pengguna yang berdagang bersamaan dan setidaknya 100 simbol. Untuk volume, dukung miliaran order per hari. Bursa juga fasilitas teregulasi, jadi perlu risk check.

**Kandidat**: Bisa jelaskan risk check-nya?
**Pewawancara**: Cukup risk check sederhana. Misalnya pengguna hanya boleh memperdagangkan maksimum 1 juta lembar saham Apple dalam sehari.

**Kandidat**: Saya perhatikan Anda tidak menyebut manajemen wallet pengguna. Perlu dipertimbangkan juga?
**Pewawancara**: Tangkapan bagus! Pastikan pengguna punya dana cukup saat memasang order. Jika order menunggu di order book untuk dicocokkan, dana yang dibutuhkan harus ditahan agar tidak overspending.

### Kebutuhan non-fungsional

Setelah kebutuhan fungsional jelas, tentukan kebutuhan non-fungsional. Kebutuhan seperti "setidaknya 100 simbol" dan "puluhan ribu pengguna" menunjukkan skala bursa kecil-menengah, dan desain harus bisa diperluas untuk lebih banyak simbol dan pengguna. Banyak pewawancara memakai ekstensibilitas sebagai area pertanyaan lanjutan.

- **Availability.** Setidaknya 99,99%. Ketersediaan krusial untuk bursa. Downtime, bahkan beberapa detik, bisa merusak reputasi.

- **Fault tolerance.** Butuh toleransi kegagalan dan mekanisme pemulihan cepat untuk membatasi dampak insiden produksi.

- **Latency.** Latensi round-trip harus level milidetik, terutama 99th percentile. Latensi diukur dari market order masuk ke bursa sampai order kembali sebagai eksekusi terisi. 99th percentile yang terus tinggi merusak pengalaman sebagian kecil pengguna.

- **Security.** Bursa harus punya sistem manajemen akun. Untuk kepatuhan hukum, bursa melakukan KYC (Know Your Client) sebelum akun baru dibuka. Untuk resource publik seperti halaman market data, lindung dari serangan distributed denial-of-service (DDoS) [6].

### Estimasi back-of-the-envelope

- 100 simbol

- 1 miliar order per hari

- NYSE buka Senin–Jumat 9:30–16:00 Eastern Time, total 6,5 jam.

- QPS: 1 miliar / 6,5 / 3600 = ~43.000

- Peak QPS: 5 * QPS = 215.000. Volume perdagangan jauh lebih tinggi saat pasar baru buka dan sebelum tutup.

## Langkah 2 - Usulkan desain tingkat tinggi dan dapatkan persetujuan

Sebelum masuk desain tingkat tinggi, mari bahas singkat konsep dan terminologi dasar untuk merancang bursa.

### Dasar-Dasar Bisnis

**Broker**

Sebagian besar klien ritel berdagang di bursa lewat broker. Broker yang mungkin Anda kenal: Charles Schwab, Robinhood, Etrade, Fidelity, dan sebagainya. Broker menyediakan antarmuka ramah bagi pengguna ritel untuk memasang order dan melihat market data.

**Institutional client**

Klien institusi berdagang dalam volume besar memakai perangkat lunak khusus. Kebutuhan tiap institusi berbeda. Misalnya dana pensiun mengutamakan pendapatan stabil. Mereka jarang berdagang, tetapi saat melakukannya volumenya besar. Mereka butuh fitur seperti order splitting untuk meminimalkan market impact [7]. Sebagian hedge fund mengkhususkan diri pada market making dan mendapat pendapatan dari rebate komisi. Mereka butuh kemampuan trading latensi rendah, jadi jelas tidak bisa hanya melihat market data di halaman web atau aplikasi mobile seperti klien ritel.

**Limit order**

Limit order adalah buy atau sell order dengan harga tetap. Ia mungkin tidak langsung cocok, atau hanya cocok sebagian.

**Market order**

Market order tidak menentukan harga. Ia dieksekusi segera pada harga pasar berlaku. Market order mengorbankan biaya demi jaminan eksekusi. Berguna pada kondisi pasar yang bergerak cepat.

**Level market data**

Pasar saham AS punya tiga tier price quote: L1, L2, L3. L1 berisi best bid price, ask price, dan quantity (Gambar 2). Bid price adalah harga tertinggi yang bersedia dibayar pembeli. Ask price adalah harga terendah yang bersedia dijual penjual.

![L1 data APPLE stock: best ask 100.10 (1.800 lembar), best bid 100.08 (2.000 lembar).](/system-design/assets/29/fig-02.svg)

*Gambar 2 Level 1 data*

L2 menyertakan lebih banyak level harga daripada L1 (Gambar 3).

![L2 data: Sell book (ask) 100.10–100.13 dengan kuantitas, Buy book (bid) 100.08–100.05 dengan kuantitas.](/system-design/assets/29/fig-03.svg)

*Gambar 3 Level 2 data*

L3 menunjukkan level harga dan queued quantity di tiap level (Gambar 4).

![L3 data: order individual di tiap level harga pada sell book dan buy book.](/system-design/assets/29/fig-04.svg)

*Gambar 4 Level 3 data*

**Candlestick chart**

Candlestick chart merepresentasikan harga saham pada periode tertentu. Satu candlestick menampilkan harga open, close, high, dan low untuk satu interval waktu. Interval umum: 1 menit, 5 menit, 1 jam, 1 hari, 1 minggu, 1 bulan.

![Satu candlestick: sumbu vertikal menunjukkan High, Open, Close, Low; badan persegi panjang antara Open dan Close, bayangan atas/bawah.](/system-design/assets/29/fig-05.svg)

*Gambar 5 Satu candlestick chart*

**FIX**

FIX protocol [8], singkatan Financial Information eXchange protocol, dibuat 1991. Protokol komunikasi netral vendor untuk bertukar informasi transaksi sekuritas. Berikut contoh transaksi sekuritas dalam FIX:

8=FIX.4.2 | 9=176 | 35=8 | 49=PHLX | 56=PERS | 52=20071123-05:30:00.000 | 11=ATOMNOCCC9990900 | 20=3 | 150=E | 39=E | 55=MSFT | 167=CS | 54=1 | 38=15 | 40=2 | 44=15 | 58=PHLX EQUITY TESTING | 59=0 | 47=C | 32=0 | 31=0 | 151=15 | 14=0 | 6=0 | 10=128 |

Contoh FIX [8]

### Desain tingkat tinggi

Sekarang dasar konsepnya, mari lihat desain tingkat tinggi pada Gambar 6.

![Arsitektur bursa: client (1) → broker (14) → client gateway (13) → (3) Order Manager (termasuk Wallet, 6) → (4,5) Aggregated Risk Check → (7) Sequencer (8) → (10) Matching Engine (9) ↔ Order Book; Market Data Publisher → Data Service (M1–M3); Reporter (R1–R2); wallet (11) ↔ Wallet DB, order manager ↔ Order DB.](/system-design/assets/29/fig-06.webp)

*Gambar 6 Desain tingkat tinggi*

Mari ikuti perjalanan satu order melalui komponen untuk melihat keseluruhannya.

Pertama, trading flow. Ini critical path dengan kebutuhan latensi ketat. Semuanya harus cepat:

Langkah 1: klien memasang order lewat aplikasi web/mobile broker.

Langkah 2: broker mengirim order ke bursa.

Langkah 3: order masuk bursa lewat client gateway. Gateway melakukan gatekeeping dasar: validasi input, rate limiting, autentikasi, normalisasi, dan sebagainya. Lalu meneruskan ke order manager.

Langkah 4–5: order manager melakukan risk check berdasarkan aturan dari risk manager.

Langkah 6: setelah lolos risk check, order manager memverifikasi dana cukup di wallet.

Langkah 7–9: order dikirim ke matching engine. Saat cocok, matching engine memancarkan dua eksekusi (fill), satu untuk sisi beli dan satu untuk sisi jual. Agar hasil pencocokan deterministik saat diputar ulang, order dan eksekusi diberi sequence di sequencer (dibahas nanti).

Langkah 10–14: eksekusi dikembalikan ke klien.

Berikutnya market data flow: melacak eksekusi dari matching engine ke broker lewat data service.

Langkah M1: matching engine menghasilkan stream eksekusi (fill). Stream dikirim ke market data publisher.

Langkah M2: market data publisher menyusun candlestick chart dan order book dari stream eksekusi dan order, lalu mengirim market data ke data service.

Langkah M3: market data disimpan di storage khusus untuk analitik real-time. Broker terhubung ke data service untuk mendapat market data tepat waktu dan meneruskannya ke klien.

Terakhir reporter flow:

Langkah R1–R2 (reporting flow): reporter mengumpulkan field pelaporan yang diperlukan (client_id, price, quantity, order_type, filled_quantity, remaining_quantity) dari order dan eksekusi, lalu menulis record gabungan ke database.

Perhatikan trading flow (langkah 1–14) berada di critical path, sedangkan market data flow dan reporting flow tidak. Kebutuhan latensinya berbeda.

Sekarang mari periksa ketiga alur lebih rinci.

#### Trading flow

Trading flow ada di critical path bursa. Semuanya harus cepat. Jantungnya matching engine. Mari bahas dulu.

**Matching engine**

Matching engine juga disebut cross engine. Tanggung jawab utamanya:

1. Memelihara order book tiap simbol. Order book adalah daftar buy dan sell order untuk satu simbol. Konstruksinya dijelaskan di bagian model data.

2. Mencocokkan buy dan sell order. Hasil pencocokan adalah dua eksekusi (fill), satu untuk sisi beli dan satu untuk sisi jual. Fungsi pencocokan harus cepat dan akurat.

3. Mendistribusikan stream eksekusi sebagai market data.

Implementasi matching engine yang tersedia tinggi harus menghasilkan pencocokan dalam urutan deterministik. Artinya, dengan urutan order masukan yang diketahui, saat diputar ulang matching engine harus menghasilkan urutan eksekusi yang sama. Determinisme ini fondasi ketersediaan tinggi yang dibahas panjang di pendalaman desain.

**Sequencer**

Sequencer adalah komponen kunci yang membuat matching engine deterministik. Ia memberi sequence ID ke setiap order masuk sebelum diproses matching engine. Ia juga memberi sequence ID ke setiap pasangan eksekusi yang diselesaikan matching engine. Dengan kata lain, sequencer punya instance inbound dan outbound, masing-masing memelihara sequence sendiri. Sequence yang dihasilkan harus bilangan berurutan agar nomor yang hilang mudah dideteksi. Lihat Gambar 7.

![Sequencer: Order Manager ↔ Inbound Sequencer → Matching Engine; Matching Engine → Outbound Sequencer → Order Manager.](/system-design/assets/29/fig-07.svg)

*Gambar 7 Inbound dan outbound sequencer*

Order masuk dan eksekusi keluar diberi sequence ID karena:

1. Ketepatan waktu dan keadilan

2. Pemulihan/replay cepat

3. Jaminan exactly-once

Sequencer tidak hanya menghasilkan sequence ID. Ia juga berfungsi sebagai message queue: satu untuk mengirim order masuk ke matching engine, satu lagi untuk mengirim eksekusi kembali ke order manager. Ia juga event store untuk order dan eksekusi. Mirip dua event stream Kafka yang terhubung ke matching engine, satu untuk order masuk dan satu untuk eksekusi keluar. Sebenarnya Kafka bisa dipakai jika latensinya lebih rendah dan lebih terprediksi. Cara sequencer diimplementasikan di lingkungan bursa latensi rendah dibahas di pendalaman desain.

**Order manager**

Order manager menerima order di satu ujung dan eksekusi di ujung lain. Ia mengelola state order. Mari periksa.

Order manager menerima inbound order dari client gateway dan melakukan:

- Mengirim order untuk risk check. Kebutuhan risk check kita sederhana, misalnya memverifikasi volume perdagangan pengguna di bawah $1 juta per hari.

- Memeriksa order terhadap wallet pengguna dan memastikan dana cukup. Wallet dibahas panjang di bab "Digital Wallet"; rujuk bab itu untuk implementasi yang cocok di bursa.

- Mengirim order ke sequencer untuk diberi sequence ID. Order berurut lalu diproses matching engine. Order baru punya banyak atribut, tetapi tidak semua perlu dikirim ke matching engine. Untuk mengurangi ukuran pesan, order manager hanya mengirim atribut yang diperlukan.

Di ujung lain, order manager menerima eksekusi dari matching engine lewat sequencer, lalu mengembalikan eksekusi order yang terisi ke broker lewat client gateway.

Order manager harus cepat, efisien, dan akurat. Ia memelihara state order saat ini. Tantangan mengelola berbagai transisi state adalah sumber kompleksitas utamanya. Di bursa nyata ada puluhan ribu kasus. Event sourcing [9] sangat cocok untuk desain order manager. Desain event sourcing dibahas di pendalaman desain.

**Client gateway**

Client gateway adalah penjaga gerbang bursa. Ia menerima order klien dan merutekannya ke order manager. Gateway menyediakan fungsi yang ditunjukkan Gambar 8.

![Gateway berisi komponen: Auth, Validation, Rate Limit, Normalization, FIXT Support.](/system-design/assets/29/fig-08.svg)

*Gambar 8 Komponen client gateway*

Client gateway berada di critical path dan sensitif latensi. Ia harus tetap ringan dan meneruskan order ke tujuan yang benar secepat mungkin. Fungsi di atas, meskipun kritis, harus selesai secepat mungkin. Menentukan fungsi apa yang ditaruh di gateway dan apa yang ditinggalkan adalah tradeoff desain. Sebagai panduan, fungsi rumit diserahkan ke matching engine dan risk check.

Ada tipe client gateway berbeda untuk klien ritel dan institusional. Pertimbangan utamanya latensi, volume transaksi, dan kebutuhan keamanan. Misalnya market maker menyediakan sebagian besar likuiditas dan menuntut latensi sangat rendah. Gambar 9 menunjukkan koneksi client gateway berbeda ke bursa. Contoh ekstremnya colocation (colo) engine: perangkat lunak trading engine yang berjalan di server yang disewa broker di data center bursa. Latensinya secara harfiah waktu yang dibutuhkan cahaya untuk menempuh jarak dari server colo ke server bursa [10].

![Koneksi gateway: Exchange Website/App → App/Web Gateway (HTTP); Broker/Dealer dan Other API Users → API Gateway (FIX/Non-FIX) dan Colo Engine; gateway → Sharded Services di Exchange.](/system-design/assets/29/fig-09.svg)

*Gambar 9 Client gateway*

#### Market data flow

Market data publisher (MDP) menerima eksekusi (fill) dari matching engine dan membangun order book serta candlestick chart dari stream eksekusi. Order book dan candlestick chart, yang dibahas di bagian model data, bersama-sama disebut market data. Market data dikirim ke data service dan tersedia bagi subscriber. Gambar 10 menunjukkan implementasi MDP dan posisinya di alur market data.

![MDP: Matching Engine → "Orders, matched results" → MDP berisi beberapa Order book → Candlestick Charts → Persistence → Data Service.](/system-design/assets/29/fig-10.svg)

*Gambar 10 Market Data Publisher*

#### Reporting flow

Bagian esensial bursa adalah pelaporan. Reporter tidak di critical path trading, tetapi kritis bagi sistem. Ia menyediakan riwayat perdagangan, pelaporan pajak, pelaporan kepatuhan, settlement, dan sebagainya. Efisiensi dan latensi kritis untuk trading flow, sedangkan reporter kurang sensitif latensi. Akurasi dan kepatuhan adalah faktor kunci reporter.

Praktik umumnya menyatukan atribut dari order masuk dan eksekusi keluar. Order baru hanya berisi detail order, sedangkan eksekusi keluar biasanya hanya berisi order ID, price, quantity, dan status eksekusi. Reporter menggabungkan atribut dari kedua sumber untuk laporan. Gambar 11 menunjukkan hubungan komponen di reporting flow.

![Reporter: Order Manager → orders → Matching Manager; Matching Manager → fills/rejects → Order Manager; Reporter memproses NewOrderReq → NewOrderAck dan Fill → ExecutionReport → Settlement & Clearing, Books & Records → Reporting → DB.](/system-design/assets/29/fig-11.svg)

*Gambar 11 Reporter*

Pembaca yang cermat mungkin menyadari urutan bagian "Langkah 2 - Usulkan desain tingkat tinggi dan dapatkan persetujuan" sedikit berbeda dari bab lain. Di bab ini, desain API dan model data datang setelah desain tingkat tinggi, karena keduanya membutuhkan konsep yang diperkenalkan di desain tingkat tinggi.

### Desain API

Sekarang desain tingkat tinggi dipahami, mari lihat desain API.

Klien berinteraksi dengan bursa lewat broker untuk memasang order, melihat eksekusi, melihat market data, mengunduh data historis untuk analisis, dan sebagainya. Kita memakai konvensi RESTful berikut untuk antarmuka antara broker dan client gateway. Rujuk bagian "Model data" untuk resource yang disebut.

Catatan: REST API mungkin tidak memenuhi kebutuhan latensi klien institusional seperti hedge fund. Perangkat lunak khusus mereka kemungkinan memakai protokol berbeda, tetapi fungsionalitas dasarnya tetap perlu didukung.

**Order**

```
POST /v1/order
```

Endpoint ini memasang order. Butuh autentikasi.

Parameter:

```
symbol: simbol saham. String
side: buy atau sell. String
price: harga limit order. Long
orderType: limit atau market (desain ini hanya limit). String
quantity: jumlah order. Long
```

Response:

Body:

```
id: ID order. Long
creationTime: waktu pembuatan order oleh sistem. Long
filledQuantity: jumlah yang sudah berhasil dieksekusi. Long
remainingQuantity: jumlah yang masih harus dieksekusi. Long
status: new/canceled/filled. String
atribut lain sama dengan parameter input
```

Code:

```
200: berhasil
40x: parameter error/akses ditolak/tidak berwenang
500: server error
```

**Execution**

```
GET /execution?symbol={:symbol}&orderId={:orderId}&startTime={:startTime}&endTime={:endTime}
```

Endpoint ini menanyakan info eksekusi. Butuh autentikasi.

Parameter:

```
symbol: simbol saham. String
orderId: ID order. Opsional. String
startTime: waktu mulai query dalam epoch [11]. Long
endTime: waktu akhir query dalam epoch. Long
```

Response:

Body:

```
executions: array berisi tiap eksekusi dalam cakupan (lihat atribut di bawah). Array
id: ID eksekusi. Long
orderId: ID order. Long
symbol: simbol saham. String
side: buy atau sell. String
price: harga eksekusi. Long
orderType: limit atau market. String
quantity: jumlah terisi. Long
```

Code:

```
200: berhasil
40x: parameter error/tidak ditemukan/akses ditolak/tidak berwenang
500: server error
```

**Order book**

```
GET /marketdata/orderBook/L2?symbol={:symbol}&depth={:depth}
```

Endpoint ini menanyakan info L2 order book untuk simbol dengan kedalaman tertentu.

Parameter:

```
symbol: simbol saham. String
depth: kedalaman order book per sisi. Int
```

Response:

Body:

```
bids: array berisi price dan size. Array
asks: array berisi price dan size. Array
```

Code:

```
200: berhasil
40x: parameter error/tidak ditemukan/akses ditolak/tidak berwenang
500: server error
```

**Harga historis (candlestick chart)**

```
GET /marketdata/candles?symbol={:symbol}&resolution={:resolution}&startTime={:startTime}&endTime={:endTime}
```

Endpoint ini menanyakan data candlestick chart untuk simbol pada rentang waktu dan resolusi tertentu.

Parameter:

```
symbol: simbol saham. String
resolution: panjang jendela candlestick dalam detik. Long
startTime: waktu mulai jendela dalam epoch. Long
endTime: waktu akhir jendela dalam epoch. Long
```

Response:

Body:

```
candles: array berisi data tiap candlestick (atribut di bawah). Array
open: harga open tiap candlestick. Double
close: harga close tiap candlestick. Double
high: harga high tiap candlestick. Double
low: harga low tiap candlestick. Double
```

Code:

```
200: berhasil
40x: parameter error/tidak ditemukan/akses ditolak/tidak berwenang
500: server error
```

### Model data

Ada tiga tipe data utama di bursa. Mari jelajahi satu per satu:

- Product, order, dan execution

- Order book

- Candlestick chart

#### Product, order, execution

Product mendeskripsikan atribut simbol yang diperdagangkan: tipe produk, trading symbol, simbol tampilan UI, mata uang settlement, lot size, tick size, dan sebagainya. Data ini jarang berubah dan terutama untuk tampilan UI. Bisa disimpan di database apa pun dan sangat mudah di-cache.

Order merepresentasikan instruksi masuk untuk buy atau sell. Execution merepresentasikan hasil pencocokan keluar, juga disebut fill. Tidak setiap order punya eksekusi. Output matching engine berisi dua eksekusi untuk sisi beli dan jual dari order yang cocok.

Gambar 12 adalah diagram model logis yang menunjukkan relasi ketiga entitas. Ini bukan skema database.

![Model logis: Order (orderID, productID, price, quantity, side, orderStatus, orderType, timeInForce, symbol, userID, clientOrderID, broker, accountID, entryTime, transactionTime) 1:0..n Execution (execID, orderID, atribut mirip, feeCurrency, feeRate, feeAmount, execStatus, ...); keduanya terkait Product (productID, ...).](/system-design/assets/29/fig-12.png)

*Gambar 12 Product, order, execution*

Order dan eksekusi adalah data terpenting di bursa. Keduanya muncul di ketiga alur dengan bentuk sedikit berbeda:

- Di jalur trading kritis, order dan eksekusi tidak disimpan di database. Untuk performa, jalur ini mengeksekusi perdagangan di memori dan memanfaatkan hard disk atau shared memory untuk mempersistenkan dan berbagi order serta eksekusi. Khususnya, order dan eksekusi disimpan di sequencer untuk pemulihan cepat, dan data diarsipkan setelah pasar tutup. Implementasi sequencer yang efisien dibahas di pendalaman desain.

- Reporter menulis order dan eksekusi ke database untuk pelaporan seperti rekonsiliasi dan pajak.

- Eksekusi diteruskan ke market data processor untuk merekonstruksi order book dan candlestick chart. Tipe data ini dibahas berikutnya.

#### Order book

Order book adalah daftar buy dan sell order untuk sekuritas atau instrumen finansial tertentu, diorganisasi berdasarkan level harga [12] [13]. Ini struktur data kunci di matching engine untuk pencocokan cepat. Struktur data order book yang efisien harus memenuhi:

- Waktu lookup konstan. Operasi: mendapat volume pada level harga atau antar level.

- Operasi add/cancel/execute cepat, sebaiknya O(1). Operasi: memasang order baru, membatalkan, mencocokkan.

- Update cepat. Operasi: mengganti order.

- Query best bid/ask.

- Iterasi level harga.

Mari telusuri contoh eksekusi order terhadap order book seperti Gambar 13.

![Order book APPLE: Sell book ask 100.13–100.10 (best ask 100.10), Buy book bid 100.05–100.08 (best bid 100.08); buy order 2700 lembar mencocokkan semua di best ask dan sebagian di 100.11.] (assets/29/fig-13.svg)

*Gambar 13 Limit order book diilustrasikan*

Pada contoh di atas, ada market buy order besar untuk 2700 lembar Apple. Buy order mencocokkan semua sell order di queue best ask dan sell order pertama di queue harga 100.11. Setelah order besar itu terpenuhi, spread bid/ask melebar dan harga naik satu level (best ask kini 100.11).

Potongan kode berikut menunjukkan implementasi order book.

```
class PriceLevel{
    private Price limitPrice;
    private long totalVolume;
    private List<Order> orders;
}
class Book<Side> {
    private Side side;
    private Map<Price, PriceLevel> limitMap;
}
class OrderBook {
    private Book<Buy> buyBook;
    private Book<Sell> sellBook;
    private PriceLevel bestBid;
    private PriceLevel bestOffer;
    private Map<OrderID, Order> orderMap;
}
```

Apakah kode memenuhi semua kebutuhan desain? Misalnya saat menambah/membatalkan limit order, apakah kompleksitas waktunya O(1)? Jawabannya tidak karena memakai list biasa (***private** List<Order> orders*). Agar lebih efisien, ubah struktur "orders" menjadi doubly-linked list agar operasi penghapusan (cancel dan match) juga O(1). Mari tinjau caranya:

1. Memasang order baru berarti menambahkan *Order* baru di ekor *PriceLevel*. O(1) untuk doubly-linked list.

2. Mencocokkan order berarti menghapus *Order* dari kepala PriceLevel. O(1) untuk doubly-linked list.

3. Membatalkan order berarti menghapus *Order* dari OrderBook. Kita memanfaatkan *Map<OrderID, Order> orderMap* di *OrderBook* untuk menemukan order dalam O(1). Setelah ditemukan, jika "orders" adalah singly-linked list, kode harus menelusuri seluruh list untuk menemukan pointer sebelumnya sebelum menghapus. Itu O(n). Karena kini doubly-linked, order itu sendiri punya pointer ke order sebelumnya, sehingga bisa dihapus tanpa menelusuri seluruh list.

Gambar 14 menjelaskan bagaimana ketiga operasi bekerja.

![Place, match, cancel dalam O(1): limitMap <Price, PriceLevel>; tiap PriceLevel punya DoubleLinkedList<Order>; order baru ditambahkan di ekor (1), order yang cocok dihapus dari kepala (2), order dibatalkan lewat orderMap (3).](/system-design/assets/29/fig-14.svg)

*Gambar 14 Pasang, cocokkan, batalkan order dalam O(1)*

Detail lebih lanjut ada di bahan referensi [14].

Perlu dicatat struktur data order book juga banyak dipakai market data processor untuk merekonstruksi data L1, L2, L3 dari stream eksekusi matching engine.

#### Candlestick chart

Candlestick chart adalah struktur data kunci lain (bersama order book) di market data processor untuk menghasilkan market data.

Kita memodelkannya dengan class Candlestick dan CandlestickChart. Saat interval candlestick habis, instance Candlestick baru dibuat untuk interval berikutnya dan ditambahkan ke linked list di CandlestickChart.

```
class Candlestick {
    private long openPrice;
    private long closePrice;
    private long highPrice;
    private long lowPrice;
    private long volume;
    private long timestamp;
    private int interval;
}
class CandlestickChart {
    private LinkedList<Candlestick> sticks;
}
```

Melacak riwayat harga di candlestick chart untuk banyak simbol dan banyak interval memakan banyak memori. Cara mengoptimalkannya:

1. Pakai ring buffer yang dialokasikan lebih dulu untuk menyimpan stick, mengurangi alokasi objek baru.

2. Batasi jumlah stick di memori dan persistenkan sisanya ke disk.

Optimasi ini diperiksa di bagian "Market data publisher" pada pendalaman desain.

Market data biasanya dipersistenkan di database kolumnar in-memory (misalnya KDB [15]) untuk analitik real-time. Setelah pasar tutup, data dipersistenkan di database historis.

## Langkah 3 - Pendalaman desain

Sekarang kita paham cara kerja bursa pada tingkat tinggi, mari selidiki bagaimana bursa modern berevolusi. Seperti apa bursa modern? Jawabannya mungkin mengejutkan. Sebagian bursa besar menjalankan hampir semuanya di satu server raksasa. Meskipun terdengar ekstrem, banyak pelajaran baik bisa diambil darinya.

Mari masuk.

### Performa

Seperti di kebutuhan non-fungsional, latensi sangat penting untuk bursa. Tidak hanya rata-rata latensi harus rendah, latensi keseluruhan juga harus stabil. Ukuran kestabilan yang baik adalah 99th percentile latency.

Latensi bisa diurai menjadi komponennya:

```
Latency = ∑executionTimeAlongCriticalPath
```

Ada dua cara mengurangi latensi:

1. Kurangi jumlah tugas di critical path.

2. Persingkat waktu tiap tugas:

   1. Dengan mengurangi atau menghilangkan penggunaan jaringan dan disk.

   2. Dengan mengurangi waktu eksekusi tiap tugas.

Poin pertama: seperti di desain tingkat tinggi, critical path trading meliputi:

```
gateway -> order manager -> sequencer -> matching engine
```

Critical path hanya berisi komponen yang perlu; bahkan logging dihilangkan dari critical path demi latensi rendah.

Poin kedua: di desain tingkat tinggi, komponen critical path berjalan di server terpisah yang terhubung jaringan. Round-trip latensi jaringan sekitar 500 mikrodetik. Jika beberapa komponen berkomunikasi lewat jaringan di critical path, total latensi jaringan menjadi satuan milidetik. Selain itu sequencer adalah event store yang mempersistenkan event ke disk. Bahkan dengan desain efisien yang memanfaatkan tulis sekuensial, latensi akses disk masih puluhan milidetik. Untuk angka latensi jaringan dan disk, lihat "Latency Numbers Every Programmer Should Know" [16].

Dengan latensi jaringan dan disk, total latensi end-to-end menjadi puluhan milidetik. Angka itu terhormat di awal era bursa, tetapi tidak cukup saat bursa bersaing untuk latensi ultra-rendah.

Untuk tetap unggul, bursa berevolusi mengurangi latensi end-to-end critical path menjadi puluhan mikrodetik, terutama dengan mengurangi atau menghilangkan latensi jaringan dan disk. Desain yang teruji menaruh semuanya di satu server. Saat semua komponen di satu server, mereka bisa berkomunikasi lewat mmap [17] sebagai event store (dibahas nanti).

Gambar 15 menunjukkan desain latensi rendah dengan semua komponen di satu server:

![Satu server: Order Manager, Matching Engine, Market Data Publisher masing-masing dengan Application Loop; semua berbagi segmen mmap; Reporter, Logging, Aggregated Risk Check, Position Keeper juga mengakses mmap.](/system-design/assets/29/fig-15.svg)

*Gambar 15 Desain bursa satu server latensi rendah*

Beberapa keputusan desain menarik untuk diperiksa.

Pertama application loop. Application loop adalah konsep menarik: ia terus melakukan polling tugas dalam while loop dan menjadi mekanisme eksekusi tugas utama. Untuk memenuhi anggaran latensi ketat, hanya tugas paling kritis yang diproses application loop. Tujuannya mengurangi waktu eksekusi tiap komponen dan menjamin waktu eksekusi sangat terprediksi (99th percentile rendah). Tiap kotak di diagram adalah komponen, yaitu proses di server. Untuk memaksimalkan efisiensi CPU, tiap application loop single-threaded dan thread-nya dipin ke core CPU tetap. Contoh order manager:

![Order Manager: Input Thread/Netloop menerima orders → dispatch → Application Loop Thread (tugas bertumpuk) → update → Order State; Application Loop Thread dipin ke CPU 1.](/system-design/assets/29/fig-16.svg)

*Gambar 16 Application loop thread di Order Manager*

Pada diagram ini application loop order manager dipin ke CPU 1. Keuntungannya besar:

1. Tidak ada context switch [18]. CPU 1 sepenuhnya dialokasikan untuk application loop order manager.

2. Tidak ada lock, jadi tidak ada lock contention, karena hanya satu thread yang memperbarui state.

Keduanya berkontribusi pada 99th percentile latency yang rendah.

Tradeoff CPU pinning: kode lebih rumit. Engineer harus cermat menganalisis waktu tiap tugas agar thread application loop tidak terpakai terlalu lama, karena bisa memblokir tugas berikutnya.

Berikutnya mmap di tengah Gambar 15. "mmap" merujuk system call UNIX yang memenuhi POSIX bernama `mmap(2)` untuk memetakan file ke memori proses.

`mmap(2)` menyediakan mekanisme berbagi memori berperforma tinggi antarproses. Keunggulannya berlipat saat file pendukung berada di `/dev/shm`, file system berbasis memori. Saat `mmap(2)` dilakukan pada file di `/dev/shm`, akses ke shared memory tidak menyebabkan akses disk sama sekali.

Bursa modern memanfaatkannya untuk menghilangkan sebanyak mungkin akses disk dari critical path. `mmap(2)` dipakai di server untuk mengimplementasikan message bus tempat komponen critical path berkomunikasi. Jalur komunikasinya tanpa akses jaringan atau disk, dan mengirim pesan di mmap message bus memakan waktu submikrodetik. Dengan mmap sebagai event store, ditambah paradigma event sourcing yang dibahas berikutnya, bursa modern bisa membangun microservice latensi rendah di dalam satu server.

### Event sourcing

Event sourcing dibahas di bab "Digital Wallet". Rujuk bab itu untuk ulasan mendalam.

Konsepnya tidak sulit. Pada aplikasi tradisional, state dipersistenkan di database. Saat ada masalah, sumbernya sulit dilacak. Database hanya menyimpan state saat ini, tanpa catatan event yang membentuknya.

Pada event sourcing, alih-alih menyimpan state saat ini, disimpan log immutable semua event yang mengubah state. Event ini adalah sumber kebenaran emas. Lihat Gambar 17 untuk perbandingan.

![Perbandingan: Non-event sourcing menyimpan Order V1 (New) → V2 (Filled) dan tabel Order; Event sourcing menyimpan Event Sequence 100 NewOrderEvent, 101 OrderFilledEvent, lalu memutar ulang untuk merekonstruksi state.](/system-design/assets/29/fig-17.svg)

*Gambar 17 Non-event sourcing vs event sourcing*

Di kiri skema database klasik yang melacak status order, tetapi tidak berisi info bagaimana order sampai ke state itu. Di kanan padanan event sourcing yang melacak semua event pengubah status order dan bisa memulihkan state dengan memutar ulang event secara berurutan.

Gambar 18 menunjukkan desain event sourcing memakai mmap event store sebagai message bus. Ini sangat mirip model Pub-Sub Kafka. Sebenarnya, jika tidak ada kebutuhan latensi ketat, Kafka bisa dipakai.

![Desain event sourcing: Gateway mengubah FIX menjadi SBE (NewOrderEvent) → Event Store Client (mmap); Matching Engine (Order Manager memvalidasi/update Order State, Matching Core) mengambil event, menghasilkan OrderFilledEvent; Market Data Publisher dan Reporter berlangganan event store.](/system-design/assets/29/fig-18.svg)

*Gambar 18 Desain event sourcing*

Pada diagram, domain eksternal berkomunikasi dengan domain trading memakai FIX yang diperkenalkan di Dasar-Dasar Bisnis.

- Gateway mengubah FIX menjadi "FIX over Simple Binary Encoding" (SBE) untuk encoding cepat dan ringkas, lalu mengirim tiap order sebagai NewOrderEvent lewat Event Store Client dalam format yang telah ditentukan.

- Order manager (tertanam di matching engine) menerima NewOrderEvent dari event store, memvalidasinya, dan menambahkannya ke state order internal. Order lalu dikirim ke matching core.

- Jika order cocok, OrderFilledEvent dibuat dan dikirim ke event store.

- Komponen lain seperti market data processor dan reporter berlangganan event store dan memproses event sesuai perannya.

Desain ini mengikuti desain tingkat tinggi, dengan beberapa penyesuaian agar bekerja lebih efisien dalam paradigma event sourcing.

Perbedaan pertama: order manager. Order manager menjadi library yang bisa dipakai ulang dan tertanam di berbagai komponen. Ini masuk akal karena state order penting bagi banyak komponen. Memiliki order manager terpusat yang diperbarui/ditanyakan komponen lain akan merusak latensi, terutama jika komponen itu tidak di critical path trading seperti reporter. Meskipun tiap komponen memelihara state order sendiri, event sourcing menjamin state identik dan bisa diputar ulang.

Perbedaan kunci lain: sequencer tidak terlihat. Kemanakah ia?

Dengan event sourcing, kita punya satu event store untuk semua pesan. Entri event store berisi field "sequence" yang diinjeksikan sequencer.

Hanya ada satu sequencer per event store. Banyak sequencer praktik buruk karena mereka berebut hak menulis ke event store. Di sistem sibuk seperti bursa, banyak waktu terbuang untuk lock contention. Karena itu sequencer adalah single writer yang memberi urutan event sebelum dikirim ke event store. Berbeda dari sequencer di desain tingkat tinggi yang juga message store, sequencer di sini hanya melakukan satu hal sederhana dan sangat cepat. Gambar 19 menunjukkan desain sequencer di lingkungan memory-map (MMap).

Sequencer menarik event dari ring buffer lokal tiap komponen. Untuk tiap event, ia menempelkan sequence ID dan mengirimnya ke event store. Sequencer cadangan bisa disiapkan untuk ketersediaan tinggi jika sequencer utama down.

![Sequencer: Gateway → ring buffer (1); Matching Engine → ring buffer; (2) kedua ring buffer ke Sequencer; (3) Sequencer → Event Store (mmap).](/system-design/assets/29/fig-19.png)

*Gambar 19 Contoh desain Sequencer*

### Ketersediaan tinggi

Untuk ketersediaan tinggi, desain kita menargetkan 4 nines (99,99%). Artinya bursa hanya boleh downtime 8,64 detik per hari. Ini menuntut pemulihan hampir seketika jika layanan down.

Untuk mencapai ketersediaan tinggi, pertimbangkan:

- Pertama, identifikasi single point of failure di arsitektur bursa. Misalnya kegagalan matching engine bisa jadi bencana. Karena itu disiapkan instance redundan di samping instance primary.

- Kedua, deteksi kegagalan dan keputusan failover ke instance backup harus cepat.

Untuk layanan stateless seperti client gateway, mudah diskalakan horizontal dengan menambah server. Untuk komponen stateful seperti order manager dan matching engine, state harus bisa disalin ke replica.

Gambar 20 menunjukkan contoh penyalinan data. Matching engine "hot" berperan sebagai instance primary, dan engine "warm" menerima serta memproses event yang persis sama tetapi tidak mengirim event apa pun ke event store. Saat primary down, instance warm langsung mengambil alih dan mengirim event. Saat instance warm down, setelah restart ia selalu bisa memulihkan semua state dari event store. Event sourcing sangat cocok untuk arsitektur bursa. Determinismenya membuat pemulihan state mudah dan akurat.

![Hot-warm matching engine: Hot menerima NewOrderEvent → Event Store; Warm menerima NewOrderEvent yang sama, memproses, tanpa output; keduanya berbagi Event Store (mmap).](/system-design/assets/29/fig-20.svg)

*Gambar 20 Hot-warm matching engine*

Kita perlu mekanisme mendeteksi masalah di primary. Selain monitoring hardware dan proses, matching engine bisa mengirim heartbeat. Jika heartbeat tidak diterima tepat waktu, mungkin ada masalah.

Masalah desain hot-warm: hanya bekerja dalam batas satu server. Untuk ketersediaan tinggi, konsep ini harus diperluas ke beberapa mesin bahkan data center. Dalam setup itu, seluruh server hot atau warm, dan seluruh event store direplikasi dari server hot ke semua replica warm. Mereplikasi seluruh event store antarmesin butuh waktu. Kita bisa memakai reliable UDP [19] untuk menyiarkan pesan event ke semua server warm secara efisien. Lihat desain Aeron [20] sebagai contoh.

Berikutnya kita bahas perbaikan desain hot-warm untuk ketersediaan tinggi.

### Fault tolerance

Desain hot-warm relatif sederhana dan bekerja cukup baik, tetapi bagaimana jika instance warm juga down? Ini kejadian berprobabilitas rendah tetapi katastrofik, jadi harus disiapkan.

Perusahaan teknologi besar menghadapinya dengan mereplikasi data inti ke data center di beberapa kota untuk mengurangi risiko bencana alam seperti gempa atau pemadaman listrik besar. Untuk sistem fault-tolerant, banyak pertanyaan harus dijawab:

1. Jika primary down, bagaimana dan kapan memutuskan failover ke backup?

2. Bagaimana memilih leader di antara backup instance?

3. Berapa recovery time yang dibutuhkan (RTO - Recovery Time Objective)?

4. Fungsionalitas apa yang perlu dipulihkan (RPO - Recovery Point Objective)? Bisakah sistem beroperasi dalam kondisi terdegradasi?

Mari jawab satu per satu.

Pertama, pahami arti "down". Tidak sesederhana kelihatannya. Pertimbangkan:

1. Sistem bisa mengirim false alarm yang menyebabkan failover tak perlu.

2. Bug kode bisa menyebabkan primary down, dan bug yang sama bisa menjatuhkan backup setelah failover. Saat semua backup tersungkur, sistem tidak tersedia.

Ini masalah sulit. Beberapa saran: saat sistem baru dirilis, failover mungkin dilakukan manual. Hanya setelah cukup banyak sinyal dan pengalaman operasional serta keyakinan pada sistem, proses deteksi kegagalan diotomasi. Chaos engineering [21] adalah praktik baik untuk memunculkan edge case dan mempercepat pengalaman operasional.

Setelah keputusan failover dibuat dengan benar, bagaimana memilih server pengganti? Ini masalah yang sudah dipahami baik. Banyak algoritma leader election teruji. Kita pakai Raft [22] sebagai contoh.

Gambar 21 menunjukkan klaster Raft lima server dengan event store masing-masing. Leader saat ini mengirim data ke semua instance lain (follower). Minimum suara untuk operasi di Raft adalah (N/2 + 1), dengan N jumlah anggota. Pada contoh, minimumnya 3.

Diagram berikut (Gambar 21) menunjukkan follower menerima event baru dari leader lewat RPC. Event disimpan ke mmap event store milik follower.

![Replikasi event di klaster Raft: Hot Matching Engine → Event Store; Warm Matching Engine membaca; Event Store terdiri dari lima segmen mmap; AppendEntries RPC menyalin event ke follower.](/system-design/assets/29/fig-21.svg)

*Gambar 21 Replikasi event di klaster Raft*

Leader election singkat: leader mengirim heartbeat (AppendEntries tanpa konten) ke follower. Jika follower tidak menerima heartbeat selama periode tertentu, election timeout terpicu dan memulai pemilihan baru. Follower pertama yang mencapai timeout menjadi kandidat dan meminta suara follower lain (RequestVote). Jika mendapat mayoritas suara, ia menjadi leader baru. Jika term-nya lebih rendah dari node baru, ia tidak bisa menjadi leader. Jika beberapa follower menjadi kandidat bersamaan, terjadi "split vote". Dalam kasus itu election timeout dan pemilihan baru dimulai. Lihat Gambar 22.

![Garis waktu term Raft 1-5: kotak teal Election di awal Term 1, 2, 4; Term 4 berisi "Split Vote"; Term 3 tanpa election.](/system-design/assets/29/fig-22.svg)

*Gambar 22 Term Raft (Sumber: [23])*

Berikutnya recovery time. Recovery Time Objective (RTO) adalah lama aplikasi boleh down tanpa kerusakan signifikan bagi bisnis. Untuk bursa saham, RTO harus level detik, yang pasti membutuhkan failover otomatis. Karena itu layanan dikategorikan berdasarkan prioritas dan strategi degradasi didefinisikan untuk mempertahankan level layanan minimum.

Terakhir toleransi kehilangan data. Recovery Point Objective (RPO) adalah jumlah data yang boleh hilang sebelum kerusakan signifikan, yaitu toleransi kehilangan. Dalam praktik, ini berarti backup data yang sering. Untuk bursa saham, kehilangan data tidak bisa diterima, jadi RPO mendekati nol. Dengan Raft, ada banyak salinan data dan dijamin tercapai konsensus state di antara node klaster. Jika leader crash, leader baru harus langsung berfungsi.

### Algoritma pencocokan

Mari sedikit menyimpang dan masuk ke algoritma pencocokan. Pseudocode berikut menjelaskan cara pencocokan bekerja pada tingkat tinggi.

```
Context handleOrder(OrderBook orderBook, OrderEvent orderEvent) {
    if (orderEvent.getSequenceId() != nextSequence) {
        return Error(OUT_OF_ORDER, nextSequence);
    }

    if (!validateOrder(symbol, price, quantity)) {
        return ERROR(INVALID_ORDER, orderEvent);
    }

    Order order = createOrderFromEvent(orderEvent);
    switch (msgType):
        case NEW:
            return handleNew(orderBook, order);
        case CANCEL:
            return handleCancel(orderBook, order);
        default:
            return ERROR(INVALID_MSG_TYPE, msgType);

}

Context handleNew(OrderBook orderBook, Order order) {
    if (BUY.equals(order.side)) {
        return match(orderBook.sellBook, order);
    } else {
        return match(orderBook.buyBook, order);
    }
}

Context handleCancel(OrderBook orderBook, Order order) {
    if (!orderBook.orderMap.contains(order.orderId)) {
        return ERROR(CANNOT_CANCEL_ALREADY_MATCHED, order);
    }
    removeOrder(order);
    setOrderStatus(order, CANCELED);
    return SUCCESS(CANCEL_SUCCESS, order);
}

Context match(OrderBook book, Order order) {
    Quantity leavesQuantity = order.quantity - order.matchedQuantity;
    Iterator<Order> limitIter = book.limitMap.get(order.price).orders;
    while (limitIter.hasNext() && leavesQuantity > 0) {
        Quantity matched = min(limitIter.next.quantity, order.quantity);
        order.matchedQuantity += matched;
        leavesQuantity = order.quantity - order.matchedQuantity;
        remove(limitIter.next);
        generateMatchedFill();
    }
    return SUCCESS(MATCH_SUCCESS, order);
}
```

Pseudocode memakai algoritma FIFO (First In First Out). Order yang masuk lebih dulu pada level harga tertentu dicocokkan lebih dulu, dan yang terakhir dicocokkan terakhir.

Ada banyak algoritma pencocokan. Algoritma ini umum dipakai perdagangan futures. Misalnya FIFO dengan LMM (Lead Market Maker) mengalokasikan sejumlah kuantitas ke LMM berdasarkan rasio yang telah ditentukan di depan antrean FIFO, hak istimewa yang dinegosiasikan perusahaan LMM dengan bursa. Algoritma lain bisa dilihat di situs CME [24]. Algoritma pencocokan juga dipakai di banyak skenario lain, salah satu tipikalnya dark pool [25].

### Determinisme

Ada determinisme fungsional dan determinisme latensi. Determinisme fungsional sudah dibahas di bagian sebelumnya. Keputusan desain seperti sequencer dan event sourcing menjamin bahwa jika event diputar ulang dalam urutan sama, hasilnya sama.

Dengan determinisme fungsional, waktu aktual terjadinya event biasanya tidak penting. Yang penting urutan event. Di Gambar 23, timestamp event dari titik-titik diskret tidak beraturan di dimensi waktu dikonversi menjadi titik kontinu, dan waktu untuk replay/recovery bisa sangat berkurang.

![Dua garis waktu: atas enam event berurutan pada sumbu waktu, bawah rangkaian event tak bernama dengan frekuensi lebih tinggi pada rentang waktu yang sama.] (assets/29/fig-23.svg)

*Gambar 23 Waktu dalam event sourcing*

Determinisme latensi berarti latensi hampir sama untuk tiap trade melewati sistem. Ini kunci bisnisnya. Ada cara matematis mengukurnya: 99th percentile latency, atau lebih ketat 99,99th percentile latency. HdrHistogram [26] bisa dipakai untuk menghitung latensi. Jika 99th percentile rendah, bursa memberi performa stabil untuk hampir semua trade.

Penting menyelidiki fluktuasi latensi besar. Misalnya di Java, safe point sering jadi penyebab. Garbage collection Stop-the-World HotSpot JVM [27] adalah contoh terkenal.

Sekian pendalaman critical path trading. Di sisa bab, kita melihat aspek menarik lainnya dari bagian bursa yang lain.

### Optimasi market data publisher

Seperti terlihat di algoritma pencocokan, data L3 order book memberi pandangan pasar yang lebih baik. Data candlestick harian gratis bisa didapat dari Google Finance, tetapi data L2/L3 yang lebih detail mahal. Banyak hedge fund merekam data sendiri lewat API real-time bursa untuk membangun candlestick chart dan chart analisis teknikal mereka.

Market data publisher (MDP) menerima hasil pencocokan dari matching engine dan membangun ulang order book serta candlestick chart berdasarkan itu. Ia lalu mempublikasikan data ke subscriber.

Rebuild order book mirip pseudocode di bagian algoritma pencocokan. MDP adalah layanan bertingkat. Misalnya klien ritel hanya bisa melihat 5 level data L2 secara default dan harus membayar ekstra untuk 10 level. Memori MDP tidak bisa tumbuh terus, jadi candlestick harus dibatasi. Rujuk bagian model data untuk candlestick chart. Desain MDP ada di Gambar 24.

![MDP: Matching Engine → Orders, matched results → MDP berisi Order book (beberapa instance) → Candlestick Charts (1 menit, 1 jam, 1 hari) → Persistence.](/system-design/assets/29/fig-24.webp)

*Gambar 24 Market Data Publisher*

Desain ini memakai ring buffer. Ring buffer, juga disebut circular buffer, adalah queue berukuran tetap dengan ekor tersambung ke kepala. Producer terus menghasilkan data dan satu atau lebih consumer mengambilnya. Ruang ring buffer dialokasikan lebih dulu. Tidak ada pembuatan atau dealokasi objek. Strukturnya juga lock-free. Ada teknik lain agar lebih efisien. Misalnya padding memastikan sequence number ring buffer tidak pernah satu cache line dengan hal lain. Detail di [28].

### Keadilan distribusi market data

Dalam perdagangan saham, latensi lebih rendah dari yang lain ibarat punya oracle yang bisa melihat masa depan. Untuk bursa teregulasi, penting menjamin semua penerima market data mendapatkannya pada waktu yang sama. Mengapa penting? Misalnya MDP memegang daftar subscriber, dan urutannya ditentukan urutan koneksi ke publisher, yang pertama selalu menerima data lebih dulu. Bayangkan apa yang terjadi: klien cerdas akan berebut menjadi yang pertama di daftar saat pasar buka.

Ada beberapa cara meredam. Multicast memakai reliable UDP adalah solusi baik untuk menyiarkan update ke banyak peserta sekaligus. MDP juga bisa memberi urutan acak saat subscriber terhubung. Mari lihat multicast lebih rinci.

### Multicast

Data di internet dikirim dengan tiga tipe protokol. Mari lihat singkat.

1. Unicast: dari satu sumber ke satu tujuan.

2. Broadcast: dari satu sumber ke seluruh subnetwork.

3. Multicast: dari satu sumber ke sekumpulan host yang bisa berada di subnetwork berbeda.

Multicast protokol yang umum di desain bursa. Dengan mengonfigurasi beberapa receiver di grup multicast yang sama, secara teori mereka menerima data pada waktu yang sama. Namun UDP tidak andal dan datagram mungkin tidak sampai ke semua receiver. Ada solusi untuk menangani retransmisi [29].

### Colocation

Masih seputar keadilan, fakta bahwa banyak bursa menawarkan layanan colocation, menempatkan server hedge fund atau broker di data center yang sama dengan bursa. Latensi memasang order ke matching engine sebanding panjang kabel. Colocation tidak melanggar keadilan. Bisa dianggap layanan VIP berbayar.

### Keamanan jaringan

Bursa biasanya menyediakan antarmuka publik dan serangan DDoS adalah tantangan nyata. Beberapa teknik menangkal DDoS:

1. Isolasi layanan dan data publik dari layanan privat agar serangan DDoS tidak berdampak ke klien terpenting. Jika data yang sama dilayani, bisa ada beberapa salinan read-only untuk mengisolasi masalah.

2. Pakai caching layer untuk data yang jarang berubah. Dengan cache baik, sebagian besar query tidak menyentuh database.

3. Perkuat URL terhadap DDoS. Misalnya URL `https://my.website.com/data?from=123&to=456` mudah dipakai penyerang untuk menghasilkan banyak request berbeda dengan mengubah query string. URL seperti `https://my.website.com/data/recent` lebih baik, dan bisa di-cache di CDN.

4. Mekanisme safelist/blocklist yang efektif diperlukan. Banyak produk network gateway menyediakan fungsi ini.

5. Rate limiting sering dipakai untuk menangkal DDoS.

## Penutup

Setelah membaca bab ini, Anda mungkin menyimpulkan model deployment ideal bursa besar adalah menaruh semuanya di satu server raksasa atau bahkan satu proses tunggal. Memang, sebagian bursa dirancang persis begitu!

Dengan perkembangan industri cryptocurrency belakangan, banyak crypto exchange memakai infrastruktur cloud untuk deploy layanannya [30]. Sebagian proyek decentralized finance berbasis konsep AMM (Automatic Market Making) dan bahkan tidak perlu order book.

Kemudahan ekosistem cloud mengubah sebagian desain dan menurunkan ambang masuk industri. Ini pasti menyuntikkan energi inovatif ke dunia finansial.

Selamat sudah sampai sejauh ini! Tepuk punggung sendiri. Kerja bagus!

## Ringkasan bab

![Ringkasan hierarkis desain Stock Exchange: Langkah 1 (estimasi, desain tingkat tinggi), Langkah 2 (desain API, model data), Langkah 3 (performa, fault tolerance, algoritma pencocokan, optimasi data publishing, keadilan, multicast, colocation, keamanan jaringan), Langkah 4 (penutup); kebutuhan: availability 99,99%, fault tolerance, latensi milidetik, keamanan; skala: 100 simbol, 215k peak QPS; alur trading, market data, reporting.] (assets/29/fig-25.webp)

*Gambar 25 Ringkasan*

## Bahan referensi

[1] Bursa LMAX terkenal dengan Disruptor open-source-nya: [https://www.lmax.com/exchange](https://www.lmax.com/exchange)

[2] IEX menarik investor dengan "bermain adil", juga dijuluki "Flash Boys Exchange":
[https://en.wikipedia.org/wiki/IEX](https://en.wikipedia.org/wiki/IEX)

[3] Volume pencocokan NYSE: [https://www.nyse.com/markets/us-equity-volumes](https://www.nyse.com/markets/us-equity-volumes)

[4] Volume perdagangan harian HKEX:
[https://www.hkex.com.hk/Market-Data/Statistics/Consolidated-Reports/Securities-Statistics-Archive/Trading_Value_Volume_And_Number_Of_Deals?sc_lang=en#select1=0](https://www.hkex.com.hk/Market-Data/Statistics/Consolidated-Reports/Securities-Statistics-Archive/Trading_Value_Volume_And_Number_Of_Deals?sc_lang=en#select1=0)

[5] Semua bursa saham dunia berdasarkan ukuran:
[http://money.visualcapitalist.com/all-of-the-worlds-stock-exchanges-by-size/](http://money.visualcapitalist.com/all-of-the-worlds-stock-exchanges-by-size/)

[6] Serangan denial of service: [https://en.wikipedia.org/wiki/Denial-of-service_attack](https://en.wikipedia.org/wiki/Denial-of-service_attack)

[7] Market impact: [https://en.wikipedia.org/wiki/Market_impact](https://en.wikipedia.org/wiki/Market_impact)

[8] Perdagangan FIX: [https://www.fixtrading.org/](https://www.fixtrading.org/)

[9] Event Sourcing: [https://martinfowler.com/eaaDev/EventSourcing.html](https://martinfowler.com/eaaDev/EventSourcing.html)

[10] Layanan Colocation dan Data Center CME:
[https://www.cmegroup.com/trading/colocation/co-location-services.html](https://www.cmegroup.com/trading/colocation/co-location-services.html)

[11] Epoch: [https://www.epoch101.com/](https://www.epoch101.com/)

[12] Order book: [https://www.investopedia.com/terms/o/order-book.asp](https://www.investopedia.com/terms/o/order-book.asp)

[13] Order book: [https://en.wikipedia.org/wiki/Order_book](https://en.wikipedia.org/wiki/Order_book)

[14] Membangun Fast Limit Order Book: [https://bit.ly/3ngMtEO](https://bit.ly/3ngMtEO)

[15] Mengembangkan dengan kdb+ dan bahasa q: [https://code.kx.com/q/](https://code.kx.com/q/)

[16] Angka latensi yang harus diketahui tiap programmer: [https://gist.github.com/jboner/2841832](https://gist.github.com/jboner/2841832)

[17] mmap: [https://en.wikipedia.org/wiki/Memory_map](https://en.wikipedia.org/wiki/Memory_map)

[18] Context switch: [https://bit.ly/3pva7A6](https://bit.ly/3pva7A6)

[19] Reliable User Datagram Protocol: [https://en.wikipedia.org/wiki/Reliable_User_Datagram_Protocol](https://en.wikipedia.org/wiki/Reliable_User_Datagram_Protocol)

[20] Aeron: [https://github.com/real-logic/aeron/wiki/Design-Overview](https://github.com/real-logic/aeron/wiki/Design-Overview)

[21] Chaos engineering: [https://en.wikipedia.org/wiki/Chaos_engineering](https://en.wikipedia.org/wiki/Chaos_engineering)

[22] Raft: [https://raft.github.io/](https://raft.github.io/)

[23] Designing for Understandability: the Raft Consensus Algorithm: [https://raft.github.io/slides/uiuc2016.pdf](https://raft.github.io/slides/uiuc2016.pdf)

[24] Algoritma pencocokan yang didukung: [https://bit.ly/3aYoCEo](https://bit.ly/3aYoCEo)

[25] Dark pool: [https://www.investopedia.com/terms/d/dark-pool.asp](https://www.investopedia.com/terms/d/dark-pool.asp)

[26] HdrHistogram: A High Dynamic Range Histogram: [http://hdrhistogram.org/](http://hdrhistogram.org/)

[27] HotSpot (virtual machine): [https://en.wikipedia.org/wiki/HotSpot_(virtual_machine)](https://en.wikipedia.org/wiki/HotSpot_(virtual_machine))

[28] Cache line padding: [https://bit.ly/3lZTFWz](https://bit.ly/3lZTFWz)

[29] NACK-Oriented Reliable Multicast: [https://en.wikipedia.org/wiki/NACK-Oriented_Reliable_Multicast](https://en.wikipedia.org/wiki/NACK-Oriented_Reliable_Multicast)

[30] Studi kasus AWS Coinbase: [https://aws.amazon.com/solutions/case-studies/coinbase/](https://aws.amazon.com/solutions/case-studies/coinbase/)
