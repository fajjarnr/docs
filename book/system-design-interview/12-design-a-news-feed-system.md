# Merancang News Feed System

Di bab ini, Anda diminta merancang news feed system. Apa itu news feed? Menurut halaman bantuan Facebook, "News feed is the constantly updating list of stories in the middle of your home page. News Feed includes status updates, photos, videos, links, app activity, and likes from people, pages, and groups that you follow on Facebook" [1]. Ini pertanyaan wawancara yang populer. Pertanyaan serupa yang umum diajukan: rancang news feed Facebook, feed Instagram, timeline Twitter, dan sebagainya.

![Layar ponsel berisi news feed dengan tiga item berita tersusun vertikal, salah satunya berisi pemutar video.](/system-design/assets/12/fig-01.svg)

*Gambar 1*

## Langkah 1 - Pahami masalah dan tetapkan cakupan desain

Pertanyaan klarifikasi pertama adalah untuk memahami apa yang ada di pikiran pewawancara saat meminta Anda merancang news feed system. Paling tidak, Anda harus mengetahui fitur apa yang didukung. Berikut contoh interaksi kandidat dan pewawancara:

**Kandidat**: Ini aplikasi mobile? Atau web app? Atau keduanya?
**Pewawancara**: Keduanya.

**Kandidat**: Apa fitur pentingnya?
**Pewawancara**: Pengguna bisa memublikasikan post dan melihat post teman-temannya di halaman news feed.

**Kandidat**: News feed diurutkan berdasarkan kronologis terbalik atau urutan tertentu seperti skor topik? Misalnya, post dari teman dekat punya skor lebih tinggi.
**Pewawancara**: Agar sederhana, anggap feed diurutkan secara kronologis terbalik.

**Kandidat**: Berapa banyak teman yang bisa dimiliki satu pengguna?
**Pewawancara**: 5000

**Kandidat**: Berapa volume traffic-nya?
**Pewawancara**: 10 juta DAU

**Kandidat**: Feed bisa berisi gambar, video, atau hanya teks?
**Pewawancara**: Bisa berisi file media, termasuk gambar dan video.

Sekarang kebutuhan sudah terkumpul, kita fokus merancang sistemnya.

## Langkah 2 - Usulkan desain tingkat tinggi dan dapatkan persetujuan

Desainnya dibagi menjadi dua alur: feed publishing dan news feed building.

- Feed publishing: saat pengguna memublikasikan post, data terkait ditulis ke cache dan database. Post diisi ke news feed teman-temannya.

- News feed building: agar sederhana, anggap news feed dibangun dengan mengagregasi post teman dalam urutan kronologis terbalik.

### API news feed

API news feed adalah cara utama klien berkomunikasi dengan server. API ini berbasis HTTP yang memungkinkan klien melakukan aksi seperti memposting status, mengambil news feed, menambah teman, dan sebagainya. Kita bahas dua API terpenting: feed publishing API dan news feed retrieval API.

**Feed publishing API**

Untuk memublikasikan post, request HTTP POST dikirim ke server. API-nya seperti berikut:

POST /v1/me/feed

Params:

- content: konten adalah teks post.

- auth_token: dipakai mengautentikasi request API.

**News feed retrieval API**

API untuk mengambil news feed adalah:

GET /v1/me/feed

Params:

- auth_token: dipakai mengautentikasi request API.

### Feed publishing

Gambar 2 menunjukkan desain tingkat tinggi alur feed publishing.

```mermaid
flowchart LR
  U["User<br/>web / mobile"] --> DNS["DNS"] --> LB["Load balancer"] --> WS["Web servers"]
  WS --> PS["Post service"]
  PS --> PC[("Post cache")] --> PDB[("Post DB")]
  WS --> FS["Fanout service"] --> NFC[("News feed cache")]
  WS --> NS["Notification service"]
```

*Gambar 2*

- User: pengguna bisa melihat news feed di browser atau aplikasi mobile. Pengguna membuat post dengan konten "Hello" melalui API:

   /v1/me/feed?content=Hello&auth_token={auth_token}

- Load balancer: mendistribusikan traffic ke web server.

- Web server: meneruskan traffic ke berbagai layanan internal.

- Post service: menyimpan post secara persisten di database dan cache.

- Fanout service: mendorong konten baru ke news feed teman. Data news feed disimpan di cache agar pengambilannya cepat.

- Notification service: memberi tahu teman bahwa konten baru tersedia dan mengirim push notification.

### News feed building

Di bagian ini, kita bahas bagaimana news feed dibangun di balik layar. Gambar 3 menunjukkan desain tingkat tingginya:

```mermaid
flowchart LR
  U["User"] --> DNS["DNS"] --> LB["Load balancer"] --> WS["Web servers"] --> NFS["News feed service"] --> NFC[("News feed cache")]
```

*Gambar 3*

- User: pengguna mengirim request untuk mengambil news feed. Request-nya seperti ini: /v1/me/feed.

- Load balancer: load balancer mengarahkan traffic ke web server.

