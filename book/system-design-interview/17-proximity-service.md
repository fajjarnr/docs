# Proximity Service

Di bab ini, kita merancang proximity service. Proximity service dipakai menemukan tempat terdekat seperti restoran, hotel, bioskop, museum, dan sebagainya, dan merupakan komponen inti yang menjalankan fitur seperti menemukan restoran terbaik di sekitar Anda di Yelp atau menemukan k SPBU terdekat di Google Maps. Gambar 1 menunjukkan antarmuka yang bisa Anda pakai mencari restoran terdekat di Yelp [1]. Catatan: tile peta yang dipakai di bab ini berasal dari Stamen Design [2], dan datanya dari OpenStreetMap [3].

![Halaman hasil pencarian Yelp: kolom pencarian "tacos, cheap dinner, Max's" dengan lokasi "1355 Market St, San Francisco, CA"; navigasi Restaurants, Home Services, Auto Services, More; filter jarak (Bird's-eye View, Driving 5 mi, Biking 2 mi, Walking 1 mi, Within 4 blocks); tiga listing restoran (Manila Bowl, WingSlut, Matko) dengan foto, rating, tipe masakan, kisaran harga, area SoMa, jarak 0,01 mil, dan cuplikan ulasan.](/system-design/assets/17/fig-01.webp)

*Gambar 1 Pencarian tempat terdekat di Yelp (Sumber: [1])*

## Langkah 1 - Pahami masalah dan tetapkan cakupan desain

Yelp mendukung banyak fitur, dan tidak mungkin merancang semuanya dalam satu sesi wawancara. Karena itu penting mempersempit cakupan dengan mengajukan pertanyaan. Interaksi antara pewawancara dan kandidat bisa seperti ini:

**Kandidat**: Bisa pengguna menentukan radius pencarian? Jika bisnis di dalam radius tidak cukup, apakah sistem memperluas pencarian?
**Pewawancara**: Pertanyaan bagus. Anggap kita hanya peduli bisnis di dalam radius tertentu. Jika waktunya cukup, kita bisa membahas cara memperluas pencarian jika bisnis di dalam radius tidak cukup.

**Kandidat**: Berapa radius maksimum yang diizinkan? Bisa saya anggap 20 km (12,5 mil)?
**Pewawancara**: Asumsi yang wajar.

**Kandidat**: Bisa pengguna mengubah radius pencarian di UI?
**Pewawancara**: Ya, ada opsi berikut: 0,5 km (0,31 mil), 1 km (0,62 mil), 2 km (1,24 mil), 5 km (3,1 mil), dan 20 km (12,42 mil).

**Kandidat**: Bagaimana info bisnis ditambahkan, dihapus, atau diperbarui? Apakah operasi ini perlu tercermin real-time?
**Pewawancara**: Pemilik bisnis bisa menambah, menghapus, atau memperbarui bisnis. Anggap ada kesepakatan bisnis di awal bahwa bisnis yang baru ditambah/diperbarui berlaku keesokan harinya.

**Kandidat**: Pengguna mungkin bergerak saat memakai aplikasi/situs, jadi hasil pencarian bisa sedikit berbeda setelah beberapa waktu. Apakah halaman perlu di-refresh agar hasil tetap terbaru?
**Pewawancara**: Anggap kecepatan gerak pengguna lambat dan kita tidak perlu terus me-refresh halaman.

### Kebutuhan fungsional

Berdasarkan percakapan tadi, kita fokus pada 3 fitur utama:

- Mengembalikan semua bisnis berdasarkan lokasi pengguna (pasangan latitude dan longitude) dan radius.

- Pemilik bisnis bisa menambah, menghapus, atau memperbarui bisnis, tetapi informasi ini tidak perlu tercermin real-time.

- Pelanggan bisa melihat informasi rinci tentang sebuah bisnis.

### Kebutuhan non-fungsional

Dari kebutuhan bisnis, kita bisa menyimpulkan daftar kebutuhan non-fungsional. Anda juga sebaiknya memeriksanya dengan pewawancara.

- Latensi rendah. Pengguna harus bisa melihat bisnis terdekat dengan cepat.

- Privasi data. Info lokasi adalah data sensitif. Saat merancang location-based service (LBS), kita harus selalu mempertimbangkan privasi pengguna. Kita perlu mematuhi hukum privasi data seperti General Data Protection Regulation (GDPR) [4], California Consumer Privacy Act (CCPA) [5], dan sebagainya.

- Ketersediaan dan skalabilitas tinggi. Sistem harus mampu menangani lonjakan traffic pada jam sibuk di area padat penduduk.

### Estimasi back-of-the-envelope

Mari lihat beberapa perhitungan back-of-the-envelope untuk menentukan skala dan tantangan potensial yang harus ditangani solusi kita. Anggap kita punya 100 juta daily active user dan 200 juta bisnis.

**Menghitung QPS**

Detik dalam sehari = 24 * 60 * 60 = 86.400. Kita bisa membulatkannya ke 10^5 agar perhitungan lebih mudah. **10^5 dipakai sepanjang buku ini** untuk mewakili jumlah detik dalam sehari. Anggap pengguna melakukan 5 query pencarian per hari. QPS pencarian = 100 juta * 5 / 10^5 = 5.000.

## Langkah 2 - Usulkan desain tingkat tinggi dan dapatkan persetujuan

Di bagian ini, kita membahas:

- Desain API

- Desain tingkat tinggi

- Algoritma untuk menemukan bisnis terdekat

- Model data

### Desain API

Kita memakai konvensi RESTful API untuk merancang versi sederhana API-nya.

**GET /v1/search/nearby**

Endpoint ini mengembalikan bisnis berdasarkan kriteria pencarian tertentu. Di aplikasi nyata, hasil pencarian biasanya dipaginasi. Pagination [6] bukan fokus bab ini, tetapi layak disebut dalam wawancara.

Request parameters:

| Field | Deskripsi | Tipe |
|---|---|---|
| latitude | Latitude lokasi tertentu | decimal |
| longitude | Longitude lokasi tertentu | decimal |
| radius | Opsional. Default 5000 meter (sekitar 3 mil) | int |

Tabel 1 Request parameters

Response body:

```
{
  "total": 10,
  "businesses":[{business object}]
}
```

Objek business berisi semua yang dibutuhkan untuk merender halaman hasil pencarian, tetapi kita mungkin masih butuh atribut tambahan seperti gambar, ulasan, rating bintang, dan sebagainya untuk merender halaman detail bisnis. Karena itu, saat pengguna mengklik halaman detail bisnis, biasanya perlu panggilan endpoint baru untuk mengambil informasi rinci sebuah bisnis.

**API untuk bisnis**

API yang berkaitan dengan objek business ditunjukkan tabel berikut.

| API | Detail |
|---|---|
| GET /v1/businesses/{:id} | Mengembalikan informasi rinci sebuah bisnis |
| POST /v1/businesses | Menambah bisnis |
| PUT /v1/businesses/{:id} | Memperbarui detail bisnis |
| DELETE /v1/businesses/{:id} | Menghapus bisnis |

Tabel 2 API untuk bisnis

Jika Anda tertarik dengan API dunia nyata untuk pencarian tempat/bisnis, dua contohnya adalah Google Places API [7] dan Yelp Reservation API [8].

### Model data

Di bagian ini, kita membahas rasio baca/tulis dan desain skema. Skalabilitas database dibahas di pendalaman desain.

#### Rasio baca/tulis

Volume baca tinggi karena dua fitur berikut sangat sering dipakai:

- Mencari bisnis terdekat.

- Melihat informasi rinci sebuah bisnis.

Sebaliknya, volume tulis rendah karena menambah, menghapus, dan mengedit info bisnis adalah operasi yang jarang.

Untuk sistem read-heavy, database relasional seperti MySQL bisa jadi pilihan tepat. Mari periksa desain skemanya lebih dekat.

#### Skema data

Tabel database yang penting adalah tabel business dan tabel geospatial (geo) index.

**Tabel business**

Tabel business berisi informasi rinci tentang sebuah bisnis. Ditunjukkan Tabel 3, dengan primary key *business_id*.

![Skema tabel business: kolom business_id (PK), address, city, state, country, latitude, longitude.](/system-design/assets/17/fig-02.webp)

*Tabel 3 Tabel business*

**Tabel geo index**

Tabel geo index dipakai untuk memproses operasi spasial secara efisien. Karena tabel ini membutuhkan pemahaman tentang geohash, kita membahasnya di bagian "Scale the database" pada pendalaman desain.

### Desain tingkat tinggi

Diagram desain tingkat tingginya ditunjukkan Gambar 2. Sistem terdiri dari dua bagian: location-based service (LBS) dan layanan terkait bisnis. Mari periksa tiap komponen sistem.

![Arsitektur layanan bisnis: user → load balancer → Location Based Service (/search/nearby) atau Business Service (/businesses/{id}). LBS membaca dari tiga node Replica; Business Service menulis ke Primary (pink) dan membaca dari replica; Primary mereplikasi data ke replica.](/system-design/assets/17/fig-03.svg)

*Gambar 2 Desain tingkat tinggi*

**Load balancer**

Load balancer otomatis mendistribusikan traffic masuk di antara beberapa layanan. Biasanya perusahaan menyediakan satu titik masuk DNS dan secara internal merutekan panggilan API ke layanan yang sesuai berdasarkan path URL.

**Location-based service (LBS)**

LBS adalah bagian inti sistem yang menemukan bisnis terdekat untuk radius dan lokasi tertentu. LBS punya karakteristik berikut:

- Layanan read-heavy tanpa request tulis.

- QPS tinggi, terutama pada jam sibuk di area padat.

- Layanan ini stateless sehingga mudah diskalakan secara horizontal.

**Business service**

Business service terutama menangani dua tipe request:

- Pemilik bisnis membuat, memperbarui, atau menghapus bisnis. Request ini terutama operasi tulis, dan QPS-nya tidak tinggi.

- Pelanggan melihat informasi rinci sebuah bisnis. QPS tinggi pada jam sibuk.

**Database cluster**

Database cluster bisa memakai setup primary-secondary. Pada setup ini, database primary menangani semua operasi tulis, dan beberapa replica dipakai untuk operasi baca. Data disimpan dulu ke primary, lalu direplikasi ke replica. Karena keterlambatan replikasi, bisa ada selisih antara data yang dibaca LBS dan data yang ditulis ke primary. Inkonsistensi ini biasanya bukan masalah karena informasi bisnis tidak perlu diperbarui real-time.

**Skalabilitas business service dan LBS**

Business service dan LBS sama-sama layanan stateless, jadi mudah menambah server otomatis untuk mengakomodasi traffic puncak (misalnya saat jam makan) dan menghapus server pada jam sepi (misalnya saat tidur). Jika sistem berjalan di cloud, kita bisa menyiapkan region dan availability zone berbeda untuk lebih meningkatkan ketersediaan [9]. Kita bahas lebih lanjut di pendalaman desain.

### Algoritma untuk mengambil bisnis terdekat

Di dunia nyata, perusahaan mungkin memakai database geospasial yang sudah ada seperti Geohash di Redis [10] atau Postgres dengan ekstensi PostGIS [11]. Anda tidak diharapkan mengetahui internal database geospasial itu dalam wawancara. Lebih baik menunjukkan kemampuan pemecahan masalah dan pengetahuan teknis Anda dengan menjelaskan cara kerja geospatial index daripada sekadar menyebut nama database.

Langkah berikutnya adalah menjelajahi berbagai opsi untuk mengambil bisnis terdekat. Kita daftar beberapa opsi, bahas alur berpikirnya, dan pertimbangkan tradeoff-nya.

#### Opsi 1: Pencarian dua dimensi

Cara paling intuitif tetapi naif untuk mendapat bisnis terdekat adalah menggambar lingkaran dengan radius yang telah ditentukan dan menemukan semua bisnis di dalam lingkaran seperti ditunjukkan Gambar 3.

![Bagian peta kota berpusat di titik "me" dengan lingkaran putus-putus sebagai radius; terlihat ikon kedai kopi dan dua restoran di dalamnya.](/system-design/assets/17/fig-04.webp)

*Gambar 3 Pencarian dua dimensi*

Proses ini bisa diterjemahkan ke query pseudo SQL berikut:

```
SELECT business_id, latitude, longitude,
FROM business
WHERE (latitude BETWEEN {:my_lat} - radius AND {:my_lat} + radius) AND
      (longitude BETWEEN {:my_long} - radius AND {:my_long} + radius)
```

Query ini tidak efisien karena kita perlu memindai seluruh tabel. Bagaimana jika kita membangun index pada kolom longitude dan latitude? Apakah ini meningkatkan efisiensi? Jawabannya tidak banyak. Masalahnya, kita punya data dua dimensi dan dataset yang dikembalikan dari tiap dimensi bisa tetap sangat besar. Misalnya, seperti ditunjukkan Gambar 4, kita bisa dengan cepat mengambil dataset 1 dan dataset 2 berkat index pada kolom longitude dan latitude. Namun, untuk mengambil bisnis di dalam radius, kita perlu melakukan operasi intersect pada kedua dataset itu. Ini tidak efisien karena tiap dataset berisi banyak data.

![Peta dunia dengan dua dataset beririsan: pita horizontal biru muda (dataset 1) dan pita vertikal hijau laut (dataset 2).](/system-design/assets/17/fig-05.webp)

*Gambar 4 Intersect dua dataset*

Masalah pendekatan sebelumnya adalah index database hanya bisa meningkatkan kecepatan pencarian pada satu dimensi. Jadi pertanyaan lanjutannya: bisakah kita memetakan data dua dimensi ke satu dimensi? Jawabannya bisa.

Sebelum masuk ke jawabannya, mari lihat berbagai tipe metode indexing. Secara garis besar, ada dua tipe pendekatan geospatial indexing seperti ditunjukkan Gambar 5. Yang disorot adalah algoritma yang kita bahas rinci karena umum dipakai di industri.

- Hash: even grid, geohash, cartesian tiers [12], dan sebagainya.

- Tree: quadtree, Google S2, RTree [13], dan sebagainya.

![Pohon indeks: Index → Hash (Even Grid, Geohash, Cartesian Tiers) dan Tree (Quadtree, Google S2, RTree).](/system-design/assets/17/fig-06.svg)

*Gambar 5 Berbagai tipe geospatial index*

Meskipun implementasi di balik pendekatan itu berbeda, ide tingkat tingginya sama, yaitu **membagi peta menjadi area lebih kecil dan membangun index untuk pencarian cepat**. Di antara semuanya, geohash, quadtree, dan Google S2 paling banyak dipakai di aplikasi nyata. Mari bahas satu per satu.

| Pengingat |
|---|
| Dalam wawancara nyata, Anda biasanya tidak perlu menjelaskan detail implementasi opsi indexing. Namun, penting punya pemahaman dasar tentang kebutuhan geospatial indexing, cara kerjanya pada tingkat tinggi, dan keterbatasannya. |

#### Opsi 2: Grid yang dibagi merata

Salah satu pendekatan sederhana adalah membagi dunia menjadi grid kecil secara merata (Gambar 6). Dengan cara ini, satu grid bisa berisi beberapa bisnis, dan setiap bisnis di peta termasuk ke satu grid.

![Peta dunia dengan sistem koordinat geografis WGS84, garis lintang -75..75 derajat dan bujur -150..150 derajat, dengan grid putus-putus.](/system-design/assets/17/fig-07.webp)

*Gambar 6 Peta dunia (sumber: [14])*

Pendekatan ini bekerja sampai titik tertentu, tetapi punya satu masalah besar: distribusi bisnis tidak merata. Bisa ada banyak bisnis di pusat kota New York, sementara grid lain di gurun atau lautan tidak punya bisnis sama sekali. Dengan membagi dunia menjadi grid merata, kita menghasilkan distribusi data yang sangat tidak merata. Idealnya, kita memakai grid lebih rinci untuk area padat dan grid besar untuk area jarang. Tantangan potensial lain adalah menemukan grid tetangga dari grid tetap.
#### Opsi 3: Geohash

Geohash lebih baik daripada opsi grid yang dibagi merata. Geohash bekerja dengan mereduksi data longitude dan latitude dua dimensi menjadi string huruf dan angka satu dimensi. Algoritma geohash bekerja dengan membagi dunia secara rekursif menjadi grid yang makin kecil pada setiap bit tambahan. Mari bahas cara kerja geohash pada tingkat tinggi.

Pertama, bagi planet menjadi empat kuadran sepanjang meridian utama dan ekuator.

![Peta dunia dibagi empat kuadran: 01 (kiri atas), 11 (kanan atas), 00 (kiri bawah), 10 (kanan bawah).](/system-design/assets/17/fig-08.webp)

*Gambar 7 Geohash*

- Rentang latitude [-90, 0] diwakili 0

- Rentang latitude [0, 90] diwakili 1

- Rentang longitude [-180, 0] diwakili 0

- Rentang longitude [0, 180] diwakili 1

Kedua, bagi setiap grid menjadi empat grid lebih kecil. Setiap grid bisa diwakili dengan bergantian antara bit longitude dan bit latitude.

![Pembagian grid bertingkat: level atas menunjukkan kode 2 bit (01, 11, 00, 10), level bawah membagi tiap kuadran menjadi 16 bagian dengan kode 4 bit.](/system-design/assets/17/fig-09.webp)

*Gambar 8 Membagi grid*

Ulangi pembagian ini sampai ukuran grid sesuai presisi yang diinginkan. Geohash biasanya memakai representasi base32 [15]. Mari lihat dua contoh.

- Geohash kantor pusat Google (panjang = 6):

   ```
1001 10110 01001 10000 11011 11010 (base32 biner) → 9q9hvu (base32)
```

- Geohash kantor pusat Facebook (panjang = 6):

   ```
1001 10110 01001 10001 10000 10111 (base32 biner) → 9q9jhr (base32)
```

Geohash punya 12 presisi (disebut juga level) seperti ditunjukkan Tabel 4. Faktor presisi menentukan ukuran grid. Kita hanya tertarik pada geohash dengan panjang 4 sampai 6. Alasannya, jika lebih dari 6, ukuran grid terlalu kecil, sedangkan jika kurang dari 4, ukuran grid terlalu besar (lihat Tabel 4).

| Panjang geohash | Lebar x tinggi grid |
|---|---|
| 1 | 5.009,4 km x 4.992,6 km (ukuran planet) |
| 2 | 1.252,3 km x 624,1 km |
| 3 | 156,5 km x 156 km |
| **4** | **39,1 km x 19,5 km** |
| **5** | **4,9 km x 4,9 km** |
| **6** | **1,2 km x 609,4 m** |
| 7 | 152,9 m x 152,4 m |
| 8 | 38,2 m x 19 m |
| 9 | 4,8 m x 4,8 m |
| 10 | 1,2 m x 59,5 cm |
| 11 | 14,9 cm x 14,9 cm |
| 12 | 3,7 cm x 1,9 cm |

Tabel 4 Pemetaan panjang geohash ke ukuran grid (sumber: [16])

Bagaimana memilih presisi yang tepat? Kita ingin menemukan panjang geohash minimal yang menutupi seluruh lingkaran radius yang ditentukan pengguna. Hubungan antara radius dan panjang geohash ditunjukkan tabel berikut.

| Radius (kilometer) | Panjang geohash |
|---|---|
| 0,5 km (0,31 mil) | 6 |
| 1 km (0,62 mil) | 5 |
| 2 km (1,24 mil) | 5 |
| 5 km (3,1 mil) | 4 |
| 20 km (12,42 mil) | 4 |

Tabel 5 Pemetaan radius ke geohash

Pendekatan ini bekerja baik sebagian besar waktu, tetapi ada beberapa edge case dalam penanganan batas geohash yang perlu kita diskusikan dengan pewawancara.

**Masalah batas**

Geohashing menjamin bahwa semakin panjang prefix bersama antara dua geohash, semakin dekat keduanya. Seperti ditunjukkan Gambar 9, semua grid punya prefix bersama: 9q8zn.

![Grid 3x3 di atas peta jalan dengan label 9q8zn2, 9q8zn3, 9q8zn6, 9q8znb, 9q8zn8, 9q8zn9, 9q8znc, 9q8znd, 9q8znf.](/system-design/assets/17/fig-10.webp)

*Gambar 9 Prefix bersama*

**Masalah batas 1**

Namun, kebalikannya tidak berlaku: dua lokasi bisa sangat dekat tetapi tidak punya prefix bersama sama sekali. Ini karena dua lokasi berdekatan di sisi berlawanan ekuator atau meridian utama termasuk ke "belahan" dunia yang berbeda. Misalnya, di Prancis, La Roche-Chalais (geohash: u000) hanya 30 km dari Pomerol (geohash: ezzz), tetapi geohash keduanya tidak punya prefix bersama sama sekali [17].

![Peta Prancis dengan dua lokasi: A La Roche-Chalais (geohash u000) dan B Pomerol (geohash ezzz), berjarak 30 km, tetapi tidak berbagi prefix geohash.](/system-design/assets/17/fig-11.webp)

*Gambar 10 Tidak ada prefix bersama*

Karena masalah batas ini, query SQL prefix sederhana berikut akan gagal mengambil semua bisnis terdekat.

```
SELECT * FROM geohash_index WHERE geohash LIKE `9q8zn%`
```

**Masalah batas 2**

Masalah batas lain: dua posisi bisa punya prefix bersama yang panjang, tetapi termasuk geohash berbeda seperti ditunjukkan Gambar 11.

![Grid peta dengan area hijau; dua lingkaran, satu coklat tua dan satu hijau, berada di grid yang berdekatan tetapi berbeda.](/system-design/assets/17/fig-12.webp)

*Gambar 11 Masalah batas*

Solusi umumnya adalah mengambil semua bisnis bukan hanya dari grid saat ini, tetapi juga dari grid tetangganya. Geohash tetangga bisa dihitung dalam waktu konstan; detailnya ada di [17].

**Bisnis tidak cukup**

Sekarang kita jawab pertanyaan bonus. Apa yang harus dilakukan jika bisnis yang dikembalikan dari grid saat ini dan semua tetangganya tidak cukup?

Opsi 1: hanya kembalikan bisnis di dalam radius. Opsi ini mudah diimplementasikan, tetapi kekurangannya jelas. Hasil yang dikembalikan tidak cukup memenuhi kebutuhan pengguna.

Opsi 2: perbesar radius pencarian. Kita bisa menghapus digit terakhir geohash dan memakai geohash baru untuk mengambil bisnis terdekat. Jika bisnis masih tidak cukup, kita terus memperluas cakupan dengan menghapus digit lain. Dengan cara ini, ukuran grid bertahap diperbesar sampai hasilnya melebihi jumlah hasil yang diinginkan. Gambar 12 menunjukkan diagram konseptual proses pencarian yang diperluas.

![Tiga grid identik: area hijau kecil di tengah grid pertama, membesar di grid kedua, dan lebih besar lagi di grid ketiga, dengan panah "increase search area" di antaranya.](/system-design/assets/17/fig-13.webp)

*Gambar 12 Memperluas proses pencarian*

#### Opsi 4: Quadtree

Solusi populer lainnya adalah quadtree. Quadtree [18] adalah struktur data yang umum dipakai mempartisi ruang dua dimensi dengan membagi rekursif menjadi empat kuadran (grid) sampai isi grid memenuhi kriteria tertentu. Misalnya, kriterianya adalah terus membagi sampai jumlah bisnis di grid tidak lebih dari 100. Angka ini sembarang; jumlah sebenarnya bisa ditentukan kebutuhan bisnis. Dengan quadtree, kita membangun struktur pohon in-memory untuk menjawab query. Perlu dicatat **quadtree adalah struktur data in-memory dan bukan solusi database**. Ia berjalan di tiap LBS server, dan struktur datanya dibangun saat server menyala.

Gambar berikut memvisualisasikan proses konseptual membagi dunia menjadi quadtree. Anggap dunia berisi 200 juta bisnis.

![Alur pembagian: kotak 200m dipecah menjadi empat bagian NW 40m, NE 30m, SW 70m, SE 60m, lalu tiap bagian dipecah lagi.](/system-design/assets/17/fig-14.webp)

*Gambar 13 Quadtree*

Gambar 14 menjelaskan proses pembangunan quadtree lebih rinci. Node akar mewakili seluruh peta dunia. Node akar dipecah rekursif menjadi 4 kuadran sampai tidak ada node yang tersisa dengan lebih dari 100 bisnis.

![Struktur pohon quadtree: akar 200m bercabang ke 40m, 30m, 70m, 60m (nw, ne, sw, se); tiap node terus dibagi; lingkaran = node internal, kotak = leaf node (50, 90, 60, 140, 60, 80).](/system-design/assets/17/fig-15.svg)

*Gambar 14 Membangun quadtree*

Pseudocode untuk membangun quadtree ditunjukkan di bawah:

```
public void buildQuadtree(TreeNode node) {
    if (countNumberOfBusinessesInCurrentGrid(node) > 100) {
        node.subdivide();
        for (TreeNode child : node.getChildren()) {
            buildQuadtree(child);
        }
    }
}
```

Untuk menjawab pertanyaan ini, kita perlu tahu data apa yang disimpan.

**Data pada leaf node**

| Nama | Ukuran |
|---|---|
| Koordinat kiri atas dan kanan bawah untuk mengidentifikasi grid | 32 byte (8 byte * 4) |
| Daftar business ID di grid | 8 byte per ID * 100 (jumlah maksimum bisnis yang diizinkan dalam satu grid) |
| Total | 832 byte |

Tabel 6 Leaf node

**Data pada internal node**

| Nama | Ukuran |
|---|---|
| Koordinat kiri atas dan kanan bawah untuk mengidentifikasi grid | 32 byte (8 byte * 4) |
| Pointer ke 4 anak | 32 byte (8 byte * 4) |
| Total | 64 byte |

Tabel 7 Internal node

Meskipun proses pembangunan pohon bergantung pada jumlah bisnis dalam grid, jumlah itu tidak perlu disimpan di node quadtree karena bisa disimpulkan dari record di database.

Sekarang kita tahu struktur data tiap node, mari lihat penggunaan memorinya.

- Tiap grid bisa menyimpan maksimum 100 bisnis

- Jumlah leaf node = ~200 juta / 100 = ~2 juta

- Jumlah internal node = 2 juta * 1/3 = ~0,67 juta. Jika Anda tidak tahu mengapa jumlah internal node sepertiga leaf node, baca bahan referensi [19].

- Total kebutuhan memori = 2 juta * 832 byte + 0,67 juta * 64 byte = ~1,71 GB. Bahkan setelah menambahkan overhead untuk membangun pohon, kebutuhan memori cukup kecil.

Dalam wawancara nyata, kita tidak perlu perhitungan sedetail ini. Poin utamanya, index quadtree tidak memakan banyak memori dan mudah muat di satu server. Apakah itu berarti kita hanya memakai satu server untuk menyimpan index quadtree? Jawabannya tidak. Tergantung volume baca, satu server quadtree mungkin tidak punya cukup CPU atau bandwidth jaringan untuk melayani semua request baca. Jika demikian, beban baca perlu disebar ke beberapa server quadtree.

**Berapa lama membangun seluruh quadtree?**

Setiap leaf node berisi sekitar 100 business ID. Kompleksitas waktu membangun pohon adalah *(N/100) lg(N/100)*, di mana *N* adalah total jumlah bisnis. Membangun seluruh quadtree dengan 200 juta bisnis mungkin butuh beberapa menit.

**Bagaimana mengambil bisnis terdekat dengan quadtree?**

1. Bangun quadtree di memori.

2. Setelah quadtree terbangun, mulai pencarian dari akar dan telusuri pohon sampai menemukan leaf node tempat titik pencarian berada. Jika leaf node itu berisi 100 bisnis, kembalikan node tersebut. Jika tidak, tambahkan bisnis dari tetangganya sampai cukup bisnis dikembalikan.

**Pertimbangan operasional untuk quadtree**

Seperti disebutkan, membangun quadtree dengan 200 juta bisnis saat server menyala bisa memakan beberapa menit. Penting mempertimbangkan dampak operasional dari waktu start-up yang lama ini. Selama quadtree dibangun, server tidak bisa melayani traffic. Karena itu, kita harus meluncurkan rilis server baru secara bertahap ke sebagian kecil server. Ini menghindari mematikan sebagian besar klaster server sekaligus dan menyebabkan brownout layanan. Blue/green deployment [20] juga bisa dipakai, tetapi seluruh klaster server baru yang mengambil 200 juta bisnis sekaligus dari layanan database bisa membebani sistem. Ini bisa dilakukan, tetapi mungkin mempersulit desain dan sebaiknya Anda sebutkan dalam wawancara.

Pertimbangan operasional lain adalah cara memperbarui quadtree saat bisnis ditambah dan dihapus seiring waktu. Pendekatan termudah adalah membangun ulang quadtree secara bertahap, sebagian kecil server sekaligus, di seluruh klaster. Tetapi ini berarti sebagian server akan mengembalikan data basi untuk waktu singkat. Namun, ini umumnya kompromi yang bisa diterima berdasarkan kebutuhan. Ini bisa dikurangi lebih lanjut dengan kesepakatan bisnis bahwa bisnis yang baru ditambah/diperbarui hanya berlaku keesokan harinya. Artinya kita bisa memperbarui cache memakai job malam. Satu masalah potensial pendekatan ini: banyak sekali key yang di-invalidate pada waktu bersamaan, membebani server cache.

Memperbarui quadtree secara langsung saat bisnis ditambah dan dihapus juga mungkin. Ini tentu mempersulit desain, terutama jika struktur data quadtree diakses beberapa thread. Ini membutuhkan mekanisme locking yang bisa sangat mempersulit implementasi quadtree.

**Contoh quadtree di dunia nyata**

Yext memberikan gambar (Gambar 15) yang menunjukkan quadtree yang dibangun di sekitar Denver. Kita ingin grid lebih kecil dan rinci untuk area padat dan grid lebih besar untuk area jarang.

![Peta area Denver dengan grid persegi panjang hijau besar yang tidak seragam; area padat punya sel lebih kecil.](/system-design/assets/17/fig-16.webp)

*Gambar 15 Contoh quadtree di dunia nyata*

#### Opsi 5: Google S2

Google S2 geometry library [22] adalah pemain besar lain di bidang ini. Mirip quadtree, ini solusi in-memory. Ia memetakan bola ke index 1D berdasarkan kurva Hilbert (space-filling curve) [23]. Kurva Hilbert punya sifat sangat penting: dua titik yang berdekatan pada kurva Hilbert juga berdekatan di ruang 1D (Gambar 16). Pencarian di ruang 1D jauh lebih efisien daripada 2D. Pembaca yang tertarik bisa mencoba tool online [24] untuk kurva Hilbert.

![Kurva Hilbert dengan pola jalur berbentuk L berulang, menutupi keseluruhan grid persegi.](/system-design/assets/17/fig-17.webp)

*Gambar 16 Kurva Hilbert (sumber: [24])*

S2 adalah library yang rumit, dan Anda tidak diharapkan menjelaskan internalnya dalam wawancara. Tetapi karena banyak dipakai perusahaan seperti Google dan Tinder, kita bahas keunggulannya secara singkat.

- S2 bagus untuk geofencing karena bisa menutupi area sembarang dengan level berbeda (Gambar 17). Menurut Wikipedia, "A geofence is a virtual perimeter for a real-world geographic area. A geo-fence could be dynamically generated—as in a radius around a point location, or a geo-fence can be a predefined set of boundaries (such as school zones or neighborhood boundaries)" [25].

![Peta jalan dengan poligon teal tidak beraturan "Geofence" yang menutupi beberapa blok kota.](/system-design/assets/17/fig-18.webp)

*Gambar 17 Geofence*

Geofencing memungkinkan kita mendefinisikan perimeter yang mengelilingi area menarik dan mengirim notifikasi ke pengguna yang keluar dari area. Ini memberi fungsionalitas lebih kaya daripada hanya mengembalikan bisnis terdekat.

- Keunggulan lain S2 adalah algoritma Region Cover-nya [26]. Alih-alih level (presisi) tetap seperti geohash, kita bisa menentukan min level, max level, dan max cells di S2. Hasil yang dikembalikan S2 lebih rinci karena ukuran sel fleksibel. Jika ingin tahu lebih banyak, lihat tool S2 [26].

#### Rekomendasi

Untuk menemukan bisnis terdekat secara efisien, kita membahas beberapa opsi: geohash, quadtree, dan S2. Seperti terlihat di Tabel 8, perusahaan atau teknologi berbeda memilih opsi berbeda.

| Geo Index | Perusahaan |
|---|---|
| Geohash | Bing map [27], Redis [10], MongoDB [28], Lyft [29] |
| Quadtree | Yext [21] |
| Geohash dan Quadtree | Elasticsearch [30] |
| S2 | Google Maps, Tinder [31] |

Tabel 8 Berbagai tipe geo index

Dalam wawancara, kami menyarankan memilih **geohash atau quadtree** karena S2 lebih rumit dijelaskan dengan jelas dalam wawancara.

#### Geohash vs quadtree

Sebelum menutup bagian ini, mari bandingkan geohash dan quadtree secara singkat.

**Geohash**

- Mudah dipakai dan diimplementasikan. Tidak perlu membangun pohon.

- Mendukung pengembalian bisnis dalam radius tertentu.

- Saat presisi (level) geohash tetap, ukuran grid juga tetap. Ia tidak bisa menyesuaikan ukuran grid secara dinamis berdasarkan kepadatan penduduk. Logika lebih kompleks dibutuhkan untuk mendukung ini.

- Memperbarui index mudah. Misalnya, untuk menghapus bisnis dari index, kita cukup menghapusnya dari baris yang sesuai dengan *geohash* dan *business_id* yang sama. Lihat Gambar 18 untuk contoh konkret.

![Tabel dua kolom geohash (9q8zn, tiga baris) dan business_id (3, 8, 4); baris kedua disorot merah.](/system-design/assets/17/fig-19.webp)

*Gambar 18 Menghapus bisnis*

**Quadtree**

- Sedikit lebih sulit diimplementasikan karena perlu membangun pohon.

- Mendukung pengambilan k bisnis terdekat. Terkadang kita hanya ingin mengembalikan k bisnis terdekat dan tidak peduli apakah bisnis berada dalam radius tertentu. Misalnya, saat bepergian dan bensin mobil menipis, Anda hanya ingin menemukan k SPBU terdekat. SPBU itu mungkin tidak dekat, tetapi aplikasi perlu mengembalikan k hasil terdekat. Untuk tipe query ini, quadtree cocok karena proses pembagiannya didasarkan pada jumlah k dan bisa otomatis menyesuaikan rentang query sampai k hasil dikembalikan.

- Bisa menyesuaikan ukuran grid secara dinamis berdasarkan kepadatan penduduk (lihat contoh Denver di Gambar 15).

- Memperbarui index lebih rumit daripada geohash. Quadtree adalah struktur pohon. Jika bisnis dihapus, kita perlu menelusuri dari akar ke leaf node untuk menghapusnya. Misalnya, untuk menghapus bisnis dengan ID = 2, kita harus berjalan dari akar sampai ke leaf node, seperti ditunjukkan Gambar 19. Memperbarui index membutuhkan *O(logn)*, tetapi implementasinya rumit jika struktur data diakses program multi-thread karena diperlukan locking. Rebalancing pohon juga bisa rumit. Rebalancing diperlukan misalnya ketika leaf node tidak punya ruang untuk tambahan baru. Perbaikan yang mungkin adalah mengalokasikan rentang berlebih.

![Struktur quadtree saat menghapus business_id=2: jalur dari akar 200m sampai leaf node yang memuat 2 disorot.](/system-design/assets/17/fig-20.svg)

*Gambar 19 Memperbarui quadtree*
## Langkah 3 - Pendalaman desain

Sampai di sini Anda seharusnya sudah punya gambaran yang jelas tentang sistem secara keseluruhan. Sekarang mari masuk lebih dalam ke beberapa area:

- Skalabilitas database

- Caching

- Region dan availability zone

- Memfilter hasil berdasarkan waktu atau tipe bisnis

- Diagram arsitektur final

### Skalabilitas database

Kita bahas cara menskalakan dua tabel terpenting: tabel business dan tabel geospatial index.

#### Tabel business

Data tabel business mungkin tidak muat seluruhnya di satu server, jadi kandidat bagus untuk sharding. Pendekatan termudah adalah sharding semuanya berdasarkan business ID. Skema sharding ini memastikan beban terdistribusi merata di semua shard, dan secara operasional mudah dipelihara.

#### Tabel geospatial index

Geohash dan quadtree sama-sama banyak dipakai. Karena geohash sederhana, kita memakainya sebagai contoh. Ada dua cara menyusun tabelnya.

Opsi 1: untuk tiap key geohash, ada array JSON business ID dalam satu baris. Artinya semua business ID dalam satu geohash disimpan di satu baris.

![Tabel geospatial_index: kolom geohash, list_of_business_ids.](/system-design/assets/17/fig-21.webp)

*Tabel 9 list_of_business_ids berupa array JSON*

Opsi 2: jika ada beberapa bisnis di geohash yang sama, ada beberapa baris, satu untuk tiap bisnis. Artinya business ID berbeda dalam satu geohash disimpan di baris berbeda.

![Tabel geospatial_index: kolom geohash, business_id.](/system-design/assets/17/fig-22.webp)

*Tabel 10 business_id berupa ID tunggal*

Berikut contoh baris untuk opsi 2.

| geohash | business_id |
|---|---|
| 32feac | 343 |
| 32feac | 347 |
| f3lcad | 112 |
| f3lcad | 113 |

Tabel 11 Contoh baris tabel geospatial index

**Rekomendasi**: kami merekomendasikan opsi 2 karena alasan berikut.

Untuk opsi 1, memperbarui bisnis berarti mengambil array *business_ids* dan memindai seluruh array untuk menemukan bisnis yang diperbarui. Saat menyisipkan bisnis baru, kita harus memindai seluruh array untuk memastikan tidak ada duplikat. Kita juga perlu mengunci baris untuk mencegah pembaruan bersamaan. Banyak edge case yang harus ditangani.

Untuk opsi 2, jika kita punya dua kolom dengan composite key (*geohash, business_id*), menambah dan menghapus bisnis sangat sederhana. Tidak perlu mengunci apa pun.

**Skalabilitas geospatial index**

Kesalahan umum tentang skalabilitas geospatial index adalah langsung melompat ke skema sharding tanpa mempertimbangkan ukuran data sebenarnya. Dalam kasus kita, dataset lengkap tabel geospatial index tidak besar (index quadtree hanya memakan 1,71 G memori dan kebutuhan penyimpanan index geohash serupa). Seluruh geospatial index mudah muat di working set server database modern. Namun, tergantung volume baca, satu server database mungkin tidak punya cukup CPU atau bandwidth jaringan untuk menangani semua request baca. Jika demikian, beban baca perlu disebar di beberapa server database.

Ada dua pendekatan umum untuk menyebar beban server database relasional. Kita bisa menambah read replica, atau melakukan sharding database.

Banyak engineer suka membahas sharding dalam wawancara. Namun, itu mungkin tidak cocok untuk tabel geohash karena sharding itu rumit. Misalnya, logika sharding harus ditambahkan ke lapisan aplikasi. Terkadang sharding adalah satu-satunya opsi. Namun dalam kasus ini, semuanya muat di working set satu server database, jadi tidak ada alasan teknis kuat untuk melakukan sharding data di beberapa server.

Pendekatan lebih baik dalam kasus ini adalah rangkaian read replica untuk membantu beban baca. Metode ini jauh lebih mudah dikembangkan dan dipelihara. Karena itu, menskalakan tabel geospatial index melalui replica direkomendasikan.

### Caching

Sebelum memperkenalkan lapisan cache, kita harus bertanya dulu: apakah kita benar-benar perlu cache?

Tidak serta-merta jelas bahwa caching memberi keuntungan nyata:

- Beban kerjanya read-heavy, dan dataset relatif kecil. Data bisa muat di working set server database modern mana pun. Karena itu, query tidak terikat I/O dan seharusnya berjalan hampir secepat cache in-memory.

- Jika performa baca menjadi bottleneck, kita bisa menambah read replica database untuk meningkatkan throughput baca.

Hati-hati saat membahas caching dengan pewawancara, karena butuh benchmark dan analisis biaya yang cermat. Jika ternyata caching sesuai kebutuhan bisnis, Anda bisa melanjutkan diskusi tentang strategi caching.

#### Cache key

Pilihan cache key paling lugas adalah koordinat lokasi pengguna (latitude dan longitude). Namun, pilihan ini punya beberapa masalah:

- Koordinat lokasi dari ponsel tidak akurat karena hanya estimasi terbaik [32]. Bahkan jika Anda tidak bergerak, hasilnya mungkin sedikit berbeda setiap kali mengambil koordinat di ponsel.

- Pengguna bisa berpindah dari satu lokasi ke lokasi lain, menyebabkan koordinat berubah sedikit. Untuk sebagian besar aplikasi, perubahan ini tidak bermakna.

Karena itu, koordinat lokasi bukan cache key yang baik. Idealnya, perubahan kecil lokasi tetap memetakan ke cache key yang sama. Solusi geohash/quadtree yang dibahas tadi menangani masalah ini dengan baik karena semua bisnis dalam satu grid dipetakan ke geohash yang sama.

#### Tipe data yang di-cache

Seperti ditunjukkan Tabel 12, ada dua tipe data yang bisa di-cache untuk meningkatkan performa keseluruhan sistem:

| Key | Value |
|---|---|
| geohash | Daftar business ID di grid |
| business_id | Objek business |

Tabel 12 Pasangan key-value di cache

**Daftar business ID di grid**

Karena data bisnis relatif stabil, kita menghitung lebih dulu daftar business ID untuk geohash tertentu dan menyimpannya di key-value store seperti Redis. Mari lihat contoh konkret mengambil bisnis terdekat dengan caching aktif.

1. Ambil daftar business ID untuk geohash tertentu.

   ```
SELECT business_id FROM geohash_index WHERE geohash LIKE `{:geohash}%`
```

2. Simpan hasilnya di cache Redis jika cache miss.

   ```
public List<String> getNearbyBusinessIds(String geohash) {
    String cacheKey = hash(geohash);
    List<string> listOfBusinessIds = Redis.get(cacheKey);
    if (listOfBusinessIDs  == null) {
        listOfBusinessIds = Run the select SQL query above;
        Cache.set(cacheKey, listOfBusinessIds, "1d");
    }
    return listOfBusinessIds;
}
```

Saat bisnis ditambah, diedit, atau dihapus, database diperbarui dan cache di-invalidate. Karena volume operasi itu relatif kecil dan tidak perlu locking untuk pendekatan geohash, operasi pembaruan mudah ditangani.

Sesuai kebutuhan, pengguna bisa memilih 4 radius berikut di klien: 500 m, 1 km, 2 km, dan 5 km. Radius itu dipetakan ke panjang geohash 4, 5, 5, dan 6. Untuk cepat mengambil bisnis terdekat untuk radius berbeda, kita meng-cache data di Redis pada ketiga presisi (geohash_4, geohash_5, dan geohash_6).

Seperti disebutkan, kita punya 200 juta bisnis dan tiap bisnis termasuk ke 1 grid pada presisi tertentu. Jadi total memori yang dibutuhkan:

- Penyimpanan nilai Redis: 8 byte * 200 juta * 3 presisi = ~5 GB

- Penyimpanan key Redis: dapat diabaikan

- Total memori yang dibutuhkan: ~5 GB

Dari sisi penggunaan memori, satu server Redis modern sudah cukup, tetapi untuk memastikan ketersediaan tinggi dan mengurangi latensi lintas benua, klaster Redis disebar ke seluruh dunia. Mengingat estimasi ukuran data, salinan cache yang sama bisa dipasang global. Cache Redis ini kita sebut "Geohash" di diagram arsitektur final (Gambar 21).

**Data bisnis untuk merender halaman di klien**

Tipe data ini cukup lugas untuk di-cache. Key-nya business_id dan value-nya objek business yang berisi nama bisnis, alamat, URL gambar, dan sebagainya. Cache Redis ini kita sebut "Business info" di diagram arsitektur final (Gambar 21).

### Region dan availability zone

Kita menyebar location-based service ke beberapa region dan availability zone seperti ditunjukkan Gambar 21. Ini punya beberapa keuntungan:

- Membuat pengguna secara fisik "lebih dekat" ke sistem. Pengguna dari US West terhubung ke data center di region itu, dan pengguna dari Eropa terhubung ke data center di Eropa.

- Memberi fleksibilitas menyebar traffic secara merata di populasi. Sebagian region seperti Jepang dan Korea punya kepadatan penduduk tinggi. Mungkin bijak memisahkannya ke region sendiri, atau bahkan menyebar location-based service ke beberapa availability zone untuk membagi beban.

- Hukum privasi. Sebagian negara mungkin mewajibkan data pengguna dipakai dan disimpan secara lokal. Dalam kasus ini, kita bisa menyiapkan region di negara itu dan memakai DNS routing untuk membatasi semua request dari negara tersebut hanya ke region itu.

![Peta dunia dengan beberapa lingkaran biru "Regions"; Users from US west terhubung 10ms ke region US West, region US West ke Eropa 140ms, Users from Europe terhubung 15ms ke region Eropa.](/system-design/assets/17/fig-23.webp)

*Gambar 20 Menyebar LBS lebih dekat ke pengguna*

### Pertanyaan lanjutan: memfilter hasil berdasarkan waktu atau tipe bisnis

Pewawancara mungkin mengajukan pertanyaan lanjutan: bagaimana mengembalikan bisnis yang sedang buka, atau hanya mengembalikan bisnis yang berupa restoran?

**Kandidat**: Saat dunia dibagi menjadi grid kecil dengan geohash atau quadtree, jumlah bisnis yang dikembalikan dari hasil pencarian relatif kecil. Karena itu, bisa diterima untuk mengembalikan business ID dulu, menghidrasi objek bisnis, lalu memfilternya berdasarkan jam buka atau tipe bisnis. Solusi ini mengasumsikan jam buka dan tipe bisnis disimpan di tabel business.

### Diagram desain final

Menggabungkan semuanya, kita sampai pada diagram desain berikut.

![Arsitektur akhir: Load Balancer (1) → LBS (/search/nearby, 2,3,4) atau Business Service (/businesses/{id}). LBS membaca (5,6) dari Redis Cluster (Business Info, Geohash). Business Service membaca dari Database Cluster (primary pink + dua replica, replikasi sinkron).](/system-design/assets/17/fig-24.webp)

*Gambar 21 Diagram desain*

#### Mengambil bisnis terdekat

1. Anda mencoba menemukan restoran dalam 500 meter di Yelp. Klien mengirim lokasi pengguna (latitude = 37.776720, longitude = -122.416730) dan radius (500 m) ke load balancer.

2. Load balancer meneruskan request ke LBS.

3. Berdasarkan info lokasi dan radius pengguna, LBS menemukan panjang geohash yang sesuai pencarian. Dengan Tabel 5, 500 m dipetakan ke panjang geohash = 6.

4. LBS menghitung geohash tetangga dan menambahkannya ke daftar. Hasilnya seperti ini: list_of_geohashes = [my_geohash, neighbor1_geohash, neighbor2_geohash, …, neighbor8_geohash].

5. Untuk tiap geohash di *list_of_geohashes*, LBS memanggil server Redis "Geohash" untuk mengambil business ID yang sesuai. Panggilan untuk tiap geohash bisa dilakukan paralel untuk mengurangi latensi.

6. Berdasarkan daftar business ID yang dikembalikan, LBS mengambil informasi bisnis lengkap dari server Redis "Business info", lalu menghitung jarak antara pengguna dan bisnis, mengurutkannya, dan mengembalikan hasil ke klien.

#### Melihat, memperbarui, menambah, atau menghapus bisnis

Semua API terkait bisnis dipisahkan dari LBS. Untuk melihat informasi rinci sebuah bisnis, business service lebih dulu memeriksa apakah data tersimpan di cache Redis "Business info". Jika ada, data cache dikembalikan ke klien. Jika tidak, data diambil dari database cluster lalu disimpan di cache Redis, sehingga request berikutnya bisa langsung mendapat hasil dari cache.

Karena ada kesepakatan bisnis di awal bahwa bisnis yang baru ditambah/diperbarui berlaku keesokan harinya, data bisnis di cache diperbarui oleh job malam.

## Langkah 4 - Penutup

Di bab ini, kita menyajikan desain proximity service. Sistem ini adalah LBS tipikal yang memanfaatkan geospatial indexing. Kita membahas beberapa opsi indexing:

- Pencarian dua dimensi

- Grid yang dibagi merata

- Geohash

- Quadtree

- Google S2

Geohash, quadtree, dan S2 banyak dipakai perusahaan teknologi berbeda. Kita memilih geohash sebagai contoh untuk menunjukkan cara kerja geospatial index.

Di pendalaman desain, kita membahas mengapa caching efektif mengurangi latensi, apa yang harus di-cache, dan cara memakai cache untuk mengambil bisnis terdekat dengan cepat. Kita juga membahas cara menskalakan database dengan replikasi dan sharding.

Lalu kita melihat penyebaran LBS di region dan availability zone berbeda untuk meningkatkan ketersediaan, membuat pengguna secara fisik lebih dekat ke server, dan mematuhi hukum privasi lokal dengan lebih baik.

Selamat karena sudah sampai sejauh ini! Tepuk punggung sendiri. Kerja bagus!

## Ringkasan bab

![Mind map proses desain Proximity Service: Langkah 1 kebutuhan fungsional/non-fungsional; Langkah 2 desain API, model data, diagram tingkat tinggi; Langkah 3 algoritma (grid, geohash, quadtree, S2, perbandingan), skalabilitas database, caching, region/availability zone; Langkah 4 penutup.](/system-design/assets/17/fig-25.webp)

## Bahan referensi

[1] Yelp: [https://www.yelp.com/](https://www.yelp.com/)

[2] Map tiles by Stamen Design: [http://maps.stamen.com/](http://maps.stamen.com/)

[3] OpenStreetMap: [https://www.openstreetmap.org](https://www.openstreetmap.org/)

[4] GDPR: [https://en.wikipedia.org/wiki/General_Data_Protection_Regulation](https://en.wikipedia.org/wiki/General_Data_Protection_Regulation)

[5] CCPA: [https://en.wikipedia.org/wiki/California_Consumer_Privacy_Act](https://en.wikipedia.org/wiki/California_Consumer_Privacy_Act)

[6] Pagination in the REST API: [https://developer.atlassian.com/server/confluence/pagination-in-the-rest-api/](https://developer.atlassian.com/server/confluence/pagination-in-the-rest-api/)

[7] Google places API: [https://developers.google.com/maps/documentation/places/web-service/search](https://developers.google.com/maps/documentation/places/web-service/search)

[8] Yelp reservation API: [https://docs.developer.yelp.com/docs/reservation](https://docs.developer.yelp.com/docs/reservation)

[9] Regions and Zones: [https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/using-regions-availability-zones.html](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/using-regions-availability-zones.html)

[10] Redis GEOHASH: [https://redis.io/commands/GEOHASH](https://redis.io/commands/GEOHASH)

[11] POSTGIS: [https://postgis.net/](https://postgis.net/)

[12] Cartesian tiers: [http://www.nsshutdown.com/projects/lucene/whitepaper/locallucene_v2.html](http://www.nsshutdown.com/projects/lucene/whitepaper/locallucene_v2.html)

[13] R-tree: [https://en.wikipedia.org/wiki/R-tree](https://en.wikipedia.org/wiki/R-tree)

[14] Global map in a Geographic Coordinate Reference System: [https://bit.ly/3DsjAwg](https://bit.ly/3DsjAwg)

[15] Base32: [https://en.wikipedia.org/wiki/Base32](https://en.wikipedia.org/wiki/Base32)

[16] Geohash grid aggregation: [https://bit.ly/3kKl4e6](https://bit.ly/3kKl4e6)

[17] Geohash: [https://www.movable-type.co.uk/scripts/geohash.html](https://www.movable-type.co.uk/scripts/geohash.html)

[18] Quadtree: [https://en.wikipedia.org/wiki/Quadtree](https://en.wikipedia.org/wiki/Quadtree)

[19] How many leaves has a quadtree: [https://stackoverflow.com/questions/35976444/how-many-leaves-has-a-quadtree](https://stackoverflow.com/questions/35976444/how-many-leaves-has-a-quadtree)

[20] Blue green deployment: [https://martinfowler.com/bliki/BlueGreenDeployment.html](https://martinfowler.com/bliki/BlueGreenDeployment.html)

[21] Yext: Maps and Location Support: [https://www.yext.com/platform/features/maps-and-location-support](https://www.yext.com/platform/features/maps-and-location-support)

[22] S2: [http://s2geometry.io/](http://s2geometry.io/)

[23] Hilbert curve: [https://en.wikipedia.org/wiki/Hilbert_curve](https://en.wikipedia.org/wiki/Hilbert_curve)

[24] Hilbert mapping: [http://bit-player.org/extras/hilbert/hilbert-mapping.html](http://bit-player.org/extras/hilbert/hilbert-mapping.html)

[25] Geo-fence: [https://en.wikipedia.org/wiki/Geo-fence](https://en.wikipedia.org/wiki/Geo-fence)

[26] Region cover: [http://s2geometry.io/devguide/s2cell_hierarchy](http://s2geometry.io/devguide/s2cell_hierarchy)

[27] Bing map: [https://bit.ly/30ytSfG](https://bit.ly/30ytSfG)

[28] MongoDB: [https://docs.mongodb.com/manual/tutorial/build-a-2d-index/](https://docs.mongodb.com/manual/tutorial/build-a-2d-index/)

[29] Geospatial Indexing: The 10 Million QPS Redis Architecture Powering Lyft: [https://www.youtube.com/watch?v=cSFWlF96Sds&t=2155s](https://www.youtube.com/watch?v=cSFWlF96Sds&t=2155s)

[30] Geo Shape Type: [https://www.elastic.co/guide/en/elasticsearch/reference/1.6/mapping-geo-shape-type.html](https://www.elastic.co/guide/en/elasticsearch/reference/1.6/mapping-geo-shape-type.html)

[31] Geosharded Recommendations Part 1: Sharding Approach: [https://medium.com/tinder-engineering/geosharded-recommendations-part-1-sharding-approach-d5d54e0ec77a](https://medium.com/tinder-engineering/geosharded-recommendations-part-1-sharding-approach-d5d54e0ec77a)
