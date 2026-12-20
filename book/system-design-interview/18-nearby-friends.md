# Nearby Friends

Di bab ini, kita merancang backend system yang scalable untuk fitur aplikasi mobile baru bernama "Nearby Friends". Untuk pengguna yang opt-in dan memberi izin akses lokasi, klien mobile menampilkan daftar teman yang secara geografis berada di dekatnya. Jika Anda mencari contoh dunia nyata, rujuk artikel [1] tentang fitur serupa di aplikasi Facebook.

![Layar aplikasi mobile berisi daftar nearby friends: judul "Nearby Friends", lokasi "NEAR SAN FRANCISCO, CA", dan lima teman dengan ikon warna dan jarak (Mallow Smith 0,5 mil, Alice 1,3 mil, Oliver 2 mil, Ava 2,5 mil, Frank 3 mil); navigasi bawah News Feed, Requests, Messenger, Notifications, More.](/system-design/assets/18/fig-01.webp)

*Gambar 1 Nearby friends Facebook*

Jika Anda sudah membaca bab Proximity Service, Anda mungkin bertanya mengapa perlu bab terpisah untuk merancang "nearby friends" karena terlihat mirip dengan proximity service. Namun jika dipikir dengan cermat, ada perbedaan besar. Di proximity service, alamat bisnis bersifat statis karena lokasinya tidak berubah, sedangkan di "nearby friends" datanya lebih dinamis karena lokasi pengguna sering berubah.

## Langkah 1 - Pahami masalah dan tetapkan cakupan desain

Sistem backend apa pun sebesar Facebook itu rumit. Sebelum mulai mendesain, kita perlu mengajukan pertanyaan klarifikasi untuk mempersempit cakupan.

**Kandidat**: Seberapa dekat secara geografis yang dianggap "nearby"?
**Pewawancara**: 5 mil. Angka ini harus bisa dikonfigurasi.

**Kandidat**: Bisa saya anggap jaraknya dihitung sebagai jarak garis lurus antara dua pengguna? Di dunia nyata bisa ada sungai di antara pengguna, misalnya, sehingga jarak tempuh lebih panjang.
**Pewawancara**: Ya, asumsi yang wajar.

**Kandidat**: Berapa banyak pengguna aplikasinya? Bisa saya anggap 1 miliar pengguna dan 10% memakai fitur nearby friends?
**Pewawancara**: Ya, asumsi yang wajar.

**Kandidat**: Apakah kita perlu menyimpan riwayat lokasi?
**Pewawancara**: Ya, riwayat lokasi bisa bernilai untuk berbagai tujuan seperti machine learning.

**Kandidat**: Bisa saya anggap jika teman tidak aktif lebih dari 10 menit, ia hilang dari daftar nearby friends? Atau kita tampilkan lokasi terakhir yang diketahui?
**Pewawancara**: Kita anggap teman yang tidak aktif tidak lagi ditampilkan.

**Kandidat**: Apakah kita perlu khawatir soal privasi dan hukum data seperti GDPR atau CCPA?
**Pewawancara**: Pertanyaan bagus. Agar sederhana, untuk sekarang tidak perlu.

### Kebutuhan fungsional

- Pengguna harus bisa melihat nearby friends di aplikasi mobile. Setiap entri di daftar nearby friends berisi jarak dan timestamp yang menunjukkan kapan jarak terakhir diperbarui.

- Daftar nearby friends harus diperbarui setiap beberapa detik.

### Kebutuhan non-fungsional

- Latensi rendah. Penting menerima pembaruan lokasi dari teman tanpa penundaan berlebihan.

- Keandalan. Sistem harus andal secara keseluruhan, tetapi kehilangan beberapa titik data sesekali bisa diterima.

- Eventual consistency. Penyimpanan data lokasi tidak perlu strong consistency. Penundaan beberapa detik dalam menerima data lokasi di replica berbeda bisa diterima.

### Estimasi back-of-the-envelope

Mari lakukan estimasi back-of-the-envelope untuk menentukan skala dan tantangan potensial yang harus ditangani solusi kita. Beberapa batasan dan asumsi tercantum di bawah:

- Nearby friends didefinisikan sebagai teman yang lokasinya berada dalam radius 5 mil.

- Interval refresh lokasi 30 detik. Alasannya, kecepatan berjalan manusia lambat (rata-rata 3–4 mil per jam). Jarak yang ditempuh dalam 30 detik tidak membuat perbedaan signifikan pada fitur "nearby friends".

- Rata-rata 100 juta pengguna memakai fitur "nearby friends" setiap hari.

- Anggap jumlah pengguna bersamaan adalah 10% DAU, jadi 10 juta pengguna bersamaan.

- Rata-rata pengguna punya 400 teman. Anggap semuanya memakai fitur "nearby friends".

- Aplikasi menampilkan 20 nearby friends per halaman dan bisa memuat lebih banyak sesuai request.

**Menghitung QPS**

100 juta DAU. Pengguna bersamaan: 10% * 100 juta = 10 juta. Pengguna melaporkan lokasi setiap 30 detik. QPS pembaruan lokasi = 10 juta / 30 = ~334.000.

## Langkah 2 - Usulkan desain tingkat tinggi dan dapatkan persetujuan

Di bagian ini, kita membahas:

- Desain tingkat tinggi

- Desain API

- Model data

Di bab lain, kita biasanya membahas desain API dan model data sebelum desain tingkat tinggi. Namun untuk masalah ini, protokol komunikasi antara klien dan server mungkin bukan HTTP biasa, karena kita perlu mendorong data lokasi ke semua teman. Tanpa memahami desain tingkat tinggi, sulit tahu seperti apa API-nya. Karena itu, kita bahas desain tingkat tinggi lebih dulu.

