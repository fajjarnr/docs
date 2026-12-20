# Distributed Email Service

Di bab ini kita merancang layanan email berskala besar seperti Gmail, Outlook, atau Yahoo Mail. Pertumbuhan internet telah meledakkan volume email. Pada 2020, Gmail punya lebih dari 1,8 miliar pengguna aktif dan Outlook lebih dari 400 juta pengguna di seluruh dunia [1] [2].

![Tiga logo penyedia email: Outlook.com, Gmail, Yahoo.](/system-design/assets/24/fig-01.webp)

*Gambar 1 Penyedia email populer*

## Langkah 1 - Pahami masalah dan tetapkan cakupan desain

Selama bertahun-tahun, layanan email berubah signifikan dalam kompleksitas dan skala. Layanan email modern adalah sistem rumit dengan banyak fitur. Tidak mungkin merancang sistem dunia nyata dalam 45 menit. Jadi sebelum masuk desain, ajukan pertanyaan klarifikasi untuk mempersempit cakupan.

**Kandidat**: Berapa banyak orang yang memakai produk?
**Pewawancara**: Satu miliar pengguna.

**Kandidat**: Saya rasa fitur berikut penting:

- Autentikasi.

- Mengirim dan menerima email.

- Mengambil semua email.

- Memfilter email berdasarkan status dibaca/belum dibaca.

- Mencari email berdasarkan subjek, pengirim, dan isi.

- Anti-spam dan anti-virus.

**Pewawancara**: Daftar bagus. Kita tidak perlu memikirkan autentikasi. Mari fokus pada fitur lain tadi.

**Kandidat**: Bagaimana pengguna terhubung ke mail server?
**Pewawancara**: Secara tradisional pengguna terhubung lewat klien native yang memakai SMTP, POP, IMAP, dan protokol khas vendor. Protokol itu sebagian legacy, tetapi masih sangat populer. Untuk wawancara ini, anggap HTTP dipakai untuk komunikasi klien dan server.

**Kandidat**: Email bisa punya lampiran?
**Pewawancara**: Ya.

### Kebutuhan non-fungsional

Berikut kebutuhan non-fungsional terpenting.

**Reliability.** Data email tidak boleh hilang.

**Availability**. Data email dan pengguna harus direplikasi otomatis ke beberapa node untuk memastikan ketersediaan. Sistem juga harus terus berfungsi meskipun terjadi kegagalan parsial.

**Scalability**. Saat jumlah pengguna bertambah, sistem harus mampu menangani pertumbuhan pengguna dan email. Performa tidak boleh menurun seiring bertambahnya pengguna atau email.

**Flexibility and extensibility**. Sistem yang fleksibel/extensible memudahkan penambahan fitur baru atau peningkatan performa dengan komponen baru. Protokol email tradisional seperti POP dan IMAP fungsionalitasnya sangat terbatas (dibahas di desain tingkat tinggi). Karena itu, mungkin butuh protokol kustom untuk memenuhi kebutuhan fleksibilitas dan ekstensibilitas.

### Estimasi back-of-the-envelope

Mari lakukan perhitungan back-of-the-envelope untuk menentukan skala dan tantangan yang perlu ditangani. Secara desain, email adalah aplikasi berat penyimpanan.

- 1 miliar pengguna.

- Anggap rata-rata orang mengirim 10 email per hari. QPS kirim email = 10^9 * 10 / (10^5) = 100.000.

- Anggap rata-rata orang menerima 40 email per hari [3] dan ukuran rata-rata metadata email 50 KB. Metadata mencakup semua terkait email kecuali file lampiran.

- Anggap metadata disimpan di database. Kebutuhan penyimpanan metadata 1 tahun: 1 miliar pengguna * 40 email / hari * 365 hari * 50 KB = 730 PB.

- Anggap 20% email berisi lampiran dan ukuran rata-rata lampiran 500 KB.

- Penyimpanan lampiran 1 tahun: 1 miliar pengguna * 40 email / hari * 365 hari * 20% * 500 KB = 1.460 PB

Dari perhitungan ini jelas kita berurusan dengan data sangat besar, jadi kemungkinan butuh solusi database terdistribusi.

## Langkah 2 - Usulkan desain tingkat tinggi dan dapatkan persetujuan

Di bagian ini, kita bahas dasar-dasar mail server dan evolusinya. Lalu kita lihat desain tingkat tinggi distributed mail server. Strukturnya:

- Dasar-dasar email

- Mail server tradisional

- Mail server terdistribusi

### Dasar-dasar email

Ada berbagai protokol email untuk mengirim dan menerima email. Secara historis, sebagian besar mail server memakai protokol seperti POP, IMAP, dan SMTP.

#### Protokol email

**SMTP**: Simple Mail Transfer Protocol (SMTP) adalah protokol standar untuk **mengirim** email dari satu mail server ke mail server lain.

Protokol paling populer untuk **mengambil** email adalah Post Office Protocol (POP) dan Internet Mail Access Protocol (IMAP).

**POP** adalah protokol standar untuk menerima dan mengunduh email dari mail server jarak jauh ke klien email lokal. Setelah email diunduh ke komputer atau ponsel, email dihapus dari server, artinya Anda hanya bisa mengaksesnya di satu perangkat. Detail POP ada di RFC 1939 [4]. POP mengharuskan klien mengunduh seluruh email, yang bisa lama jika lampirannya besar.

**IMAP** juga protokol standar untuk menerima email di klien lokal. Saat membaca email, Anda terhubung ke mail server eksternal dan data ditransfer ke perangkat. IMAP hanya mengunduh pesan saat Anda mengkliknya, dan email tidak dihapus dari server, jadi bisa diakses dari beberapa perangkat. IMAP paling banyak dipakai untuk akun email pribadi. Ia bekerja baik saat koneksi lambat karena hanya header yang diunduh sampai pesan dibuka.

