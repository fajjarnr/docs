# Merancang Search Autocomplete System

Saat mencari di Google atau berbelanja di Amazon, ketika Anda mengetik di kotak pencarian, satu atau beberapa kecocokan untuk istilah pencarian ditampilkan. Fitur ini disebut autocomplete, typeahead, search-as-you-type, atau incremental search. Gambar 1 menampilkan contoh pencarian Google yang menampilkan daftar hasil autocomplete saat "dinner" diketik di kotak pencarian. Search autocomplete adalah fitur penting banyak produk. Ini membawa kita ke pertanyaan wawancara: rancang search autocomplete system, juga disebut "design top k" atau "design top k most searched queries".

![Halaman hasil Google: kotak pencarian berisi "dinner", di bawahnya daftar saran: dinner ideas, dinner recipes, dinner near me, dinner, dinnerly, dinner in spanish, dinner nearby, dinner tonight, dinner rolls, dinnerware sets.](/system-design/assets/14/fig-01.webp)

*Gambar 1*

## Langkah 1 - Pahami masalah dan tetapkan cakupan desain

Langkah pertama menghadapi pertanyaan wawancara desain sistem adalah mengajukan cukup pertanyaan untuk memperjelas kebutuhan. Berikut contoh interaksi kandidat dan pewawancara:

**Kandidat**: Apakah pencocokan hanya didukung di awal query pencarian atau juga di tengah?
**Pewawancara**: Hanya di awal query pencarian.

**Kandidat**: Berapa saran autocomplete yang harus dikembalikan sistem?
**Pewawancara**: 5

**Kandidat**: Bagaimana sistem tahu 5 saran mana yang dikembalikan?
**Pewawancara**: Ditentukan popularitas, berdasarkan frekuensi query historis.

**Kandidat**: Apakah sistem mendukung pemeriksaan ejaan?
**Pewawancara**: Tidak, spell check atau autocorrect tidak didukung.

**Kandidat**: Apakah query pencarian berbahasa Inggris?
**Pewawancara**: Ya. Jika waktunya cukup, di akhir kita bisa membahas dukungan multi-bahasa.

**Kandidat**: Apakah huruf kapital dan karakter khusus diperbolehkan?
**Pewawancara**: Tidak, anggap semua query pencarian berupa huruf alfabet kecil.

**Kandidat**: Berapa banyak pengguna produknya?
**Pewawancara**: 10 juta DAU.

**Kebutuhan**

Berikut ringkasan kebutuhannya:

- Waktu respons cepat: saat pengguna mengetik query, saran autocomplete harus muncul cukup cepat. Artikel tentang sistem autocomplete Facebook [1] mengungkap sistem perlu mengembalikan hasil dalam 100 milidetik. Jika tidak, akan terjadi tersendat-sendat.

- Relevan: saran autocomplete harus relevan dengan istilah pencarian.

- Terurut: hasil yang dikembalikan sistem harus diurutkan berdasarkan popularitas atau model ranking lain.

- Scalable: sistem bisa menangani volume traffic tinggi.

- Ketersediaan tinggi: sistem harus tetap tersedia dan bisa diakses saat sebagian sistem offline, melambat, atau mengalami error jaringan tak terduga.

### Estimasi back-of-the-envelope

- Asumsi 10 juta daily active user (DAU).

- Rata-rata orang melakukan 10 pencarian per hari.

- 20 byte data per string query:

- Asumsi memakai encoding karakter ASCII. 1 karakter = 1 byte

- Asumsi satu query berisi 4 kata, dan tiap kata rata-rata 5 karakter.

- Artinya 4 x 5 = 20 byte per query.

- Untuk setiap karakter yang diketik di kotak pencarian, klien mengirim request ke backend untuk saran autocomplete. Rata-rata 20 request dikirim untuk tiap query pencarian. Misalnya, 6 request berikut dikirim ke backend saat Anda selesai mengetik "dinner".

   search?q=d

   search?q=di

   search?q=din

   search?q=dinn

   search?q=dinne

   search?q=dinner

