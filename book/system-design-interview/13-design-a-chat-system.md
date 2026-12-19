# Merancang Chat System

Di bab ini kita menjelajahi desain chat system. Hampir semua orang memakai aplikasi chat. Gambar 1 menunjukkan beberapa aplikasi paling populer di pasaran.

![Lima logo aplikasi pesan populer: WhatsApp, Facebook Messenger, WeChat, LINE, dan Discord.](/system-design/assets/13/fig-01.webp)

*Gambar 1*

Aplikasi chat menjalankan fungsi berbeda untuk orang berbeda. Sangat penting untuk memastikan kebutuhan yang tepat. Misalnya, Anda tidak ingin merancang sistem yang berfokus pada group chat padahal pewawancara membayangkan chat satu-satu. Penting untuk menjelajahi kebutuhan fiturnya.

## Langkah 1 - Pahami masalah dan tetapkan cakupan desain

Sangat penting untuk menyepakati jenis aplikasi chat yang akan dirancang. Di pasaran ada aplikasi chat satu-satu seperti Facebook Messenger, WeChat, dan WhatsApp; aplikasi chat kantor yang berfokus pada group chat seperti Slack; atau aplikasi chat game seperti Discord yang berfokus pada interaksi grup besar dan latensi voice chat rendah.

Kumpulan pertanyaan klarifikasi pertama harus memastikan apa yang ada di pikiran pewawancara saat ia meminta Anda merancang chat system. Paling tidak, ketahui apakah Anda harus fokus pada aplikasi chat satu-satu atau group chat. Beberapa pertanyaan yang bisa diajukan:

**Kandidat**: Aplikasi chat seperti apa yang akan kita rancang? Satu-satu atau berbasis grup?
**Pewawancara**: Harus mendukung keduanya, satu-satu dan group chat.

**Kandidat**: Ini aplikasi mobile? Web app? Atau keduanya?
**Pewawancara**: Keduanya.

**Kandidat**: Berapa skala aplikasi ini? Aplikasi startup atau skala masif?
**Pewawancara**: Harus mendukung 50 juta daily active user (DAU).

**Kandidat**: Untuk group chat, berapa batas anggota grup?
**Pewawancara**: Maksimum 100 orang.

**Kandidat**: Fitur apa yang penting untuk aplikasi chat? Apakah bisa mendukung lampiran?
**Pewawancara**: Chat satu-satu, group chat, indikator online. Sistem hanya mendukung pesan teks.

**Kandidat**: Apakah ada batas ukuran pesan?
**Pewawancara**: Ya, panjang teks harus kurang dari 100.000 karakter.

**Kandidat**: Apakah diperlukan enkripsi end-to-end?
**Pewawancara**: Tidak diperlukan sekarang, tetapi kita bahas jika waktunya cukup.

**Kandidat**: Berapa lama riwayat chat disimpan?
**Pewawancara**: Selamanya.

Di bab ini, kita fokus merancang aplikasi chat seperti Facebook Messenger, dengan penekanan pada fitur berikut:

- Chat satu-satu dengan latensi pengiriman rendah

- Group chat kecil (maksimum 100 orang)

- Kehadiran online (online presence)

- Dukungan banyak perangkat. Akun yang sama bisa masuk di beberapa perangkat sekaligus.

- Push notification

Penting juga menyepakati skala desain. Kita merancang sistem yang mendukung 50 juta DAU.

## Langkah 2 - Usulkan desain tingkat tinggi dan dapatkan persetujuan

Untuk mengembangkan desain berkualitas, kita perlu pengetahuan dasar tentang cara klien dan server berkomunikasi. Di chat system, klien bisa berupa aplikasi mobile atau aplikasi web. Klien tidak berkomunikasi langsung satu sama lain. Sebaliknya, setiap klien terhubung ke chat service yang mendukung semua fitur di atas. Mari fokus pada operasi dasar. Chat service harus mendukung fungsi berikut:

- Menerima pesan dari klien lain.