- Web server: web server merutekan request ke newsfeed service.

- Newsfeed service: layanan news feed mengambil news feed dari cache.

- Newsfeed cache: menyimpan ID news feed yang dibutuhkan untuk merender news feed.

## Langkah 3 - Pendalaman desain

Desain tingkat tinggi tadi membahas dua alur secara singkat: feed publishing dan news feed building. Di sini kita bahas lebih mendalam.

### Pendalaman feed publishing

Gambar 4 menguraikan desain rinci feed publishing. Sebagian besar komponen sudah dibahas di desain tingkat tinggi, dan kita fokus pada dua komponen: web server dan fanout service.

```mermaid
flowchart LR
  U["User"] --> DNS["DNS"] --> LB["Load balancer"] --> WS["Web servers<br/>auth + rate limiting"]
  WS --> PS["Post service"]
  PS --> PC[("Post cache")] --> PDB[("Post DB")]
  WS -- "1 friend IDs" --> FS["Fanout service"]
  FS -- "1" --> GDB[("Graph DB")]
  FS -- "2 friends info" --> UC[("User cache")] --> UDB[("User DB")]
  FS -- "3 friends list + post ID" --> MQ[["Message queue"]]
  MQ -- "4" --> FW["Fanout workers"]
  FW -- "5" --> NFC[("News feed cache")]
```

*Gambar 4*

#### Web server

Selain berkomunikasi dengan klien, web server menegakkan autentikasi dan rate limiting. Hanya pengguna yang masuk dengan *auth_token* valid yang boleh membuat post. Sistem membatasi jumlah post yang bisa dibuat pengguna dalam periode tertentu; ini vital untuk mencegah spam dan konten yang menyalahgunakan.

#### Fanout service

Fanout adalah proses mengantarkan post ke semua teman. Dua tipe model fanout adalah fanout on write (disebut juga push model) dan fanout on read (disebut juga pull model). Kedua model punya kelebihan dan kekurangan. Kita jelaskan alur kerjanya dan jelajahi pendekatan terbaik untuk sistem kita.

**Fanout on write.** Dengan pendekatan ini, news feed dihitung lebih dulu saat waktu tulis. Post baru langsung diantarkan ke cache teman setelah dipublikasikan.

Kelebihan:

- News feed dihasilkan real-time dan bisa segera didorong ke teman.

- Mengambil news feed cepat karena sudah dihitung saat waktu tulis.

Kekurangan:

- Jika pengguna punya banyak teman, mengambil daftar teman dan menghasilkan news feed untuk semuanya lambat dan memakan waktu. Ini disebut masalah hotkey.

- Untuk pengguna tidak aktif atau yang jarang login, menghitung news feed lebih dulu membuang resource komputasi.

**Fanout on read**. News feed dihasilkan saat waktu baca. Ini model on-demand. Post terbaru ditarik saat pengguna membuka beranda.

Kelebihan:

- Untuk pengguna tidak aktif atau jarang login, fanout on read bekerja lebih baik karena tidak membuang resource komputasi untuk mereka.

- Data tidak didorong ke teman sehingga tidak ada masalah hotkey.

Kekurangan:

- Mengambil news feed lambat karena news feed tidak dihitung lebih dulu.

Kita mengadopsi pendekatan hibrida untuk mendapat manfaat kedua pendekatan sekaligus menghindari jebakannya. Karena mengambil news feed dengan cepat itu penting, kita memakai push model untuk sebagian besar pengguna. Untuk selebriti atau pengguna yang punya banyak teman/follower, kita membiarkan follower menarik konten on-demand agar sistem tidak kelebihan beban. Consistent hashing adalah teknik berguna untuk meredakan masalah hotkey karena membantu mendistribusikan request/data lebih merata.

Mari kita periksa fanout service secara rinci seperti ditunjukkan Gambar 5.

```mermaid
flowchart LR
  FS["Fanout service"] -- "1 friend IDs" --> GDB[("Graph DB")]
  FS -- "2 friends data" --> UC[("User cache")] --> UDB[("User DB")]
  FS -- "3 messages" --> MQ[["Message queue"]]
  MQ -- "4" --> FW["Fanout workers"]
  FW -- "5" --> NFC[("News feed cache")]
```

*Gambar 5*

Fanout service bekerja sebagai berikut:

1. Ambil friend ID dari graph database. Graph database cocok untuk mengelola relasi teman dan rekomendasi teman. Pembaca yang ingin tahu lebih lanjut bisa merujuk bahan referensi [2].

2. Ambil info teman dari user cache. Sistem lalu menyaring teman berdasarkan pengaturan pengguna. Misalnya, jika Anda mem-mute seseorang, post-nya tidak muncul di news feed Anda meskipun kalian masih berteman. Alasan lain post tidak muncul: pengguna bisa membagikan informasi secara selektif ke teman tertentu atau menyembunyikannya dari orang lain.

3. Kirim daftar teman dan post ID baru ke message queue.

