# Real-time Gaming Leaderboard

Di bab ini, kita membahas tantangan merancang leaderboard untuk game mobile online.

Apa itu leaderboard? Leaderboard umum di gaming dan bidang lain untuk menunjukkan siapa yang memimpin turnamen atau kompetisi tertentu. Pengguna diberi poin saat menyelesaikan tugas atau tantangan, dan yang poinnya terbanyak berada di puncak leaderboard. Gambar 1 menunjukkan contoh leaderboard game mobile. Leaderboard menampilkan peringkat pesaing teratas dan juga posisi pengguna di dalamnya.

![Leaderboard empat tim dengan kolom Rank, Player, Points: Aquaboys 976, B team 956, Berlin's Angels 890, GrendelTeam 878; bintang di tiap baris berwarna merah muda makin pudar sesuai peringkat.](/system-design/assets/26/fig-01.svg)

*Gambar 1 Leaderboard*

## Langkah 1 - Pahami masalah dan tetapkan cakupan desain

Leaderboard bisa cukup lugas, tetapi ada banyak hal yang menambah kompleksitas. Kita perlu memperjelas kebutuhan.

**Kandidat:** Bagaimana skor dihitung untuk leaderboard?
**Pewawancara:** Pengguna mendapat satu poin saat memenangkan pertandingan. Kita pakai sistem poin sederhana: tiap pengguna punya skor. Setiap kali menang, satu poin ditambahkan ke total skornya.

**Kandidat:** Apakah semua pemain masuk leaderboard?
**Pewawancara:** Ya.

**Kandidat:** Apakah ada segmen waktu untuk leaderboard?
**Pewawancara:** Tiap bulan turnamen baru dimulai sehingga leaderboard baru dibuka.

**Kandidat:** Bisa saya anggap kita hanya peduli 10 pengguna teratas?
**Pewawancara:** Kami ingin menampilkan 10 pengguna teratas sekaligus posisi pengguna tertentu di leaderboard. Jika waktu cukup, kita bahas juga cara mengembalikan pengguna empat posisi di atas dan di bawah pengguna tertentu.

**Kandidat:** Berapa banyak pengguna dalam satu turnamen?
**Pewawancara:** Rata-rata 5 juta daily active user (DAU) dan 25 juta monthly active user (MAU).

**Kandidat:** Berapa pertandingan rata-rata selama turnamen?
**Pewawancara:** Tiap pemain rata-rata memainkan 10 pertandingan per hari.

**Kandidat:** Bagaimana menentukan peringkat jika dua pemain skornya sama?
**Pewawancara:** Peringkat mereka sama. Jika waktu cukup, kita bisa bahas cara memecah seri.

**Kandidat:** Apakah leaderboard harus real-time?
**Pewawancara:** Ya, hasil real-time, atau sedekat mungkin. Menyajikan riwayat hasil yang dibatch tidak bisa diterima.

Sekarang kebutuhan terkumpul, mari daftar kebutuhan fungsional:

- Menampilkan 10 pemain teratas di leaderboard.

- Menampilkan peringkat spesifik seorang pengguna.

- Menampilkan pemain empat posisi di atas dan di bawah pengguna yang dituju (bonus).

Selain kebutuhan fungsional, penting memahami kebutuhan non-fungsional.

**Kebutuhan non-fungsional**

- Pembaruan skor real-time.

- Pembaruan skor tercermin di leaderboard real-time.

- Kebutuhan skalabilitas, ketersediaan, dan keandalan umum.

### Estimasi back-of-the-envelope

Mari lihat perhitungan back-of-the-envelope untuk menentukan skala dan tantangan yang perlu ditangani.

Dengan 5 juta DAU, jika pemain terdistribusi merata dalam 24 jam, rata-rata ada 50 pengguna per detik (5.000.000 DAU / 10^5 detik = ~50). Namun, penggunaan kemungkinan tidak merata, dan ada puncak pada malam hari saat banyak orang di berbagai zona waktu punya waktu bermain. Untuk itu, anggap beban puncak 5 kali rata-rata, yaitu 250 pengguna per detik.

QPS pengguna yang mendapat poin: jika pengguna rata-rata memainkan 10 game per hari, QPS-nya 50 * 10 = ~500. Peak QPS 5 kali rata-rata: 500 * 5 = 2.500.

QPS mengambil 10 besar leaderboard: anggap pengguna membuka game sekali sehari dan leaderboard 10 besar dimuat hanya saat pertama membuka game, QPS-nya sekitar 50.

## Langkah 2 - Usulkan desain tingkat tinggi dan dapatkan persetujuan

Di bagian ini kita bahas desain API, arsitektur tingkat tinggi, dan model data.

### Desain API

Pada tingkat tinggi, kita butuh tiga API:

**POST /v1/scores**

Memperbarui posisi pengguna di leaderboard saat menang. Parameter request:

| **Field** | **Deskripsi** |
|---|---|
| user_id | Pengguna yang menang. |
| points | Jumlah poin yang didapat pengguna karena menang. |

Tabel 1

Response:

| **Nama** | **Deskripsi** |
|---|---|
| 200 OK | Skor pengguna berhasil diperbarui. |
| 400 Bad Request | Gagal memperbarui skor pengguna. |

Tabel 2

Ini harus API internal yang hanya bisa dipanggil game server. Klien tidak boleh langsung memperbarui skor leaderboard.

**GET /v1/scores**

Mengambil 10 pemain teratas dari leaderboard.

Contoh response:

```
{
  "data": [
    {
      "user_id": "user_id1",
      "user_name": "alice",
      "rank": 1,
      "score": 12543
    },
    {
      "user_id": "user_id2",
      "user_name": "bob",
      "rank": 2,
      "score": 11500
    }
  ],
  ...
  "total": 10
}
```

**GET /v1/scores/{:user_id}**

Mengambil peringkat pengguna tertentu.

| **Field** | **Deskripsi** |
|---|---|
| user_id | ID pengguna yang peringkatnya ingin diambil. |

Tabel 3

Contoh response:

```
{
    "user_info": {
        "user_id": "user5",
        "score": 1000,
        "rank": 6,
    }
}
```

### Arsitektur tingkat tinggi

Diagram desain tingkat tingginya ditunjukkan Gambar 2. Ada dua layanan dalam desain ini. Game service memungkinkan pengguna bermain, dan leaderboard service membuat serta menampilkan leaderboard.

![Arsitektur: User (ponsel) → (1) Win a game → Game service → (2) Update score → Leaderboard service → (3) Update score → Leaderboard Store; User → (4a) Get leaderboard / (4b) Get player_rank → Leaderboard service.](/system-design/assets/26/fig-02.svg)

*Gambar 2 Desain tingkat tinggi*

1. Saat pemain menang, klien mengirim request ke game service.

2. Game service memastikan kemenangan valid dan memanggil leaderboard service untuk memperbarui skor.

3. Leaderboard service memperbarui skor pengguna di leaderboard store.

4. Pemain memanggil leaderboard service langsung untuk mengambil data leaderboard, termasuk:

   a. leaderboard 10 teratas.

   b. peringkat pemain di leaderboard.

Sebelum memutuskan desain ini, kami mempertimbangkan beberapa alternatif dan menolaknya. Berguna menelusuri alur berpikir ini dan membandingkan opsi.

**Apakah klien seharusnya bicara langsung ke leaderboard service?**

![Dua opsi: Opsi saat ini (user menang → Game service → update score → Leaderboard service) vs Opsi alternatif (user langsung set score → Leaderboard service).](/system-design/assets/26/fig-03.svg)

*Gambar 3 Siapa yang menetapkan skor leaderboard*

Pada desain alternatif, skor ditetapkan klien. Opsi ini tidak aman karena rentan man-in-the-middle attack, di mana pemain bisa memasang proxy dan mengubah skor sesuka hati. Karena itu skor harus ditetapkan di sisi server.

Catatan: untuk game yang otoritatif di server seperti poker online, klien mungkin tidak perlu memanggil game server secara eksplisit untuk menetapkan skor. Game server menangani semua logika game, tahu kapan game selesai, dan bisa menetapkan skor tanpa intervensi klien.

**Apakah perlu message queue antara game service dan leaderboard service?**

Jawabannya sangat bergantung pada bagaimana skor game dipakai. Jika data dipakai di tempat lain atau mendukung beberapa fungsionalitas, masuk akal menaruhnya di Kafka seperti Gambar 4. Dengan begitu, data yang sama bisa dikonsumsi beberapa consumer: leaderboard service, analytics service, push notification service, dan sebagainya. Ini terutama untuk game turn-based atau multi-pemain di mana pemain lain perlu diberi tahu pembaruan skor. Karena ini bukan kebutuhan eksplisit dari percakapan dengan pewawancara, desain kita tidak memakai message queue.

![Game service → Kafka → Leaderboard service, Analytic service, Push Notification service.](/system-design/assets/26/fig-04.svg)

*Gambar 4 Skor game dipakai beberapa layanan*

### Model data

Salah satu komponen kunci sistem adalah leaderboard store. Kita bahas tiga solusi potensial: database relasional, Redis, dan NoSQL (solusi NoSQL dijelaskan di pendalaman desain).

#### Solusi database relasional

Mari mundur sejenak dan mulai dari solusi paling sederhana. Bagaimana jika skala tidak penting dan penggunanya hanya sedikit?

Kemungkinan besar kita memilih solusi leaderboard sederhana memakai relational database system (RDS). Tiap leaderboard bulanan bisa direpresentasikan tabel database berisi kolom user id dan score. Saat pengguna menang, beri 1 poin jika baru, atau naikkan skor 1 poin. Untuk menentukan peringkat pengguna, tabel diurutkan berdasarkan skor menurun. Detailnya di bawah.

Tabel DB leaderboard:

![Skema tabel leaderboard: user_id varchar, score int.](/system-design/assets/26/fig-05.webp)

*Gambar 5 Tabel leaderboard*

Di dunia nyata tabel leaderboard punya info tambahan seperti game_id, timestamp, dan sebagainya. Namun logika query dan update-nya tetap sama. Agar sederhana, anggap hanya data leaderboard bulan berjalan yang disimpan.

**Pengguna mendapat satu poin:**

![Leaderboard service → Insert or update DB → DB.](/system-design/assets/26/fig-06.svg)

*Gambar 6 Pengguna mendapat satu poin*

Anggap tiap pembaruan skor adalah kenaikan 1. Jika pengguna belum punya entri bulan ini, insert pertamanya:

```
INSERT INTO leaderboard (user_id, score) VALUES ('mary1934', 1);
```

Update skor pengguna:

```
UPDATE leaderboard set score=score + 1 where user_id='mary1934';
```

**Menemukan posisi pengguna di leaderboard:**

![Leaderboard service → Fetch from DB, sorted by rank → DB.](/system-design/assets/26/fig-07.svg)

*Gambar 7 Menemukan posisi pengguna di leaderboard*

Untuk mengambil peringkat pengguna, tabel diurutkan dan diberi peringkat berdasarkan skor:

```
SELECT (@rownum := @rownum + 1) AS rank, user_id, score
FROM leaderboard
ORDER BY score DESC;
```

Hasil query SQL seperti ini:

| **rank** | **user_id** | **score** |
|---|---|---|
| 1 | happy_tomato | 987 |
| 2 | mallow | 902 |
| 3 | smith | 870 |
| 4 | mary1934 | 850 |

Tabel 4 Hasil terurut berdasarkan skor

Solusi ini bekerja saat dataset kecil, tetapi query menjadi sangat lambat dengan jutaan baris. Alasannya:

Untuk menentukan peringkat pengguna, setiap pemain harus diurutkan ke posisi yang benar agar peringkat tepat diketahui. Ingat skor bisa duplikat, jadi peringkat bukan sekadar posisi pengguna di daftar.

Database SQL tidak berperforma baik saat harus memproses informasi besar yang terus berubah. Operasi rank atas jutaan baris bisa memakan puluhan detik, tidak bisa diterima untuk pendekatan real-time. Karena data terus berubah, cache juga bukan solusi.

Database relasional tidak dirancang menangani beban query baca tinggi yang dibutuhkan implementasi ini. RDS bisa dipakai sukses sebagai operasi batch, tetapi itu tidak selaras dengan kebutuhan posisi real-time pengguna di leaderboard.

Satu optimasi: tambahkan index dan batasi jumlah halaman yang dipindai dengan klausa LIMIT:

```
SELECT (@rownum := @rownum + 1) AS rank, user_id, score
FROM leaderboard
ORDER BY score DESC
LIMIT 10
```

Namun pendekatan ini tidak scalable. Pertama, menemukan peringkat pengguna tidak berperforma karena pada dasarnya butuh table scan. Kedua, tidak ada solusi lugas untuk menentukan peringkat pengguna yang bukan di puncak leaderboard.

#### Solusi Redis

Kita ingin solusi dengan performa yang bisa diprediksi bahkan untuk jutaan pengguna dan akses mudah ke operasi leaderboard umum, tanpa bergantung pada query DB rumit.

Redis menawarkan solusi potensial. Redis adalah in-memory data store yang mendukung pasangan key-value. Karena bekerja di memori, baca dan tulis cepat. Redis punya tipe data khusus bernama **sorted set** yang ideal untuk masalah desain leaderboard.

##### Apa itu sorted set?

Sorted set adalah tipe data mirip set. Tiap member sorted set terkait dengan skor. Member set harus unik, tetapi skor boleh berulang. Skor dipakai mengurutkan sorted set secara menaik.

Kasus leaderboard kita cocok sekali dengan sorted set. Secara internal, sorted set diimplementasikan dua struktur data: hash table dan skip list [1]. Hash table memetakan pengguna ke skor, skip list memetakan skor ke pengguna. Di sorted set, pengguna diurutkan berdasarkan skor. Cara mudah memahaminya: bayangkan tabel dengan kolom score dan member seperti Gambar 8, diurutkan menurun berdasarkan skor.

![Leaderboard Februari 2021 sebagai sorted set: leaderboard_feb_2021 → tabel skor/member (mis. 350 user10, ... user20).](/system-design/assets/26/fig-08.webp)

*Gambar 8 Leaderboard Februari direpresentasikan sorted set*

Di bab ini kita tidak masuk detail implementasi sorted set, tetapi membahas ide tingkat tingginya.

Skip list adalah struktur list yang memungkinkan pencarian cepat. Ia terdiri dari linked list terurut dasar dan index bertingkat. Contoh: pada Gambar 9, list dasar adalah singly-linked list terurut. Kompleksitas waktu operasi insert, remove, dan search adalah *O(n)*.

Bagaimana membuat operasi lebih cepat? Salah satu ide: mencapai tengah dengan cepat, seperti binary search. Untuk itu, tambahkan index level 1 yang melewati tiap dua node, lalu index level 2 yang melewati tiap dua node dari index level 1. Terus tambahkan level, masing-masing melewati tiap dua node level sebelumnya. Berhenti saat jarak antar node n/2 - 1, di mana n total node. Seperti Gambar 9, mencari angka 45 jauh lebih cepat dengan index bertingkat.

![Skip list: Base list 1,4,8,10,15,26,36,45,60,68; Level 1 index 1,8,15,36,60; Level 2 index 1,15,60.](/system-design/assets/26/fig-09.svg)

*Gambar 9 Skip list*

Saat dataset kecil, peningkatan kecepatan skip list tidak terlalu terlihat. Gambar 10 menunjukkan skip list dengan 5 level index. Pada linked list dasar, perlu melewati 62 node untuk mencapai node yang benar. Pada skip list, hanya 11 node [2].

![Skip list dengan lima level index; jalur pencarian menyusuri level atas lalu turun, ditandai node merah di ujung.](/system-design/assets/26/fig-10.svg)

*Gambar 10 Skip list dengan 5 level index*

Sorted set lebih berperforma daripada database relasional karena tiap elemen otomatis diposisikan pada urutan benar saat insert atau update, dan kompleksitas operasi add/find di sorted set bersifat logaritmik: *O(logn)*.

Sebaliknya, untuk menghitung peringkat pengguna tertentu di database relasional, kita perlu nested query:

```
SELECT *,(SELECT COUNT(*) FROM leaderboard lb2
WHERE lb2.score >= lb1.score) RANK
FROM leaderboard lb1
WHERE lb1.user_id = {:user_id};
```

##### Implementasi memakai Redis sorted set

Sekarang sorted set terbukti cepat, mari lihat operasi Redis yang dipakai membangun leaderboard [3] [4] [5] [6]:

- ZADD: menyisipkan pengguna ke set jika belum ada, atau memperbarui skornya. Eksekusi *O(log(n))*.

- ZINCRBY: menaikkan skor pengguna sebesar increment tertentu. Jika pengguna belum ada, skor dianggap mulai 0. Eksekusi *O(log(n))*.

- ZRANGE/ZREVRANGE: mengambil rentang pengguna terurut berdasarkan skor. Kita bisa menentukan urutan (range vs revrange), jumlah entri, dan posisi awal. Eksekusi *O(log(n)+m)*, di mana *m* jumlah entri yang diambil (biasanya kecil) dan *n* jumlah entri di sorted set.

- ZRANK/ZREVRANK: mengambil posisi pengguna dengan urutan menaik/menurun dalam waktu logaritmik.

**Alur kerja dengan sorted set**

1. Pengguna mendapat satu poin

![Leaderboard service → ZINCRBY → Redis.](/system-design/assets/26/fig-11.webp)

*Gambar 11 Pengguna mendapat satu poin*

Tiap bulan kita membuat sorted set leaderboard baru dan yang lama dipindah ke penyimpanan historis. Saat menang, pengguna mendapat 1 poin; jadi ZINCRBY dipanggil untuk menaikkan skor 1 di leaderboard bulan itu, atau menambahkan pengguna jika belum ada. Sintaks ZINCRBY:

```
ZINCRBY <key> <increment> <user>
```

Perintah berikut menambah satu poin ke pengguna 'mary1934' setelah menang:

```
ZINCRBY leaderboard_feb_2021 1 'mary1934'
```

2. Pengguna mengambil 10 besar leaderboard

![Leaderboard service → ZREVRANGE → Redis.](/system-design/assets/26/fig-12.webp)

*Gambar 12 Mengambil 10 besar leaderboard*

ZREVRANGE dipanggil untuk mendapat member menurun karena kita ingin skor tertinggi, dengan atribut 'WITHSCORES' agar total skor tiap pengguna juga dikembalikan. Perintah berikut mengambil 10 pemain teratas leaderboard Februari 2021:

```
ZREVRANGE leaderboard_feb_2021 0 9 WITHSCORES
```

Hasilnya berupa list seperti:

```
[(user2,score2),(user1,score1),(user5,score5)...]
```

3. Pengguna ingin mengambil posisinya di leaderboard

![Leaderboard service → ZREVRANK → Redis.](/system-design/assets/26/fig-13.webp)

*Gambar 13 Mengambil posisi pengguna di leaderboard*

Untuk mengambil posisi pengguna, ZREVRANK dipanggil. Sekali lagi versi rev karena peringkat dari skor tertinggi ke terendah.

```
ZREVRANK leaderboard_feb_2021 'mary1934'
```

4. Mengambil posisi relatif pengguna di leaderboard, seperti Gambar 14.

![Leaderboard pemain dengan Mallow007 disorot hijau muda.](/system-design/assets/26/fig-14.svg)

*Gambar 14 Mengambil 4 pemain di atas dan di bawah*

Meskipun bukan kebutuhan eksplisit, posisi relatif mudah diambil dengan ZREVRANGE ditambah jumlah hasil di atas dan di bawah pemain yang dituju. Misalnya, peringkat Mallow007 adalah 361 dan kita ingin 4 pemain di atas dan bawahnya:

```
ZREVRANGE leaderboard_feb_2021 357 365
```

##### Kebutuhan penyimpanan

Minimal kita perlu menyimpan user id dan skor. Kasus terburuk: semua 25 juta MAU menang setidaknya sekali dan punya entri di leaderboard bulan itu. Anggap id berupa string 24 karakter dan skor integer 16-bit (2 byte), maka tiap entri butuh 26 byte. Dengan kasus terburuk satu entri per MAU, kebutuhan penyimpanan leaderboard di cache Redis sekitar 26 byte * 25 juta = 650 juta byte atau ~650 MB. Bahkan jika penggunaan memori digandakan untuk overhead skip list dan hash sorted set, satu server Redis modern lebih dari cukup.

Faktor terkait lain: penggunaan CPU dan I/O. Peak QPS dari estimasi kita 2.500 update/detik, masih jauh di dalam amplop performa satu server Redis.

Satu kekhawatiran pada cache Redis adalah persistensi, karena node Redis bisa gagal. Untungnya Redis mendukung persistensi, tetapi me-restart instance Redis besar dari disk itu lambat. Biasanya Redis dikonfigurasi dengan read replica; saat instance utama gagal, replica dipromosikan dan replica baru dipasang.

Selain itu, kita perlu 2 tabel pendukung (user dan point) di database relasional seperti MySQL. Tabel user menyimpan user ID dan nama tampilan (di aplikasi nyata isinya jauh lebih banyak). Tabel point berisi user id, skor, dan timestamp saat menang. Ini bisa dimanfaatkan untuk fungsi game lain seperti riwayat bermain, dan untuk membuat ulang leaderboard Redis jika infrastruktur gagal.

Sebagai optimasi kecil, cache tambahan untuk detail pengguna masuk akal, terutama untuk 10 pemain teratas yang paling sering diambil. Namun jumlah datanya tidak besar.

## Langkah 3 - Pendalaman desain

Sekarang desain tingkat tinggi sudah dibahas, mari mendalami:

- Apakah memakai cloud provider

   - Mengelola layanan sendiri

   - Memanfaatkan penyedia cloud seperti Amazon Web Services (AWS)

- Penskalaan Redis

- Solusi alternatif: NoSQL

- Pertimbangan lain

#### Memakai cloud provider atau tidak

Tergantung infrastruktur yang ada, umumnya ada dua opsi deployment. Mari lihat.

##### Mengelola layanan sendiri

Pendekatan ini membuat sorted set leaderboard baru tiap bulan untuk menyimpan data periode itu. Sorted set menyimpan info member dan skor. Detail pengguna lain, seperti nama dan foto profil, disimpan di database MySQL. Saat mengambil leaderboard, selain data leaderboard, API server juga meng-query database untuk nama dan foto profil pengguna terkait. Jika jangka panjang ini terlalu tidak efisien, bisa dipakai user profile cache untuk 10 pemain teratas. Desainnya ditunjukkan Gambar 15.

![Layanan sendiri: User → load balancer → web servers → MySQL (user profiles, points); Redis (cache top 10 profiles); Redis (leaderboard sorted set).](/system-design/assets/26/fig-15.webp)

*Gambar 15 Mengelola layanan sendiri*

##### Membangun di cloud

Pendekatan kedua memanfaatkan infrastruktur cloud. Di bagian ini diasumsikan infrastruktur yang ada berbasis AWS dan wajar membangun leaderboard di cloud. Dua teknologi AWS utama dipakai: Amazon API Gateway dan AWS Lambda function [7]. Amazon API Gateway menyediakan cara mendefinisikan endpoint HTTP RESTful API dan menghubungkannya ke backend mana pun. Ia dipakai menghubungkan ke fungsi AWS Lambda. Pemetaan antara RESTful API dan fungsi Lambda ditunjukkan Tabel 5.

| **API** | **Lambda function** |
|---|---|
| GET /v1/scores | LeaderboardFetchTop10 |
| GET /v1/scores/{:user_id} | LeaderboardFetchPlayerRank |
| POST /v1/scores | LeaderboardUpdateScore |

Tabel 5 Fungsi Lambda

AWS Lambda adalah salah satu platform serverless paling populer. Ia memungkinkan kita menjalankan kode tanpa menyediakan atau mengelola server sendiri. Ia hanya berjalan saat dibutuhkan dan otomatis diskalakan sesuai traffic. Serverless adalah salah satu topik terpanas di cloud service dan didukung semua penyedia cloud besar, misalnya Google Cloud Functions [8] dan Microsoft Azure Functions [9].

Pada tingkat tinggi, game memanggil Amazon API Gateway, yang lalu memanggil fungsi Lambda yang tepat. Fungsi AWS Lambda dipakai memanggil perintah yang tepat pada storage layer (Redis dan MySQL), mengembalikan hasil ke API Gateway, lalu ke aplikasi.

Kita bisa memanfaatkan fungsi Lambda untuk menjalankan query yang dibutuhkan tanpa menyalakan instance server. AWS mendukung klien Redis yang bisa dipanggil dari fungsi Lambda. Ini juga memungkinkan auto-scaling sesuai pertumbuhan DAU. Diagram desain untuk pengguna yang mendapat poin dan mengambil leaderboard ditunjukkan di bawah:

**Kasus penggunaan 1: mendapat poin**

![Menang game → API Gateway → Lambda → ZINCRBY → Redis; insert point ke MySQL.](/system-design/assets/26/fig-16.png)

*Gambar 16 Mendapat poin*

**Kasus penggunaan 2: mengambil leaderboard**

![Get leaderboard → API Gateway → Lambda → ZREVRANGE ke Redis (data leaderboard) dan fetch user details ke MySQL.](/system-design/assets/26/fig-17.png)

*Gambar 17 Mengambil leaderboard*

Lambda hebat karena pendekatan serverless: infrastruktur menangani auto-scaling sesuai kebutuhan. Artinya kita tidak perlu mengelola scaling, setup environment, dan pemeliharaannya. Karena itu, kami merekomendasikan pendekatan serverless jika game dibangun dari nol.

#### Penskalaan Redis

Dengan 5 juta DAU, satu cache Redis cukup dari sisi penyimpanan maupun QPS. Namun bayangkan 500 juta DAU, 100 kali skala semula. Kasus terburuk ukuran leaderboard naik jadi 65 GB (650 MB * 100) dan QPS naik jadi 250.000 (2.500 * 100) query per detik. Ini membutuhkan solusi sharding.

##### Sharding data

Kita mempertimbangkan sharding dengan salah satu dari dua cara: partition tetap atau hash.

**Partition tetap**

Salah satu cara memahami fixed partition: lihat rentang poin keseluruhan di leaderboard. Katakan poin dalam sebulan berkisar 1 sampai 1000, dan data dibagi per rentang. Misalnya 10 shard, masing-masing rentang 100 skor (1–100, 101–200, ...) seperti Gambar 18.

![Fixed partition: sorted set [1,100], [101,200], [201,300], ..., [901,1000].](/system-design/assets/26/fig-18.svg)

*Gambar 18 Fixed partition*

Agar bekerja, distribusi skor harus merata. Jika tidak, rentang skor tiap shard perlu disesuaikan. Pada pendekatan ini, kita melakukan sharding sendiri di kode aplikasi.

Saat menyisipkan atau memperbarui skor, kita perlu tahu shard pengguna. Bisa dihitung dari skor saat ini di database MySQL. Lebih berperforma: buat cache sekunder untuk mapping user ID ke skor. Hati-hati saat pengguna menaikkan skor dan berpindah shard: pengguna harus dihapus dari shard lama dan dipindah ke shard baru.

Untuk mengambil 10 pemain teratas, ambil 10 teratas dari shard (sorted set) dengan skor tertinggi. Pada Gambar 18, shard terakhir [901, 1000] berisi 10 pemain teratas.

Untuk mengambil peringkat pengguna, hitung peringkat dalam shard-nya (local rank) plus total pemain dengan skor lebih tinggi di semua shard. Total pemain di satu shard bisa didapat dengan perintah "*info keyspace*" dalam *O(1)* [10].

##### Hash partition

Pendekatan kedua memakai Redis cluster, cocok jika skor sangat mengelompok. Redis cluster menyediakan cara otomatis sharding data di beberapa node Redis. Ia tidak memakai consistent hashing, melainkan bentuk sharding lain di mana tiap key bagian dari **hash slot**. Ada 16384 hash slot [11], dan hash slot sebuah key dihitung dengan *CRC16(*key*) % 16384* [12]. Ini memudahkan penambahan dan penghapusan node tanpa mendistribusikan ulang semua key. Pada Gambar 19, ada 3 node:

- Node pertama berisi hash slot [0, 5500].

- Node kedua berisi hash slot [5501, 11000].

- Node ketiga berisi hash slot [11001, 16383].

![Redis Cluster: Client → Proxy → tiga shard, masing-masing primary + dua replica; slot ranges 0-5500, 5501-11000, 11001-16383.](/system-design/assets/26/fig-19.webp)

*Gambar 19 Hash partition*

Update cukup mengubah skor pengguna di shard terkait (*CRC16(key)%16384*). Mengambil 10 pemain teratas lebih rumit: kumpulkan 10 teratas dari tiap shard dan biarkan aplikasi mengurutkannya. Contoh konkret ditunjukkan Gambar 20. Query bisa diparalelkan untuk mengurangi latensi.

![Scatter-gather: shard 0/1/2 masing-masing top 10 → digabung menjadi top 10 keseluruhan.](/system-design/assets/26/fig-20.webp)

*Gambar 20 Scatter-gather*

Pendekatan ini punya beberapa keterbatasan:

- Saat mengembalikan top K (K sangat besar), latensi tinggi karena banyak entri dikembalikan dari tiap shard dan harus diurutkan.

- Latensi tinggi jika banyak partition karena query menunggu partition paling lambat.

- Tidak ada solusi lugas untuk menentukan peringkat pengguna tertentu.

Karena itu, kami condong ke proposal pertama: fixed partition.

##### Menentukan ukuran node Redis

Ada beberapa hal yang dipertimbangkan saat menentukan ukuran node Redis [13]. Aplikasi write-heavy membutuhkan memori tersedia jauh lebih banyak, karena harus menampung semua penulisan untuk membuat snapshot saat terjadi kegagalan. Untuk aman, alokasikan dua kali lipat memori untuk aplikasi write-heavy.

Redis menyediakan alat Redis-benchmark untuk mengukur performa setup Redis dengan menyimulasikan banyak klien menjalankan banyak query dan mengembalikan jumlah request per detik untuk perangkat keras tersebut. Untuk detail Redis-benchmark, lihat [14].

#### Solusi alternatif: NoSQL

Alternatif lain adalah database NoSQL. NoSQL seperti apa yang dipakai? Idealnya yang punya sifat berikut:

- Dioptimalkan untuk penulisan.

- Mengurutkan item dalam partition yang sama berdasarkan skor secara efisien.

Database NoSQL seperti Amazon DynamoDB [15], Cassandra, atau MongoDB bisa cocok. Di bab ini DynamoDB dipakai sebagai contoh. DynamoDB adalah database NoSQL terkelola penuh dengan performa andal dan skalabilitas hebat. Untuk akses efisien berdasarkan atribut selain primary key, kita bisa memanfaatkan global secondary index [16] di DynamoDB. Global secondary index berisi sebagian atribut dari tabel induk, tetapi diorganisasi dengan primary key berbeda. Contohnya:

Diagram sistem terbaru ditunjukkan Gambar 21. Redis dan MySQL diganti DynamoDB.

![Solusi DynamoDB: Leaderboard service → ECS → Lambda → DynamoDB.](/system-design/assets/26/fig-21.webp)

*Gambar 21 Solusi DynamoDB*

Anggap kita merancang leaderboard game catur dan tabel awalnya seperti Gambar 22. Ini tampilan denormalisasi tabel leaderboard dan user, berisi semua yang dibutuhkan merender leaderboard.

![Tabel denormalisasi: Primary key user_id; Attributes score, email, profile_pic, leaderboard_name.](/system-design/assets/26/fig-22.webp)

*Gambar 22 Tampilan denormalisasi tabel leaderboard dan user*

Skema tabel ini bekerja, tetapi tidak scalable. Semakin banyak baris, seluruh tabel harus dipindai untuk menemukan skor tertinggi.

Untuk menghindari pemindaian linear, kita perlu index. Percobaan pertama: pakai "*game_name#{year-month}*" sebagai partition key dan skor sebagai sort key, seperti Gambar 23.

![Global Secondary Index: Partition key (PK) chess#2020-02, Sort key (score), user_id, email, profile_pic.](/system-design/assets/26/fig-23.webp)

*Gambar 23 Partition key dan sort key*

Ini bekerja, tetapi bermasalah pada beban tinggi. DynamoDB membagi data ke beberapa node memakai consistent hashing. Tiap item berada di node berdasarkan partition key-nya. Kita ingin data terdistribusi merata. Pada desain tabel Gambar 23, semua data bulan terbaru tersimpan di satu partition, sehingga partition itu menjadi hot partition. Bagaimana mengatasinya?

Data bisa dipecah menjadi *N* partition dan menambahkan nomor partition (user_id % number_of_partitions) ke partition key. Pola ini disebut write sharding. Write sharding menambah kompleksitas baca dan tulis, jadi tradeoff-nya harus dipertimbangkan cermat.

Pertanyaan kedua: berapa partition yang dibutuhkan? Bisa berdasarkan volume tulis atau DAU. Yang penting diingat adalah tradeoff antara beban partition dan kompleksitas baca. Karena data bulan yang sama tersebar merata di beberapa partition, beban satu partition jauh lebih ringan. Namun untuk membaca item satu bulan, semua partition harus di-query dan hasilnya digabung, menambah kompleksitas baca.

Partition key tampak seperti: "*game_name#{year-month}#p{partition_number}*". Gambar 24 menunjukkan skema tabel terbaru.

![GSI dengan partition key chess#YYYY-MM#pX, sort key score, attributes user_id, email, profile_pic.](/system-design/assets/26/fig-24.webp)

*Gambar 24 Partition key terbaru*

Global secondary index memakai "*game_name#{year-month}#p{partition_number}*" sebagai partition key dan skor sebagai sort key. Hasilnya *N* partition yang masing-masing terurut lokal. Jika ada 3 partition, untuk mengambil 10 besar leaderboard dipakai pendekatan "scatter-gather" seperti sebelumnya. Ambil 10 hasil teratas di tiap partition (bagian "scatter"), lalu aplikasi mengurutkan hasil dari semua partition (bagian "gather"). Contoh ditunjukkan Gambar 25.

![Scatter-gather DynamoDB: top 10 dari partition 0/1/2 (masing-masing dengan PK, score, user_id) → gather → Top 10 leaderboard (score, user_id).](/system-design/assets/26/fig-25.png)

*Gambar 25 Scatter-gather*

Bagaimana menentukan jumlah partition? Ini mungkin butuh benchmark cermat. Semakin banyak partition, beban tiap partition turun, tetapi kompleksitas naik karena harus scatter ke lebih banyak partition untuk membangun leaderboard akhir. Dengan benchmark, tradeoff-nya lebih jelas.

Namun, mirip solusi Redis sebelumnya, pendekatan ini tidak memberi solusi lugas untuk menentukan peringkat relatif pengguna. Tetapi persentil posisi pengguna bisa dihitung, dan itu mungkin cukup. Di dunia nyata, memberi tahu pemain mereka di top 10–20% mungkin lebih baik daripada menunjukkan peringkat persis seperti 1.200.001. Jadi jika skala cukup besar sehingga sharding dibutuhkan, kita bisa menganggap distribusi skor di semua shard kira-kira sama. Jika benar, cron job bisa menganalisis distribusi skor tiap shard dan meng-cache hasilnya.

Hasilnya tampak seperti:

```
10th percentile = score < 100
20th percentile = score < 500
...
90th percentile = score < 6500
```

Lalu peringkat relatif pengguna (misalnya persentil 90) bisa dikembalikan cepat.

## Langkah 4 - Penutup

Di bab ini, kita membuat solusi membangun leaderboard game real-time berskala jutaan DAU. Kita jelajahi solusi lugas dengan database MySQL dan menolaknya karena tidak scalable ke jutaan pengguna. Lalu kita merancang leaderboard memakai Redis sorted set. Kita juga membahas penskalaan ke 500 juta DAU dengan sharding di beberapa cache Redis. Solusi alternatif NoSQL juga diusulkan.

Jika ada waktu tambahan di akhir wawancara, beberapa topik lain bisa dibahas:

**Pengambilan lebih cepat dan pemecahan seri**

Redis Hash menyediakan map antara field string dan value. Hash bisa dipakai untuk 2 kasus:

1. Menyimpan map user id ke objek user yang ditampilkan di leaderboard. Ini mempercepat pengambilan dibanding harus ke database.

2. Saat dua pemain skornya sama, kita bisa memberi peringkat berdasarkan siapa yang lebih dulu mendapat skor itu. Saat menaikkan skor, kita bisa menyimpan map user id ke timestamp kemenangan terakhir. Jika seri, pengguna dengan timestamp lebih lama berperingkat lebih tinggi.

**Recovery kegagalan sistem**

Klaster Redis bisa mengalami kegagalan skala besar. Dengan desain di atas, kita bisa membuat skrip yang memanfaatkan fakta database MySQL mencatat entri dengan timestamp setiap kali pengguna menang. Iterasi semua entri tiap pengguna dan panggil ZINCRBY sekali per entri, per pengguna. Ini memungkinkan leaderboard dibuat ulang secara offline jika perlu, misalnya saat outage besar.

Selamat karena sudah sampai sejauh ini! Tepuk punggung sendiri. Kerja bagus!

## Ringkasan bab

![Mind map Gaming Leaderboard: Langkah 1 kebutuhan fungsional (top 10, peringkat pengguna, 4 posisi atas/bawah) dan non-fungsional (real-time, scalable), estimasi (5 juta DAU, 2,5k QPS update); Langkah 2 desain API (skor, leaderboard, peringkat pemain) dan desain tingkat tinggi dengan model data (relasional atau Redis); Langkah 3 deployment (cloud atau mandiri), penskalaan Redis (sharding fixed/hash), alternatif NoSQL (DynamoDB), pertimbangan lain; Langkah 4 penutup dan referensi.] (assets/26/fig-26.webp)

## Bahan referensi

[1] Redis Sorted Set source code: [https://github.com/redis/redis/blob/unstable/src/t_zset.c](https://github.com/redis/redis/blob/unstable/src/t_zset.c)

[2] Geekbang: [https://static001.geekbang.org/resource/image/46/a9/46d283cd82c987153b3fe0c76dfba8a9.jpg](https://static001.geekbang.org/resource/image/46/a9/46d283cd82c987153b3fe0c76dfba8a9.jpg)

[3] Building real-time Leaderboard with Redis: [https://medium.com/@sandeep4.verma/building-real-time-leaderboard-with-redis-82c98aa47b9f](https://medium.com/@sandeep4.verma/building-real-time-leaderboard-with-redis-82c98aa47b9f)

[4] Build a real-time gaming leaderboard with Amazon ElastiCache for Redis: [https://aws.amazon.com/blogs/database/building-a-real-time-gaming-leaderboard-with-amazon-elasticache-for-redis](https://aws.amazon.com/blogs/database/building-a-real-time-gaming-leaderboard-with-amazon-elasticache-for-redis)

[5] How we created a real-time Leaderboard for a million Users: [https://levelup.gitconnected.com/how-we-created-a-real-time-leaderboard-for-a-million-users-555aaa3ccf7b](https://levelup.gitconnected.com/how-we-created-a-real-time-leaderboard-for-a-million-users-555aaa3ccf7b)

[6] Leaderboards: [https://redislabs.com/solutions/use-cases/leaderboards](https://redislabs.com/solutions/use-cases/leaderboards)/

[7] Lambda: [https://aws.amazon.com/lambda/](https://aws.amazon.com/lambda/)

[8] Google Cloud Functions: [https://cloud.google.com/functions](https://cloud.google.com/functions)

[9] Azure Functions: [https://azure.microsoft.com/en-us/services/functions/](https://azure.microsoft.com/en-us/services/functions/)

[10] Info command: [https://redis.io/commands/INFO](https://redis.io/commands/INFO)

[11] Why redis cluster only have 16384 slots: [https://stackoverflow.com/questions/36203532/why-redis-cluster-only-have-16384-slots](https://stackoverflow.com/questions/36203532/why-redis-cluster-only-have-16384-slots)

[12] Cyclic redundancy check: [https://en.wikipedia.org/wiki/Cyclic_redundancy_check](https://en.wikipedia.org/wiki/Cyclic_redundancy_check)

[13] Choosing your node size: [https://docs.aws.amazon.com/AmazonElastiCache/latest/red-ug/nodes-select-size.html](https://docs.aws.amazon.com/AmazonElastiCache/latest/red-ug/nodes-select-size.html)

[14] How fast is Redis?: [https://redis.io/topics/benchmarks](https://redis.io/topics/benchmarks)

[15] Using Global Secondary Indexes in DynamoDB: [https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/GSI.html](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/GSI.html).

[16] Leaderboard & Write Sharding: [https://www.dynamodbguide.com/leaderboard-write-sharding/](https://www.dynamodbguide.com/leaderboard-write-sharding/)
