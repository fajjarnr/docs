# Dari Nol ke Jutaan Pengguna

Merancang sistem yang mendukung jutaan pengguna itu menantang, dan ini perjalanan yang membutuhkan penyempurnaan terus-menerus dan perbaikan tanpa henti. Di bab ini, kita membangun sistem yang mendukung satu pengguna lalu bertahap menskalakannya sampai bisa melayani jutaan pengguna. Setelah membaca bab ini, Anda akan menguasai beberapa teknik yang membantu Anda memecahkan pertanyaan wawancara desain sistem.

## Setup satu server

Perjalanan seribu mil dimulai dari satu langkah, dan membangun sistem yang kompleks tidak berbeda. Untuk mulai dari yang sederhana, semuanya berjalan di satu server. Gambar 1 menunjukkan ilustrasi setup satu server, tempat web app, database, cache, dan sebagainya berjalan di satu server.

![Arsitektur klien-server sederhana: pengguna (browser dan aplikasi mobile) mengakses www.mysite.com dan api.mysite.com, DNS menerjemahkan domain ke alamat IP, lalu request diarahkan ke satu web server.](/system-design/assets/02/fig-01.webp)

*Gambar 1*

Untuk memahami setup ini, ada baiknya menelusuri alur request dan sumber traffic. Mari kita lihat dulu alur request (Gambar 2).

![Alur request: pengguna meminta api.mysite.com ke DNS (1), DNS mengembalikan IP 15.125.23.214 (2), pengguna terhubung ke web server memakai IP itu (3), lalu web server mengembalikan halaman HTML (4).](/system-design/assets/02/fig-02.webp)

*Gambar 2*

1. Pengguna mengakses situs web melalui nama domain, seperti api.mysite.com. Biasanya Domain Name System (DNS) adalah layanan berbayar dari pihak ketiga dan tidak di-host di server kita.

2. Alamat Internet Protocol (IP) dikembalikan ke browser atau aplikasi mobile. Pada contoh ini, alamat IP yang dikembalikan adalah 15.125.23.214.

3. Setelah alamat IP diperoleh, request Hypertext Transfer Protocol (HTTP) [1] dikirim langsung ke web server Anda.

4. Web server mengembalikan halaman HTML atau respons JSON untuk dirender.

Selanjutnya, mari kita periksa sumber traffic. Traffic ke web server Anda datang dari dua sumber: aplikasi web dan aplikasi mobile.

- Aplikasi web: memakai kombinasi bahasa sisi server (Java, Python, dan sebagainya) untuk menangani logika bisnis, penyimpanan, dan lain-lain, serta bahasa sisi klien (HTML dan JavaScript) untuk presentasi.

- Aplikasi mobile: protokol HTTP adalah protokol komunikasi antara aplikasi mobile dan web server. JavaScript Object Notation (JSON) umum dipakai sebagai format respons API untuk mentransfer data karena kesederhanaannya. Contoh respons API dalam format JSON ditunjukkan di bawah:

*GET /users/12 – Ambil objek user untuk id = 12*

```
{
   "id":12,
   "firstName":"John",
   "lastName":"Smith",
   "address":{
      "streetAddress":"21 2nd Street",
      "city":"New York",
      "state":"NY",
      "postalCode":10021
   },
   "phoneNumbers":[
      "212 555-1234",
      "646 555-4567"
   ]
}
```

## Database

Seiring pertumbuhan basis pengguna, satu server tidak cukup, dan kita butuh beberapa server: satu untuk traffic web/mobile, satu lagi untuk database (Gambar 3). Memisahkan server traffic web/mobile (web tier) dan database (data tier) memungkinkan keduanya diskalakan secara independen.

![Arsitektur: user mengakses www.mysite.com atau api.mysite.com melalui DNS, web server menangani request, lalu mengirim operasi read/write/update ke DB dan menerima data kembali.](/system-design/assets/02/fig-03.webp)

*Gambar 3*

### Database mana yang dipakai?

Anda bisa memilih antara database relasional tradisional dan database non-relasional. Mari kita lihat perbedaannya.

Database relasional juga disebut relational database management system (RDBMS) atau database SQL. Yang paling populer adalah MySQL, Oracle Database, PostgreSQL, dan sebagainya. Database relasional merepresentasikan dan menyimpan data dalam tabel dan baris. Anda bisa melakukan operasi join memakai SQL lintas tabel database yang berbeda.

Database non-relasional juga disebut database NoSQL. Yang populer adalah CouchDB, Neo4j, Cassandra, HBase, Amazon DynamoDB, dan sebagainya [2]. Database ini dikelompokkan menjadi empat kategori: key-value store, graph store, column store, dan document store. Operasi join umumnya tidak didukung di database non-relasional.

Bagi sebagian besar developer, database relasional adalah pilihan terbaik karena sudah ada lebih dari 40 tahun dan secara historis bekerja dengan baik. Namun, jika database relasional tidak cocok untuk kasus penggunaan Anda, penting untuk menjajaki opsi di luar database relasional. Database non-relasional mungkin jadi pilihan tepat jika:

- Aplikasi Anda menuntut latensi yang sangat rendah.