**HTTPS** secara teknis bukan protokol email, tetapi bisa dipakai mengakses mailbox, terutama email berbasis web. Misalnya, Microsoft Outlook umum berkomunikasi dengan perangkat mobile lewat HTTPS memakai protokol kustom bernama ActiveSync [5].

#### Domain name service (DNS)

DNS server dipakai mencari mail exchanger record (MX record) untuk domain penerima. Jika Anda menjalankan DNS lookup gmail.com dari command line, Anda mungkin mendapat MX record seperti Gambar 2.

![Keluaran nslookup: set q=mx lalu gmail.com; daftar lima MX record, misalnya gmail.com mail exchanger = 5 gmail-smtp-in.l.google.com, alt1 (10), alt2 (20), alt3 (30), alt4 (40).](/system-design/assets/24/fig-02.webp)

*Gambar 2 MX records*

Angka prioritas menunjukkan preferensi: mail server dengan angka lebih kecil lebih dipilih. Pada Gambar 2, gmail-smtp-in.l.google.com dipakai dulu (prioritas 5). Mail server pengirim mencoba terhubung dan mengirim ke server itu dulu. Jika gagal, ia mencoba server prioritas berikutnya, alt1.gmail-smtp-in.l.google.com (prioritas 10).

#### Lampiran

Lampiran email dikirim bersama pesan, umumnya dengan encoding Base64 [6]. Biasanya ada batas ukuran lampiran. Misalnya, per Juni 2021 Outlook dan Gmail membatasi lampiran masing-masing 20 MB dan 25 MB. Angka ini sangat bisa dikonfigurasi dan berbeda untuk akun pribadi atau korporat. Multipurpose Internet Mail Extension (MIME) [7] adalah spesifikasi yang memungkinkan lampiran dikirim lewat internet.

### Mail server tradisional

Sebelum masuk ke mail server terdistribusi, mari telusuri sejarah dan cara kerja mail server tradisional, karena memberi pelajaran berharga tentang cara menskalakan sistem email. Mail server tradisional bisa dianggap sistem yang bekerja saat pengguna email terbatas, biasanya di satu server.

#### Arsitektur mail server tradisional

Gambar 3 menjelaskan apa yang terjadi saat Alice mengirim email ke Bob memakai mail server tradisional.

![Alur Outlook.com → Gmail: klien Outlook (1 Send) → SMTP server Outlook → storage → (2 Send) → SMTP server Gmail → storage → klien Gmail (4 Get) via IMAP/POP server.](/system-design/assets/24/fig-03.png)

*Gambar 3 Mail server tradisional*

Prosesnya terdiri dari 4 langkah:

1. Alice login ke klien Outlook, menulis email, dan menekan "send". Email dikirim ke Outlook mail server. Protokol antara klien Outlook dan mail server adalah SMTP.

2. Outlook mail server menanyakan DNS (tidak ditampilkan) untuk menemukan alamat SMTP server penerima, dalam hal ini SMTP server Gmail. Lalu email ditransfer ke Gmail mail server. Protokol antarmail server adalah SMTP.

3. Gmail server menyimpan email dan menyediakannya untuk Bob, penerima.

4. Klien Gmail mengambil email baru melalui server IMAP/POP saat Bob login.

#### Penyimpanan

Pada mail server tradisional, email disimpan di direktori file lokal, dan tiap email disimpan di file terpisah dengan nama unik. Tiap pengguna punya direktori user untuk menyimpan konfigurasi dan mailbox. Maildir adalah cara populer menyimpan pesan email di mail server (Gambar 4).

![Struktur direktori: / → home → user1, user2 → Maildir → cur, new, tmp.](/system-design/assets/24/fig-04.svg)

*Gambar 4 Maildir*

Direktori file bekerja baik saat basis pengguna kecil, tetapi sulit mengambil dan mem-backup miliaran email. Saat volume email tumbuh dan struktur file makin kompleks, disk I/O menjadi bottleneck. Direktori lokal juga tidak memenuhi kebutuhan ketersediaan dan keandalan tinggi. Disk bisa rusak dan server bisa down. Kita butuh lapisan penyimpanan terdistribusi yang lebih andal.

Fungsionalitas email telah berkembang jauh sejak ditemukan pada 1960-an, dari format berbasis teks menjadi fitur kaya seperti multimedia, threading [8], pencarian, label, dan lainnya. Tetapi protokol email (POP, IMAP, SMTP) ditemukan sejak lama dan tidak dirancang mendukung fitur baru itu, juga tidak scalable untuk miliaran pengguna.

### Mail server terdistribusi

Mail server terdistribusi dirancang mendukung kasus penggunaan modern dan menyelesaikan masalah skala serta resiliensi. Bagian ini mencakup API email, arsitektur distributed email server, alur kirim, dan alur terima email.

#### API email

API email bisa berarti sangat berbeda untuk klien email berbeda, atau pada tahap berbeda dalam siklus hidup email. Misalnya:

- API SMTP/POP/IMAP untuk klien mobile native.

- Komunikasi SMTP antara mail server pengirim dan penerima.

- RESTful API lewat HTTP untuk aplikasi webmail interaktif berfitur lengkap.

Karena keterbatasan panjang buku, kita hanya membahas beberapa API terpenting untuk webmail. Cara umum webmail berkomunikasi adalah protokol HTTP.

**1. Endpoint**: **POST /v1/messages**

Mengirim pesan ke penerima di header To, Cc, dan Bcc.

**2. Endpoint**: **GET /v1/folders**

Mengembalikan semua folder akun email.

**Response**:

```
[{id: string        Identifier folder unik.
  name: string      Nama folder.
                    Menurut RFC6154 [9], folder default bisa salah satu dari:
                    All, Archive, Drafts, Flagged, Junk, Sent,
                    dan Trash.
  user_id: string   Referensi ke pemilik akun
}]
```

**3. Endpoint**: **GET /v1/folders/{:folder_id}/messages**

Mengembalikan semua pesan di sebuah folder. Perlu diingat ini API yang sangat disederhanakan. Di dunia nyata, pagination perlu didukung.