### Desain tingkat tinggi

Pada tingkat tinggi, masalah ini menuntut desain dengan message passing yang efisien. Secara konseptual, pengguna ingin menerima pembaruan lokasi dari setiap teman aktif yang ada di dekatnya. Secara teori ini bisa dilakukan murni peer-to-peer, yaitu pengguna memelihara koneksi persisten ke setiap teman aktif di sekitarnya (Gambar 2).

![Topologi mesh tujuh ponsel yang saling terhubung langsung.](/system-design/assets/18/fig-02.svg)

*Gambar 2 Peer-to-peer*

Solusi ini tidak praktis untuk perangkat mobile dengan koneksi yang kadang tidak stabil dan anggaran daya yang ketat, tetapi idenya memberi petunjuk arah desain umum.

Desain yang lebih praktis memiliki backend bersama dan tampak seperti ini:

![User mengirim informasi ke Backend (awan), yang mendistribusikannya ke Friend A, Friend B, dan Friend C.](/system-design/assets/18/fig-03.svg)

*Gambar 3 Backend bersama*

Apa tanggung jawab backend pada Gambar 3?

- Menerima pembaruan lokasi dari semua pengguna aktif.

- Untuk tiap pembaruan lokasi, menemukan semua teman aktif yang seharusnya menerimanya dan meneruskannya ke perangkat pengguna tersebut.

- Jika jarak antara dua pengguna melewati ambang tertentu, jangan teruskan ke perangkat penerima.

Kedengarannya cukup sederhana. Apa masalahnya? Mengejakan ini dalam skala besar tidak mudah. Kita punya 10 juta pengguna aktif. Dengan tiap pengguna memperbarui lokasi tiap 30 detik, ada 334 ribu pembaruan per detik. Jika rata-rata tiap pengguna punya 400 teman, dan kita asumsikan sekitar 10% teman itu online dan dekat, backend meneruskan 334 ribu * 400 * 10% = 14 juta pembaruan lokasi per detik. Itu banyak sekali.

#### Desain yang diusulkan

Kita mulai dengan desain tingkat tinggi backend pada skala lebih kecil. Nanti di pendalaman desain, kita mengoptimalkannya untuk skala besar.

Gambar 4 menunjukkan desain dasar yang memenuhi kebutuhan fungsional. Mari bahas tiap komponennya.

![Desain tingkat tinggi: Mobile Users via HTTP/WS ke Load Balancer, lalu diteruskan ke WebSocket Servers atau API Servers. WebSocket Servers menangani location info dua arah, terhubung ke Redis Pub/Sub dan Location Cache serta Location History DB. API Servers menangani user management, friendship, autentikasi, dan User DB.](/system-design/assets/18/fig-04.svg)

*Gambar 4 Desain tingkat tinggi*

#### Load balancer

Load balancer berada di depan RESTful API server dan WebSocket server yang stateful dan dua arah. Ia mendistribusikan traffic ke server-server itu agar beban tersebar merata.

#### RESTful API servers

Ini klaster HTTP server stateless yang menangani traffic request/response biasa. Alur request API disorot di Gambar 5. Lapisan API ini menangani tugas tambahan seperti menambah/menghapus teman, memperbarui profil pengguna, dan sebagainya. Ini sangat umum, jadi tidak dibahas lebih rinci.

![Alur request API: mobile users via HTTP/WS (1) ke load balancer, lalu (2) ke API servers; (3) API servers mengakses user database.](/system-design/assets/18/fig-05.svg)

*Gambar 5 Alur request RESTful API*

#### WebSocket servers

Ini klaster server stateful yang menangani pembaruan lokasi teman hampir real-time. Setiap klien memelihara satu koneksi WebSocket persisten ke salah satu server ini. Saat ada pembaruan lokasi dari teman yang berada dalam radius pencarian, pembaruan dikirim melalui koneksi ini ke klien.

Tanggung jawab besar lain WebSocket server adalah menangani inisialisasi klien untuk fitur "nearby friends". Server mengisi klien mobile dengan lokasi semua teman online yang dekat. Kita bahas caranya lebih rinci nanti.

Catatan: "WebSocket connection" dan "WebSocket connection handler" bisa dipertukarkan di bab ini.

#### Redis location cache

Redis dipakai menyimpan data lokasi terbaru tiap pengguna aktif. Ada Time to Live (TTL) pada tiap entri cache. Saat TTL kedaluwarsa, pengguna tidak lagi aktif dan data lokasinya dihapus dari cache. Setiap pembaruan memperbarui TTL. KV store lain yang mendukung TTL juga bisa dipakai.

#### User database

User database menyimpan data pengguna dan data pertemanan pengguna. Database relasional atau NoSQL sama-sama bisa dipakai.

#### Location history database

Database ini menyimpan data lokasi historis pengguna. Ini tidak berhubungan langsung dengan fitur "nearby friends".

#### Redis pub/sub server

Redis pub/sub [2] adalah message bus yang sangat ringan. Channel di Redis pub/sub sangat murah dibuat. Server Redis modern dengan memori beberapa GB bisa menampung jutaan channel (disebut juga topik). Gambar 6 menunjukkan cara kerja Redis Pub/Sub.

![Redis Pub/Sub: Publisher 1 mengirim ke channel User 1, Publisher 2 ke channel User 2; Subscriber 1–3 berlangganan channel tersebut.](/system-design/assets/18/fig-06.svg)

*Gambar 6 Redis Pub/Sub*