- Data Anda tidak terstruktur, atau Anda tidak punya data relasional sama sekali.

- Anda hanya perlu menyerialisasi dan mendeserialisasi data (JSON, XML, YAML, dan sebagainya).

- Anda perlu menyimpan data dalam jumlah sangat besar.

## Vertical scaling vs horizontal scaling

Vertical scaling, yang disebut juga "scale up", berarti menambah daya (CPU, RAM, dan sebagainya) ke server Anda. Horizontal scaling, yang disebut "scale out", memungkinkan Anda menskalakan dengan menambah lebih banyak server ke kumpulan resource.

Saat traffic rendah, vertical scaling adalah pilihan bagus, dan kesederhanaannya menjadi keunggulan utama. Sayangnya, pendekatan ini punya keterbatasan serius.

- Vertical scaling punya batas keras. Tidak mungkin menambah CPU dan memori tanpa batas ke satu server.

- Vertical scaling tidak punya failover dan redundansi. Jika satu server mati, situs/aplikasi ikut mati sepenuhnya.

Horizontal scaling lebih diinginkan untuk aplikasi berskala besar karena keterbatasan vertical scaling.

Pada desain sebelumnya, pengguna terhubung langsung ke web server. Pengguna tidak akan bisa mengakses situs jika web server offline. Pada skenario lain, jika banyak pengguna mengakses web server secara bersamaan dan mencapai batas beban server, pengguna umumnya merasakan respons yang lebih lambat atau gagal terhubung. Load balancer adalah teknik terbaik untuk mengatasi masalah ini.

## Load balancer

Load balancer membagi traffic masuk secara merata di antara web server yang terdaftar dalam kumpulan yang diseimbangkan. Gambar 4 menunjukkan cara kerja load balancer.

![Arsitektur dengan load balancing: DNS mengarahkan mywebsite.com ke IP publik 88.88.88.1 milik load balancer, lalu load balancer meneruskan request ke Server1 atau Server2 lewat IP privat 10.0.0.1 dan 10.0.0.2.](/system-design/assets/02/fig-04.webp)

*Gambar 4*

Seperti ditunjukkan Gambar 4, pengguna terhubung langsung ke IP publik load balancer. Dengan setup ini, web server tidak lagi bisa dijangkau langsung oleh klien. Untuk keamanan yang lebih baik, IP privat dipakai untuk komunikasi antar server. IP privat adalah alamat IP yang hanya bisa dijangkau antar server dalam jaringan yang sama; alamat ini tidak bisa dijangkau lewat internet. Load balancer berkomunikasi dengan web server melalui IP privat.

Pada Gambar 4, setelah load balancer dan web server kedua ditambahkan, kita berhasil mengatasi masalah failover dan meningkatkan ketersediaan web tier. Rinciannya sebagai berikut:

- Jika server 1 offline, semua traffic akan diarahkan ke server 2. Ini mencegah situs ikut offline. Kita juga akan menambahkan web server sehat baru ke kumpulan server untuk menyeimbangkan beban.

- Jika traffic situs tumbuh cepat dan dua server tidak cukup menangani traffic, load balancer bisa menangani masalah ini dengan mudah. Anda hanya perlu menambah server ke kumpulan web server, dan load balancer otomatis mulai mengirim request ke server baru tersebut.

Sekarang web tier sudah baik, bagaimana dengan data tier? Desain saat ini hanya punya satu database, jadi belum mendukung failover dan redundansi. Replikasi database adalah teknik umum untuk mengatasi masalah itu. Mari kita lihat.

## Replikasi database

Dikutip dari Wikipedia: "Database replication can be used in many database management systems, usually with a master/slave relationship between the original (master) and the copies (slaves)" [3].

Database master umumnya hanya mendukung operasi tulis. Database slave menerima salinan data dari database master dan hanya mendukung operasi baca. Semua perintah yang mengubah data, seperti insert, delete, atau update, harus dikirim ke database master. Sebagian besar aplikasi membutuhkan rasio baca yang jauh lebih tinggi daripada tulis; karena itu, jumlah database slave dalam sebuah sistem biasanya lebih banyak daripada database master. Gambar 5 menunjukkan database master dengan beberapa database slave.

![Replikasi database master-slave: web server mengirim write ke Master DB, Master DB mereplikasi data ke Slave DB1–3, dan web server membaca dari slave.](/system-design/assets/02/fig-05.svg)

*Gambar 5*

Keuntungan replikasi database:

- Performa lebih baik: pada model master-slave, semua operasi tulis dan update terjadi di node master, sedangkan operasi baca tersebar di node slave. Model ini meningkatkan performa karena lebih banyak query bisa diproses secara paralel.

- Keandalan: jika salah satu server database hancur karena bencana alam, seperti topan atau gempa bumi, data tetap terjaga. Anda tidak perlu khawatir kehilangan data karena data direplikasi ke beberapa lokasi.

- Ketersediaan tinggi: dengan mereplikasi data ke berbagai lokasi, situs Anda tetap beroperasi meskipun salah satu database offline karena Anda bisa mengakses data yang tersimpan di server database lain.