**Response**:

Daftar objek message.

**4. Endpoint**: **GET /v1/messages/{:message_id}**

Mendapatkan semua informasi tentang pesan tertentu. Pesan adalah blok bangunan inti aplikasi email, berisi info pengirim, penerima, subjek, isi, lampiran, dan sebagainya.

**Response**:

Objek message.

```
{
  user_id: string                      // Referensi ke pemilik akun.
  from: {name: string, email: string}  // Pasangan <name, email> pengirim.
  to: [{name: string, email: string}]  // Daftar pasangan <name, email>
  subject: string                      // Subjek email
  body: string                         //  Isi pesan
  is_read: boolean                     //  Menandakan pesan dibaca atau tidak.
}
```

#### Arsitektur distributed mail server

Menyiapkan email server untuk sedikit pengguna itu mudah, tetapi menskalakannya di luar satu server sulit. Ini terutama karena mail server tradisional dirancang hanya untuk satu server. Menyinkronkan data antarserver bisa sulit, dan menjaga email tidak salah diklasifikasikan sebagai spam oleh mail server penerima sangat menantang. Di bagian ini kita jelajahi cara memanfaatkan teknologi cloud agar lebih mudah. Desain tingkat tingginya ditunjukkan Gambar 5.

![Arsitektur webmail: Webmail (browser) → Web Servers via https, Real-time Servers via WebSocket; Storage Layer: Metadata DB, Attachment store, Distributed cache, Search store.](/system-design/assets/24/fig-05.png)

*Gambar 5 Desain tingkat tinggi*

Mari periksa tiap komponen.

**Webmail**. Pengguna memakai browser untuk menerima dan mengirim email.

**Web servers.** Layanan request/response yang menghadap publik, dipakai mengelola fitur seperti login, signup, profil pengguna, dan sebagainya. Pada desain kita, semua request API email seperti mengirim email, memuat folder, memuat semua email di folder, dan sebagainya melewati web server.

**Real-time servers.** Bertanggung jawab mendorong pembaruan email baru ke klien secara real-time. Server ini stateful karena perlu memelihara koneksi persisten. Untuk komunikasi real-time ada beberapa opsi, seperti long polling dan WebSocket. WebSocket lebih elegan, tetapi satu kekurangannya adalah kompatibilitas browser. Solusi yang mungkin: buka koneksi WebSocket kapan pun memungkinkan dan gunakan long-polling sebagai fallback.

Berikut contoh mail server dunia nyata (Apache James [10]) yang mengimplementasikan subprotokol JSON Meta Application Protocol (JMAP) di atas WebSocket [11].

**Metadata database.** Database ini menyimpan metadata email termasuk subjek, isi, pengirim, penerima, dan sebagainya. Pilihan database dibahas di pendalaman desain.

**Attachment store.** Kita memilih object store seperti Amazon Simple Storage Service (S3) untuk lampiran. S3 adalah infrastruktur penyimpanan scalable yang cocok untuk file besar seperti gambar, video, file, dan sebagainya. Lampiran bisa sampai 25 MB. Database kolom-family NoSQL seperti Cassandra mungkin tidak cocok karena dua alasan:

- Meskipun Cassandra mendukung tipe data blob dengan ukuran teoritis maksimum 2 GB, batas praktisnya kurang dari 1 MB [12].

- Masalah lain menaruh lampiran di Cassandra: row cache tidak bisa dipakai karena lampiran memakan terlalu banyak memori.

**Distributed cache.** Karena email terbaru sering dimuat klien, meng-cache email terbaru di memori signifikan meningkatkan waktu muat. Redis bisa dipakai di sini karena menawarkan fitur kaya seperti list dan mudah diskalakan.

**Search store.** Search store adalah distributed document store. Ia memakai struktur data bernama inverted index [13] yang mendukung pencarian full-text sangat cepat. Ini dibahas lebih rinci di pendalaman desain.

Sekarang komponen terpenting sudah dibahas, mari satukan dua alur utama:

- Alur kirim email.

- Alur terima email.

#### Alur kirim email

Alur kirim email ditunjukkan Gambar 6.

![Alur kirim: Webmail → Load Balancer (1,2) → Web Servers (pink) → storage (3) dan SMTP Outgoing server (4a/4b) → spam/virus check → (7) Internet; queue untuk outgoing/error (4a, 4b).](/system-design/assets/24/fig-06.webp)

*Gambar 6 Alur kirim email*

1. Pengguna menulis email di webmail dan menekan "send". Request dikirim ke load balancer.

2. Load balancer memastikan tidak melewati rate limit dan merutekan traffic ke web server.

3. Web server bertanggung jawab atas:

   3a. Validasi email dasar. Tiap email masuk diperiksa terhadap aturan yang telah ditentukan seperti batas ukuran email.

   3b. Memeriksa apakah domain alamat email penerima sama dengan pengirim. Jika sama, web server memastikan data email bebas spam dan virus. Jika ya, data email dimasukkan ke "Sent Folder" pengirim dan "Inbox Folder" penerima. Penerima bisa langsung mengambil email lewat RESTful API. Tidak perlu ke langkah 4.

4. Message queue.

   4a. Jika validasi dasar berhasil, data email diteruskan ke outgoing queue. Jika lampiran terlalu besar untuk queue, lampiran disimpan di object store dan referensi objeknya disimpan di pesan queue.

   4b. Jika validasi dasar gagal, email dimasukkan ke error queue.

5. SMTP outgoing worker menarik pesan dari outgoing queue dan memastikan email bebas spam dan virus.

6. Email keluar disimpan di "Sent Folder" pada storage layer.

7. SMTP outgoing worker mengirim email ke mail server penerima.

Tiap pesan di outgoing queue berisi semua metadata yang dibutuhkan untuk membuat email. Distributed message queue adalah komponen kritis yang memungkinkan pemrosesan email asinkron. Dengan memisahkan SMTP outgoing worker dari web server, worker bisa diskalakan independen.