- ~24.000 query per detik (QPS) = 10.000.000 pengguna * 10 query / hari * 20 karakter / 24 jam / 3600 detik.

- Peak QPS = QPS * 2 = ~48.000

- Asumsi 20% query harian baru. 10 juta * 10 query / hari * 20 byte per query * 20% = 0,4 GB. Artinya 0,4 GB data baru ditambahkan ke penyimpanan setiap hari.

## Langkah 2 - Usulkan desain tingkat tinggi dan dapatkan persetujuan

Pada tingkat tinggi, sistem dibagi menjadi dua:

- Data gathering service: mengumpulkan query masukan pengguna dan mengagregasinya secara real-time. Pemrosesan real-time tidak praktis untuk dataset besar; namun ini titik awal yang baik. Kita akan menjelajahi solusi lebih realistis di pendalaman desain.

- Query service: diberikan query atau prefix pencarian, mengembalikan 5 istilah yang paling sering dicari.

### Data gathering service

Mari pakai contoh sederhana untuk melihat cara kerja data gathering service. Anggap kita punya tabel frekuensi yang menyimpan string query dan frekuensinya seperti ditunjukkan Gambar 2. Awalnya tabel frekuensi kosong. Kemudian pengguna memasukkan query "twitch", "twitter", "twitter", dan "twillo" secara berurutan. Gambar 2 menunjukkan bagaimana tabel frekuensi diperbarui.

![Tabel frekuensi: QueryFrequency lalu empat kolom untuk query twitch, twitter, twitter, twillo, masing-masing dengan hitungan frekuensinya.](/system-design/assets/14/fig-02.svg)

*Gambar 2*

### Query service

Anggap kita punya tabel frekuensi seperti Tabel 1. Tabel ini punya dua field.

- Query: menyimpan string query.

- Frequency: menunjukkan berapa kali query dicari.

| **Query** | **Frequency** |
|---|---|
| twitter | 35 |
| twitch | 29 |
| twilight | 25 |
| twin peak | 21 |
| twitch prime | 18 |
| twitter search | 14 |
| twillo | 10 |
| twin peak sf | 8 |

Tabel 1

Saat pengguna mengetik "tw" di kotak pencarian, 5 query pencarian teratas ditampilkan (Gambar 3), dengan asumsi tabel frekuensinya berdasarkan Tabel 1.

![Kotak pencarian berisi "tw", di bawahnya lima saran: twitter, twitch, twilight, twin peak, twitch prime.](/system-design/assets/14/fig-03.png)

*Gambar 3*

Untuk mendapat 5 query yang paling sering dicari, jalankan query SQL berikut:

```sql
SELECT * FROM frequency_table
WHERE query LIKE 'prefix%'
ORDER BY frequency DESC
LIMIT 5
```

*Gambar 4*

Ini solusi yang bisa diterima saat dataset kecil. Saat besar, akses ke database menjadi bottleneck. Kita akan menjelajahi optimasinya di pendalaman desain.

## Langkah 3 - Pendalaman desain

Pada desain tingkat tinggi, kita membahas data gathering service dan query service. Desain tingkat tinggi belum optimal, tetapi merupakan titik awal yang baik. Di bagian ini kita mendalami beberapa komponen dan menjelajahi optimasi berikut:

- Struktur data trie

- Data gathering service

- Query service

- Penskalaan penyimpanan

- Operasi trie

### Struktur data trie

Pada desain tingkat tinggi, database relasional dipakai untuk penyimpanan. Namun mengambil 5 query pencarian teratas dari database relasional tidak efisien. Struktur data trie (prefix tree) dipakai untuk mengatasi masalah itu. Karena trie krusial untuk sistem, kita akan meluangkan banyak waktu merancang trie yang dikustomisasi. Perlu dicatat sebagian idenya berasal dari artikel [2] dan [3].

Memahami struktur data trie dasar itu esensial untuk pertanyaan wawancara ini. Namun, ini lebih pertanyaan struktur data daripada desain sistem. Selain itu, banyak materi online yang menjelaskan konsep ini. Di bab ini, kita hanya membahas gambaran trie dan fokus pada cara mengoptimalkan trie dasar untuk meningkatkan waktu respons.