Pada bagian sebelumnya, kita membahas bagaimana load balancer membantu meningkatkan ketersediaan sistem. Pertanyaan yang sama kita ajukan di sini: bagaimana jika salah satu database offline? Desain arsitektur yang dibahas pada Gambar 5 bisa menangani kasus ini:

- Jika hanya ada satu database slave dan database itu offline, operasi baca sementara akan diarahkan ke database master. Begitu masalah ditemukan, database slave baru akan menggantikan yang lama. Jika ada beberapa database slave, operasi baca dialihkan ke database slave lain yang sehat. Server database baru akan menggantikan yang lama.

- Jika database master offline, salah satu database slave akan dipromosikan menjadi master baru. Semua operasi database sementara dijalankan pada master baru tersebut. Database slave baru segera menggantikan yang lama untuk replikasi data. Di sistem produksi, mempromosikan master baru lebih rumit karena data di database slave mungkin belum mutakhir. Data yang hilang perlu diperbarui dengan menjalankan skrip pemulihan data. Meskipun metode replikasi lain seperti multi-master dan circular replication bisa membantu, setup tersebut lebih rumit; pembahasannya di luar cakupan kursus ini. Pembaca yang tertarik bisa merujuk ke bahan referensi [4] [5].

Gambar 6 menunjukkan desain sistem setelah load balancer dan replikasi database ditambahkan.

![Arsitektur web app: user via DNS ke load balancer, lalu ke Server 1/2 (web tier). Web server menulis ke Master DB dan membaca dari Master/Slave DB; Master DB mereplikasi data ke Slave DB.](/system-design/assets/02/fig-06.webp)

*Gambar 6*

Mari kita lihat desainnya:

- Pengguna mendapatkan alamat IP load balancer dari DNS.

- Pengguna terhubung ke load balancer dengan alamat IP tersebut.

- Request HTTP dirutekan ke Server 1 atau Server 2.

- Web server membaca data pengguna dari database slave.

- Web server mengarahkan semua operasi yang mengubah data ke database master. Ini mencakup operasi write, update, dan delete.

Sekarang Anda sudah punya pemahaman yang solid tentang web tier dan data tier, saatnya meningkatkan waktu load/respons. Ini bisa dilakukan dengan menambahkan lapisan cache dan memindahkan konten statis (file JavaScript/CSS/gambar/video) ke content delivery network (CDN).

## Cache

Cache adalah area penyimpanan sementara yang menyimpan hasil respons mahal atau data yang sering diakses di memori, sehingga request berikutnya dilayani lebih cepat. Seperti diilustrasikan Gambar 6, setiap kali halaman web baru dimuat, satu atau beberapa panggilan database dijalankan untuk mengambil data. Performa aplikasi sangat terpengaruh oleh pemanggilan database berulang. Cache bisa meredakan masalah ini.

### Cache tier

Cache tier adalah lapisan penyimpanan data sementara, jauh lebih cepat daripada database. Manfaat cache tier terpisah meliputi performa sistem lebih baik, kemampuan mengurangi beban database, dan kemampuan menskalakan cache tier secara independen. Gambar 7 menunjukkan kemungkinan setup server cache:

![Alur cache: web server meminta data; jika ada di cache, data dibaca dari cache (1); jika tidak, data diambil dari DB (2.1), disimpan ke cache, lalu dikembalikan ke web server (2.2).](/system-design/assets/02/fig-07.svg)

*Gambar 7*

Setelah menerima request, web server terlebih dulu memeriksa apakah cache punya respons yang tersedia. Jika ada, data dikirim kembali ke klien. Jika tidak, web server melakukan query ke database, menyimpan respons di cache, lalu mengirimkannya ke klien. Strategi caching ini disebut read-through cache. Strategi caching lain tersedia tergantung tipe data, ukuran, dan pola akses. Studi sebelumnya menjelaskan cara kerja berbagai strategi caching [6].

Berinteraksi dengan server cache itu sederhana karena sebagian besar server cache menyediakan API untuk bahasa pemrograman umum. Potongan kode berikut menunjukkan API Memcached yang umum:

```
SECONDS = 1
cache.set('myKey, 'hi there', 3600 * SECONDS)
cache.get('myKey')
```

### Pertimbangan dalam memakai cache

Berikut beberapa pertimbangan saat memakai sistem cache:

- Putuskan kapan memakai cache. Pertimbangkan cache saat data sering dibaca tetapi jarang diubah. Karena data cache tersimpan di memori volatil, server cache tidak ideal untuk menyimpan data secara permanen. Misalnya, jika server cache restart, semua data di memori hilang. Jadi, data penting harus disimpan di penyimpanan data yang persisten.

- Kebijakan kedaluwarsa. Sebaiknya terapkan kebijakan kedaluwarsa. Setelah data cache kedaluwarsa, data dihapus dari cache. Tanpa kebijakan kedaluwarsa, data cache akan tersimpan di memori selamanya. Sebaiknya jangan membuat tanggal kedaluwarsa terlalu pendek karena sistem akan terlalu sering memuat ulang data dari database. Di sisi lain, jangan membuatnya terlalu panjang karena data bisa menjadi basi.

