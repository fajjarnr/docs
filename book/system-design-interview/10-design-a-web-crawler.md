# Merancang Web Crawler

Di bab ini, kita fokus pada desain web crawler: pertanyaan wawancara desain sistem yang menarik dan klasik.

Web crawler dikenal sebagai robot atau spider. Ia banyak dipakai mesin pencari untuk menemukan konten baru atau yang diperbarui di web. Kontennya bisa berupa halaman web, gambar, video, file PDF, dan sebagainya. Web crawler mulai dengan mengumpulkan beberapa halaman web, lalu mengikuti tautan di halaman-halaman itu untuk mengumpulkan konten baru. Gambar 1 menunjukkan contoh visual proses crawl.

![Struktur tautan antarhalaman: halaman a.com berisi tautan ke www.a.com, www.b.com, www.c.com; halaman b.com menuju banana.com; halaman c.com menuju orange.com dan plum.com; halaman a.com lain menuju lime.com, peach.com, mango.com.](/system-design/assets/10/fig-01.webp)

*Gambar 1*

Crawler dipakai untuk banyak tujuan:

- Indexing mesin pencari: ini kasus penggunaan paling umum. Crawler mengumpulkan halaman web untuk membuat indeks lokal bagi mesin pencari. Misalnya, Googlebot adalah web crawler di balik mesin pencari Google.

- Pengarsipan web: proses mengumpulkan informasi dari web untuk menyimpan data bagi penggunaan masa depan. Misalnya, banyak perpustakaan nasional menjalankan crawler untuk mengarsipkan situs web. Contoh terkenal adalah US Library of Congress [1] dan arsip web EU [2].

- Web mining: pertumbuhan web yang meledak memberi peluang tak tertandingi untuk data mining. Web mining membantu menemukan pengetahuan berguna dari internet. Misalnya, perusahaan finansial terkemuka memakai crawler untuk mengunduh rapat pemegang saham dan laporan tahunan guna mempelajari inisiatif penting perusahaan.

- Pemantauan web: crawler membantu memantau pelanggaran hak cipta dan merek dagang di internet. Misalnya, Digimarc [3] memakai crawler untuk menemukan karya bajakan dan melaporkannya.

Kompleksitas membangun web crawler bergantung pada skala yang ingin didukung. Bisa jadi proyek kuliah kecil yang selesai dalam beberapa jam, atau proyek raksasa yang membutuhkan penyempurnaan terus-menerus dari tim engineering khusus. Karena itu, kita akan menjelajahi skala dan fitur yang perlu didukung berikut ini.

## Langkah 1 - Pahami masalah dan tetapkan cakupan desain

Algoritma dasar web crawler itu sederhana:

1. Diberikan sekumpulan URL, unduh semua halaman web yang dialamatkan URL tersebut.

2. Ekstrak URL dari halaman-halaman web itu.

3. Tambahkan URL baru ke daftar URL yang akan diunduh. Ulangi ketiga langkah ini.

Apakah web crawler benar-benar bekerja sesederhana algoritma dasar itu? Tidak juga. Merancang web crawler yang sangat scalable adalah tugas yang sangat kompleks. Kecil kemungkinan ada yang bisa merancang web crawler raksasa dalam durasi wawancara. Sebelum melompat ke desain, kita harus mengajukan pertanyaan untuk memahami kebutuhan dan menetapkan cakupan desain:

**Kandidat**: Apa tujuan utama crawler? Dipakai untuk indexing mesin pencari, data mining, atau lainnya?
**Pewawancara**: Indexing mesin pencari.

**Kandidat**: Berapa halaman web yang dikumpulkan crawler per bulan?
**Pewawancara**: 1 miliar halaman.

**Kandidat**: Tipe konten apa yang termasuk? Hanya HTML atau juga konten lain seperti PDF dan gambar?
**Pewawancara**: Hanya HTML.