- Menemukan penerima yang tepat untuk setiap pesan dan meneruskannya ke penerima.

- Jika penerima sedang offline, menahan pesan itu di server sampai penerima online.

Gambar 2 menunjukkan hubungan antara klien (pengirim dan penerima) dan chat service.

![Model sederhana arsitektur chat: sender mengirim pesan ke Chat service, yang menyimpan lalu meneruskan pesan ke receiver.](/system-design/assets/13/fig-02.webp)

*Gambar 2*

Saat klien ingin memulai chat, ia terhubung ke chat service memakai satu atau beberapa protokol jaringan. Untuk chat service, pilihan protokol jaringan itu penting. Mari kita bahas dengan pewawancara.

Request dimulai klien pada sebagian besar aplikasi client/server. Hal yang sama berlaku di sisi pengirim aplikasi chat. Pada Gambar 2, saat pengirim mengirim pesan ke penerima lewat chat service, ia memakai protokol HTTP yang sudah teruji, protokol web paling umum. Pada skenario ini, klien membuka koneksi HTTP dengan chat service dan mengirim pesan, memberi tahu layanan untuk mengirim pesan ke penerima. Keep-alive efisien untuk ini karena header keep-alive memungkinkan klien mempertahankan koneksi persisten dengan chat service. Ini juga mengurangi jumlah TCP handshake. HTTP adalah opsi yang baik di sisi pengirim, dan banyak aplikasi chat populer seperti Facebook [1] awalnya memakai HTTP untuk mengirim pesan.

Namun, sisi penerima sedikit lebih rumit. Karena HTTP dimulai klien, mengirim pesan dari server tidak sepele. Selama bertahun-tahun, banyak teknik dipakai untuk mensimulasikan koneksi yang dimulai server: polling, long polling, dan WebSocket. Teknik-teknik itu penting dan banyak dipakai di wawancara desain sistem, jadi mari kita periksa satu per satu.

### Polling

Seperti ditunjukkan Gambar 3, polling adalah teknik di mana klien secara berkala bertanya ke server apakah ada pesan yang tersedia. Bergantung frekuensinya, polling bisa mahal. Ia bisa menghabiskan resource server yang berharga untuk menjawab pertanyaan yang sebagian besar dijawab "tidak ada".

![Sequence diagram polling: klien berulang kali bertanya "New messages?"; server menjawab "NO" tiga kali lalu "Yes. Return new messages" sekali, dan koneksi ditutup setiap kali.](/system-design/assets/13/fig-03.svg)

*Gambar 3*

### Long polling

Karena polling bisa tidak efisien, langkah berikutnya adalah long polling (Gambar 4).

![Sequence diagram long polling: klien bertanya "New messages?"; server menahan koneksi sampai ada pesan baru atau timeout, lalu mengembalikan pesan dan menutup koneksi.](/system-design/assets/13/fig-04.svg)

*Gambar 4*

Pada long polling, klien menahan koneksi tetap terbuka sampai benar-benar ada pesan baru atau ambang timeout tercapai. Setelah klien menerima pesan baru, ia segera mengirim request lain ke server, memulai ulang prosesnya. Long polling punya beberapa kekurangan:

- Pengirim dan penerima mungkin tidak terhubung ke chat server yang sama. Server berbasis HTTP biasanya stateless. Jika Anda memakai round robin untuk load balancing, server yang menerima pesan mungkin tidak memiliki koneksi long-polling dengan klien yang menerima pesan.

- Server tidak punya cara yang baik untuk mengetahui apakah klien terputus.

- Tidak efisien. Jika pengguna jarang chat, long polling tetap membuat koneksi berkala setelah timeout.

### WebSocket

WebSocket adalah solusi paling umum untuk mengirim pembaruan asinkron dari server ke klien. Gambar 5 menunjukkan cara kerjanya.

![Sequence diagram WebSocket: klien mengirim GET /ws, server membalas HTTP handshake berupa acknowledgement, lalu koneksi dua arah dipakai untuk pesan bolak-balik.](/system-design/assets/13/fig-05.svg)