- Konsistensi: ini menyangkut menjaga penyimpanan data dan cache tetap sinkron. Inkonsistensi bisa terjadi karena operasi yang mengubah data pada penyimpanan data dan cache tidak berada dalam satu transaksi. Saat diskalakan lintas beberapa region, menjaga konsistensi antara penyimpanan data dan cache menjadi tantangan. Untuk detail lebih lanjut, rujuk makalah berjudul "Scaling Memcache at Facebook" yang diterbitkan Facebook [7].

- Meredakan kegagalan: satu server cache merupakan potensi single point of failure (SPOF), yang didefinisikan Wikipedia sebagai berikut: "A single point of failure (SPOF) is a part of a system that, if it fails, will stop the entire system from working" [8]. Karena itu, beberapa server cache di berbagai data center direkomendasikan untuk menghindari SPOF. Pendekatan lain yang dianjurkan adalah menyediakan memori berlebih dengan persentase tertentu. Ini memberi buffer saat penggunaan memori meningkat.

![Single point of failure: tiga pengguna (A, B, C) terhubung ke satu server; jika server itu gagal, semua pengguna kehilangan layanan.](/system-design/assets/02/fig-08.webp)

*Gambar 8*

- Kebijakan eviction: saat cache penuh, request untuk menambah item bisa menyebabkan item yang ada dihapus. Ini disebut cache eviction. Least-recently-used (LRU) adalah kebijakan eviction cache paling populer. Kebijakan lain, seperti Least Frequently Used (LFU) atau First In First Out (FIFO), bisa dipakai sesuai kebutuhan.

## Content delivery network (CDN)

CDN adalah jaringan server yang tersebar secara geografis untuk mengirimkan konten statis. Server CDN menyimpan konten statis seperti gambar, video, CSS, file JavaScript, dan sebagainya.

Caching konten dinamis adalah konsep yang relatif baru dan di luar cakupan kursus ini. Konsep ini memungkinkan caching halaman HTML berdasarkan path request, query string, cookie, dan header request. Rujuk artikel pada bahan referensi [9] untuk lebih lanjut. Kursus ini berfokus pada cara memakai CDN untuk caching konten statis.

Secara garis besar, CDN bekerja seperti ini: saat pengguna mengunjungi situs, server CDN terdekat darinya akan mengirimkan konten statis. Semakin jauh pengguna dari server CDN, semakin lambat situs dimuat. Misalnya, jika server CDN berada di San Francisco, pengguna di Los Angeles akan mendapat konten lebih cepat daripada pengguna di Eropa. Gambar 9 adalah contoh bagus yang menunjukkan bagaimana CDN mempercepat waktu muat.

![Perbandingan waktu muat: klien langsung ke origin butuh 120 ms; klien ke CDN terdekat hanya 30 ms, lalu CDN mengambil dari origin.](/system-design/assets/02/fig-09.svg)

*Gambar 9*

Gambar 10 mendemonstrasikan alur kerja CDN.

![Alur CDN untuk gambar: User A meminta image.png (1); jika belum ada di CDN, CDN mengambil dari server origin (2); origin menyimpan ke CDN (3); CDN mengembalikan gambar (4); User B meminta gambar yang sama (5) dan dilayani dari cache (6).](/system-design/assets/02/fig-10.webp)

*Gambar 10*

1. User A mencoba mengambil image.png memakai URL gambar. Domain URL disediakan penyedia CDN. Dua URL gambar berikut adalah contoh untuk menunjukkan bentuk URL gambar pada CDN Amazon dan Akamai:

- `https://mysite.cloudfront.net/logo.jpg`

- `https://mysite.akamai.com/image-manager/img/logo.jpg`

2. Jika server CDN tidak memiliki image.png di cache, server CDN meminta file tersebut dari origin, yang bisa berupa web server atau penyimpanan online seperti Amazon S3.

3. Origin mengembalikan image.png ke server CDN, beserta header HTTP opsional Time-to-Live (TTL) yang menjelaskan berapa lama gambar di-cache.

4. CDN menyimpan gambar di cache dan mengembalikannya ke User A. Gambar tetap di cache CDN sampai TTL kedaluwarsa.

5. User B mengirim request untuk mengambil gambar yang sama.

6. Gambar dikembalikan dari cache selama TTL belum kedaluwarsa.

### Pertimbangan dalam memakai CDN

- Biaya: CDN dijalankan penyedia pihak ketiga, dan Anda dikenai biaya untuk transfer data masuk dan keluar CDN. Caching aset yang jarang dipakai tidak memberi manfaat signifikan, jadi pertimbangkan memindahkannya keluar dari CDN.

- Menetapkan masa kedaluwarsa cache yang tepat: untuk konten yang sensitif waktu, menetapkan waktu kedaluwarsa cache itu penting. Waktu kedaluwarsa sebaiknya tidak terlalu panjang maupun terlalu pendek. Jika terlalu panjang, konten mungkin tidak lagi segar. Jika terlalu pendek, konten akan berulang kali dimuat ulang dari server origin ke CDN.

- Fallback CDN: pertimbangkan bagaimana situs/aplikasi Anda menghadapi kegagalan CDN. Jika CDN gangguan sementara, klien harus bisa mendeteksi masalah dan meminta resource dari origin.

- Invalidasi file: Anda bisa menghapus file dari CDN sebelum kedaluwarsa dengan salah satu operasi berikut:

- Invalidasi objek CDN memakai API yang disediakan vendor CDN.

- Gunakan versioning objek untuk menyajikan versi berbeda dari objek. Untuk memversikan objek, tambahkan parameter pada URL, seperti nomor versi. Contohnya nomor versi 2 ditambahkan ke query string: image.png?v=2.

Gambar 11 menunjukkan desain setelah CDN dan cache ditambahkan.

![Arsitektur lengkap: user via DNS ke load balancer, web server di web tier, database master/slave di data tier dengan replikasi, cache terpisah, dan CDN untuk aset statis.](/system-design/assets/02/fig-11.webp)

*Gambar 11*

1. Aset statis (JS, CSS, gambar, dan sebagainya) tidak lagi dilayani web server. Aset diambil dari CDN untuk performa lebih baik.

2. Beban database berkurang karena data di-cache.

## Stateless web tier

Sekarang saatnya mempertimbangkan penskalaan web tier secara horizontal. Untuk itu, kita perlu memindahkan state (misalnya data sesi pengguna) keluar dari web tier. Praktik yang baik adalah menyimpan data sesi di penyimpanan persisten seperti database relasional atau NoSQL. Setiap web server di klaster bisa mengakses data state dari database. Ini disebut web tier stateless.

### Arsitektur stateful

Server stateful dan stateless punya beberapa perbedaan penting. Server stateful mengingat data klien (state) dari satu request ke request berikutnya. Server stateless tidak menyimpan informasi state.

Gambar 12 menunjukkan contoh arsitektur stateful.

![Arsitektur stateful: Server 1 melayani User A, Server 2 User B, Server 3 User C. Tiap server menyimpan data sesi dan gambar profil penggunanya sendiri, sehingga request pengguna yang sama harus selalu diarahkan ke server yang sama.](/system-design/assets/02/fig-12.png)

*Gambar 12*

Pada Gambar 12, data sesi dan gambar profil User A tersimpan di Server 1. Untuk mengautentikasi User A, request HTTP harus dirutekan ke Server 1. Jika request dikirim ke server lain seperti Server 2, autentikasi akan gagal karena Server 2 tidak memiliki data sesi User A. Serupa dengan itu, semua request HTTP dari User B harus dirutekan ke Server 2; semua request dari User C harus dikirim ke Server 3.

Masalahnya adalah setiap request dari klien yang sama harus dirutekan ke server yang sama. Ini bisa dilakukan dengan sticky session di sebagian besar load balancer [10]; namun pendekatan ini menambah overhead. Menambah atau menghapus server jauh lebih sulit dengan cara ini. Menangani kegagalan server juga menjadi tantangan.

### Arsitektur stateless

Gambar 13 menunjukkan arsitektur stateless.

![Arsitektur stateless: User A, B, dan C mengirim request HTTP ke kumpulan web server mana saja; web server mengambil state dari shared storage.](/system-design/assets/02/fig-13.webp)

*Gambar 13*

Pada arsitektur stateless ini, request HTTP dari pengguna bisa dikirim ke web server mana pun, yang lalu mengambil data state dari penyimpanan data bersama. Data state disimpan di penyimpanan bersama dan tidak lagi berada di web server. Sistem stateless lebih sederhana, lebih tangguh, dan scalable.

Gambar 14 menunjukkan desain terbaru dengan web tier stateless.

![Arsitektur web app dengan web tier stateless: request lewat DNS dan CDN ke load balancer, lalu ke Server1–4 yang di-autoscale. Server mengakses cache, database master/slave, dan database NoSQL untuk state.](/system-design/assets/02/fig-14.webp)

*Gambar 14*

Pada Gambar 14, kita memindahkan data sesi keluar dari web tier dan menyimpannya di penyimpanan data persisten. Penyimpanan data bersama bisa berupa database relasional, Memcached/Redis, NoSQL, dan sebagainya. NoSQL dipilih karena mudah diskalakan. Autoscaling berarti menambah atau menghapus web server secara otomatis berdasarkan beban traffic. Setelah data state keluar dari web server, autoscaling web tier mudah dilakukan dengan menambah atau menghapus server sesuai beban traffic.

Situs Anda tumbuh cepat dan menarik banyak pengguna internasional. Untuk meningkatkan ketersediaan dan memberi pengalaman pengguna yang lebih baik di wilayah geografis yang lebih luas, mendukung beberapa data center menjadi krusial.

## Data center

Gambar 15 menunjukkan contoh setup dengan dua data center. Dalam operasi normal, pengguna dirutekan oleh geoDNS, juga dikenal sebagai geo-routing, ke data center terdekat, dengan pembagian traffic *x%* di US-East dan *(100 – x)%* di US-West. geoDNS adalah layanan DNS yang memungkinkan nama domain diterjemahkan ke alamat IP berdasarkan lokasi pengguna.

![Arsitektur dua data center DC1 (US-East) dan DC2 (US-West): request dari user lewat DNS, CDN, dan load balancer, lalu dirutekan berbasis geografi ke data center terdekat yang berisi web server, database, dan cache; keduanya terhubung ke database NoSQL.](/system-design/assets/02/fig-15.webp)