**Kandidat**: Apakah kita mempertimbangkan halaman web yang baru ditambahkan atau diedit?
**Pewawancara**: Ya, kita harus mempertimbangkan halaman web yang baru ditambahkan atau diedit.

**Kandidat**: Apakah kita perlu menyimpan halaman HTML yang di-crawl dari web?
**Pewawancara**: Ya, hingga 5 tahun.

**Kandidat**: Bagaimana menangani halaman web dengan konten duplikat?
**Pewawancara**: Halaman dengan konten duplikat harus diabaikan.

Di atas adalah beberapa contoh pertanyaan yang bisa Anda ajukan ke pewawancara. Penting memahami kebutuhan dan memperjelas ambiguitas. Bahkan jika Anda diminta merancang produk lugas seperti web crawler, Anda dan pewawancara mungkin tidak punya asumsi yang sama.

Selain fungsionalitas yang perlu diperjelas dengan pewawancara, penting mencatat karakteristik web crawler yang baik berikut:

- Skalabilitas: web itu sangat besar, ada miliaran halaman web di sana. Crawling web harus sangat efisien dengan paralelisasi.

- Ketangguhan (robustness): web penuh jebakan. HTML rusak, server tidak responsif, crash, tautan berbahaya, dan sebagainya adalah hal umum. Crawler harus menangani semua edge case itu.

- Kesopanan (politeness): crawler tidak boleh mengirim terlalu banyak request ke sebuah situs dalam interval waktu singkat.

- Ekstensibilitas: sistem fleksibel sehingga perubahan minimal diperlukan untuk mendukung tipe konten baru. Misalnya, jika nanti kita ingin crawl file gambar, kita tidak perlu merancang ulang seluruh sistem.

### Estimasi back-of-the-envelope

Estimasi berikut didasarkan pada banyak asumsi, dan penting berkomunikasi dengan pewawancara agar berada di pemahaman yang sama.

- Asumsi 1 miliar halaman web diunduh setiap bulan.

- QPS: 1.000.000.000 / 30 hari / 24 jam / 3600 detik = ~400 halaman per detik.

- Peak QPS = 2 * QPS = 800

- Asumsi ukuran halaman web rata-rata 500k.

- 1 miliar halaman x 500k = 500 TB penyimpanan per bulan. Jika belum jelas tentang satuan penyimpanan digital, baca lagi bagian "Power of 2" di bab "Back-of-the-envelope Estimation".

- Dengan asumsi data disimpan lima tahun, 500 TB * 12 bulan * 5 tahun = 30 PB. Penyimpanan 30 PB dibutuhkan untuk menyimpan konten lima tahun.

## Langkah 2 - Usulkan desain tingkat tinggi dan dapatkan persetujuan

Setelah kebutuhan jelas, kita lanjut ke desain tingkat tinggi. Terinspirasi studi sebelumnya tentang web crawling [4] [5], kami mengusulkan desain tingkat tinggi seperti ditunjukkan Gambar 2.

![Arsitektur web crawler: seed URL → URL Frontier → HTML Downloader (dengan DNS Resolver) → Content Parser → Content Seen? (cek Content Storage) → Link Extractor → URL Filter → URL Seen? (cek URL Storage) → kembali ke URL Frontier.](/system-design/assets/10/fig-02.svg)

*Gambar 2*

Pertama, kita jelajahi tiap komponen desain untuk memahami fungsinya. Lalu kita periksa alur kerja crawler langkah demi langkah.

**Seed URL**

Web crawler memakai seed URL sebagai titik awal proses crawl. Misalnya, untuk crawl semua halaman web situs universitas, cara intuitif memilih seed URL adalah memakai nama domain universitas tersebut.

Untuk crawl seluruh web, kita perlu kreatif memilih seed URL. Seed URL yang baik adalah titik awal yang memungkinkan crawler menelusuri sebanyak mungkin tautan. Strategi umumnya membagi seluruh ruang URL menjadi bagian lebih kecil. Pendekatan pertama yang diusulkan berbasis lokalitas karena tiap negara mungkin punya situs populer berbeda. Cara lain adalah memilih seed URL berdasarkan topik; misalnya ruang URL dibagi menjadi belanja, olahraga, kesehatan, dan sebagainya. Pemilihan seed URL adalah pertanyaan terbuka. Anda tidak diharapkan memberi jawaban sempurna. Cukup berpikir sambil bersuara.