Trie (dibaca "try") adalah struktur data mirip pohon yang bisa menyimpan string secara padat. Namanya berasal dari kata re**trie**val, menunjukkan ia dirancang untuk operasi pengambilan string. Ide utama trie:

- Trie adalah struktur data mirip pohon.

- Akar merepresentasikan string kosong.

- Setiap node menyimpan satu karakter dan punya 26 anak, satu untuk tiap karakter yang mungkin. Untuk menghemat ruang, tautan kosong tidak digambar.

- Setiap node pohon merepresentasikan satu kata atau string prefix.

Gambar 5 menunjukkan trie dengan query pencarian "tree", "try", "true", "toy", "wish", "win". Query pencarian ditandai dengan bingkai lebih tebal.

![Trie untuk tree, try, true, toy, wish, win: akar → t/w, t → tr/to, tr → tre/tru/try, dst.; node kata diberi bingkai teal.](/system-design/assets/14/fig-05.svg)

*Gambar 5*

Struktur data trie dasar menyimpan karakter di node. Untuk mendukung pengurutan berdasarkan frekuensi, info frekuensi perlu disertakan di node. Anggap kita punya tabel frekuensi berikut.

| **Query** | **Frequency** |
|---|---|
| tree | 10 |
| try | 29 |
| true | 35 |
| toy | 14 |
| wish | 25 |
| win | 50 |

Tabel 2

Setelah info frekuensi ditambahkan ke node, struktur trie yang diperbarui ditunjukkan Gambar 6.

![Trie dengan frekuensi di node: tree:10, true:35, try:29, toy:14, wish:25, win:50.](/system-design/assets/14/fig-06.svg)

*Gambar 6*

Bagaimana autocomplete bekerja dengan trie? Sebelum membahas algoritmanya, mari definisikan beberapa istilah.

- *p*: panjang sebuah prefix

- *n*: total jumlah node dalam trie

- c: jumlah anak sebuah node

Langkah untuk mendapat *k* query yang paling sering dicari:

1. Temukan prefix. Kompleksitas waktu: *O(p)*.

2. Telusuri subtree dari node prefix untuk mendapat semua anak valid. Anak valid jika bisa membentuk string query yang valid. Kompleksitas waktu: *O(c)*.

3. Urutkan anak dan ambil *k* teratas. Kompleksitas waktu: *O(c log c)*.

Mari pakai contoh pada Gambar 7 untuk menjelaskan algoritmanya. Anggap *k* sama dengan 2 dan pengguna mengetik "tr" di kotak pencarian. Algoritmanya bekerja sebagai berikut:

- Langkah 1: Temukan node prefix "tr".

- Langkah 2: Telusuri subtree untuk mendapat semua anak valid. Dalam hal ini node [tree: 10], [true: 35], [try: 29] valid.

- Langkah 3: Urutkan anak dan ambil 2 teratas. [true: 35] dan [try: 29] adalah 2 query teratas dengan prefix "tr".

![Pencarian top 2 untuk prefix "tr": subtree berisi tree:10, true:35, try:29; hasil Top 2: [true: 35, try: 29].](/system-design/assets/14/fig-07.svg)

*Gambar 7*

Kompleksitas waktu algoritma ini adalah jumlah waktu tiap langkah di atas: ***O(p) + O(c) + O(c log c)***.

Algoritma di atas lugas. Namun terlalu lambat karena pada kasus terburuk kita perlu menelusuri seluruh trie untuk mendapat *k* hasil teratas. Berikut dua optimasi:

1. Batasi panjang maksimum prefix

2. Cache query pencarian teratas di setiap node

Mari kita lihat satu per satu.

#### Batasi panjang maksimum prefix

Pengguna jarang mengetik query pencarian panjang di kotak pencarian. Jadi aman mengatakan *p* adalah bilangan bulat kecil, misalnya 50. Jika panjang prefix dibatasi, kompleksitas waktu "Temukan prefix" bisa berkurang dari *O(p)* menjadi *O(konstanta kecil)*, alias *O(1)*.