*Gambar 15*

Jika terjadi gangguan besar pada satu data center, kita mengarahkan semua traffic ke data center yang sehat. Pada Gambar 16, data center 2 (US-West) offline, dan 100% traffic dirutekan ke data center 1 (US-East).

![Failover data center: load balancer menandai DC2 dengan tanda X merah dan mengirim 100% traffic ke DC1 (US-East); web server DC1 mengakses database, cache, dan database NoSQL bersama.](/system-design/assets/02/fig-16.webp)

*Gambar 16*

Beberapa tantangan teknis harus diselesaikan untuk mencapai setup multi-data center:

- Pengalihan traffic: dibutuhkan alat yang efektif untuk mengarahkan traffic ke data center yang tepat. GeoDNS bisa dipakai untuk mengarahkan traffic ke data center terdekat sesuai lokasi pengguna.

- Sinkronisasi data: pengguna dari region berbeda bisa memakai database atau cache lokal yang berbeda. Pada kasus failover, traffic bisa diarahkan ke data center tempat data tidak tersedia. Strategi umum adalah mereplikasi data lintas beberapa data center. Sebuah studi sebelumnya menunjukkan bagaimana Netflix menerapkan replikasi multi-data center asinkron [11].

- Pengujian dan deployment: dengan setup multi-data center, penting untuk menguji situs/aplikasi Anda di berbagai lokasi. Alat deployment otomatis sangat penting untuk menjaga layanan tetap konsisten di semua data center [11].

Untuk lebih menskalakan sistem, kita perlu memisahkan komponen-komponen sistem agar bisa diskalakan secara independen. Message queue adalah strategi kunci yang dipakai banyak sistem terdistribusi di dunia nyata untuk menyelesaikan masalah ini.

## Message queue

Message queue adalah komponen yang tahan lama, disimpan di memori, yang mendukung komunikasi asinkron. Komponen ini berfungsi sebagai buffer dan mendistribusikan request asinkron. Arsitektur dasar message queue sederhana. Layanan input, yang disebut producer/publisher, membuat pesan dan mempublikasikannya ke message queue. Layanan atau server lain, yang disebut consumer/subscriber, terhubung ke queue dan menjalankan aksi yang ditentukan oleh pesan. Modelnya ditunjukkan Gambar 17.

![Model producer-consumer: producer mempublikasikan pesan ke message queue; consumer berlangganan (subscribe) ke queue dan mengonsumsi pesan.](/system-design/assets/02/fig-17.svg)

*Gambar 17*

Decoupling menjadikan message queue arsitektur pilihan untuk membangun aplikasi yang scalable dan andal. Dengan message queue, producer bisa mengirim pesan ke queue saat consumer tidak tersedia untuk memprosesnya. Consumer bisa membaca pesan dari queue bahkan saat producer tidak tersedia.

Perhatikan kasus penggunaan berikut: aplikasi Anda mendukung kustomisasi foto, termasuk cropping, sharpening, blurring, dan sebagainya. Tugas kustomisasi itu butuh waktu. Pada Gambar 18, web server memublikasikan job pemrosesan foto ke message queue. Worker pemrosesan foto mengambil job dari queue dan menjalankan tugas kustomisasi secara asinkron. Producer dan consumer bisa diskalakan secara independen. Saat ukuran queue membesar, lebih banyak worker ditambahkan untuk mengurangi waktu pemrosesan. Namun, jika queue sebagian besar kosong, jumlah worker bisa dikurangi.

![Message queue untuk pemrosesan foto: web server sebagai producer mempublikasikan job; worker pemrosesan foto sebagai consumer mengonsumsi job secara asinkron.](/system-design/assets/02/fig-18.svg)

*Gambar 18*

## Logging, metrik, otomasi

Saat mengerjakan situs kecil yang berjalan di beberapa server, logging, metrik, dan dukungan otomasi adalah praktik baik tetapi bukan keharusan. Namun, kini situs Anda tumbuh untuk melayani bisnis besar, berinvestasi pada alat tersebut menjadi esensial.

Logging: memantau log error itu penting karena membantu mengidentifikasi error dan masalah di sistem. Anda bisa memantau log error per server atau memakai alat untuk menggabungkannya ke layanan terpusat agar mudah dicari dan dilihat.

Metrik: mengumpulkan berbagai jenis metrik membantu kita memperoleh wawasan bisnis dan memahami status kesehatan sistem. Beberapa metrik berikut berguna:

- Metrik tingkat host: CPU, memori, disk I/O, dan sebagainya.

- Metrik agregat: misalnya performa seluruh database tier, cache tier, dan sebagainya.

- Metrik bisnis utama: daily active user, retensi, pendapatan, dan sebagainya.

Otomasi: saat sistem membesar dan kompleks, kita perlu membangun atau memanfaatkan alat otomasi untuk meningkatkan produktivitas. Continuous integration adalah praktik baik, di mana setiap check-in kode diverifikasi melalui otomasi sehingga tim bisa mendeteksi masalah lebih awal. Selain itu, mengotomasi proses build, test, deploy, dan sebagainya bisa meningkatkan produktivitas developer secara signifikan.

Menambahkan message queue dan berbagai alat