*Gambar 5*

Koneksi WebSocket dimulai klien. Sifatnya dua arah dan persisten. Ia berawal sebagai koneksi HTTP dan bisa "di-upgrade" melalui handshake tertentu menjadi koneksi WebSocket. Melalui koneksi persisten ini, server bisa mengirim pembaruan ke klien. Koneksi WebSocket umumnya tetap bekerja meskipun ada firewall karena memakai port 80 atau 443 yang juga dipakai koneksi HTTP/HTTPS.

Tadi kita bilang di sisi pengirim HTTP adalah protokol yang baik. Namun karena WebSocket dua arah, tidak ada alasan teknis kuat untuk tidak memakainya juga saat mengirim. Gambar 6 menunjukkan cara WebSocket (ws) dipakai di sisi pengirim dan penerima.

![Arsitektur chat dengan WebSocket di kedua sisi: sender dan receiver masing-masing terhubung ws ke Chat service.](/system-design/assets/13/fig-06.webp)

*Gambar 6*

Dengan memakai WebSocket untuk mengirim dan menerima, desainnya menjadi lebih sederhana dan implementasi di klien maupun server lebih lugas. Karena koneksi WebSocket persisten, manajemen koneksi yang efisien di sisi server sangat penting.

### Desain tingkat tinggi

Baru saja kita menyebut WebSocket dipilih sebagai protokol komunikasi utama antara klien dan server karena komunikasinya dua arah. Perlu dicatat, bagian lain tidak harus memakai WebSocket. Kenyataannya, sebagian besar fitur (sign up, login, profil pengguna, dan sebagainya) aplikasi chat bisa memakai metode request/response tradisional lewat HTTP. Mari kita telusuri komponen tingkat tinggi sistem ini.

Seperti ditunjukkan Gambar 7, chat system dibagi menjadi tiga kategori besar: stateless service, stateful service, dan integrasi pihak ketiga.

![Arsitektur terbagi dua: bagian Stateless (user → load balancer → service discovery, authentication, group management, user profile) dan Stateful (User 1/2 via ws ke Chat service).](/system-design/assets/13/fig-07.webp)

*Gambar 7*

#### Stateless Services

Stateless service adalah layanan request/response publik tradisional, dipakai mengelola login, signup, profil pengguna, dan sebagainya. Ini fitur umum di banyak situs dan aplikasi.

Stateless service berada di belakang load balancer yang bertugas merutekan request ke layanan yang tepat berdasarkan path request. Layanan ini bisa monolitik atau microservice individual. Kita tidak perlu membangun banyak stateless service sendiri karena tersedia layanan di pasaran yang mudah diintegrasikan. Salah satu layanan yang akan kita bahas lebih dalam adalah service discovery. Tugas utamanya memberi klien daftar hostname DNS chat server yang bisa dihubungi klien.

#### Stateful Service

Satu-satunya stateful service adalah chat service. Layanan ini stateful karena setiap klien memelihara koneksi jaringan persisten ke chat server. Pada layanan ini, klien biasanya tidak berpindah ke chat server lain selama server tersebut masih tersedia. Service discovery berkoordinasi erat dengan chat service untuk menghindari server kelebihan beban. Kita akan bahas detailnya di pendalaman desain.

#### Integrasi pihak ketiga

Untuk aplikasi chat, push notification adalah integrasi pihak ketiga terpenting. Ini cara memberi tahu pengguna saat pesan baru datang, bahkan saat aplikasi tidak berjalan. Integrasi push notification yang tepat sangat penting. Rujuk bab "Design a notification system" untuk informasi lebih lanjut.

#### Skalabilitas

Pada skala kecil, semua layanan di atas bisa muat di satu server. Bahkan pada skala yang kita rancang, secara teori mungkin menampung semua koneksi pengguna di satu cloud server modern. Jumlah koneksi bersamaan yang bisa ditangani server kemungkinan besar menjadi faktor pembatas. Pada skenario kita, dengan 1 juta pengguna bersamaan dan asumsi tiap koneksi pengguna butuh 10K memori di server (angka sangat kasar dan bergantung pada pilihan bahasa), hanya butuh sekitar 10 GB memori untuk menampung semua koneksi di satu mesin.