Pada desain ini, pembaruan lokasi yang diterima lewat WebSocket server dipublikasikan ke channel milik pengguna di server Redis pub/sub. Handler koneksi WebSocket khusus untuk tiap teman aktif berlangganan channel itu. Saat ada pembaruan lokasi, fungsi handler WebSocket dipanggil, dan untuk tiap teman aktif fungsi menghitung ulang jarak. Jika jarak baru masih dalam radius pencarian, lokasi dan timestamp baru dikirim lewat koneksi WebSocket ke klien teman tersebut. Message bus lain dengan channel ringan juga bisa dipakai.

Sekarang kita paham fungsi tiap komponen, mari lihat apa yang terjadi dari sudut pandang sistem saat lokasi pengguna berubah.

### Pembaruan lokasi berkala

Klien mobile mengirim pembaruan lokasi berkala lewat koneksi WebSocket persisten. Alurnya ditunjukkan Gambar 7.

![Pembaruan lokasi berkala dengan langkah bernomor: (1) mobile user → load balancer, (2) ke WebSocket server, (3) simpan ke Location History DB, (4) perbarui Location Cache, (5) publikasikan ke Redis Pub/Sub (6), lalu disebarkan ke subscriber.](/system-design/assets/18/fig-07.svg)

*Gambar 7 Pembaruan lokasi berkala*

1. Klien mobile mengirim pembaruan lokasi ke load balancer.

2. Load balancer meneruskan pembaruan lokasi ke koneksi persisten di WebSocket server untuk klien itu.

3. WebSocket server menyimpan data lokasi ke location history database.

4. WebSocket server memperbarui lokasi baru di location cache. Pembaruan memperbarui TTL. WebSocket server juga menyimpan lokasi baru di variabel pada handler koneksi WebSocket pengguna untuk perhitungan jarak berikutnya.

5. WebSocket server memublikasikan lokasi baru ke channel pengguna di server Redis pub/sub. Langkah 3 sampai 5 bisa dijalankan paralel.

6. Saat Redis pub/sub menerima pembaruan lokasi di suatu channel, ia menyiarkan pembaruan ke semua subscriber (handler koneksi WebSocket). Dalam hal ini, subscriber-nya adalah semua teman online pengguna yang mengirim pembaruan. Untuk tiap subscriber (tiap teman pengguna), handler koneksi WebSocket-nya menerima pembaruan lokasi pengguna.

7. Saat menerima pesan, WebSocket server tempat handler itu berjalan menghitung jarak antara pengguna yang mengirim lokasi baru (data lokasi ada di pesan) dan subscriber (data lokasi tersimpan di variabel pada handler koneksi WebSocket subscriber).

8. Langkah ini tidak digambar. Jika jarak tidak melewati radius pencarian, lokasi baru dan timestamp terakhir diperbarui dikirim ke klien subscriber. Jika tidak, pembaruan dibuang.

Karena memahami alur ini sangat penting, mari periksa lagi dengan contoh konkret, seperti ditunjukkan Gambar 8. Sebelum mulai, ada beberapa asumsi:

- Teman User 1: User 2, User 3, dan User 4.

- Teman User 5: User 4 dan User 6.

![Penerusan lokasi via Redis Pub/Sub: User 1 dan User 5 mempublikasikan lokasinya ke channel masing-masing; User 2, 3, 4 berlangganan channel User 1, dan User 4, 6 berlangganan channel User 5.](/system-design/assets/18/fig-08.svg)

*Gambar 8 Mengirim pembaruan lokasi ke teman*

1. Saat lokasi User 1 berubah, pembaruannya dikirim ke WebSocket server yang memegang koneksi User 1.

2. Lokasi dipublikasikan ke channel User 1 di server Redis pub/sub.

3. Server Redis pub/sub menyiarkan pembaruan lokasi ke semua subscriber. Dalam hal ini, subscriber adalah handler koneksi WebSocket (teman User 1).

4. Jika jarak antara pengguna pengirim lokasi (User 1) dan subscriber (User 2) tidak melewati radius pencarian, lokasi baru dikirim ke klien (User 2).

Perhitungan ini diulang untuk tiap subscriber channel. Karena rata-rata ada 400 teman, dan kita asumsikan 10% teman itu online dan dekat, ada sekitar 40 pembaruan lokasi yang diteruskan untuk tiap pembaruan lokasi pengguna.

### Desain API

Sekarang desain tingkat tinggi sudah dibuat, mari daftar API yang dibutuhkan.

**WebSocket**: pengguna mengirim dan menerima pembaruan lokasi lewat protokol WebSocket. Minimal, kita butuh API berikut.

**1. Pembaruan lokasi berkala**

Request: klien mengirim latitude, longitude, dan timestamp.

Response: tidak ada.

**2. Klien menerima pembaruan lokasi**

Data yang dikirim: data lokasi teman dan timestamp.

**3. Inisialisasi WebSocket**

Request: klien mengirim latitude, longitude, dan timestamp.

Response: klien menerima data lokasi teman.

**4. Berlangganan teman baru**

Request: WebSocket server mengirim friend ID.

Response: latitude, longitude, dan timestamp terbaru teman.

**5. Berhenti berlangganan teman**

Request: WebSocket server mengirim friend ID.

Response: tidak ada.

**Request HTTP**: API server menangani tugas seperti menambah/menghapus teman, memperbarui profil pengguna, dan sebagainya. Ini sangat umum, jadi tidak dibahas rinci.

### Model data

Elemen penting lain adalah model data. User DB sudah dibahas di desain tingkat tinggi, jadi kita fokus pada location cache dan location history database.

#### Location cache

Location cache menyimpan lokasi terbaru semua pengguna aktif yang menyalakan fitur nearby friends. Kita memakai Redis untuk cache ini. Key/value cache ditunjukkan Tabel 1.