**URL Frontier**

Sebagian besar web crawler modern memisahkan status crawl menjadi dua: yang akan diunduh dan yang sudah diunduh. Komponen yang menyimpan URL yang akan diunduh disebut URL Frontier. Ini bisa dianggap sebagai queue First-in-First-out (FIFO). Untuk info rinci tentang URL Frontier, rujuk pendalaman desain.

**HTML Downloader**

HTML downloader mengunduh halaman web dari internet. URL-nya disediakan oleh URL Frontier.

**DNS Resolver**

Untuk mengunduh halaman web, URL harus diterjemahkan menjadi alamat IP. HTML Downloader memanggil DNS Resolver untuk mendapatkan alamat IP yang sesuai dengan URL. Misalnya, URL `www.wikipedia.org` dikonversi menjadi alamat IP 198.35.26.96 per 3/5/2019.

**Content Parser**

Setelah halaman web diunduh, halaman harus diparse dan divalidasi karena halaman web yang cacat bisa menimbulkan masalah dan membuang ruang penyimpanan. Mengimplementasikan content parser di crawl server akan memperlambat proses crawling. Karena itu, content parser adalah komponen terpisah.

**Content Seen?**

Riset online [6] mengungkap 29% halaman web adalah konten duplikat, yang bisa menyebabkan konten yang sama disimpan berkali-kali. Kita memperkenalkan struktur data "Content Seen?" untuk menghilangkan redundansi data dan mempersingkat waktu pemrosesan. Struktur ini membantu mendeteksi konten baru yang sudah pernah disimpan di sistem. Untuk membandingkan dua dokumen HTML, kita bisa membandingkannya karakter demi karakter. Namun metode ini lambat dan memakan waktu, terutama saat melibatkan miliaran halaman web. Cara efisien untuk tugas ini adalah membandingkan nilai hash kedua halaman web [7].

**Content Storage**

Ini sistem penyimpanan untuk menyimpan konten HTML. Pilihan sistem penyimpanan bergantung pada faktor seperti tipe data, ukuran data, frekuensi akses, masa hidup, dan sebagainya. Disk dan memori sama-sama dipakai.

- Sebagian besar konten disimpan di disk karena dataset terlalu besar untuk muat di memori.

- Konten populer disimpan di memori untuk mengurangi latensi.

**URL Extractor**

URL Extractor memparse dan mengekstrak tautan dari halaman HTML. Gambar 3 menunjukkan contoh proses ekstraksi tautan. Path relatif dikonversi menjadi URL absolut dengan menambahkan prefix `"https://en.wikipedia.org"`.

![Ekstraksi tautan: potongan HTML Wikipedia berisi daftar <ul> dengan empat <li>, masing-masing berisi <a href="/wiki/...">; di bawahnya ditampilkan daftar "Extracted Links" berupa URL absolut.](/system-design/assets/10/fig-03.svg)

*Gambar 3*

**URL Filter**

URL filter mengecualikan tipe konten tertentu, ekstensi file, tautan error, dan URL di situs yang masuk "blacklist".

**URL Seen?**

"URL Seen?" adalah struktur data yang melacak URL yang pernah dikunjungi atau sudah ada di Frontier. "URL Seen?" membantu menghindari penambahan URL yang sama berkali-kali karena ini bisa menambah beban server dan menyebabkan potensi infinite loop.

Bloom filter dan hash table adalah teknik umum untuk mengimplementasikan komponen "URL Seen?". Implementasi rincinya tidak dibahas di sini. Untuk informasi lebih lanjut, rujuk bahan referensi [4] [8].

**URL Storage**