Ukuran outgoing queue dipantau sangat ketat. Jika banyak email macet di queue, penyebabnya perlu dianalisis. Beberapa kemungkinan:

- Mail server penerima tidak tersedia. Kasus ini perlu retry di waktu berikutnya. Exponential backoff [14] mungkin strategi retry yang baik.

- Consumer untuk mengirim email tidak cukup. Kasus ini mungkin perlu lebih banyak consumer untuk mengurangi waktu pemrosesan.

#### Alur terima email

Diagram berikut menunjukkan alur terima email.

![Alur terima: email (1) → load balancer (2) → SMTP servers dengan kebijakan penerimaan (3) → incoming queue (4) → Mail processing (spam/virus, 5) → storage layer (metadata, search, attachment, cache) (6) → Real-time servers (7) → webmail via WebSocket/REST (8-10).](/system-design/assets/24/fig-07.webp)

*Gambar 7 Alur terima email*

1. Email masuk tiba di SMTP load balancer.

2. Load balancer mendistribusikan traffic ke SMTP server. Kebijakan penerimaan email bisa dikonfigurasi dan diterapkan di level koneksi SMTP. Misalnya email tidak valid di-bounce untuk menghindari pemrosesan tak perlu.

3. Jika lampiran email terlalu besar untuk queue, lampiran disimpan di attachment store (S3).

4. Email dimasukkan ke incoming email queue. Queue memisahkan mail processing worker dari SMTP server agar bisa diskalakan independen. Selain itu, queue berfungsi sebagai buffer saat volume email melonjak.

5. Mail processing worker bertanggung jawab atas banyak tugas, termasuk menyaring spam, menghentikan virus, dan sebagainya. Langkah berikut menganggap email lolos validasi.

6. Email disimpan di mail storage, cache, dan object data store.

7. Jika penerima sedang online, email didorong ke real-time server.

8. Real-time server adalah server WebSocket yang memungkinkan klien menerima email baru real-time.

9. Untuk pengguna offline, email disimpan di storage layer. Saat pengguna online kembali, klien webmail terhubung ke web server lewat RESTful API.

10. Web server menarik email baru dari storage layer dan mengembalikannya ke klien.

## Langkah 3 - Pendalaman desain

Sekarang semua bagian email server sudah dibahas, mari masuk lebih dalam ke beberapa komponen kunci dan memeriksa cara menskalakan sistem:

- Metadata database

- Pencarian

- Deliverability

- Skalabilitas

### Metadata database

Di bagian ini kita bahas karakteristik metadata email, memilih database yang tepat, model data, dan conversation thread (poin bonus).

#### Karakteristik metadata email

- Header email biasanya kecil dan sering diakses.

- Ukuran isi email bisa kecil sampai besar, tetapi jarang diakses. Biasanya Anda hanya membaca email sekali.

- Sebagian besar operasi email, seperti mengambil email, menandai dibaca, dan mencari, terisolasi ke satu pengguna. Dengan kata lain, email milik pengguna hanya bisa diakses pengguna itu dan semua operasi dilakukan pengguna yang sama.

- Kebaruan data memengaruhi penggunaan. Pengguna biasanya hanya membaca email terbaru. 82% query baca adalah untuk data yang lebih muda dari 16 hari [15].

- Data punya kebutuhan keandalan tinggi. Kehilangan data tidak bisa diterima.

#### Memilih database yang tepat

Pada skala Gmail atau Outlook, sistem database biasanya dibuat khusus untuk mengurangi input/output operations per second (IOPS) [16], karena ini mudah menjadi batasan besar. Memilih database yang tepat tidak mudah. Berguna mempertimbangkan semua opsi sebelum memutuskan yang paling cocok.

- Database relasional. Motivasi utamanya mencari email secara efisien. Kita bisa membangun index untuk header dan isi email. Dengan index, query pencarian sederhana cepat. Namun database relasional biasanya dioptimalkan untuk entri data kecil dan tidak ideal untuk yang besar. Email tipikal biasanya lebih dari beberapa KB dan mudah melewati 100 KB saat ada HTML. Anda mungkin berargumen tipe data BLOB dirancang mendukung entri besar. Namun query pencarian atas data BLOB yang tidak terstruktur tidak efisien. Jadi database relasional seperti MySQL atau PostgreSQL tidak cocok.

- Distributed object storage. Opsi lain menyimpan email mentah di cloud storage seperti Amazon S3, yang bisa jadi pilihan bagus untuk backup, tetapi sulit mendukung efisien fitur seperti menandai email dibaca, mencari berdasarkan kata kunci, threading, dan sebagainya.

- Database NoSQL. Google Bigtable dipakai Gmail, jadi jelas layak. Namun Bigtable tidak open source dan cara pencarian email diimplementasikan masih misteri. Cassandra mungkin juga opsi bagus, tetapi kami belum melihat penyedia email besar memakainya.

Berdasarkan analisis itu, sangat sedikit solusi yang tampaknya cocok sempurna. Penyedia email besar cenderung membangun database yang sangat dikustomisasi. Namun dalam wawancara kita tidak punya waktu merancang distributed database baru; yang penting adalah menjelaskan karakteristik yang seharusnya dimiliki database:

- Satu kolom bisa berukuran beberapa MB.

- Konsistensi data kuat.

- Dirancang untuk mengurangi disk I/O.

- Harus tersedia tinggi dan fault-tolerant.

- Mudah membuat incremental backup.

#### Model data

Salah satu cara menyimpan data adalah memakai *user_id* sebagai partition key sehingga data satu pengguna berada di satu shard. Batasan model ini: pesan tidak dibagi antarpengguna. Karena ini bukan kebutuhan dalam wawancara, kita tidak perlu khawatir.

Sekarang mari definisikan tabel. Primary key berisi dua komponen: partition key dan clustering key.

- Partition key: bertanggung jawab mendistribusikan data ke node. Sebagai aturan umum, data harus tersebar merata.