| key | value |
|---|---|
| user_id | {latitude, longitude, timestamp} |

Tabel 1 Location cache

**Mengapa tidak memakai database untuk menyimpan data lokasi?**

Fitur "nearby friends" hanya peduli pada lokasi **saat ini** pengguna. Karena itu, kita hanya perlu menyimpan satu lokasi per pengguna. Redis adalah pilihan tepat karena menyediakan operasi baca dan tulis yang sangat cepat. Ia mendukung TTL, yang kita pakai untuk menghapus otomatis pengguna yang tidak lagi aktif dari cache. Lokasi saat ini tidak perlu disimpan secara durable. Jika instance Redis mati, kita bisa menggantinya dengan instance baru yang kosong dan membiarkan cache terisi saat pembaruan lokasi baru mengalir masuk. Pengguna aktif mungkin kehilangan pembaruan lokasi dari teman selama satu atau dua siklus saat cache baru menghangat. Ini tradeoff yang bisa diterima. Di pendalaman desain, kita membahas cara mengurangi dampaknya ke pengguna saat cache diganti.

#### Location history database

Location history database menyimpan data lokasi historis pengguna, dengan skema seperti ini:

| user_id | latitude | longitude | timestamp |
|---|---|---|---|

Kita butuh database yang menangani beban tulis berat dengan baik dan bisa diskalakan horizontal. Cassandra adalah kandidat bagus. Kita juga bisa memakai database relasional. Namun dengan database relasional, data historis tidak akan muat di satu instance sehingga perlu di-shard. Pendekatan paling dasar adalah sharding berdasarkan user ID. Skema sharding ini memastikan beban terdistribusi merata di semua shard, dan secara operasional mudah dipelihara.
## Langkah 3 - Pendalaman desain

Desain tingkat tinggi yang dibuat di bagian sebelumnya bekerja pada sebagian besar kasus, tetapi kemungkinan gagal pada skala kita. Di bagian ini, kita bersama-sama menemukan bottleneck saat skala meningkat, dan sepanjang jalan mengerjakan solusi untuk menghilangkannya.

### Seberapa baik tiap komponen diskalakan?

#### API servers

Cara menskalakan tier RESTful API sudah dipahami dengan baik. Ini server stateless, dan banyak cara untuk auto-scale klaster berdasarkan penggunaan CPU, beban, atau I/O. Tidak dibahas rinci di sini.

#### WebSocket servers

Untuk klaster WebSocket, auto-scale berdasarkan penggunaan tidak sulit. Namun, WebSocket server stateful, jadi hati-hati saat menghapus node yang ada. Sebelum node bisa dihapus, semua koneksi yang ada harus dibiarkan selesai (drain). Untuk itu, kita bisa menandai node sebagai "draining" di load balancer sehingga tidak ada koneksi WebSocket baru yang dirutekan ke server yang draining. Setelah semua koneksi yang ada tertutup (atau setelah menunggu cukup lama), server dihapus.

Merilis versi baru perangkat lunak aplikasi di WebSocket server juga butuh kehati-hatian yang sama.

Perlu dicatat, auto-scaling server stateful yang efektif adalah tugas load balancer yang baik. Sebagian besar load balancer cloud menangani ini dengan sangat baik.

**Inisialisasi klien**

Klien mobile saat menyala membangun koneksi WebSocket persisten dengan salah satu instance WebSocket server. Setiap koneksi berjalan lama. Sebagian besar bahasa modern mampu memelihara banyak koneksi berjalan lama dengan jejak memori yang wajar kecil.

Saat koneksi WebSocket diinisialisasi, klien mengirim lokasi awal pengguna, dan server melakukan tugas berikut di handler koneksi WebSocket:

1. Memperbarui lokasi pengguna di location cache.

2. Menyimpan lokasi di variabel handler koneksi untuk perhitungan berikutnya.

3. Memuat semua teman pengguna dari user database.

4. Membuat request batch ke location cache untuk mengambil lokasi semua teman. Perlu dicatat, karena kita menetapkan TTL pada tiap entri location cache sesuai periode timeout tidak aktif, jika teman tidak aktif lokasinya tidak ada di cache.

5. Untuk tiap lokasi yang dikembalikan cache, server menghitung jarak antara pengguna dan teman di lokasi itu. Jika jarak dalam radius pencarian, profil teman, lokasi, dan timestamp terakhir diperbarui dikembalikan lewat koneksi WebSocket ke klien.

6. Untuk tiap teman, server berlangganan channel teman di server Redis pub/sub. Kita bahas penggunaan Redis pub/sub ini sebentar lagi. Karena membuat channel baru murah, pengguna berlangganan ke semua teman aktif dan tidak aktif. Teman tidak aktif memakan sedikit memori di server Redis pub/sub, tetapi tidak memakai CPU atau I/O (karena tidak memublikasikan pembaruan) sampai mereka online.

7. Mengirim lokasi pengguna saat ini ke channel pengguna di server Redis pub/sub.

#### User database

User database menyimpan dua kumpulan data berbeda: profil pengguna (user ID, username, URL profil, dan sebagainya) dan pertemanan. Pada skala desain kita, dataset ini kemungkinan tidak muat di satu instance database relasional. Kabar baiknya, data bisa diskalakan horizontal dengan sharding berdasarkan user ID. Sharding database relasional adalah teknik yang sangat umum.