URL Storage menyimpan URL yang sudah dikunjungi.

Sejauh ini, kita sudah membahas setiap komponen sistem. Berikutnya kita satukan semuanya untuk menjelaskan alur kerjanya.

**Alur kerja web crawler**

Agar alur kerja lebih mudah dijelaskan langkah demi langkah, nomor urut ditambahkan pada diagram desain seperti ditunjukkan Gambar 4.

![Arsitektur web crawler dengan nomor urut: (1) seed URL, (2) URL Frontier, (3) HTML Downloader + DNS Resolver, (4) Content Parser, (5) Content Seen?, (6) Content Storage, (7) Link Extractor, (8) URL Filter, (9) URL Seen?, (10) URL Storage, lalu URL baru kembali ke Frontier.](/system-design/assets/10/fig-04.svg)

*Gambar 4*

Langkah 1: Tambahkan seed URL ke URL Frontier.

Langkah 2: HTML Downloader mengambil daftar URL dari URL Frontier.

Langkah 3: HTML Downloader mendapat alamat IP URL dari DNS resolver dan mulai mengunduh.

Langkah 4: Content Parser memparse halaman HTML dan memeriksa apakah halaman cacat.

Langkah 5: Setelah konten diparse dan divalidasi, konten diteruskan ke komponen "Content Seen?".

Langkah 6: Komponen "Content Seen" memeriksa apakah halaman HTML sudah ada di penyimpanan.

- Jika ada di penyimpanan, berarti konten yang sama dengan URL berbeda sudah diproses. Dalam kasus ini, halaman HTML dibuang.

- Jika tidak ada di penyimpanan, sistem belum pernah memproses konten yang sama. Konten diteruskan ke Link Extractor.

Langkah 7: Link extractor mengekstrak tautan dari halaman HTML.

Langkah 8: Tautan yang diekstrak diteruskan ke URL filter.

Langkah 9: Setelah tautan difilter, tautan diteruskan ke komponen "URL Seen?".

Langkah 10: Komponen "URL Seen" memeriksa apakah URL sudah ada di penyimpanan; jika ya, URL sudah diproses dan tidak ada yang perlu dilakukan.

Langkah 11: Jika URL belum pernah diproses, URL ditambahkan ke URL Frontier.

## Langkah 3 - Pendalaman desain

Sampai sekarang, kita membahas desain tingkat tinggi. Berikutnya kita bahas komponen dan teknik terpenting secara mendalam:

- Depth-first search (DFS) vs Breadth-first search (BFS)

- URL frontier

- HTML Downloader

- Ketangguhan

- Ekstensibilitas

- Mendeteksi dan menghindari konten bermasalah

### DFS vs BFS

Web bisa dianggap graf berarah dengan halaman web sebagai node dan hyperlink (URL) sebagai edge. Proses crawl bisa dilihat sebagai penelusuran graf berarah dari satu halaman web ke halaman lain. Dua algoritma penelusuran graf yang umum adalah DFS dan BFS. Namun, DFS biasanya bukan pilihan bagus karena kedalaman DFS bisa sangat dalam.

BFS umum dipakai web crawler dan diimplementasikan dengan queue first-in-first-out (FIFO). Pada queue FIFO, URL dikeluarkan sesuai urutan masuknya. Namun, implementasi ini punya dua masalah:

- Sebagian besar tautan dari halaman web yang sama mengarah kembali ke host yang sama. Pada Gambar 5, semua tautan di wikipedia.com adalah tautan internal, sehingga crawler sibuk memproses URL dari host yang sama (wikipedia.com). Saat crawler mencoba mengunduh halaman web secara paralel, server Wikipedia akan dibanjiri request. Ini dianggap "tidak sopan".

![Struktur hierarki halaman Wikipedia: akar wikipedia.com bercabang ke page1, page2, ... pageN, lalu tiap halaman bercabang ke sub-halaman page1/1, page1/2, dan seterusnya.](/system-design/assets/10/fig-05.svg)