- Clustering key: bertanggung jawab mengurutkan data di dalam partition.

Pada tingkat tinggi, layanan email perlu mendukung query berikut di lapisan data:

- Query pertama mengambil semua folder pengguna.

- Query kedua menampilkan semua email di folder tertentu.

- Query ketiga membuat/menghapus/mengambil email tertentu.

- Query keempat mengambil semua email yang dibaca atau belum dibaca.

- Poin bonus: mendapatkan conversation thread.

Mari lihat satu per satu.

**Query 1: mengambil semua folder pengguna.**

Seperti Tabel 1, *user_id* adalah partition key, jadi folder milik pengguna yang sama berada di satu partition.

![Skema folders_by_user: K = Partition Key, C↑ = Clustering Key naik, C↓ = turun; kolom user_id (UUID, K), folder_id (UUID), folder_name (TEXT).](/system-design/assets/24/fig-08.webp)

*Tabel 1 Folder per pengguna*

**Query 2: menampilkan semua email di folder tertentu.**

Saat pengguna membuka inbox, email biasanya diurutkan berdasarkan timestamp, terbaru di atas. Agar semua email satu folder berada di satu partition, dipakai composite partition key *<user_id, folder_id>*. Kolom lain yang perlu dicatat: *email_id*. Tipenya TIMEUUID [17], dan merupakan clustering key untuk mengurutkan email secara kronologis.

![Skema emails_by_folder: user_id (UUID, K), folder_id (UUID, K), email_id (TIMEUUID, C↓), from, subject, preview, is_read (BOOLEAN).](/system-design/assets/24/fig-09.png)

*Tabel 2 Email per folder*

**Query 3: membuat/menghapus/mengambil email**

Karena keterbatasan ruang, hanya dijelaskan cara mengambil info rinci sebuah email. Dua tabel di Tabel 3 dirancang mendukung query ini. Query sederhananya:

```
SELECT * FROM emails_by_user WHERE email_id = 123;
```

Satu email bisa punya beberapa lampiran, dan ini bisa diambil dari kombinasi field *email_id* dan *filename*.

![Dua tabel: emails_by_user (user_id UUID K, email_id TIMEUUID C↓, from, to LIST<TEXT>, subject, body, attachments LIST<filename|size>) dan attachments (email_id TIMEUUID K, filename, url).](/system-design/assets/24/fig-10.webp)

*Tabel 3 Email per pengguna*

**Query 4: mengambil semua email yang dibaca atau belum dibaca**

Jika domain model kita untuk database relasional, query untuk mengambil semua email yang dibaca akan seperti ini:

```
SELECT * FROM emails_by_folder
WHERE user_id = <user_id> and folder_id = <folder_id> and is_read = true
ORDER BY email_id;
```

Query untuk email belum dibaca sangat mirip, cukup ganti 'is_read = true' menjadi 'is_read = false'.

Namun model data kita dirancang untuk NoSQL. Database NoSQL biasanya hanya mendukung query pada partition dan cluster key. Karena *is_read* di tabel *emails_by_folder* bukan keduanya, sebagian besar database NoSQL akan menolak query ini.

Salah satu cara mengatasinya adalah mengambil seluruh folder pengguna dan memfilter di aplikasi. Ini bisa bekerja untuk layanan email kecil, tetapi pada skala desain kita tidak bekerja baik.

Masalah ini umumnya diselesaikan dengan denormalisasi di NoSQL. Untuk mendukung query baca/belum dibaca, kita menormalisasi balik data *emails_by_folder* menjadi dua tabel seperti Tabel 4.

- read_emails: menyimpan semua email berstatus dibaca.

- unread_emails: menyimpan semua email berstatus belum dibaca.

Untuk menandai email yang BELUM DIBACA menjadi DIBACA, email dihapus dari *unread_emails* lalu dimasukkan ke read_emails.

Untuk mengambil semua email belum dibaca di folder tertentu, jalankan query seperti ini:

```
SELECT * FROM unread_emails
WHERE user_id = <user_id> and folder_id = <folder_id>
ORDER BY email_id;
```

![Dua tabel read_emails dan unread_emails dengan kolom sama: user_id (UUID, K), folder_id (UUID, K), email_id (TIMEUUID, C↓), from, subject, preview.](/system-design/assets/24/fig-11.png)

*Tabel 4 Email yang dibaca dan belum dibaca*

Denormalisasi seperti di atas adalah praktik umum. Ini membuat kode aplikasi lebih rumit dan sulit dipelihara, tetapi meningkatkan performa baca query tersebut pada skala besar.

**Poin bonus: conversation thread**

Thread adalah fitur yang didukung banyak klien email. Ia mengelompokkan balasan email dengan pesan aslinya [8]. Pengguna bisa mengambil semua email terkait satu percakapan. Secara tradisional, thread diimplementasikan dengan algoritma seperti JWZ [18]. Kita tidak membahas algoritmanya, hanya ide intinya. Header email umumnya berisi tiga field:

```
{
  "headers" {
     "Message-Id": "<7BA04B2A-430C-4D12-8B57-862103C34501@gmail.com>",
     "In-Reply-To": "<CAEWTXuPfN=LzECjDJtgY9Vu03kgFvJnJUSHTt6TW@gmail.com>",
     "References": ["<7BA04B2A-430C-4D12-8B57-862103C34501@gmail.com>"]
  }
}
```

| Message-Id | Nilai message ID. Dibuat klien saat mengirim pesan. |
|---|---|
| In-Reply-To | Message-Id induk tempat pesan ini membalas. |
| References | Daftar message ID terkait satu thread. |

Tabel 5 Header email

Dengan field ini, klien email bisa merekonstruksi percakapan email dari pesan-pesan, jika semua pesan dalam rantai balasan sudah dimuat lebih dulu.

#### Tradeoff konsistensi