#### Cache query pencarian teratas di setiap node

Untuk menghindari penelusuran seluruh trie, kita menyimpan *k* query yang paling sering dipakai di setiap node. Karena 5 sampai 10 saran autocomplete sudah cukup bagi pengguna, *k* relatif kecil. Pada kasus kita, hanya 5 query pencarian teratas yang di-cache.

Dengan meng-cache query pencarian teratas di setiap node, kompleksitas waktu mengambil 5 query teratas berkurang signifikan. Namun, desain ini butuh banyak ruang untuk menyimpan query teratas di setiap node. Menukar ruang dengan waktu sangat sepadan karena waktu respons yang cepat sangat penting.

Gambar 8 menunjukkan struktur trie yang diperbarui. 5 query teratas disimpan di setiap node. Misalnya, node dengan prefix "be" menyimpan: [best: 35, bet: 29, bee: 20, be: 15, beer: 10].

![Trie dengan cache top 5 di tiap node, misalnya node "b" menyimpan [best: 35, bet: 29, bee: 20, be: 15, beer: 10].](/system-design/assets/14/fig-08.svg)

*Gambar 8*

Mari tinjau ulang kompleksitas waktu algoritma setelah dua optimasi diterapkan:

1. Temukan node prefix. Kompleksitas waktu: *O(1)*

2. Kembalikan *k* teratas. Karena *k* query teratas di-cache, kompleksitas waktunya *O(1)*.

Karena kompleksitas tiap langkah berkurang menjadi *O(1)*, algoritma kita hanya membutuhkan *O(1)* untuk mengambil *k* query teratas.
### Data gathering service

Pada desain sebelumnya, setiap kali pengguna mengetik query pencarian, data diperbarui real-time. Pendekatan ini tidak praktis karena dua alasan:

- Pengguna bisa memasukkan miliaran query per hari. Memperbarui trie pada setiap query memperlambat query service secara signifikan.

- Saran teratas mungkin tidak banyak berubah setelah trie dibangun. Jadi tidak perlu sering memperbarui trie.

Untuk merancang data gathering service yang scalable, kita periksa dari mana data berasal dan bagaimana data dipakai. Aplikasi real-time seperti Twitter membutuhkan saran autocomplete yang mutakhir. Namun, saran autocomplete untuk banyak kata kunci Google mungkin tidak banyak berubah setiap hari.

Meskipun kasus penggunaannya berbeda, fondasi data gathering service tetap sama karena data yang dipakai membangun trie biasanya berasal dari layanan analitik atau logging.

Gambar 9 menunjukkan data gathering service yang dirancang ulang. Tiap komponen diperiksa satu per satu.

![Pipeline data gathering: Analytics Logs → Aggregators → Aggregated Data → Workers → Trie DB (mingguan) → Trie Cache.](/system-design/assets/14/fig-09.svg)

*Gambar 9*

**Analytics Logs.** Menyimpan data mentah tentang query pencarian. Log bersifat append-only dan tidak diindeks. Tabel 3 menunjukkan contoh file log.

| **query** | **time** |
|---|---|
| tree | 2019-10-01 22:01:01 |
| try | 2019-10-01 22:01:05 |
| tree | 2019-10-01 22:01:30 |
| toy | 2019-10-01 22:02:22 |
| tree | 2019-10-02 22:02:42 |
| try | 2019-10-03 22:03:03 |

Tabel 3

**Aggregators.** Ukuran analytics log biasanya sangat besar, dan datanya tidak dalam format yang tepat. Kita perlu mengagregasi data agar mudah diproses sistem kita.

Tergantung kasus penggunaan, agregasi bisa berbeda. Untuk aplikasi real-time seperti Twitter, data diagregasi dalam interval lebih pendek karena hasil real-time penting. Di sisi lain, agregasi lebih jarang, misalnya sekali per minggu, mungkin cukup untuk banyak kasus. Saat wawancara, pastikan apakah hasil real-time penting. Kita asumsikan trie dibangun ulang setiap minggu.