Gambar 19 menunjukkan desain terbaru. Karena keterbatasan ruang, hanya satu data center yang ditampilkan.

1. Desain mencakup message queue, yang membantu membuat sistem lebih loosely coupled dan tangguh terhadap kegagalan.

2. Alat logging, monitoring, metrik, dan otomasi disertakan.

![Arsitektur lengkap satu data center: user via DNS ke load balancer, web server mengakses cache dan database, mengirim pesan ke message queue, worker memprosesnya dan menulis ke database NoSQL; CDN di depan, plus alat logging dan monitoring.](/system-design/assets/02/fig-19.webp)

*Gambar 19*

Karena data tumbuh setiap hari, database Anda semakin terbebani. Saatnya menskalakan data tier.

## Penskalaan database

Ada dua pendekatan besar untuk penskalaan database: vertical scaling dan horizontal scaling.

### Vertical scaling

Vertical scaling, juga dikenal sebagai scaling up, adalah penskalaan dengan menambah daya (CPU, RAM, DISK, dan sebagainya) ke mesin yang sudah ada. Ada server database yang sangat kuat. Menurut Amazon Relational Database Service (RDS) [12], Anda bisa mendapatkan server database dengan RAM 24 TB. Server database sekuat itu bisa menyimpan dan menangani banyak data. Misalnya, stackoverflow.com pada 2013 punya lebih dari 10 juta pengunjung unik per bulan, tetapi hanya punya 1 database master [13]. Namun, vertical scaling punya beberapa kelemahan serius:

- Anda bisa menambah CPU, RAM, dan sebagainya ke server database, tetapi ada batas perangkat keras. Jika basis pengguna besar, satu server tidak cukup.

- Risiko single point of failure lebih besar.

- Biaya keseluruhan vertical scaling tinggi. Server bertenaga besar jauh lebih mahal.

### Horizontal scaling

Horizontal scaling, juga dikenal sebagai sharding, adalah praktik menambah lebih banyak server. Gambar 20 membandingkan vertical scaling dengan horizontal scaling.

![Perbandingan: vertical scaling menambah CPU, RAM, DISK pada satu server; horizontal scaling menambah jumlah server.](/system-design/assets/02/fig-20.svg)

*Gambar 20*

Sharding memisahkan database besar menjadi bagian lebih kecil yang lebih mudah dikelola, disebut shard. Setiap shard memiliki skema yang sama, meskipun data aktual di tiap shard unik untuk shard tersebut.

Gambar 21 menunjukkan contoh database yang di-shard. Data pengguna dialokasikan ke server database berdasarkan user ID. Kapan pun Anda mengakses data, fungsi hash dipakai untuk menemukan shard yang sesuai. Pada contoh kami, *user_id % 4* dipakai sebagai fungsi hash. Jika hasilnya 0, shard 0 dipakai untuk menyimpan dan mengambil data. Jika hasilnya 1, shard 1 dipakai. Logika yang sama berlaku untuk shard lainnya.

![Skema sharding: node keputusan user_id % 4 mengarahkan data pengguna ke salah satu dari empat database shard (0–3).](/system-design/assets/02/fig-21.svg)

*Gambar 21*

Gambar 22 menunjukkan tabel user pada database yang di-shard.

![Empat shard database: Shard 0 berisi user_id 0, 4, ...; Shard 1 berisi 1, 5, ...; Shard 2 berisi 2, 6, ...; Shard 3 berisi 3, 7, ...](/system-design/assets/02/fig-22.svg)

*Gambar 22*

Faktor terpenting saat menerapkan strategi sharding adalah pemilihan sharding key. Sharding key (dikenal sebagai partition key) terdiri dari satu atau beberapa kolom yang menentukan bagaimana data didistribusikan. Seperti ditunjukkan Gambar 22, *"user_id"* adalah sharding key. Sharding key memungkinkan Anda mengambil dan mengubah data secara efisien dengan mengarahkan query database ke database yang benar. Saat memilih sharding key, salah satu kriteria terpenting adalah memilih key yang bisa mendistribusikan data secara merata.

Sharding adalah teknik hebat untuk menskalakan database, tetapi jauh dari solusi sempurna. Teknik ini menambah kompleksitas dan tantangan baru pada sistem:

**Resharding data**: resharding data diperlukan ketika 1) satu shard tidak lagi bisa menampung lebih banyak data karena pertumbuhan cepat. 2) Shard tertentu bisa mengalami shard exhaustion lebih cepat daripada yang lain akibat distribusi data tidak merata. Saat shard exhaustion terjadi, fungsi sharding perlu diperbarui dan data dipindahkan. Consistent hashing adalah teknik yang umum dipakai untuk menyelesaikan masalah ini.

**Masalah selebriti**: ini juga disebut masalah hotspot key. Akses berlebihan ke shard tertentu bisa menyebabkan server kelebihan beban. Bayangkan data Katy Perry, Justin Bieber, dan Lady Gaga semuanya berakhir di shard yang sama. Untuk aplikasi sosial, shard itu akan kewalahan oleh operasi baca. Untuk mengatasinya, kita mungkin perlu mengalokasikan shard untuk tiap selebriti. Setiap shard bahkan mungkin perlu dipartisi lebih lanjut.