Catatan samping: pada skala yang kita rancang, dataset pengguna dan pertemanan kemungkinan dikelola tim khusus dan tersedia lewat API internal. Dalam skenario itu, WebSocket server memakai API internal alih-alih query database langsung untuk mengambil data pengguna dan pertemanan. Baik lewat API maupun query database langsung, tidak banyak perbedaan dari sisi fungsionalitas atau performa.

#### Location cache

Kita memilih Redis untuk meng-cache lokasi terbaru semua pengguna aktif. Seperti disebutkan, kita juga menetapkan TTL pada tiap key. TTL diperbarui pada setiap pembaruan lokasi. Ini membatasi jumlah maksimum memori yang dipakai. Dengan 10 juta pengguna aktif di puncak, dan tiap lokasi memakan tidak lebih dari 100 byte, satu server Redis modern dengan memori beberapa GB seharusnya mudah menampung informasi lokasi semua pengguna.

Namun, dengan 10 juta pengguna aktif yang memperbarui lokasi kira-kira tiap 30 detik, server Redis harus menangani 334 ribu pembaruan per detik. Itu mungkin sedikit terlalu tinggi, bahkan untuk server kelas atas modern. Untungnya, data cache ini mudah di-shard. Data lokasi tiap pengguna independen, dan kita bisa menyebar beban secara merata di beberapa server Redis dengan sharding berdasarkan user ID.

Untuk meningkatkan ketersediaan, kita bisa mereplikasi data lokasi di tiap shard ke node standby. Jika node primary mati, standby bisa cepat dipromosikan untuk meminimalkan downtime.

#### Redis pub/sub server

Server pub/sub dipakai sebagai lapisan routing untuk mengarahkan pesan (pembaruan lokasi) dari satu pengguna ke semua teman online. Seperti disebutkan, kita memilih Redis pub/sub karena sangat ringan membuat channel baru. Channel baru dibuat saat ada yang berlangganan. Jika pesan dipublikasikan ke channel tanpa subscriber, pesan dibuang, memberi beban sangat kecil ke server. Saat channel dibuat, Redis memakai sedikit memori untuk memelihara hash table dan linked list [3] untuk melacak subscriber. Jika tidak ada pembaruan pada channel saat pengguna offline, tidak ada siklus CPU yang dipakai setelah channel dibuat. Kita memanfaatkannya di desain kita dengan cara berikut:

1. Kita memberikan channel unik ke tiap pengguna yang memakai fitur "nearby friends". Saat inisialisasi aplikasi, pengguna berlangganan ke channel tiap teman, apakah teman itu online atau tidak. Ini menyederhanakan desain karena backend tidak perlu menangani langganan ke channel teman saat teman menjadi aktif, atau berhenti berlangganan saat teman menjadi tidak aktif.

2. Tradeoff-nya, desain memakai lebih banyak memori. Seperti akan kita lihat, memori kemungkinan bukan bottleneck. Menukar penggunaan memori lebih tinggi dengan arsitektur yang lebih sederhana sepadan dalam kasus ini.

**Berapa banyak server Redis pub/sub yang kita butuhkan?**

Mari hitung penggunaan memori dan CPU.

**Penggunaan memori**

Anggap satu channel dialokasikan untuk tiap pengguna yang memakai fitur nearby friends, kita butuh 100 juta channel (1 miliar * 10%). Anggap rata-rata pengguna punya 100 teman aktif yang memakai fitur ini (termasuk teman yang dekat atau tidak), dan dibutuhkan sekitar 20 byte pointer di hash table internal dan linked list untuk melacak tiap subscriber, maka butuh sekitar 200 GB (100 juta * 20 byte * 100 teman / 10^9 = 200 GB) untuk menampung semua channel. Untuk server modern dengan memori 100 GB, kita butuh sekitar 2 server Redis pub/sub untuk menampung semua channel.

**Penggunaan CPU**

Seperti dihitung sebelumnya, server pub/sub mendorong sekitar 14 juta pembaruan per detik ke subscriber. Meskipun tidak mudah memperkirakan secara akurat berapa pesan yang bisa didorong server Redis modern per detik tanpa benchmark nyata, aman menganggap satu server Redis tidak akan mampu menangani beban itu. Kita ambil angka konservatif dan anggap server modern dengan jaringan gigabit bisa menangani sekitar 100.000 push subscriber per detik. Mengingat pesan pembaruan lokasi kita sangat kecil, angka ini kemungkinan konservatif. Dengan estimasi konservatif ini, kita perlu mendistribusikan beban di 14 juta / 100.000 = 140 server Redis. Sekali lagi, angka ini kemungkinan terlalu konservatif, dan jumlah server sebenarnya bisa jauh lebih kecil.

Dari perhitungan, kita menyimpulkan:

- Bottleneck server Redis pub/sub adalah penggunaan CPU, bukan memori.

- Untuk mendukung skala kita, kita butuh klaster Redis pub/sub terdistribusi.

##### Klaster server Redis pub/sub terdistribusi

Bagaimana mendistribusikan channel ke ratusan server Redis? Kabar baiknya, channel itu independen satu sama lain. Ini membuat penyebaran channel di beberapa server pub/sub lewat sharding relatif mudah, berdasarkan user ID publisher. Namun secara praktis, dengan ratusan server pub/sub, kita sebaiknya membahas sedikit lebih rinci cara melakukannya agar secara operasional cukup terkelola, karena server pasti mati sesekali.

Di sini, kita memperkenalkan komponen service discovery ke desain. Banyak paket service discovery tersedia, dengan etcd [4] dan Zookeeper [5] di antara yang paling populer. Kebutuhan kita akan service discovery sangat dasar. Kita butuh dua fitur:

1. Kemampuan menyimpan daftar server di komponen service discovery, dan UI atau API sederhana untuk memperbaruinya. Pada dasarnya service discovery adalah key-value store kecil untuk menyimpan data konfigurasi. Memakai Gambar 9 sebagai contoh, key dan value untuk hash ring bisa seperti ini:

Key: /config/pub_sub_ring
Value: [ “p_1”, “p_2”, “p_3”, “p_4”]

2. Kemampuan klien (dalam hal ini WebSocket server) berlangganan ke setiap pembaruan "Value" (server Redis pub/sub).

Di bawah "Key" pada poin 1, kita menyimpan hash ring semua server Redis pub/sub aktif di komponen service discovery (lihat bab consistent hashing di Volume 1 buku System Design Interview atau [6] untuk detail hash ring). Hash ring dipakai publisher dan subscriber server Redis pub/sub untuk menentukan server pub/sub yang diajak bicara untuk tiap channel. Misalnya, channel 2 berada di server Redis pub/sub 1 pada Gambar 9.

![Hash ring konsisten: channel_name1 di-hash ke salah satu dari node p_1..p_4; tiga channel putih terhubung ke p_1 (disorot abu-abu).](/system-design/assets/18/fig-09.webp)

*Gambar 9 Consistent hashing*

Gambar 10 menunjukkan apa yang terjadi saat WebSocket server memublikasikan pembaruan lokasi ke channel pengguna.

![Alur: WebSocket server menghitung hash(channel) pada hash ring (p_1..p_4) untuk menemukan server pub/sub yang tepat (1), lalu mempublikasikan pembaruan lokasi ke Channel 2 di server itu (2).](/system-design/assets/18/fig-10.webp)

*Gambar 10 Menentukan server Redis pub/sub yang tepat*

1. WebSocket server berkonsultasi dengan hash ring untuk menentukan server Redis pub/sub tujuan penulisan. Sumber kebenarannya disimpan di service discovery, tetapi demi efisiensi, salinan hash ring bisa di-cache di tiap WebSocket server. WebSocket server berlangganan ke pembaruan hash ring agar salinan in-memory-nya tetap terbaru.

2. WebSocket server memublikasikan pembaruan lokasi ke channel pengguna di server Redis pub/sub tersebut.

Berlangganan channel untuk pembaruan lokasi memakai mekanisme yang sama.

##### Pertimbangan skalabilitas server Redis pub/sub

Bagaimana menskalakan klaster server Redis pub/sub? Apakah kita menaikkan dan menurunkannya setiap hari mengikuti pola traffic? Ini praktik umum untuk server stateless karena risiko rendah dan menghemat biaya. Untuk menjawabnya, mari periksa beberapa sifat klaster server Redis pub/sub.

1. Pesan yang dikirim di channel pub/sub tidak dipersistenkan di memori atau disk. Pesan dikirim ke semua subscriber channel lalu segera dihapus. Jika tidak ada subscriber, pesan dibuang. Dalam pengertian ini, data yang melewati channel pub/sub bersifat stateless.

2. Namun, memang ada state yang disimpan server pub/sub untuk channel. Khususnya, daftar subscriber tiap channel adalah state penting yang dilacak server pub/sub. Jika sebuah channel dipindahkan, yang bisa terjadi saat server pub/sub channel itu diganti, atau saat server baru ditambah atau server lama dihapus dari hash ring, maka setiap subscriber channel yang dipindahkan harus mengetahuinya, agar bisa berhenti berlangganan channel di server lama dan berlangganan ulang channel pengganti di server baru. Dalam pengertian ini, server pub/sub stateful, dan koordinasi dengan semua subscriber server harus diorkestrasi untuk meminimalkan gangguan layanan.

Karena itu, klaster Redis pub/sub sebaiknya diperlakukan lebih seperti klaster stateful, mirip cara menangani klaster penyimpanan. Untuk klaster stateful, menambah atau mengurangi kapasitas punya overhead dan risiko operasional, jadi harus direncanakan dengan hati-hati. Klaster biasanya di-provision berlebih agar mampu menangani traffic puncak harian dengan ruang lega, menghindari resize yang tidak perlu.

Saat akhirnya harus menskalakan, perhatikan masalah potensial berikut:

- Saat klaster di-resize, banyak channel dipindahkan ke server berbeda di hash ring. Saat komponen service discovery memberi tahu semua WebSocket server tentang pembaruan hash ring, akan ada banyak sekali request langganan ulang.

- Selama event langganan ulang massal ini, sebagian pembaruan lokasi mungkin terlewat oleh klien. Meskipun kehilangan sesekali bisa diterima desain kita, kejadiannya harus diminimalkan.

- Karena potensi gangguan, resize sebaiknya dilakukan saat penggunaan paling rendah dalam sehari.

Bagaimana resize sebenarnya dilakukan? Cukup sederhana. Ikuti langkah berikut:

- Tentukan ukuran ring baru, dan jika menambah kapasitas, sediakan cukup server baru.

- Perbarui key hash ring dengan konten baru.

- Pantau dashboard. Seharusnya ada lonjakan penggunaan CPU di klaster WebSocket.

Memakai hash ring dari Gambar 9, jika kita menambah 2 node baru, misalnya p_5 dan p_6, hash ring diperbarui seperti ini:

Lama: [ “p_1”, “p_2”, “p_3”, “p_4”]
Baru: [ “p_1”, “p_2”, “p_3”, “p_4”, “p_5”, “p_6”]

##### Pertimbangan operasional server Redis pub/sub

Risiko operasional mengganti server Redis pub/sub yang ada jauh, jauh lebih rendah. Ini tidak menyebabkan banyak channel dipindahkan. Hanya channel di server yang diganti yang perlu ditangani. Ini bagus karena server pasti mati dan perlu diganti secara berkala.