#### Aggregated Data

Tabel 4 menunjukkan contoh data mingguan teragregasi. Field "time" merepresentasikan waktu mulai satu minggu. Field "frequency" adalah jumlah kemunculan query terkait pada minggu itu.

| **query** | **time** | **frequency** |
|---|---|---|
| tree | 2019-10-01 | 12000 |
| tree | 2019-10-08 | 15000 |
| tree | 2019-10-15 | 9000 |
| toy | 2019-10-01 | 8500 |
| toy | 2019-10-08 | 6256 |
| toy | 2019-10-15 | 8866 |

Tabel 4

**Workers.** Worker adalah sekumpulan server yang menjalankan tugas asinkron pada interval tetap. Mereka membangun struktur data trie dan menyimpannya di Trie DB.

**Trie Cache.** Trie Cache adalah sistem cache terdistribusi yang menyimpan trie di memori agar pembacaan cepat. Ia mengambil snapshot mingguan dari DB.

**Trie DB.** Trie DB adalah penyimpanan persisten. Dua opsi tersedia untuk menyimpan data:

1. Document store: karena trie baru dibangun setiap minggu, kita bisa berkala mengambil snapshot, menyerialisasinya, dan menyimpan data hasil serialisasi di database. Document store seperti MongoDB [4] cocok untuk data terserialisasi.

2. Key-value store: trie bisa direpresentasikan dalam bentuk hash table [4] dengan menerapkan logika berikut:

- Setiap prefix di trie dipetakan ke sebuah key di hash table.

- Data pada tiap node trie dipetakan ke value di hash table.

Gambar 10 menunjukkan pemetaan antara trie dan hash table.

![Pemetaan trie ke hash table: prefix (root, b, be: 15, bee: 20, bes, beer: 10, best: 35) dipetakan ke pasangan <key, value> berisi daftar query teratas.](/system-design/assets/14/fig-10.svg)

*Gambar 10*

Pada Gambar 10, setiap node trie di sisi kiri dipetakan ke pasangan *<key, value>* di sisi kanan. Jika belum jelas cara kerja key-value store, rujuk bab "Design a key-value store".

### Query service

Pada desain tingkat tinggi, query service memanggil database langsung untuk mengambil 5 hasil teratas. Gambar 11 menunjukkan desain yang lebih baik karena desain sebelumnya tidak efisien.

![Query service: user (web/mobile) → load balancer (1) → API servers (2) → Trie Cache (3); jika cache miss, ambil dari Trie DB (4) dan isi kembali cache.](/system-design/assets/14/fig-11.webp)

*Gambar 11*

1. Query pencarian dikirim ke load balancer.

2. Load balancer merutekan request ke API server.

3. API server mengambil data trie dari Trie Cache dan menyusun saran autocomplete untuk klien.

4. Jika data tidak ada di Trie Cache, kita mengisi kembali cache. Dengan begitu, semua request berikutnya untuk prefix yang sama dilayani dari cache. Cache miss bisa terjadi saat server cache kehabisan memori atau offline.

Query service menuntut kecepatan sangat tinggi. Kami mengusulkan optimasi berikut:

- Request AJAX. Untuk aplikasi web, browser biasanya mengirim request AJAX untuk mengambil hasil autocomplete. Manfaat utama AJAX adalah pengiriman/penerimaan request/response tidak menyegarkan seluruh halaman web.

- Caching browser. Untuk banyak aplikasi, saran autocomplete mungkin tidak banyak berubah dalam waktu singkat. Karena itu, saran autocomplete bisa disimpan di cache browser agar request berikutnya langsung mendapat hasil dari cache. Mesin pencari Google memakai mekanisme cache yang sama. Gambar 12 menunjukkan response header saat Anda mengetik "system design interview" di mesin pencari Google. Terlihat Google meng-cache hasil di browser selama 1 jam. Catatan: "private" pada cache-control berarti hasil ditujukan untuk satu pengguna dan tidak boleh di-cache cache bersama. "max-age=3600" berarti cache berlaku 3600 detik, alias satu jam.