Jika kita mengusulkan desain di mana semuanya muat di satu server, itu bisa memunculkan red flag besar di pikiran pewawancara. Tidak ada teknolog yang merancang skala seperti ini di satu server. Desain satu server adalah deal breaker karena banyak faktor. Single point of failure adalah yang terbesar.

Namun, memulai dengan desain satu server sepenuhnya wajar. Pastikan pewawancara tahu ini adalah titik awal. Menggabungkan semua yang telah disebut, Gambar 8 menunjukkan desain tingkat tinggi yang telah disesuaikan.

![Arsitektur real-time: User via http dan ws ke load balancer → API servers; API servers ke Notification servers dan Real time service (Chat servers, Presence servers); semuanya terhubung ke KV store.](/system-design/assets/13/fig-08.webp)

*Gambar 8*

Pada Gambar 8, klien memelihara koneksi WebSocket persisten ke chat server untuk pesan real-time.

- Chat server memfasilitasi pengiriman/penerimaan pesan.

- Presence server mengelola status online/offline.

- API server menangani semuanya termasuk login, signup, ubah profil, dan sebagainya.

- Notification server mengirim push notification.

- Terakhir, key-value store dipakai menyimpan riwayat chat. Saat pengguna offline kembali online, ia akan melihat seluruh riwayat chat sebelumnya.

#### Penyimpanan

Sampai di sini, server sudah siap, layanan berjalan, dan integrasi pihak ketiga selesai. Jauh di kedalaman stack teknis ada data layer. Data layer biasanya butuh usaha agar benar. Keputusan penting yang harus diambil adalah memilih tipe database yang tepat: database relasional atau NoSQL? Untuk memutuskan dengan informasi yang cukup, kita periksa tipe data dan pola baca/tulis.

Ada dua jenis data pada chat system tipikal. Pertama, data generik seperti profil pengguna, pengaturan, daftar teman pengguna. Data ini disimpan di database relasional yang tangguh dan andal. Replikasi dan sharding adalah teknik umum untuk memenuhi kebutuhan ketersediaan dan skalabilitas.

Kedua, data yang khas chat system: data riwayat chat. Penting memahami pola baca/tulisnya.

- Jumlah datanya sangat besar untuk chat system. Studi sebelumnya [2] mengungkap Facebook Messenger dan WhatsApp memproses 60 miliar pesan sehari.

- Hanya chat terbaru yang sering diakses. Pengguna biasanya tidak mencari chat lama.

- Meskipun riwayat chat terbaru paling sering dilihat, pengguna mungkin memakai fitur yang membutuhkan akses acak data, seperti pencarian, melihat mention, melompat ke pesan tertentu, dan sebagainya. Kasus ini harus didukung data access layer.

- Rasio baca terhadap tulis sekitar 1:1 untuk aplikasi chat satu-satu.

Memilih sistem penyimpanan yang tepat yang mendukung semua kasus penggunaan kita itu krusial. Kami merekomendasikan key-value store dengan alasan berikut:

- Key-value store mudah diskalakan secara horizontal.

- Key-value store memberi latensi sangat rendah untuk akses data.

- Database relasional tidak menangani long tail [3] data dengan baik. Saat indeks tumbuh besar, akses acak menjadi mahal.

- Key-value store diadopsi aplikasi chat andal lain yang sudah terbukti. Misalnya, Facebook Messenger dan Discord memakai key-value store. Facebook Messenger memakai HBase [4], dan Discord memakai Cassandra [5].

### Model data

Baru saja kita membahas penggunaan key-value store sebagai storage layer. Data terpenting adalah data pesan. Mari kita periksa dengan saksama.

#### Tabel pesan untuk chat satu-satu