Saat server pub/sub mati, perangkat lunak monitoring harus memberi alert ke operator on-call. Cara tepat perangkat lunak monitoring memantau kesehatan server pub/sub di luar cakupan bab ini, jadi tidak dibahas. Operator on-call memperbarui key hash ring di service discovery untuk mengganti node mati dengan node standby baru. WebSocket server diberi tahu tentang pembaruan itu, lalu masing-masing memberi tahu handler koneksinya untuk berlangganan ulang ke channel di server pub/sub baru. Tiap handler WebSocket menyimpan daftar semua channel yang dilanggannya, dan setelah menerima notifikasi dari server, ia memeriksa tiap channel terhadap hash ring untuk menentukan apakah channel perlu dilanggan ulang di server baru.

Memakai hash ring dari Gambar 9, jika p_1 mati dan kita menggantinya dengan p1_new, hash ring diperbarui seperti ini:

Lama: [ “p_1”, “p_2”, “p_3”, “p_4”]
Baru: [ “p_1_new”, “p_2”, “p_3”, “p_4”]

![Hash ring sebelum dan sesudah penggantian node: p_1 diganti p_1_new; rentang channel yang tadinya di p_1 berpindah ke p_1_new.](/system-design/assets/18/fig-11.webp)

*Gambar 11 Mengganti server pub/sub*

### Menambah/menghapus teman

Apa yang harus dilakukan klien saat pengguna menambah atau menghapus teman? Saat teman baru ditambahkan, handler koneksi WebSocket klien di server perlu diberi tahu, agar bisa berlangganan ke channel pub/sub teman baru.

Karena fitur "nearby friends" berada dalam ekosistem aplikasi yang lebih besar, kita bisa menganggap fitur ini mendaftarkan callback di klien mobile setiap kali teman baru ditambahkan. Callback, saat dipanggil, mengirim pesan ke WebSocket server untuk berlangganan channel pub/sub teman baru. WebSocket server juga mengembalikan pesan berisi lokasi dan timestamp terbaru teman baru, jika aktif.

Sebaliknya, klien bisa mendaftarkan callback di aplikasi setiap kali teman dihapus. Callback mengirim pesan ke WebSocket server untuk berhenti berlangganan channel pub/sub teman.

Callback berlangganan/berhenti berlangganan ini juga bisa dipakai setiap kali teman memilih ikut atau berhenti dari pembaruan lokasi.

### Pengguna dengan banyak teman

Ada baiknya membahas apakah pengguna dengan banyak teman bisa menyebabkan hotspot performa di desain kita. Di sini kita anggap ada batas keras jumlah teman. (Facebook, misalnya, punya batas 5.000 teman.) Pertemanan bersifat dua arah. Kita tidak membahas model follower di mana selebriti bisa punya jutaan follower.

Dalam skenario dengan ribuan teman, subscriber pub/sub akan tersebar di banyak WebSocket server di klaster. Beban pembaruan akan tersebar di antaranya, dan kecil kemungkinan menyebabkan hotspot.

Pengguna akan memberi sedikit beban lebih ke server pub/sub tempat channel-nya berada. Karena ada lebih dari 100 server pub/sub, pengguna "paus" ini tersebar di antara server pub/sub, dan beban tambahannya seharusnya tidak membebani satu server pun.

### Orang acak terdekat

Bagian ini bisa disebut nilai tambah, karena tidak ada di kebutuhan fungsional awal. Bagaimana jika pewawancara ingin memperbarui desain untuk menampilkan orang acak yang opt-in berbagi lokasi?

Salah satu cara memanfaatkan desain kita adalah menambahkan kumpulan channel pub/sub berdasarkan geohash. (Lihat bab Proximity Service untuk detail geohash.) Seperti ditunjukkan Gambar 12, sebuah area dibagi menjadi empat grid geohash dan satu channel dibuat untuk tiap grid.

![Peta dibagi empat kuadran geohash (9q8zn6, 9q8znd, 9q8znf, 9q8zn3) berisi user hijau; panah ke Redis Pub/Sub dengan empat channel "Geohash: ...".](/system-design/assets/18/fig-12.svg)

*Gambar 12 Channel Redis pub/sub (sumber peta: [7])*

Siapa pun di dalam grid berlangganan channel yang sama. Mari ambil grid 9q8znd sebagai contoh seperti ditunjukkan Gambar 13.

![Penerbitan dan langganan per grid: User 2 mengirim pembaruan lokasi (1) ke channel geohash-nya di Redis Pub/Sub; User 1, 2, 3 berlangganan (2) channel grid.](/system-design/assets/18/fig-13.svg)

*Gambar 13 Memublikasikan pembaruan lokasi ke orang acak terdekat*

1. Saat User 2 memperbarui lokasinya, handler koneksi WebSocket menghitung ID geohash pengguna dan mengirim lokasi ke channel geohash tersebut.

2. Siapa pun di dekatnya yang berlangganan channel (kecuali pengirim) akan menerima pesan pembaruan lokasi.

Untuk menangani orang yang berada dekat perbatasan grid geohash, setiap klien bisa berlangganan geohash tempat pengguna berada dan delapan grid geohash di sekelilingnya. Contoh dengan kesembilan grid geohash disorot ditunjukkan Gambar 14.

![Peta jalan dibagi grid 3x3 berlabel 9q8zn6, 9q8znd, dst., dengan empat titik hijau tersebar; area Reservoir Recreation Area terlihat.](/system-design/assets/18/fig-14.png)

*Gambar 14 Sembilan grid geohash (sumber peta: [7])*

### Alternatif Redis pub/sub