![Screenshot network request ke API autocomplete Google: GET https://www.google.com/complete/search?..., status 200, dengan response header cache-control: private, max-age=3600.](/system-design/assets/14/fig-12.svg)

*Gambar 12*

- Sampling data: untuk sistem berskala besar, mencatat setiap query pencarian butuh daya pemrosesan dan penyimpanan besar. Sampling data itu penting. Misalnya, hanya 1 dari setiap

   N

   request yang dicatat sistem.

### Operasi trie

Trie adalah komponen inti sistem autocomplete. Mari lihat cara kerja operasi trie (create, update, delete).

#### Create

Trie dibuat worker memakai data teragregasi. Sumber datanya Analytics Log/DB.

#### Update

Ada dua cara memperbarui trie.

Opsi 1: Perbarui trie setiap minggu. Setelah trie baru dibuat, trie baru menggantikan yang lama.

Opsi 2: Perbarui node trie individual secara langsung. Kita berusaha menghindari operasi ini karena lambat. Namun, jika ukuran trie kecil, ini solusi yang bisa diterima. Saat sebuah node trie diperbarui, leluhurnya sampai akar harus diperbarui karena leluhur menyimpan query teratas dari anak-anaknya. Gambar 13 menunjukkan contoh cara kerja operasi update. Di sisi kiri, query pencarian "beer" bernilai asli 10. Di sisi kanan, nilainya diperbarui menjadi 30. Terlihat node tersebut dan leluhurnya memiliki nilai "beer" yang diperbarui menjadi 30.

![Update node trie: nilai beer berubah dari 10 menjadi 30; node beer dan seluruh leluhurnya (bee, be, b) ikut diperbarui.](/system-design/assets/14/fig-13.svg)

*Gambar 13*

#### Delete

Kita harus menghapus saran autocomplete yang membenci, mengandung kekerasan, eksplisit secara seksual, atau berbahaya. Kita menambahkan lapisan filter (Gambar 14) di depan Trie Cache untuk menyaring saran yang tidak diinginkan. Lapisan filter memberi fleksibilitas menghapus hasil berdasarkan aturan filter berbeda. Saran yang tidak diinginkan dihapus secara fisik dari database secara asinkron sehingga dataset yang benar dipakai membangun trie pada siklus pembaruan berikutnya.

![Filter layer di antara API servers dan Trie Cache: request melewati filter sebelum membaca cache.](/system-design/assets/14/fig-14.webp)

*Gambar 14*

### Penskalaan penyimpanan

Setelah sistem mengantarkan query autocomplete ke pengguna, saatnya menyelesaikan masalah skalabilitas saat trie tumbuh terlalu besar untuk satu server.

Karena bahasa Inggris satu-satunya bahasa yang didukung, cara naif untuk sharding adalah berdasarkan karakter pertama. Contohnya:

- Jika butuh dua server penyimpanan, query yang dimulai 'a' sampai 'm' disimpan di server pertama, dan 'n' sampai 'z' di server kedua.

- Jika butuh tiga server, query dibagi 'a'–'i', 'j'–'r', dan 's'–'z'.

Dengan logika ini, kita bisa memecah query sampai 26 server karena ada 26 huruf alfabet Inggris. Sharding berdasarkan karakter pertama kita sebut sharding level pertama. Untuk menyimpan data melebihi 26 server, kita bisa sharding pada level kedua atau bahkan ketiga. Misalnya, query yang dimulai 'a' bisa dibagi ke 4 server: 'aa-ag', 'ah-an', 'ao-au', dan 'av-az'.

Sekilas pendekatan ini tampak wajar, sampai Anda menyadari jumlah kata yang dimulai huruf 'c' jauh lebih banyak daripada 'x'. Ini menciptakan distribusi tidak merata.

Untuk meredakan ketidakseimbangan data, kita menganalisis pola distribusi data historis dan menerapkan logika sharding yang lebih cerdas seperti ditunjukkan Gambar 15. Shard map manager memelihara database lookup untuk mengidentifikasi di mana baris harus disimpan. Misalnya, jika jumlah query historis untuk 's' mirip dengan gabungan 'u', 'v', 'w', 'x', 'y', dan 'z', kita bisa memelihara dua shard: satu untuk 's' dan satu untuk 'u'–'z'.

![Sharding: web servers bertanya ke Shard map manager (1) "What shard is it?", lalu mengambil data dari shard yang tepat (2) di antara Shard 1, Shard 2, Shard ...](/system-design/assets/14/fig-15.svg)

*Gambar 15*

## Langkah 4 - Penutup

Setelah pendalaman desain, pewawancara mungkin mengajukan pertanyaan lanjutan.

Pewawancara: Bagaimana memperluas desain untuk mendukung banyak bahasa?

Untuk mendukung query non-Inggris, kita menyimpan karakter Unicode di node trie. Jika belum familiar dengan Unicode, definisinya: "an encoding standard covers all the characters for all the writing systems of the world, modern and ancient" [5].

Pewawancara: Bagaimana jika query pencarian teratas di satu negara berbeda dengan negara lain?

Dalam kasus itu, kita mungkin membangun trie berbeda untuk negara berbeda. Untuk meningkatkan waktu respons, trie bisa disimpan di CDN.

Pewawancara: Bagaimana mendukung query pencarian yang sedang tren (real-time)?

Anggap terjadi peristiwa berita, dan sebuah query tiba-tiba populer. Desain awal kita tidak akan bekerja karena:

- Worker offline belum dijadwalkan memperbarui trie karena jadwalnya mingguan.

- Bahkan jika dijadwalkan, membangun trie butuh waktu terlalu lama.

Membangun autocomplete real-time itu rumit dan di luar cakupan kursus ini, jadi kami hanya memberi beberapa ide:

- Kurangi working dataset dengan sharding.

- Ubah model ranking dan beri bobot lebih besar pada query pencarian terkini.

- Data mungkin datang sebagai stream, sehingga kita tidak punya semua data sekaligus. Data streaming berarti data dihasilkan terus-menerus. Pemrosesan stream membutuhkan kumpulan sistem berbeda: Apache Hadoop MapReduce [6], Apache Spark Streaming [7], Apache Storm [8], Apache Kafka [9], dan sebagainya. Karena semua topik itu butuh pengetahuan domain spesifik, tidak dibahas rinci di sini.

Selamat karena sudah sampai sejauh ini! Tepuk punggung sendiri. Kerja bagus!

## Bahan referensi

[1] The Life of a Typeahead Query: [https://www.facebook.com/notes/facebook-engineering/the-life-of-a-typeahead-query/389105248919/](https://www.facebook.com/notes/facebook-engineering/the-life-of-a-typeahead-query/389105248919/)

[2] How We Built Prefixy: A Scalable Prefix Search Service for Powering Autocomplete: [https://medium.com/@prefixyteam/how-we-built-prefixy-a-scalable-prefix-search-service-for-powering-autocomplete-c20f98e2eff1](https://medium.com/@prefixyteam/how-we-built-prefixy-a-scalable-prefix-search-service-for-powering-autocomplete-c20f98e2eff1)

[3] Prefix Hash Tree An Indexing Data Structure over Distributed Hash Tables: [https://people.eecs.berkeley.edu/~sylvia/papers/pht.pdf](https://people.eecs.berkeley.edu/~sylvia/papers/pht.pdf)

[4] MongoDB wikipedia: [https://en.wikipedia.org/wiki/MongoDB](https://en.wikipedia.org/wiki/MongoDB)

[5] Unicode frequently asked questions: [https://www.unicode.org/faq/basic_q.html](https://www.unicode.org/faq/basic_q.html)

[6] Apache hadoop: [https://hadoop.apache.org/](https://hadoop.apache.org/)

[7] Spark streaming: [https://spark.apache.org/streaming/](https://spark.apache.org/streaming/)

[8] Apache storm: [https://storm.apache.org/](https://storm.apache.org/)

[9] Apache kafka: [https://kafka.apache.org/documentation/](https://kafka.apache.org/documentation/)