Gambar 9 menunjukkan tabel pesan untuk chat satu-satu. Primary key-nya *message_id*, yang membantu menentukan urutan pesan. Kita tidak bisa mengandalkan *created_at* untuk menentukan urutan pesan karena dua pesan bisa dibuat pada waktu yang sama.

| Kolom | Tipe |
|---|---|
| message_id (PK) | bigint |
| message_from | bigint |
| message_to | bigint |
| content | text |
| created_at | timestamp |

Gambar 9

#### Tabel pesan untuk group chat

Gambar 10 menunjukkan tabel pesan untuk group chat. Composite primary key-nya *(channel_id, message_id).* Channel dan group di sini bermakna sama. *channel_id* adalah partition key karena semua query dalam group chat beroperasi pada satu channel.

| Kolom | Tipe |
|---|---|
| channel_id | bigint |
| message_id | bigint |
| user_id | bigint |
| content | text |
| created_at | timestamp |

Gambar 10

#### Message ID

Cara menghasilkan *message_id* adalah topik menarik yang layak dijelajahi. *Message_id* bertanggung jawab memastikan urutan pesan. Untuk memastikan urutan pesan, *message_id* harus memenuhi dua syarat:

- ID harus unik.

- ID harus bisa diurutkan berdasarkan waktu, artinya baris baru punya ID lebih besar daripada yang lama.

Bagaimana mencapai dua jaminan itu? Ide pertama yang muncul adalah kata kunci "*auto_increment*" di MySQL. Namun, database NoSQL biasanya tidak menyediakan fitur itu.

Pendekatan kedua adalah memakai generator nomor urut global 64-bit seperti Snowflake [6]. Ini dibahas di bab "Design a unique ID generator in a distributed system".

Pendekatan terakhir adalah memakai generator nomor urut lokal. Lokal berarti ID hanya unik dalam satu grup. Alasannya, menjaga urutan pesan dalam channel satu-satu atau channel grup itu sudah cukup. Pendekatan ini lebih mudah diimplementasikan dibandingkan ID global.
## Langkah 3 - Pendalaman desain

Dalam wawancara desain sistem, biasanya Anda diharapkan mendalami beberapa komponen pada desain tingkat tinggi. Untuk chat system, service discovery, alur pesan, dan indikator online/offline layak dijelajahi lebih dalam.

### Service discovery

Peran utama service discovery adalah merekomendasikan chat server terbaik untuk klien berdasarkan kriteria seperti lokasi geografis, kapasitas server, dan sebagainya. Apache Zookeeper [7] adalah solusi open-source populer untuk service discovery. Ia mendaftarkan semua chat server yang tersedia dan memilih chat server terbaik untuk klien berdasarkan kriteria yang telah ditentukan.

Gambar 11 menunjukkan cara kerja service discovery (Zookeeper).

![Login dan koneksi: User A login (1) → load balancer → API servers; API servers bertanya ke Service discovery (Zookeeper) (2) yang menampilkan Chat server 1..N; info server terpilih dikembalikan (3); User A terhubung via WebSocket (4).](/system-design/assets/13/fig-11.webp)

*Gambar 11*

1. User A mencoba login ke aplikasi.

2. Load balancer mengirim request login ke API server.

3. Setelah backend mengautentikasi pengguna, service discovery menemukan chat server terbaik untuk User A. Pada contoh ini server 2 dipilih dan info server dikembalikan ke User A.

4. User A terhubung ke chat server 2 melalui WebSocket.

### Alur pesan

Menarik untuk memahami alur end-to-end chat system. Di bagian ini kita jelajahi alur chat satu-satu, sinkronisasi pesan di banyak perangkat, dan alur group chat.

#### Alur chat satu-satu

Gambar 12 menjelaskan apa yang terjadi saat User A mengirim pesan ke User B.

![Alur chat satu-satu: User A (1) kirim pesan ke Chat server 1; (2) Chat server 1 mengambil message ID dari ID generator; (3) pesan dikirim ke Message sync queue; (4) disimpan ke KV store; (5.a) jika User B online diteruskan ke Chat server 2; (5.b) jika offline, push notification; (6) Chat server 2 meneruskan ke User B via WebSocket.](/system-design/assets/13/fig-12.webp)