Database terdistribusi yang mengandalkan replikasi untuk ketersediaan tinggi harus mengambil tradeoff fundamental antara konsistensi dan ketersediaan. Kebenaran sangat penting untuk sistem email, jadi secara desain kita ingin punya satu primary untuk tiap mailbox. Saat failover, mailbox tidak bisa diakses klien, jadi operasi sync/update-nya dijeda sampai failover selesai. Ini menukar ketersediaan demi konsistensi.

### Deliverability email

Menyiapkan mail server dan mulai mengirim email itu mudah. Bagian sulitnya: membuat email benar-benar sampai ke inbox pengguna. Jika email berakhir di folder spam, peluang besar penerima tidak membacanya. Spam email adalah masalah besar. Menurut riset Statista [19], lebih dari 50% semua email yang dikirim adalah spam. Jika kita menyiapkan mail server baru, kemungkinan besar email kita masuk folder spam karena server baru belum punya reputasi. Ada beberapa faktor untuk meningkatkan deliverability.

**IP khusus**. Disarankan memakai alamat IP khusus untuk mengirim email. Penyedia email lebih jarang menerima email dari alamat IP baru tanpa riwayat.

**Klasifikasikan email**. Kirim kategori email berbeda dari alamat IP berbeda. Misalnya hindari mengirim email marketing dan email penting dari server yang sama karena ISP bisa menandai semuanya sebagai promosi.

**Reputasi pengirim email.** Panaskan alamat IP server email baru secara perlahan untuk membangun reputasi baik, agar penyedia besar seperti Office365, Gmail, Yahoo Mail, dan sebagainya lebih jarang menaruh email di spam. Menurut Amazon Simple Email Service [20], butuh sekitar 2–6 minggu untuk memanaskan alamat IP baru.

**Blokir spammer dengan cepat**. Spammer harus diblokir cepat sebelum berdampak signifikan pada reputasi server.

**Pemrosesan feedback**. Sangat penting menyiapkan feedback loop dengan ISP agar complaint rate tetap rendah dan akun spam cepat diblokir. Jika email gagal terkirim atau pengguna mengeluh, salah satu dari hasil berikut terjadi:

- Hard bounce. Email ditolak ISP karena alamat penerima tidak valid.

- Soft bounce. Email gagal terkirim karena kondisi sementara, seperti ISP terlalu sibuk.

- Complaint. Penerima menekan tombol "report spam".

Gambar 8 menunjukkan proses mengumpulkan dan memproses bounce/complaint. Kita memakai queue terpisah untuk soft bounce, hard bounce, dan complaint agar bisa dikelola terpisah.

![Feedback loop: ISP → Feedback processing → tiga queue (Soft bounces, Hard bounces, Complaints).](/system-design/assets/24/fig-12.svg)

*Gambar 8 Menangani feedback loop*

**Autentikasi email.** Menurut laporan investigasi pelanggaran data 2018 dari Verizon, phishing dan pretexting mencakup 93% pelanggaran [21]. Teknik umum untuk memerangi phishing: Sender Policy Framework (SPF) [22], DomainKeys Identified Mail (DKIM) [23], dan Domain-based Message Authentication, Reporting and Conformance (DMARC) [24].

Gambar 9 menunjukkan contoh header pesan Gmail. Terlihat pengirim @info6.citi.com diautentikasi SPF, DKIM, dan DMARC.

![Header email Gmail: Message ID, Created at, From Citi Alerts <alerts@info6.citi.com> (XyzMailer), To @gmail.com, Subject "Your Citi® account statement is ready.", hasil autentikasi SPF/DKIM/DMARC PASS.](/system-design/assets/24/fig-13.webp)

*Gambar 9 Contoh header Gmail*

Tidak perlu menghafal semua istilah. Yang penting diingat: membuat email bekerja sesuai harapan itu sulit. Butuh bukan hanya pengetahuan domain, tetapi juga hubungan baik dengan ISP.

### Pencarian

Pencarian email dasar berarti mencari email yang berisi kata kunci di subjek atau isi. Fitur lebih canggih termasuk filter berdasarkan "From", "Subject", "Unread", atau atribut lain. Di satu sisi, setiap email dikirim, diterima, atau dihapus, kita perlu reindexing. Di sisi lain, query pencarian hanya dijalankan saat pengguna menekan tombol "search". Artinya fitur pencarian di sistem email jauh lebih banyak menulis daripada membaca. Dibanding Google search, pencarian email punya karakteristik cukup berbeda, seperti Tabel 6.

| | **Cakupan** | **Pengurutan** | **Akurasi** |
|---|---|---|---|
| Google search | Seluruh internet | Urut berdasarkan relevansi | Indexing umumnya butuh waktu, jadi sebagian item mungkin belum muncul segera |
| Email search | Mailbox pengguna sendiri | Urut berdasarkan atribut seperti waktu, ada lampiran, tanggal, belum dibaca, dsb. | Indexing harus near real-time dan hasil harus akurat |

Tabel 6 Google search vs email search

Untuk mendukung pencarian, kita bandingkan dua pendekatan: Elasticsearch dan pencarian native yang tertanam di datastore.

**Opsi 1: Elasticsearch**

Desain tingkat tinggi pencarian email dengan Elasticsearch ditunjukkan Gambar 10. Karena query terutama dilakukan di server email pengguna sendiri, dokumen dasarnya bisa dikelompokkan ke node yang sama dengan *user_id* sebagai partition key.

![Pencarian email: Search (sync) dan Send/Receive/Delete email (async) → Kafka → Kafka Consumers → RESTful API → Elasticsearch Cluster.](/system-design/assets/24/fig-14.svg)

*Gambar 10 Elasticsearch*

Saat pengguna menekan "search", pengguna menunggu sampai respons pencarian diterima. Request pencarian sinkron. Saat event seperti "send email", "receive email", atau "delete email" terpicu, tidak ada yang perlu dikembalikan ke klien terkait pencarian. Reindexing dibutuhkan dan bisa dilakukan dengan offline job. Kafka dipakai memisahkan layanan pemicu reindexing dari layanan yang benar-benar melakukan reindexing.