*Gambar 5*

- BFS standar tidak mempertimbangkan prioritas URL. Web itu besar dan tidak setiap halaman punya tingkat kualitas dan kepentingan yang sama. Karena itu, kita mungkin ingin memprioritaskan URL berdasarkan page rank, traffic web, frekuensi pembaruan, dan sebagainya.

### URL frontier

URL frontier membantu menangani masalah-masalah ini. URL frontier adalah struktur data yang menyimpan URL yang akan diunduh. URL frontier adalah komponen penting untuk memastikan kesopanan, prioritisasi URL, dan kesegaran (freshness). Beberapa paper penting tentang URL frontier disebutkan di bahan referensi [5] [9]. Temuan dari paper-paper tersebut adalah sebagai berikut:

#### Kesopanan

Umumnya, web crawler harus menghindari pengiriman terlalu banyak request ke server host yang sama dalam periode singkat. Mengirim terlalu banyak request dianggap "tidak sopan" atau bahkan diperlakukan sebagai serangan denial-of-service (DoS). Misalnya, tanpa batasan, crawler bisa mengirim ribuan request per detik ke situs web yang sama. Ini bisa membebani web server.

Ide umum menegakkan kesopanan adalah mengunduh satu halaman pada satu waktu dari host yang sama. Jeda bisa ditambahkan antara dua tugas unduh. Kendala kesopanan diimplementasikan dengan memelihara pemetaan dari hostname situs ke thread (worker) pengunduh. Setiap thread downloader punya queue FIFO terpisah dan hanya mengunduh URL dari queue itu. Gambar 6 menunjukkan desain yang mengelola kesopanan.

![Desain kesopanan: Queue router mendistribusikan URL ke queue b1, b2, ..., bn dan ke Mapping Table; Queue selector mengambil dari queue; worker thread 1..N mengunduh dari queue masing-masing.](/system-design/assets/10/fig-06.svg)

*Gambar 6*

- Queue router: memastikan setiap queue (b1, b2, … bn) hanya berisi URL dari host yang sama.

- Mapping table: memetakan tiap host ke queue.

| **Host** | **Queue** |
|---|---|
| wikipedia.com | b1 |
| apple.com | b2 |
| ... | ... |
| nike.com | bn |

Tabel 1

- FIFO queue b1, b2 hingga bn: setiap queue berisi URL dari host yang sama.

- Queue selector: setiap worker thread dipetakan ke queue FIFO, dan hanya mengunduh URL dari queue itu. Logika pemilihan queue dilakukan Queue selector.

- Worker thread 1 hingga N. Worker thread mengunduh halaman web satu per satu dari host yang sama. Jeda bisa ditambahkan antara dua tugas unduh.

#### Prioritas

Posting acak di forum diskusi tentang produk Apple punya bobot yang sangat berbeda dengan halaman beranda Apple. Meskipun keduanya memiliki kata kunci "Apple", masuk akal bagi crawler untuk crawl halaman beranda Apple lebih dulu.

Kita memprioritaskan URL berdasarkan kegunaan, yang bisa diukur dengan PageRank [10], traffic situs, frekuensi pembaruan, dan sebagainya. "Prioritizer" adalah komponen yang menangani prioritisasi URL. Rujuk bahan referensi [5] [10] untuk informasi mendalam tentang konsep ini.

Gambar 7 menunjukkan desain yang mengelola prioritas URL.

![Desain prioritas: input URL → Prioritizer → queue f1..fn → Queue selector → output URL.](/system-design/assets/10/fig-07.svg)

*Gambar 7*

- Prioritizer: menerima URL sebagai input dan menghitung prioritasnya.

- Queue f1 hingga fn: setiap queue punya prioritas tertentu. Queue berprioritas tinggi dipilih dengan probabilitas lebih tinggi.

- Queue selector: memilih queue secara acak dengan bias ke queue berprioritas lebih tinggi.

Gambar 8 menyajikan desain URL frontier, yang berisi dua modul:

- Front queues: mengelola prioritisasi

- Back queues: mengelola kesopanan

![Desain lengkap URL frontier: input URL → Prioritizer → Front queues f1..fn → Front queue selector → Back queue router → Back queues b1..bn (dengan Mapping Table) → Back queue selector → worker thread.](/system-design/assets/10/fig-08.svg)

*Gambar 8*

#### Kesegaran

Halaman web terus ditambahkan, dihapus, dan diedit. Web crawler harus secara berkala meng-crawl ulang halaman yang sudah diunduh agar dataset tetap segar. Crawl ulang semua URL memakan waktu dan resource besar. Beberapa strategi mengoptimalkan freshness:

- Crawl ulang berdasarkan riwayat pembaruan halaman web.

- Prioritaskan URL dan crawl ulang halaman penting lebih dulu dan lebih sering.

#### Penyimpanan URL Frontier

Pada crawl dunia nyata untuk mesin pencari, jumlah URL di frontier bisa ratusan juta [4]. Menyimpan semuanya di memori tidak tahan lama dan tidak scalable. Menyimpan semuanya di disk juga tidak diinginkan karena disk lambat dan mudah menjadi bottleneck crawl.

Kita mengadopsi pendekatan hibrida. Sebagian besar URL disimpan di disk, sehingga ruang penyimpanan bukan masalah. Untuk mengurangi biaya baca-tulis disk, kita memelihara buffer di memori untuk operasi enqueue/dequeue. Data di buffer ditulis ke disk secara berkala.
### HTML Downloader

HTML Downloader mengunduh halaman web dari internet memakai protokol HTTP. Sebelum membahas HTML Downloader, kita lihat dulu Robots Exclusion Protocol.

Robots.txt

Robots.txt, disebut Robots Exclusion Protocol, adalah standar yang dipakai situs web untuk berkomunikasi dengan crawler. File ini menentukan halaman apa yang boleh diunduh crawler. Sebelum mencoba crawl sebuah situs, crawler harus memeriksa robots.txt yang sesuai dan mengikuti aturannya.

Untuk menghindari pengunduhan berulang file robots.txt, kita menyimpan hasilnya di cache. File diunduh dan disimpan ke cache secara berkala. Berikut potongan robots.txt dari `https://www.amazon.com/robots.txt`. Sebagian direktori seperti creatorhub tidak diizinkan untuk Google bot.

```
User-agent: Googlebot
Disallow: /creatorhub/\*
Disallow: /rss/people/\*/reviews
Disallow: /gp/pdp/rss/\*/reviews
Disallow: /gp/cdp/member-reviews/
Disallow: /gp/aw/cr/
```

Selain robots.txt, optimasi performa adalah konsep penting lain yang kita bahas untuk HTML downloader.

#### Optimasi performa

Berikut daftar optimasi performa untuk HTML downloader.

1. Crawl terdistribusi

Untuk mencapai performa tinggi, tugas crawl didistribusikan ke beberapa server, dan tiap server menjalankan beberapa thread. Ruang URL dipartisi menjadi bagian lebih kecil; jadi tiap downloader bertanggung jawab atas sebagian URL. Gambar 9 menunjukkan contoh crawl terdistribusi.

![Crawl terdistribusi: URL Frontier mendistribusikan URL ke beberapa HTML Downloader secara paralel.](/system-design/assets/10/fig-09.svg)

*Gambar 9*

2. Cache DNS Resolver

DNS Resolver adalah bottleneck bagi crawler karena request DNS bisa memakan waktu akibat sifat sinkron banyak antarmuka DNS. Waktu respons DNS berkisar 10 ms sampai 200 ms. Setelah satu thread crawler melakukan request ke DNS, thread lain terblokir sampai request pertama selesai. Memelihara cache DNS agar tidak sering memanggil DNS adalah teknik optimasi kecepatan yang efektif. Cache DNS kita menyimpan pemetaan nama domain ke alamat IP dan diperbarui berkala oleh cron job.