*Gambar 12*

1. User A mengirim pesan chat ke Chat server 1.

2. Chat server 1 mendapatkan message ID dari ID generator.

3. Chat server 1 mengirim pesan ke message sync queue.

4. Pesan disimpan di key-value store.

5.a. Jika User B online, pesan diteruskan ke Chat server 2 tempat User B terhubung.

5.b. Jika User B offline, push notification dikirim dari push notification (PN) server.

6. Chat server 2 meneruskan pesan ke User B. Ada koneksi WebSocket persisten antara User B dan Chat server 2.

#### Sinkronisasi pesan di banyak perangkat

Banyak pengguna memiliki beberapa perangkat. Kita jelaskan cara menyinkronkan pesan di banyak perangkat. Gambar 13 menunjukkan contoh sinkronisasi pesan.

![Sinkronisasi multi-perangkat: User A punya ponsel (cur_max_message_id 653) dan laptop (842), masing-masing dengan sesi WebSocket di Chat server 1; server membaca pesan baru dari KV store berdasarkan ID terakhir tiap perangkat.](/system-design/assets/13/fig-13.webp)

*Gambar 13*

Pada Gambar 13, User A punya dua perangkat: ponsel dan laptop. Saat User A login ke aplikasi chat dengan ponselnya, perangkat itu membangun koneksi WebSocket dengan Chat server 1. Serupa dengan itu, ada koneksi antara laptop dan Chat server 1.

Setiap perangkat memelihara variabel bernama *cur_max_message_id*, yang melacak message ID terakhir di perangkat itu. Pesan yang memenuhi dua kondisi berikut dianggap pesan baru:

- ID penerima sama dengan ID pengguna yang sedang login.

- Message ID di key-value store lebih besar dari *cur_max_message_id*.

Dengan *cur_max_message_id* yang berbeda di tiap perangkat, sinkronisasi pesan menjadi mudah karena tiap perangkat bisa mengambil pesan baru dari KV store.

#### Alur group chat

Dibandingkan chat satu-satu, logika group chat lebih rumit. Gambar 14 dan 15 menjelaskan alurnya.

![Group chat: User A mengirim pesan ke Chat server 1, yang menyalin pesan ke message sync queue milik User B dan milik User C.](/system-design/assets/13/fig-14.webp)

*Gambar 14*

Gambar 14 menjelaskan apa yang terjadi saat User A mengirim pesan di group chat. Anggap ada 3 anggota grup (User A, User B, dan User C). Pertama, pesan dari User A disalin ke message sync queue tiap anggota grup: satu untuk User B dan satu untuk User C. Message sync queue bisa dianggap inbox bagi penerima. Pilihan desain ini bagus untuk group chat kecil karena:

- menyederhanakan alur sinkronisasi pesan karena tiap klien hanya perlu memeriksa inbox-nya sendiri untuk mendapat pesan baru.

- saat jumlah anggota grup kecil, menyimpan salinan di inbox tiap penerima tidak terlalu mahal.

WeChat memakai pendekatan serupa dan membatasi grup sampai 500 anggota [8]. Namun, untuk grup dengan banyak pengguna, menyimpan salinan pesan untuk tiap anggota tidak bisa diterima.

Di sisi penerima, penerima bisa menerima pesan dari banyak pengguna. Setiap penerima punya inbox (message sync queue) yang berisi pesan dari pengirim berbeda. Gambar 15 mengilustrasikan desain ini.

![Inbox penerima: User A dan User B masing-masing mengirim ke Chat server-nya, lalu pesan terkumpul di Message sync queue dan diteruskan ke User C.](/system-design/assets/13/fig-15.webp)

*Gambar 15*

### Kehadiran online

Indikator online presence adalah fitur esensial banyak aplikasi chat. Biasanya Anda bisa melihat titik hijau di samping foto profil atau username pengguna. Bagian ini menjelaskan apa yang terjadi di balik layar.