**Join dan de-normalisasi**: setelah database di-shard ke beberapa server, operasi join lintas shard menjadi sulit. Solusi umum adalah de-normalisasi database agar query bisa dijalankan dalam satu tabel.

Pada Gambar 23, kita melakukan sharding database untuk mendukung traffic data yang tumbuh cepat. Pada saat yang sama, sebagian fungsi non-relasional dipindahkan ke penyimpanan data NoSQL untuk mengurangi beban database. Berikut artikel yang membahas banyak kasus penggunaan NoSQL [14].

![Arsitektur akhir: user via DNS dan CDN ke load balancer, web server mengakses database yang di-shard, cache, dan message queue; worker menulis ke database NoSQL; tersedia alat logging, metrik, dan monitoring.](/system-design/assets/02/fig-23.webp)

*Gambar 23*

## Jutaan pengguna dan seterusnya

Menskalakan sistem adalah proses iteratif. Mengulang apa yang telah kita pelajari di bab ini bisa membawa kita jauh. Diperlukan penyetelan lebih lanjut dan strategi baru untuk melampaui jutaan pengguna. Misalnya, Anda mungkin perlu mengoptimalkan sistem dan memecahnya menjadi layanan yang lebih kecil. Semua teknik yang dipelajari di bab ini seharusnya memberi fondasi yang baik untuk menghadapi tantangan baru. Sebagai penutup, berikut ringkasan cara kita menskalakan sistem untuk mendukung jutaan pengguna:

- Jaga web tier tetap stateless

- Bangun redundansi di setiap tier

- Cache data sebanyak mungkin

- Dukung beberapa data center

- Host aset statis di CDN

- Skalakan data tier dengan sharding

- Pisahkan tier menjadi layanan individual

- Pantau sistem dan gunakan alat otomasi

Selamat karena sudah sampai sejauh ini! Tepuk punggung sendiri. Kerja bagus!

## Bahan referensi

[1] Hypertext Transfer Protocol: [https://en.wikipedia.org/wiki/Hypertext_Transfer_Protocol](https://en.wikipedia.org/wiki/Hypertext_Transfer_Protocol)

[2] Should you go Beyond Relational Databases?: [https://blog.teamtreehouse.com/should-you-go-beyond-relational-databases](https://blog.teamtreehouse.com/should-you-go-beyond-relational-databases)

[3] Replication: [https://en.wikipedia.org/wiki/Replication_(computing)](https://en.wikipedia.org/wiki/Replication_(computing))

[4] Multi-master replication: [https://en.wikipedia.org/wiki/Multi-master_replication](https://en.wikipedia.org/wiki/Multi-master_replication)

[5] NDB Cluster Replication: Bidirectional and Circular Replication: [https://dev.mysql.com/doc/refman/8.4/en/mysql-cluster-replication-multi-source.html](https://dev.mysql.com/doc/refman/8.4/en/mysql-cluster-replication-multi-source.html)

[6] Caching Strategies and How to Choose the Right One: [https://codeahoy.com/2017/08/11/caching-strategies-and-how-to-choose-the-right-one/](https://codeahoy.com/2017/08/11/caching-strategies-and-how-to-choose-the-right-one/)

[7] R. Nishtala etc. al., "Scaling Memcache at Facebook," 10th USENIX Symposium on Networked Systems Design and Implementation (NSDI ’13): [https://www.usenix.org/system/files/conference/nsdi13/nsdi13-final170_update.pdf](https://www.usenix.org/system/files/conference/nsdi13/nsdi13-final170_update.pdf)

[8] Single point of failure: [https://en.wikipedia.org/wiki/Single_point_of_failure](https://en.wikipedia.org/wiki/Single_point_of_failure)

[9] Amazon CloudFront Dynamic Content Delivery: [https://aws.amazon.com/cloudfront/dynamic-content/](https://aws.amazon.com/cloudfront/dynamic-content/)

[10] Configure Sticky Sessions for Your Classic Load Balancer: [https://docs.aws.amazon.com/elasticloadbalancing/latest/classic/elb-sticky-sessions.html](https://docs.aws.amazon.com/elasticloadbalancing/latest/classic/elb-sticky-sessions.html)

[11] Active-Active for Multi-Regional Resiliency: [https://netflixtechblog.com/active-active-for-multi-regional-resiliency-c47719f6685b](https://netflixtechblog.com/active-active-for-multi-regional-resiliency-c47719f6685b)

[12] Amazon EC2 High Memory Instances: [https://aws.amazon.com/ec2/instance-types/high-memory/](https://aws.amazon.com/ec2/instance-types/high-memory/)

[13] What it takes to run Stack Overflow: [http://nickcraver.com/blog/2013/11/22/what-it-takes-to-run-stack-overflow](http://nickcraver.com/blog/2013/11/22/what-it-takes-to-run-stack-overflow)

[14] What The Heck Are You Actually Using NoSQL For: [http://highscalability.com/blog/2010/12/6/what-the-heck-are-you-actually-using-nosql-for.html](http://highscalability.com/blog/2010/12/6/what-the-heck-are-you-actually-using-nosql-for.html)