3. Lokalitas

Distribusikan crawl server secara geografis. Saat crawl server lebih dekat ke host situs, crawler mengalami waktu unduh lebih cepat. Desain lokalitas berlaku untuk sebagian besar komponen sistem: crawl server, cache, queue, penyimpanan, dan sebagainya.

4. Timeout singkat

Sebagian web server merespons lambat atau tidak merespons sama sekali. Untuk menghindari waktu tunggu panjang, waktu tunggu maksimum ditetapkan. Jika host tidak merespons dalam waktu yang ditentukan, crawler menghentikan tugas itu dan crawl halaman lain.

### Ketangguhan

Selain optimasi performa, ketangguhan juga pertimbangan penting. Kami menyajikan beberapa pendekatan untuk meningkatkan ketangguhan sistem:

- Consistent hashing: membantu mendistribusikan beban di antara downloader. Server downloader baru bisa ditambah atau dihapus memakai consistent hashing. Rujuk bab "Design consistent hashing" untuk detailnya.

- Simpan status dan data crawl: untuk melindungi dari kegagalan, status dan data crawl ditulis ke sistem penyimpanan. Crawl yang terganggu bisa dimulai ulang dengan mudah dengan memuat status dan data tersimpan.

- Penanganan exception: error tak terhindarkan dan umum di sistem berskala besar. Crawler harus menangani exception dengan mulus tanpa membuat sistem crash.

- Validasi data: ini langkah penting untuk mencegah error sistem.

### Ekstensibilitas

Karena hampir setiap sistem berkembang, salah satu tujuan desain adalah membuat sistem cukup fleksibel mendukung tipe konten baru. Crawler bisa diperluas dengan memasang modul baru. Gambar 10 menunjukkan cara menambahkan modul baru.

![Arsitektur web crawler yang bisa diperluas: alur utama sama seperti Gambar 2, ditambah Extension Module berisi PNG Downloader, Link Extractor, dan Web Monitor.](/system-design/assets/10/fig-10.svg)

*Gambar 10*

- Modul PNG Downloader dipasang untuk mengunduh file PNG.

- Modul Web Monitor ditambahkan untuk memantau web dan mencegah pelanggaran hak cipta dan merek dagang.

### Mendeteksi dan menghindari konten bermasalah

Bagian ini membahas deteksi dan pencegahan konten berlebih, tidak bermakna, atau berbahaya.

1. Konten berlebih

Seperti dibahas sebelumnya, hampir 30% halaman web adalah duplikat. Hash atau checksum membantu mendeteksi duplikasi [11].

2. Spider trap

Spider trap adalah halaman web yang menyebabkan crawler masuk loop tak terbatas. Misalnya, struktur direktori sangat dalam yang tak berujung seperti berikut: `http://www.spidertrapexample.com/foo/bar/foo/bar/foo/bar/...`

Spider trap seperti itu bisa dihindari dengan menetapkan panjang maksimum URL. Namun, tidak ada solusi seragam untuk mendeteksi spider trap. Situs yang berisi spider trap mudah dikenali karena jumlah halaman web yang ditemukan tidak wajar banyaknya. Sulit mengembangkan algoritma otomatis untuk menghindari spider trap; namun, pengguna bisa memverifikasi dan mengidentifikasi spider trap secara manual, lalu mengecualikan situs tersebut dari crawler atau menerapkan filter URL kustom.

3. Noise data

Sebagian konten punya nilai sedikit atau tidak sama sekali, seperti iklan, potongan kode, URL spam, dan sebagainya. Konten itu tidak berguna bagi crawler dan sebaiknya dikecualikan jika memungkinkan.

## Langkah 4 - Penutup

Di bab ini, kita membahas karakteristik crawler yang baik: skalabilitas, kesopanan, ekstensibilitas, dan ketangguhan. Lalu kita mengusulkan desain dan membahas komponen kuncinya. Membangun web crawler yang scalable bukan tugas sepele karena web sangat besar dan penuh jebakan. Meskipun banyak topik sudah dibahas, masih ada banyak poin relevan yang belum disentuh:

- Server-side rendering: banyak situs memakai skrip seperti JavaScript, AJAX, dan sebagainya untuk menghasilkan tautan secara dinamis. Jika halaman web diunduh dan diparse langsung, kita tidak bisa mengambil tautan yang dihasilkan dinamis. Untuk mengatasinya, kita melakukan server-side rendering (disebut juga dynamic rendering) sebelum memparse halaman [12].

- Menyaring halaman yang tidak diinginkan: dengan kapasitas penyimpanan dan resource crawl yang terbatas, komponen anti-spam bermanfaat untuk menyaring halaman berkualitas rendah dan spam [13] [14].

- Replikasi dan sharding database: teknik seperti replikasi dan sharding dipakai untuk meningkatkan ketersediaan, skalabilitas, dan keandalan data layer.

- Penskalaan horizontal: untuk crawl berskala besar, ratusan bahkan ribuan server dibutuhkan untuk tugas unduh. Kuncinya adalah menjaga server tetap stateless.

- Ketersediaan, konsistensi, dan keandalan: konsep ini inti keberhasilan sistem besar apa pun.

- Analitik: mengumpulkan dan menganalisis data adalah bagian penting sistem apa pun karena data adalah bahan kunci untuk penyetelan.

Selamat karena sudah sampai sejauh ini! Tepuk punggung sendiri. Kerja bagus!

## Bahan referensi

[1] US Library of Congress: [https://www.loc.gov/websites/](https://www.loc.gov/websites/)

[2] EU Web Archive: [http://data.europa.eu/webarchive](http://data.europa.eu/webarchive)

[3] Digimarc: [https://www.digimarc.com/products/digimarc-services/piracy-intelligence](https://www.digimarc.com/products/digimarc-services/piracy-intelligence)

[4] Heydon A., Najork M. Mercator: A scalable, extensible web crawler World Wide Web, 2 (4) (1999), pp. 219-229

[5] By Christopher Olston, Marc Najork: Web Crawling: [http://infolab.stanford.edu/~olston/publications/crawling_survey.pdf](http://infolab.stanford.edu/~olston/publications/crawling_survey.pdf)

[6] 29% Of Sites Face Duplicate Content Issues: [https://tinyurl.com/y6tmh55y](https://tinyurl.com/y6tmh55y)

[7] Rabin M.O., et al. Fingerprinting by random polynomials Center for Research in Computing Techn., Aiken Computation Laboratory, Univ. (1981)

[8] B. H. Bloom, "Space/time trade-offs in hash coding with allowable errors," Communications of the ACM, vol. 13, no. 7, pp. 422–426, 1970.

[9] Donald J. Patterson, Web Crawling: [https://www.ics.uci.edu/~lopes/teaching/cs221W12/slides/Lecture05.pdf](https://www.ics.uci.edu/~lopes/teaching/cs221W12/slides/Lecture05.pdf)

[10] L. Page, S. Brin, R. Motwani, and T. Winograd, "The PageRank citation ranking: Bringing order to the web," Technical Report, Stanford University, 1998.

[11] Burton Bloom. Space/time trade-offs in hash coding with allowable errors. Communications of the ACM, 13(7), pages 422--426, July 1970.

[12] Google Dynamic Rendering: [https://developers.google.com/search/docs/guides/dynamic-rendering](https://developers.google.com/search/docs/guides/dynamic-rendering)

[13] T. Urvoy, T. Lavergne, and P. Filoche, "Tracking web spam with hidden style similarity," in Proceedings of the 2nd International Workshop on Adversarial Information Retrieval on the Web, 2006.

[14] H.-T. Lee, D. Leonard, X. Wang, and D. Loguinov, "IRLbot: Scaling to 6 billion pages and beyond," in Proceedings of the 17th International World Wide Web Conference, 2008.