Pada desain tingkat tinggi, presence server bertanggung jawab mengelola status online dan berkomunikasi dengan klien melalui WebSocket. Ada beberapa alur yang memicu perubahan status online. Mari periksa satu per satu.

#### User login

Alur login pengguna dijelaskan di bagian "Service Discovery". Setelah koneksi WebSocket terbangun antara klien dan real-time service, status online User A dan timestamp *last_active_at* disimpan di KV store. Indikator presence menunjukkan pengguna online setelah login.

![User login: User A via ws connection ke Presence servers, yang menyimpan status ke KV store ({status: online, last_active_at: timestamp}).](/system-design/assets/13/fig-16.webp)

*Gambar 16*

#### User logout

Saat pengguna logout, alur logout berjalan seperti ditunjukkan Gambar 17. Status online diubah menjadi offline di KV store. Indikator presence menunjukkan pengguna offline.

![User logout: User A → API servers (logout) → Presence servers → KV store (status diubah offline).](/system-design/assets/13/fig-17.webp)

*Gambar 17*

#### User terputus

Kita semua berharap koneksi internet selalu stabil. Namun kenyataannya tidak selalu demikian; karena itu masalah ini harus ditangani dalam desain. Saat pengguna terputus dari internet, koneksi persisten antara klien dan server hilang. Cara naif menanganinya adalah menandai pengguna offline dan mengubah status menjadi online saat koneksi pulih. Namun pendekatan ini punya cacat besar. Pengguna sering terputus dan tersambung kembali dalam waktu singkat. Misalnya, koneksi bisa on-off saat pengguna melewati terowongan. Memperbarui status online pada setiap putus/sambung membuat indikator presence berubah terlalu sering dan pengalaman pengguna memburuk.

Kita memperkenalkan mekanisme heartbeat untuk menyelesaikan masalah ini. Secara berkala, klien yang online mengirim event heartbeat ke presence server. Jika presence server menerima heartbeat dalam waktu tertentu, katakanlah x detik dari klien, pengguna dianggap online. Jika tidak, pengguna dianggap offline.

Pada Gambar 18, klien mengirim event heartbeat ke server setiap 5 detik. Setelah mengirim 3 heartbeat, klien terputus dan tidak tersambung kembali dalam x = 30 detik (angka ini dipilih sembarang untuk mendemonstrasikan logikanya). Status online diubah menjadi offline.

![Heartbeat: klien mengirim heartbeat tiap 5 detik; server mencatat "Heartbeat received. Status is online"; setelah x = 30 detik tanpa heartbeat, server menandai offline.](/system-design/assets/13/fig-18.svg)

*Gambar 18*

#### Fanout status online

Bagaimana teman User A mengetahui perubahan statusnya? Gambar 19 menjelaskan cara kerjanya. Presence server memakai model publish-subscribe, di mana setiap pasangan teman memelihara sebuah channel. Saat status online User A berubah, event dipublikasikan ke tiga channel: channel A-B, A-C, dan A-D. Ketiga channel itu dilanggan User B, C, dan D. Dengan begitu, teman mudah mendapat pembaruan status online. Komunikasi antara klien dan server melalui WebSocket real-time.

![Fanout kehadiran: User A terhubung ke Presence servers; statusnya dipublikasikan ke Channel A-B, A-C, A-D, yang dilanggan User B, C, dan D via ws.](/system-design/assets/13/fig-19.webp)

*Gambar 19*

Desain di atas efektif untuk kelompok pengguna kecil. Misalnya, WeChat memakai pendekatan serupa karena grup penggunanya dibatasi 500. Untuk grup lebih besar, memberi tahu semua anggota tentang status online itu mahal dan memakan waktu. Anggap satu grup punya 100.000 anggota. Setiap perubahan status menghasilkan 100.000 event. Untuk mengatasi bottleneck performa, solusi yang mungkin adalah mengambil status online hanya saat pengguna masuk ke grup atau menyegarkan daftar teman secara manual.