Per Juni 2021, Elasticsearch adalah database search engine paling populer [25] dan sangat mendukung full-text search email. Tantangan menambahkan Elasticsearch adalah menjaga primary email store tetap sinkron dengannya. Salah satu penyedia email terbesar di Tiongkok, Tencent QQ Email, memakai Elasticsearch [26].

**Opsi 2: Solusi pencarian kustom**

Penyedia email berskala besar biasanya mengembangkan search engine sendiri sesuai kebutuhan. Merancang email search engine sangat rumit dan di luar cakupan bab ini. Di sini hanya disinggung bottleneck disk I/O, tantangan utama search engine kustom.

Seperti di perhitungan back-of-the-envelope, ukuran metadata dan lampiran yang ditambahkan tiap hari berada di level petabyte (PB). Sementara itu, satu akun email mudah punya lebih dari setengah juta email. Bottleneck utama index server biasanya disk I/O.

Karena proses membangun index write-heavy, strategi bagus mungkin memakai Log-Structured Merge-Tree (LSM) [27] untuk menyusun data index di disk (Gambar 11). Jalur tulis dioptimalkan dengan hanya melakukan penulisan sekuensial. LSM tree adalah struktur data inti di balik database seperti BigTable, Cassandra, dan RocksDB. Saat email baru datang, ia lebih dulu ditambahkan ke level 0 in-memory cache; saat ukuran memori mencapai ambang, data digabung ke level berikutnya. Alasan lain memakai LSM adalah memisahkan data yang sering berubah dari yang tidak. Misalnya data email biasanya tidak berubah, tetapi info folder lebih sering berubah karena aturan filter berbeda. Dalam kasus itu, keduanya bisa dipisah ke level berbeda.

Jika tertarik membaca lebih lanjut tentang pencarian email, sangat disarankan melihat cara pencarian bekerja di Microsoft Exchange server [28].

![LSM tree: Level 0 (Memory) berisi banyak entri kecil; Level 1–4 (disk) dengan entri makin besar dan sedikit; panah waktu vertikal.](/system-design/assets/24/fig-15.png)

*Gambar 11 LSM tree*

Tiap pendekatan punya pro dan kontra:

| **Fitur** | **Elasticsearch** | **Search engine kustom** |
|---|---|---|
| Skalabilitas | Scalable sampai batas tertentu. | Lebih mudah diskalakan karena bisa dioptimalkan untuk kasus email. |
| Kompleksitas sistem | Perlu memelihara dua sistem: datastore dan Elasticsearch. | Satu sistem. |
| Konsistensi data | Dua salinan data: satu di metadata datastore, satu di Elasticsearch. Konsistensinya sulit dijaga. | Satu salinan data di metadata datastore. |
| Kemungkinan kehilangan data | Tidak. Index Elasticsearch bisa dibangun ulang dari primary storage jika gagal. | Tidak. |
| Usaha pengembangan | Mudah diintegrasikan. Untuk skala besar, mungkin perlu tim Elasticsearch khusus. | Usaha engineering signifikan untuk mengembangkan email search engine kustom. |

Tabel 7 Elasticsearch vs search engine kustom

Aturan praktis umum: untuk sistem email skala kecil, Elasticsearch pilihan bagus karena mudah diintegrasikan dan tidak butuh usaha engineering besar. Untuk skala lebih besar, Elasticsearch mungkin bekerja, tetapi mungkin butuh tim khusus mengembangkan dan memelihara infrastruktur pencarian. Untuk mendukung sistem email sebesar Gmail atau Outlook, mungkin lebih baik punya pencarian native yang tertanam di database daripada pendekatan index terpisah.

### Skalabilitas dan ketersediaan

Karena pola akses data tiap pengguna independen, sebagian besar komponen sistem diharapkan bisa diskalakan horizontal.

Untuk ketersediaan lebih baik, data direplikasi ke beberapa data center. Pengguna berkomunikasi dengan mail server yang secara fisik lebih dekat dalam topologi jaringan. Saat network partition, pengguna bisa mengakses pesan dari data center lain (Gambar 12).

![Dua arsitektur: atas, user US → server US Data Center → database US, direplikasi ke Europe; bawah, user US (X gagal) → Europe Data Center → database Europe.](/system-design/assets/24/fig-16.svg)

*Gambar 12 Setup multi-data center*

## Langkah 4 - Penutup

Di bab ini, kita menyajikan desain membangun email server berskala besar. Kita mulai dengan mengumpulkan kebutuhan dan melakukan perhitungan back-of-the-envelope untuk memahami skala. Pada desain tingkat tinggi, kita membahas cara mail server tradisional dirancang dan mengapa tidak memenuhi kasus penggunaan modern. Kita juga membahas API email dan desain tingkat tinggi untuk alur kirim dan terima. Terakhir, kita mendalami desain metadata database, deliverability email, pencarian, dan skalabilitas.

Jika ada waktu tambahan di akhir wawancara, berikut beberapa poin diskusi tambahan:

- Fault tolerance. Banyak bagian sistem bisa gagal; bahas cara menangani kegagalan node, masalah jaringan, event terlambat, dan sebagainya.

- Kepatuhan. Layanan email beroperasi di seluruh dunia dan ada regulasi hukum yang harus dipatuhi. Misalnya, personally identifiable information (PII) dari Eropa harus ditangani dan disimpan sesuai General Data Protection Regulation (GDPR) [29]. Lawful intercept adalah fitur tipikal lain di area ini [30].

- Keamanan. Keamanan email penting karena email berisi informasi sensitif. Gmail menyediakan fitur keamanan seperti perlindungan phishing, safe browsing, peringatan proaktif, keamanan akun, mode rahasia, dan enkripsi email [31].

- Optimasi. Kadang email yang sama dikirim ke beberapa penerima, dan lampiran yang sama disimpan beberapa kali di object store (S3) pada email grup. Salah satu optimasi: periksa keberadaan lampiran di storage sebelum melakukan operasi simpan yang mahal.