Apakah ada alternatif yang baik untuk Redis pub/sub sebagai lapisan routing? Jawabannya tegas: ya. Erlang [8] adalah solusi hebat untuk masalah khusus ini. Kami berpendapat Erlang solusi lebih baik daripada Redis pub/sub yang diusulkan. Namun, Erlang cukup niche, dan merekrut programmer Erlang yang baik itu sulit. Tetapi jika tim Anda punya keahlian Erlang, ini opsi hebat.

Jadi, mengapa Erlang? Erlang adalah bahasa pemrograman umum dan runtime environment yang dibangun untuk aplikasi sangat terdistribusi dan konkuren. Saat menyebut Erlang di sini, kami khusus berbicara tentang ekosistem Erlang itu sendiri. Ini mencakup komponen bahasa (Erlang atau Elixir [9]) dan runtime environment serta library-nya (Erlang virtual machine bernama BEAM [10] dan library runtime Erlang bernama OTP [11]).

Kekuatan Erlang terletak pada prosesnya yang ringan. Proses Erlang adalah entitas yang berjalan di VM BEAM. Biaya membuatnya beberapa orde magnitudo lebih murah daripada proses Linux. Proses Erlang minimal memakan sekitar 300 byte, dan kita bisa punya jutaan proses ini di satu server modern. Jika tidak ada pekerjaan di proses Erlang, ia hanya diam tanpa memakai siklus CPU sama sekali. Dengan kata lain, sangat murah memodelkan tiap 10 juta pengguna aktif di desain kita sebagai proses Erlang tersendiri.

Erlang juga sangat mudah didistribusikan di banyak server Erlang. Overhead operasionalnya sangat rendah, dan ada tool hebat untuk mendukung debugging masalah produksi secara aman. Tool deployment-nya juga sangat kuat.

Bagaimana memakai Erlang di desain kita? Kita mengimplementasikan layanan WebSocket di Erlang, dan juga mengganti seluruh klaster Redis pub/sub dengan aplikasi Erlang terdistribusi. Di aplikasi ini, tiap pengguna dimodelkan sebagai proses Erlang. Proses pengguna menerima pembaruan dari WebSocket server saat lokasi pengguna diperbarui klien. Proses pengguna juga berlangganan pembaruan dari proses Erlang teman-temannya. Langganan sudah native di Erlang/OTP dan mudah dibangun. Ini membentuk mesh koneksi yang merutekan pembaruan lokasi secara efisien dari satu pengguna ke banyak teman.

## Langkah 4 - Penutup

Di bab ini, kita menyajikan desain yang mendukung fitur nearby friends. Secara konseptual, kita ingin merancang sistem yang bisa meneruskan pembaruan lokasi dari satu pengguna ke teman-temannya secara efisien.

Beberapa komponen intinya:

- WebSocket: komunikasi real-time antara klien dan server.

- Redis: baca dan tulis data lokasi yang cepat.

- Redis pub/sub: lapisan routing untuk mengarahkan pembaruan lokasi dari satu pengguna ke semua teman online.

Kita memulai dengan desain tingkat tinggi pada skala lebih kecil, lalu membahas tantangan yang muncul saat skala meningkat. Kita menjelajahi cara menskalakan:

- Restful API server

- WebSocket server

- Lapisan data

- Server Redis pub/sub

- Alternatif Redis pub/sub

Terakhir, kita membahas bottleneck potensial saat pengguna punya banyak teman dan mengusulkan desain untuk fitur "nearby random person".

Selamat karena sudah sampai sejauh ini! Tepuk punggung sendiri. Kerja bagus!

## Ringkasan bab

![Mind map Nearby Friends: Langkah 1 kebutuhan fungsional (lihat nearby friends, perbarui daftar) dan non-fungsional (latensi rendah), estimasi radius 5 mil, refresh 30 detik, 334k query per detik; Langkah 2 desain tingkat tinggi, pembaruan lokasi berkala, API, model data (RESTful dan WebSocket server, Redis location cache, location history DB, Redis pub/sub); Langkah 3 skalabilitas tiap komponen, pub/sub terdistribusi, Erlang sebagai alternatif; Langkah 4 penutup.] (assets/18/fig-15.webp)

## Bahan referensi

[1] Facebook Launches “Nearby Friends”: [https://techcrunch.com/2014/04/17/facebook-nearby-friends/](https://techcrunch.com/2014/04/17/facebook-nearby-friends/)

[2] Redis Pub/Sub: [https://redis.io/topics/pubsub](https://redis.io/topics/pubsub)

[3] Redis Pub/Sub under the hood: [https://jameshfisher.com/2017/03/01/redis-pubsub-under-the-hood/](https://jameshfisher.com/2017/03/01/redis-pubsub-under-the-hood/)

[4] etcd: [https://etcd.io/](https://etcd.io/)

[5] Zookeeper: [https://zookeeper.apache.org/](https://zookeeper.apache.org/)

[6] Consistent hashing: [https://www.toptal.com/big-data/consistent-hashing](https://www.toptal.com/big-data/consistent-hashing)

[7] OpenStreetMap: [www.openstreetmap.org](http://www.openstreetmap.org/)

[8] Erlang: [https://www.erlang.org/](https://www.erlang.org/)

[9] Elixir: [https://elixir-lang.org/](https://elixir-lang.org/)

[10] A brief introduction to BEAM: [https://www.erlang.org/blog/a-brief-beam-primer/](https://www.erlang.org/blog/a-brief-beam-primer/)

[11] OTP: [https://www.erlang.org/doc/design_principles/des_princ.html](https://www.erlang.org/doc/design_principles/des_princ.html)