4. Fanout worker mengambil data dari message queue dan menyimpan data news feed di news feed cache. News feed cache bisa dianggap tabel pemetaan *<post_id, user_id>*. Setiap kali post baru dibuat, post ditambahkan ke tabel news feed seperti ditunjukkan Gambar 6. Konsumsi memori bisa sangat besar jika kita menyimpan seluruh objek user dan post di cache. Karena itu, hanya ID yang disimpan. Untuk menjaga ukuran memori tetap kecil, kita menetapkan batas yang bisa dikonfigurasi. Peluang pengguna menggulir ribuan post di news feed sangat kecil. Sebagian besar pengguna hanya tertarik pada konten terbaru, sehingga cache miss rate rendah.

5. Simpan *<post_id, user_id>* di news feed cache. Gambar 6 menunjukkan contoh tampilan news feed di cache.

| post_id | user_id |
|---|---|
| post_id | user_id |
| post_id | user_id |
| post_id | user_id |
| post_id | user_id |
| post_id | user_id |
| post_id | user_id |
| post_id | user_id |

Gambar 6

### Pendalaman news feed retrieval

Gambar 7 mengilustrasikan desain rinci news feed retrieval.

```mermaid
flowchart LR
  U["User"] --> DNS["DNS"] --> LB["Load balancer"] -- "1" --> WS["Web servers"] -- "2" --> NFS["News feed service"] -- "3" --> NFC[("News feed cache")]
  NFS -- "5" --> UC[("User cache")] --> UDB[("User DB")]
  NFS -- "5" --> PC[("Post cache")] --> PDB[("Post DB")]
  WS -- "6" --> CDN["CDN<br/>media"]
```

*Gambar 7*

Seperti ditunjukkan Gambar 7, konten media (gambar, video, dan sebagainya) disimpan di CDN agar pengambilannya cepat. Mari lihat bagaimana klien mengambil news feed.

1. Pengguna mengirim request untuk mengambil news feed. Request-nya seperti ini: */v1/me/feed*

2. Load balancer mendistribusikan ulang request ke web server.

3. Web server memanggil news feed service untuk mengambil news feed.

4. News feed service mendapat daftar post ID dari news feed cache.

5. News feed pengguna lebih dari sekadar daftar feed ID. Isinya ada username, foto profil, konten post, gambar post, dan sebagainya. Karena itu, news feed service mengambil objek user dan post lengkap dari cache (user cache dan post cache) untuk menyusun news feed yang fully hydrated.

6. News feed yang fully hydrated dikembalikan dalam format JSON ke klien untuk dirender.

### Arsitektur cache

Cache sangat penting untuk news feed system. Kita membagi cache tier menjadi 5 lapisan seperti ditunjukkan Gambar 8.

| Lapisan | Isi |
|---|---|
| News Feed | news feed |
| Content | hot cache, normal |
| Social Graph | follower, following |
| Action | liked, replied, others |
| Counters | like counter, reply counter, follower counter, following counter |

*Gambar 8*

- News Feed: menyimpan ID news feed.

- Content: menyimpan data setiap post. Konten populer disimpan di hot cache.

- Social Graph: menyimpan data relasi pengguna.

- Action: menyimpan info apakah pengguna menyukai post, membalas post, atau melakukan aksi lain pada post.

- Counters: menyimpan counter untuk like, reply, follower, following, dan sebagainya.

## Langkah 4 - Penutup

Di bab ini, kita merancang news feed system. Desain kita berisi dua alur: feed publishing dan news feed retrieval.

Seperti pertanyaan wawancara desain sistem lainnya, tidak ada cara sempurna merancang sistem. Setiap perusahaan punya kendala uniknya, dan Anda harus merancang sistem yang sesuai kendala tersebut. Memahami tradeoff desain dan pilihan teknologi itu penting. Jika masih ada beberapa menit, Anda bisa membahas masalah skalabilitas. Agar tidak berulang, hanya poin-poin tingkat tinggi yang didaftar di bawah.

Penskalaan database:

- Vertical scaling vs horizontal scaling

- SQL vs NoSQL

- Replikasi master-slave

- Read replica

- Model konsistensi

- Sharding database

Poin lain:

- Jaga web tier tetap stateless

- Cache data sebanyak mungkin

- Dukung beberapa data center

- Komponen yang loosely coupled dengan message queue

- Pantau metrik kunci. Misalnya, QPS pada jam sibuk dan latensi saat pengguna menyegarkan news feed mereka menarik untuk dipantau.

Selamat karena sudah sampai sejauh ini! Tepuk punggung sendiri. Kerja bagus!

## Bahan referensi

[1] How News Feed Works: [https://www.facebook.com/help/327131014036297/](https://www.facebook.com/help/327131014036297/)

[2] Friend of Friend recommendations Neo4j and SQL Sever: [http://geekswithblogs.net/brendonpage/archive/2015/10/26/friend-of-friend-recommendations-with-neo4j.aspx](http://geekswithblogs.net/brendonpage/archive/2015/10/26/friend-of-friend-recommendations-with-neo4j.aspx)