Selamat karena sudah sampai sejauh ini! Tepuk punggung sendiri. Kerja bagus!

## Ringkasan bab

![Mind map Email Servers: Langkah 1 kebutuhan fungsional (kirim/terima, ambil, filter, cari, anti-spam) dan non-fungsional (keandalan, ekstensibilitas, skalabilitas); Langkah 2 dasar email (POP, IMAP, SMTP, DNS/MX, MIME), mail server tradisional vs terdistribusi, desain tingkat tinggi alur kirim/terima; Langkah 3 metadata DB, deliverability, search (Elasticsearch atau kustom), skalabilitas; Langkah 4 penutup dan referensi.](/system-design/assets/24/fig-17.png)

## Bahan referensi

[1] Number of Active Gmail Users: [https://financesonline.com/number-of-active-gmail-users/](https://financesonline.com/number-of-active-gmail-users/)

[2] Outlook: [https://en.wikipedia.org/wiki/Outlook.com](https://en.wikipedia.org/wiki/Outlook.com)

[3] How Many Emails Are Sent Per Day in 2021?: [https://review42.com/resources/how-many-emails-are-sent-per-day/](https://review42.com/resources/how-many-emails-are-sent-per-day/)

[4] RFC 1939 - Post Office Protocol - Version 3: [http://www.faqs.org/rfcs/rfc1939.html](http://www.faqs.org/rfcs/rfc1939.html)

[5] ActiveSync: [https://en.wikipedia.org/wiki/ActiveSync](https://en.wikipedia.org/wiki/ActiveSync)

[6] Email attachment: [https://en.wikipedia.org/wiki/Email_attachment](https://en.wikipedia.org/wiki/Email_attachment)

[7] MIME: [https://en.wikipedia.org/wiki/MIME](https://en.wikipedia.org/wiki/MIME)

[8] Threading: [https://en.wikipedia.org/wiki/Conversation_threading](https://en.wikipedia.org/wiki/Conversation_threading)

[9] IMAP LIST Extension for Special-Use Mailboxes: [https://datatracker.ietf.org/doc/html/rfc6154](https://datatracker.ietf.org/doc/html/rfc6154)

[10] Apache James: [https://james.apache.org/](https://james.apache.org/)

[11] A JSON Meta Application Protocol (JMAP) Subprotocol for WebSocket: [https://datatracker.ietf.org/doc/rfc8887/](https://datatracker.ietf.org/doc/rfc8887/)

[12] Cassandra Limitations: [https://cwiki.apache.org/confluence/display/CASSANDRA2/CassandraLimitations](https://cwiki.apache.org/confluence/display/CASSANDRA2/CassandraLimitations)

[13] Inverted index: [https://en.wikipedia.org/wiki/Inverted_index](https://en.wikipedia.org/wiki/Inverted_index)

[14] Exponential backoff: [https://en.wikipedia.org/wiki/Exponential_backoff](https://en.wikipedia.org/wiki/Exponential_backoff)

[15] QQ Email System Optimization (in Chinese): [https://www.slideshare.net/areyouok/06-qq-5431919](https://www.slideshare.net/areyouok/06-qq-5431919)

[16] IOPS: [https://en.wikipedia.org/wiki/IOPS](https://en.wikipedia.org/wiki/IOPS)

[17] UUID and timeuuid types: [https://docs.datastax.com/en/cql-oss/3.3/cql/cql_reference/uuid_type_r.html](https://docs.datastax.com/en/cql-oss/3.3/cql/cql_reference/uuid_type_r.html)

[18] Message threading: [https://www.jwz.org/doc/threading.html](https://www.jwz.org/doc/threading.html)

[19] Global spam volume: [https://www.statista.com/statistics/420391/spam-email-traffic-share/](https://www.statista.com/statistics/420391/spam-email-traffic-share/)

[20] Warming up dedicated IP addresses: [https://docs.aws.amazon.com/ses/latest/dg/dedicated-ip-warming.html](https://docs.aws.amazon.com/ses/latest/dg/dedicated-ip-warming.html)

[21] 2018 Data Breach Investigations Report: [https://enterprise.verizon.com/resources/reports/DBIR_2018_Report.pdf](https://enterprise.verizon.com/resources/reports/DBIR_2018_Report.pdf)

[22] Sender Policy Framework: [https://en.wikipedia.org/wiki/Sender_Policy_Framework](https://en.wikipedia.org/wiki/Sender_Policy_Framework)

[23] DomainKeys Identified Mail: [https://en.wikipedia.org/wiki/DomainKeys_Identified_Mail](https://en.wikipedia.org/wiki/DomainKeys_Identified_Mail)

[24] Domain-based Message Authentication, Reporting & Conformance: [https://dmarc.org/](https://dmarc.org/)

[25] DB-Engines Ranking of Search Engines: [https://db-engines.com/en/ranking/search+engine](https://db-engines.com/en/ranking/search+engine)

[26] Refactoring practice: build full-text search of QQ mailbox based on Tencent Cloud Elasticsearch: [https://www.programmersought.com/article/24097547237/](https://www.programmersought.com/article/24097547237/)

[27] Log-structured merge-tree: [https://en.wikipedia.org/wiki/Log-structured_merge-tree](https://en.wikipedia.org/wiki/Log-structured_merge-tree)

[28] Microsoft Exchange Conference 2014 Search in Exchange: [https://www.youtube.com/watch?v=5EXGCSzzQak&t=2173s](https://www.youtube.com/watch?v=5EXGCSzzQak&t=2173s)

[29] General Data Protection Regulation: [https://en.wikipedia.org/wiki/General_Data_Protection_Regulation](https://en.wikipedia.org/wiki/General_Data_Protection_Regulation)

[30] Lawful interception: [https://en.wikipedia.org/wiki/Lawful_interception](https://en.wikipedia.org/wiki/Lawful_interception)

[31] Email safety: [https://safety.google/intl/en_us/gmail/](https://safety.google/intl/en_us/gmail/)