## Langkah 4 - Penutup

Di bab ini, kita menyajikan arsitektur chat system yang mendukung chat satu-ke-satu dan group chat kecil. WebSocket dipakai untuk komunikasi real-time antara klien dan server. Chat system berisi komponen berikut: chat server untuk pesan real-time, presence server untuk mengelola kehadiran online, push notification server untuk mengirim push notification, key-value store untuk persistensi riwayat chat, dan API server untuk fungsi lainnya.

Jika ada waktu tambahan di akhir wawancara, berikut poin tambahan yang bisa dibahas:

- Memperluas aplikasi chat agar mendukung file media seperti foto dan video. Ukuran file media jauh lebih besar daripada teks. Kompresi, penyimpanan cloud, dan thumbnail adalah topik menarik untuk dibahas.

- Enkripsi end-to-end. WhatsApp mendukung enkripsi end-to-end untuk pesan. Hanya pengirim dan penerima yang bisa membaca pesan. Pembaca yang tertarik bisa merujuk artikel di bahan referensi [9].

- Cache pesan di sisi klien efektif mengurangi transfer data antara klien dan server.

- Meningkatkan waktu muat. Slack membangun jaringan terdistribusi geografis untuk meng-cache data pengguna, channel, dan sebagainya agar waktu muat lebih baik [10].

- Penanganan error.

- Error chat server. Bisa ada ratusan ribu atau bahkan lebih koneksi persisten ke satu chat server. Jika chat server offline, service discovery (Zookeeper) akan menyediakan chat server baru untuk klien membangun koneksi baru.

- Mekanisme pengiriman ulang pesan. Retry dan queueing adalah teknik umum untuk mengirim ulang pesan.

Selamat karena sudah sampai sejauh ini! Tepuk punggung sendiri. Kerja bagus!

## Bahan referensi

[1] Erlang at Facebook: [https://www.erlang-factory.com/upload/presentations/31/EugeneLetuchy-ErlangatFacebook.pdf](https://www.erlang-factory.com/upload/presentations/31/EugeneLetuchy-ErlangatFacebook.pdf)

[2] Messenger and WhatsApp process 60 billion messages a day: [https://www.theverge.com/2016/4/12/11415198/facebook-messenger-whatsapp-number-messages-vs-sms-f8-2016](https://www.theverge.com/2016/4/12/11415198/facebook-messenger-whatsapp-number-messages-vs-sms-f8-2016)

[3] Long tail: [https://en.wikipedia.org/wiki/Long_tail](https://en.wikipedia.org/wiki/Long_tail)

[4] The Underlying Technology of Messages: [https://www.facebook.com/notes/facebook-engineering/the-underlying-technology-of-messages/454991608919/](https://www.facebook.com/notes/facebook-engineering/the-underlying-technology-of-messages/454991608919/)

[5] How Discord Stores Billions of Messages: [https://discord.com/blog/how-discord-stores-billions-of-messages](https://discord.com/blog/how-discord-stores-billions-of-messages)

[6] Announcing Snowflake: [https://blog.twitter.com/engineering/en_us/a/2010/announcing-snowflake.html](https://blog.twitter.com/engineering/en_us/a/2010/announcing-snowflake.html)

[7] Apache ZooKeeper: [https://zookeeper.apache.org/](https://zookeeper.apache.org/)

[8] From nothing: the evolution of WeChat background system (Artikel dalam bahasa Mandarin): [https://www.infoq.cn/article/the-road-of-the-growth-weixin-background](https://www.infoq.cn/article/the-road-of-the-growth-weixin-background)

[9] End-to-end encryption: [https://faq.whatsapp.com/en/android/28030015/](https://faq.whatsapp.com/en/android/28030015/)

[10] Flannel: An Application-Level Edge Cache to Make Slack Scale: [https://slack.engineering/flannel-an-application-level-edge-cache-to-make-slack-scale-b8a6400e2f6b](https://slack.engineering/flannel-an-application-level-edge-cache-to-make-slack-scale-b8a6400e2f6b)
