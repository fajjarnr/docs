# Google Maps

Di bab ini, kita merancang versi sederhana Google Maps. Sebelum masuk ke desain sistem, mari belajar sedikit tentang Google Maps. Google memulai Project Google Maps pada 2005 dan mengembangkan layanan pemetaan web. Layanan ini menyediakan banyak hal seperti citra satelit, peta jalan, kondisi lalu lintas real-time, dan perencanaan rute [1].

Google Maps membantu pengguna menemukan arah dan bernavigasi ke tujuan. Per Maret 2021, Google Maps punya satu miliar daily active user, cakupan 99% dunia, dan 25 juta pembaruan harian informasi lokasi yang akurat dan real-time [2]. Mengingat kompleksitas Google Maps yang luar biasa, penting menetapkan fitur apa yang didukung versi kita. Catatan: tile peta di bab ini berasal dari Stamen Design [3] dan datanya dari OpenStreetMap [4].

## Langkah 1 - Pahami masalah dan tetapkan cakupan desain

Interaksi antara pewawancara dan kandidat bisa seperti ini:

**Kandidat**: Berapa daily active user yang diperkirakan?
**Pewawancara**: 1 miliar DAU.

**Kandidat**: Fitur mana yang harus kita fokuskan? Arah, navigasi, dan estimasi waktu tiba (ETA)?
**Pewawancara**: Mari fokus pada pembaruan lokasi, navigasi, ETA, dan rendering peta.

**Kandidat**: Seberapa besar data jalan? Bisa saya anggap kita sudah punya aksesnya?
**Pewawancara**: Pertanyaan bagus. Ya, anggap kita memperoleh data jalan dari berbagai sumber. Ukurannya terabyte (TB) data mentah.

**Kandidat**: Apakah sistem harus mempertimbangkan kondisi lalu lintas?
**Pewawancara**: Ya, kondisi lalu lintas sangat penting untuk estimasi waktu yang akurat.

**Kandidat**: Bagaimana dengan mode perjalanan berbeda seperti menyetir, jalan kaki, bus, dan sebagainya?
**Pewawancara**: Kita harus mendukung berbagai mode perjalanan.

**Kandidat**: Apakah perlu mendukung arah dengan banyak perhentian?
**Pewawancara**: Bagus jika pengguna bisa menentukan beberapa perhentian, tetapi jangan fokus ke sana.

**Kandidat**: Bagaimana dengan tempat bisnis dan foto? Berapa banyak foto yang diperkirakan?
**Pewawancara**: Saya senang Anda bertanya dan mempertimbangkannya. Kita tidak perlu merancangnya.

Di sisa bab ini, kita fokus pada tiga fitur utama. Perangkat utama yang perlu didukung adalah ponsel.

- Pembaruan lokasi pengguna.

- Layanan navigasi, termasuk layanan ETA.

- Rendering peta.

### Kebutuhan non-fungsional dan batasan

- Akurasi: pengguna tidak boleh diberi arah yang salah.

- Navigasi mulus: di sisi klien, pengguna harus merasakan rendering peta yang sangat mulus.

- Penggunaan data dan baterai: klien harus memakai data dan baterai sesedikit mungkin. Ini sangat penting untuk perangkat mobile.

- Kebutuhan ketersediaan umum dan skalabilitas.

Sebelum melompat ke desain, kita perkenalkan singkat beberapa konsep dan istilah dasar yang membantu merancang Google Maps.

### Dasar-Dasar Peta

#### Sistem posisi

Dunia adalah bola yang berputar pada porosnya. Di paling atas ada kutub utara, dan di paling bawah kutub selatan.

![Representasi bola bumi yang dibagi oleh garis-garis bujur dan lintang, dengan area segitiga off-white dan label "40°N Lat" serta "70°E Long".](/system-design/assets/19/fig-01.webp)

*Gambar 1 Latitude dan Longitude (sumber: [5])*

**Lat (Latitude)**: menunjukkan seberapa jauh kita ke utara atau selatan.

**Long (Longitude)**: menunjukkan seberapa jauh kita ke timur atau barat.

#### Dari 3D ke 2D

Proses menerjemahkan titik dari bola 3D ke bidang 2D disebut "Map Projection". Ada berbagai cara melakukan proyeksi peta, masing-masing dengan kelebihan dan keterbatasannya. Hampir semuanya mendistorsi geometri sebenarnya. Berikut beberapa contohnya.

![Perbandingan empat proyeksi peta dunia: Mercator, Peirce quincuncial, Gall-Peters, dan Winkel tripel.](/system-design/assets/19/fig-02.webp)

*Gambar 2 Proyeksi peta (sumber: Wikipedia [6] [7] [8] [9])*

Google Maps memilih versi modifikasi proyeksi Mercator yang disebut Web Mercator. Untuk detail sistem posisi dan proyeksi, rujuk [5].

#### Geocoding

Geocoding adalah proses mengubah alamat menjadi koordinat geografis. Misalnya, "1600 Amphitheatre Parkway, Mountain View, CA" di-geocode menjadi pasangan latitude/longitude (latitude 37.423021, longitude -122.083739).

Sebaliknya, konversi dari pasangan latitude/longitude ke alamat yang bisa dibaca manusia disebut reverse geocoding.

Salah satu cara geocoding adalah interpolasi [10]. Metode ini memanfaatkan data dari berbagai sumber seperti geographic information system (GIS), tempat jaringan jalan dipetakan ke ruang koordinat geografis.

#### Geohashing

Geohashing adalah sistem encoding yang mengodekan area geografis menjadi string pendek huruf dan angka. Pada intinya, ia menggambarkan bumi sebagai permukaan yang diratakan lalu membagi grid secara rekursif menjadi sub-grid, yang bisa persegi atau persegi panjang. Setiap grid direpresentasikan string angka antara 0 sampai 3 yang dibuat secara rekursif.

Anggap permukaan awal yang diratakan berukuran 20.000 km * 10.000 km. Setelah pembagian pertama, kita punya 4 grid berukuran 10.000 km * 5.000 km. Kita merepresentasikannya sebagai 00, 01, 10, dan 11 seperti ditunjukkan Gambar 3. Setiap grid dibagi lagi menjadi 4 grid dengan strategi penamaan yang sama. Setiap sub-grid kini berukuran 5.000 km * 2.500 km. Kita terus membagi grid secara rekursif sampai setiap grid mencapai ambang ukuran tertentu.

![Peta dunia yang dibagi berjenjang (mirip quadtree) menjadi grid makin kecil, dengan label biner 2 digit per sel dan nama benua pada sebagian area.](/system-design/assets/19/fig-03.png)

*Gambar 3 Geohashing*

Geohashing punya banyak kegunaan. Dalam desain kita, geohashing dipakai untuk map tiling. Untuk detail geohashing dan manfaatnya, rujuk [11].

#### Rendering peta

Kita tidak membahas rendering peta secara rinci di sini, tetapi dasar-dasarnya layak disebut. Salah satu konsep dasar dalam rendering peta adalah tiling. Alih-alih merender seluruh peta sebagai satu gambar besar, dunia dipecah menjadi tile lebih kecil. Klien hanya mengunduh tile relevan untuk area tempat pengguna berada dan menyambungnya seperti mosaik untuk ditampilkan.

Ada set tile berbeda pada level zoom berbeda. Klien memilih set tile yang sesuai dengan level zoom viewport peta di klien. Ini memberikan tingkat detail peta yang tepat tanpa memakai bandwidth berlebih. Contoh ekstrem: saat klien di-zoom keluar sepenuhnya untuk menampilkan seluruh dunia, kita tidak ingin harus mengunduh ratusan ribu tile untuk level zoom sangat tinggi. Semua detailnya akan terbuang. Sebaliknya, klien mengunduh satu tile di level zoom terendah, yang merepresentasikan seluruh dunia sebagai satu gambar 256x256 piksel.

#### Pemrosesan data jalan untuk algoritma navigasi

Sebagian besar algoritma routing adalah variasi algoritma pencarian jalur Dijkstra atau A*. Pilihan algoritma yang tepat adalah topik kompleks dan tidak dibahas rinci di bab ini. Yang penting dicatat: semua algoritma ini beroperasi pada struktur data graph, dengan persimpangan sebagai node dan jalan sebagai edge graph. Lihat Gambar 4 untuk contohnya.

![Overlay graph pada peta kota: delapan node merah besar terhubung garis tebal, di atas peta jalan dengan nama seperti Rocca Ave, Miller Avenue, Grand Ave, Linden Avenue, Baden Avenue.](/system-design/assets/19/fig-04.svg)

*Gambar 4 Peta sebagai graph*

Performa pencarian jalur untuk sebagian besar algoritma ini sangat sensitif terhadap ukuran graph. Merepresentasikan seluruh jaringan jalan dunia sebagai satu graph akan memakan terlalu banyak memori dan kemungkinan terlalu besar untuk dijalankan efisien oleh algoritma mana pun. Graph perlu dipecah menjadi unit yang bisa dikelola agar algoritma bekerja pada skala desain kita.

Salah satu cara memecah jaringan jalan dunia sangat mirip konsep tiling untuk rendering peta. Dengan teknik pembagian serupa geohashing, kita membagi dunia menjadi grid kecil. Untuk tiap grid, kita mengonversi jalan di dalamnya menjadi struktur data graph kecil yang terdiri dari node (persimpangan) dan edge (jalan) di area geografis grid itu. Grid ini disebut routing tile. Setiap routing tile memegang referensi ke semua tile lain yang terhubung dengannya. Dengan begitu, algoritma routing bisa menyambung graph jalan yang lebih besar saat melintasi routing tile yang saling terhubung ini.

Dengan memecah jaringan jalan menjadi routing tile yang bisa dimuat on-demand, algoritma routing bisa signifikan mengurangi konsumsi memori dan meningkatkan performa pencarian jalur karena hanya mengonsumsi sebagian kecil routing tile pada satu waktu, dan hanya memuat tile tambahan saat dibutuhkan.

![Peta dibagi tiga bagian berlabel "Routing tile 1", "Routing tile 2", "Routing tile 3", masing-masing menampilkan persimpangan merah dan jalan.](/system-design/assets/19/fig-05.svg)

*Gambar 5 Routing tiles*

| Pengingat |
|---|
| Pada Gambar 5, grid ini disebut routing tile. Routing tile mirip map tile karena keduanya grid yang menutupi area geografis tertentu. Map tile adalah gambar PNG, sedangkan routing tile adalah file biner data jalan untuk area yang ditutupi tile. |

#### Routing tile berjenjang

Navigasi routing yang efisien juga membutuhkan data jalan pada tingkat detail yang tepat. Misalnya, untuk routing lintas negara, menjalankan algoritma routing pada set routing tile tingkat jalan yang sangat rinci akan lambat. Graph yang disambung dari tile rinci itu kemungkinan terlalu besar dan terlalu banyak memakan memori.

Biasanya ada tiga set routing tile dengan tingkat detail berbeda. Pada tingkat paling rinci, routing tile kecil dan hanya berisi jalan lokal. Pada tingkat berikutnya, tile lebih besar dan hanya berisi jalan arteri yang menghubungkan distrik. Pada tingkat detail terendah, tile menutupi area besar dan hanya berisi jalan tol utama yang menghubungkan kota dan negara bagian. Di tiap level, bisa ada edge yang menghubungkan ke tile di level zoom berbeda. Misalnya, untuk jalan masuk tol dari jalan lokal A ke jalan tol F, ada referensi dari node (jalan A) di tile kecil ke node (jalan tol F) di tile besar. Lihat Gambar 6 untuk contoh routing tile berbagai ukuran.

![Peta bagian New York City: kotak biru besar menutupi beberapa area, di dalamnya kotak hijau kecil dibagi grid persegi, dengan jalan seperti US 9, I-95, I-278, I-495, NY 25.](/system-design/assets/19/fig-06.png)

*Gambar 6 Routing tiles berbagai ukuran*

### Estimasi back-of-the-envelope

Sekarang kita paham dasarnya, mari lakukan estimasi back-of-the-envelope. Karena fokus desainnya mobile, penggunaan data dan baterai adalah dua faktor penting.

Sebelum masuk estimasi, berikut konversi imperial/metrik untuk referensi:

- 1 kaki = 0,3048 meter

- 1 kilometer (km) = 0,6214 mil

- 1 km = 1.000 meter

#### Penggunaan penyimpanan

Kita perlu menyimpan tiga tipe data:

- Peta dunia: perhitungan rinci ditunjukkan di bawah.

- Metadata: karena ukuran metadata tiap map tile bisa diabaikan, metadata dilewati dalam perhitungan.

- Info jalan: pewawancara bilang ada TB data jalan dari sumber eksternal. Dataset ini kita ubah menjadi routing tile, yang ukurannya juga kemungkinan terabyte.

**Peta dunia**

Kita sudah membahas konsep map tiling di bagian Dasar-Dasar Peta. Ada banyak set map tile, satu untuk tiap level zoom. Untuk mendapat gambaran kebutuhan penyimpanan seluruh koleksi gambar map tile, informatif menghitung dulu ukuran set tile terbesar pada level zoom tertinggi. Pada level zoom 21, ada sekitar 4,3 triliun tile (Tabel 1). Anggap tiap tile adalah gambar PNG terkompresi 256 * 256 piksel dengan ukuran gambar sekitar 100 KB. Seluruh set pada level zoom tertinggi membutuhkan sekitar 4,4 triliun * 100 KB = 440 PB.

Di Tabel 1, kita tunjukkan progresi jumlah tile di setiap level zoom.

| **Zoom** | **Jumlah Tile** |
|---|---|
| 0 | 1 |
| 1 | 4 |
| 2 | 16 |
| 3 | 64 |
| 4 | 256 |
| 5 | 1.024 |
| 6 | 4.096 |
| 7 | 16.384 |
| 8 | 65.536 |
| 9 | 262.144 |
| 10 | 1.048.576 |
| 11 | 4.194.304 |
| 12 | 16.777.216 |
| 13 | 67.108.864 |
| 14 | 268.435.456 |
| 15 | 1.073.741.824 |
| 16 | 4.294.967.296 |
| 17 | 17.179.869.184 |
| 18 | 68.719.476.736 |
| 19 | 274.877.906.944 |
| 20 | 1.099.511.627.776 |
| 21 | 4.398.046.511.104 |

Tabel 1 Level zoom

Namun, ingat sekitar 90% permukaan bumi itu alami dan sebagian besar tidak berpenghuni seperti lautan, gurun, danau, dan pegunungan. Karena area ini sangat bisa dikompresi sebagai gambar, kita bisa secara konservatif mengurangi estimasi penyimpanan 80–90%. Itu mengurangi ukuran penyimpanan menjadi rentang 44 sampai 88 PB. Mari pilih angka bulat sederhana 50 PB.

Berikutnya, mari estimasi penyimpanan yang dibutuhkan tiap level zoom yang lebih rendah. Pada tiap level lebih rendah, jumlah tile untuk arah utara-selatan dan timur-barat berkurang setengah. Akibatnya total jumlah tile berkurang 4x, yang juga mengurangi ukuran penyimpanan untuk level itu 4x. Dengan ukuran berkurang 4x di tiap level, matematika total ukurannya adalah deret: 50 + 50/4 + 50/16 + 50/64 + … = ~67 PB. Ini hanya estimasi kasar. Cukup untuk tahu kita butuh sekitar 100 PB menyimpan semua map tile pada berbagai tingkat detail.

#### Throughput server

Untuk memperkirakan throughput server, mari tinjau tipe request yang harus didukung. Ada dua tipe request utama. Pertama request navigasi, yang dikirim klien untuk memulai sesi navigasi. Kedua request pembaruan lokasi, yang dikirim klien saat pengguna bergerak selama sesi navigasi. Data lokasi dipakai layanan hilir dengan banyak cara berbeda. Misalnya, data lokasi adalah salah satu input data lalu lintas live. Kita akan membahas kasus penggunaan data lokasi di pendalaman desain.

Sekarang kita analisis throughput server untuk request navigasi. Anggap kita punya 1 miliar DAU, dan tiap pengguna memakai navigasi total 35 menit per minggu. Artinya 35 miliar menit per minggu atau 5 miliar menit per hari.

Salah satu pendekatan sederhana adalah mengirim koordinat GPS tiap detik, yang menghasilkan 300 miliar (5 miliar menit * 60) request per hari, atau 3 juta QPS (300 miliar request / 10^5 = 3 juta). Namun, klien mungkin tidak perlu mengirim pembaruan GPS tiap detik. Kita bisa membatch-nya di klien dan mengirimnya jauh lebih jarang (misalnya tiap 15 atau 30 detik) untuk mengurangi QPS tulis. Frekuensi sebenarnya bisa bergantung faktor seperti kecepatan gerak pengguna. Jika terjebak lalu lintas, klien bisa memperlambat pembaruan GPS. Dalam desain kita, anggap pembaruan GPS dibatch lalu dikirim ke server tiap 15 detik. Dengan pendekatan batch ini, QPS berkurang menjadi 200.000 (3 juta / 15).

Anggap peak QPS lima kali rata-rata. Peak QPS pembaruan lokasi = 200.000 * 5 = 1 juta.
## Langkah 2 - Usulkan desain tingkat tinggi dan dapatkan persetujuan

Sekarang kita lebih paham Google Maps, mari usulkan desain tingkat tinggi (Gambar 7).

### Desain tingkat tinggi

![Arsitektur aplikasi navigasi mobile: mobile user → load balancer → Navigation Service (ke Geocoding DB dan Routing Tiles di object storage) atau Location Service (ke User Location DB); mobile user juga terhubung ke CDN yang menyajikan Precomputed Map Images.](/system-design/assets/19/fig-07.svg)

*Gambar 7 Desain tingkat tinggi*

Desain tingkat tinggi mendukung tiga fitur. Mari lihat satu per satu.

1. Location service

2. Navigation service

3. Map rendering

#### Location service

Location service bertanggung jawab mencatat pembaruan lokasi pengguna. Arsitekturnya ditunjukkan Gambar 8.

![Arsitektur sederhana: mobile user → load balancer → Location Service → User Location DB.](/system-design/assets/19/fig-08.svg)

*Gambar 8 Location service*

Desain dasar ini mengharuskan klien mengirim pembaruan lokasi tiap t detik, di mana t adalah interval yang bisa dikonfigurasi. Pembaruan berkala punya beberapa manfaat. Pertama, aliran data lokasi bisa dipakai meningkatkan sistem dari waktu ke waktu. Data bisa dipakai memantau lalu lintas live, mendeteksi jalan baru atau yang ditutup, dan menganalisis perilaku pengguna untuk personalisasi. Kedua, data lokasi bisa dimanfaatkan hampir real-time untuk memberi estimasi ETA lebih akurat dan mengubah rute saat perlu.

Tetapi apakah setiap pembaruan lokasi benar-benar perlu segera dikirim ke server? Jawabannya mungkin tidak. Riwayat lokasi bisa dibuffer di klien dan dikirim batch ke server dengan frekuensi jauh lebih rendah. Misalnya, seperti ditunjukkan Gambar 9, pembaruan lokasi dicatat tiap detik tetapi hanya dikirim sebagai batch tiap 15 detik. Ini signifikan mengurangi total traffic pembaruan dari semua klien.

![Batch request: Batch 1, Batch 2, Batch 3 masing-masing berisi beberapa unit "loc", dikirim berurutan dengan jeda 15 detik.](/system-design/assets/19/fig-09.svg)

*Gambar 9 Batch request*

Untuk sistem seperti Google Maps, bahkan saat pembaruan lokasi dibatch, volume tulis tetap sangat tinggi. Kita butuh database yang dioptimalkan untuk volume tulis tinggi dan sangat scalable, seperti Cassandra. Kita mungkin juga perlu mencatat data lokasi memakai stream processing engine seperti Kafka untuk pemrosesan lebih lanjut. Ini dibahas rinci di pendalaman desain.

Protokol komunikasi apa yang cocok? HTTP dengan opsi keep-alive [12] adalah pilihan bagus karena sangat efisien. Request HTTP-nya mungkin seperti ini:

```
POST /v1/locations
Parameters
  locs: array JSON terenkode dari tuple (latitude, longitude, timestamp).
```

#### Navigation service

Komponen ini bertanggung jawab menemukan rute yang cukup cepat dari titik A ke titik B. Kita bisa mentoleransi sedikit latensi. Rute yang dihitung tidak harus tercepat, tetapi akurasinya kritis.

Seperti ditunjukkan Gambar 8, pengguna mengirim request HTTP ke navigation service lewat load balancer. Request berisi origin dan destination sebagai parameter. API-nya mungkin seperti ini:

```
GET /v1/nav?origin=1355+market+street,SF&destination=Disneyland
```

Berikut contoh hasil navigasi:

```
{
  'distance': {'text':'0.2 mi', 'value': 259},
  'duration': {'text': '1 min', 'value': 83},
  'end_location': {'lat': 37.4038943, 'Ing': -121.9410454},
  'html_instructions': 'Head <b>northeast</b> on <b>Brandon St</b> toward <b>Lumin Way</b><div style="font-size:0.9em">Restricted usage road</div>',
  'polyline': {'points': '_fhcFjbhgVuAwDsCal'},
  'start_location': {'lat': 37.4027165, 'lng': -121.9435809},
  'geocoded_waypoints': [
    {
       "geocoder_status" : "OK",
       "partial_match" : true,
       "place_id" : "ChIJwZNMti1fawwRO2aVVVX2yKg",
       "types" : [ "locality", "political" ]
    },
    {
       "geocoder_status" : "OK",
       "partial_match" : true,
       "place_id" : "ChIJ3aPgQGtXawwRLYeiBMUi7bM",
       "types" : [ "locality", "political" ]
    }
  ],
  'travel_mode': 'DRIVING'
}
```

Detail API resmi Google Maps bisa dilihat di [13].

Sejauh ini kita belum mempertimbangkan reroute dan perubahan lalu lintas. Masalah itu ditangani Adaptive ETA service di pendalaman desain.

#### Map rendering

Seperti dibahas di estimasi back-of-the-envelope, seluruh koleksi map tile di berbagai level zoom berukuran sekitar seratus petabyte. Tidak praktis menyimpan seluruh dataset di klien. Map tile harus diambil on-demand dari server berdasarkan lokasi klien dan level zoom viewport klien.

Kapan klien harus mengambil map tile baru dari server? Berikut beberapa skenarionya:

- Pengguna melakukan zoom dan pan pada viewport peta di klien untuk menjelajahi sekitarnya.

- Selama navigasi, pengguna bergerak keluar dari map tile saat ini ke tile terdekat.

Kita berurusan dengan banyak data. Mari lihat cara menyajikan map tile dari server secara efisien.

**Opsi 1**

Server membangun map tile on the fly, berdasarkan lokasi klien dan level zoom viewport. Mengingat kombinasi lokasi dan level zoom tidak terbatas, menghasilkan map tile secara dinamis punya beberapa kelemahan serius:

- Beban besar pada klaster server untuk menghasilkan setiap map tile secara dinamis.

- Karena map tile dihasilkan dinamis, sulit memanfaatkan caching.

**Opsi 2**

Opsi lain adalah menyajikan set map tile yang telah dihasilkan lebih dulu untuk tiap level zoom. Map tile bersifat statis, tiap tile menutupi grid persegi panjang tetap memakai skema pembagian seperti geohashing. Tiap tile direpresentasikan geohash-nya. Dengan kata lain, ada satu geohash unik untuk tiap grid. Saat klien butuh map tile, ia lebih dulu menentukan koleksi map tile berdasarkan level zoom. Lalu ia menghitung URL map tile dengan mengonversi lokasinya menjadi geohash pada level zoom yang sesuai.

Gambar statis yang telah dihasilkan ini disajikan CDN seperti ditunjukkan Gambar 10.

![CDN: mobile user → CDN (awan) ↔ Precomputed Map Images (Origin).](/system-design/assets/19/fig-10.svg)

*Gambar 10 CDN*

Pada diagram di atas, pengguna mobile membuat request HTTP untuk mengambil tile dari CDN. Jika CDN belum pernah menyajikan tile itu, ia mengambil salinan dari origin server, menyimpannya di cache lokal, lalu mengembalikannya ke pengguna. Pada request berikutnya, bahkan dari pengguna berbeda, CDN mengembalikan salinan cache tanpa menghubungi origin server.

Pendekatan ini lebih scalable dan berperforma tinggi karena map tile disajikan dari point of presence (POP) terdekat dengan klien, seperti ditunjukkan Gambar 11. Sifat statis map tile membuatnya sangat bisa di-cache.

![Perbandingan: tanpa CDN, origin server ke user 300 ms; dengan CDN, origin server ke empat POP tersebar, dan user ke POP terdekat hanya 10 ms.](/system-design/assets/19/fig-11.png)

*Gambar 11 Tanpa CDN vs dengan CDN*

Penting menjaga penggunaan data mobile tetap rendah. Mari hitung jumlah data yang perlu dimuat klien selama sesi navigasi tipikal. Catatan: perhitungan berikut tidak mempertimbangkan caching sisi klien. Karena rute yang diambil pengguna bisa mirip tiap hari, penggunaan data kemungkinan jauh lebih rendah dengan caching sisi klien.

| Penggunaan data |
|---|
| Anggap pengguna bergerak 30 km/jam, dan pada level zoom di mana tiap gambar menutupi blok 200m*200m (satu blok bisa direpresentasikan gambar 256x256 piksel dengan ukuran rata-rata 100 KB). Untuk area 1km*1km, kita butuh 25 gambar atau 2,5 MB (25 * 100KB) data. Jadi jika kecepatannya 30 km/jam, kita butuh 75 MB (30 * 2,5 MB) data per jam atau 1,25 MB data per menit. |

Tabel 2 Penggunaan data

Berikutnya, estimasi penggunaan data CDN. Pada skala kita, biaya adalah faktor penting.

| Traffic lewat CDN |
|---|
| Seperti disebut sebelumnya, kita melayani 5 miliar menit navigasi per hari. Artinya 5 miliar * 1,25 MB = 6,25 miliar MB per hari. Jadi kita menyajikan 62.500 MB (6,25 miliar / 10^5 detik dalam sehari) data peta per detik. Dengan CDN, gambar peta ini disajikan dari POP di seluruh dunia. Anggap ada 200 POP. Tiap POP hanya perlu menyajikan beberapa ratus MB (62.500 / 200) per detik. |

Tabel 3 Traffic lewat CDN

Ada satu detail terakhir dalam desain map rendering yang baru kita singgung. Bagaimana klien tahu URL mana untuk mengambil map tile dari CDN? Ingat kita memakai opsi 2. Dengan opsi itu, map tile bersifat statis dan dihasilkan lebih dulu berdasarkan set grid tetap, dengan tiap set mewakili level zoom diskret.

Karena grid dikodekan dengan geohash, dan ada satu geohash unik per grid, secara komputasi sangat efisien beralih dari lokasi klien (latitude dan longitude) dan level zoom ke geohash untuk map tile. Perhitungan ini bisa dilakukan di klien sehingga kita bisa mengambil tile gambar statis apa pun dari CDN. Misalnya, URL tile gambar untuk kantor pusat Google bisa seperti ini: `https://cdn.map-provider.com/tiles/9q9hvu.png`

Rujuk bab Proximity Service untuk pembahasan geohash encoding lebih rinci.

Menghitung geohash di klien seharusnya bekerja baik. Namun, ingat algoritma ini di-hardcode di semua klien di berbagai platform. Merilis perubahan ke aplikasi mobile adalah proses yang memakan waktu dan agak berisiko. Kita harus yakin geohashing adalah metode yang akan dipakai jangka panjang untuk mengodekan koleksi map tile dan kecil kemungkinannya berubah. Jika harus beralih ke metode encoding lain karena suatu alasan, usaha yang dibutuhkan besar dan risikonya tidak kecil.

Ada opsi lain yang layak dipertimbangkan. Alih-alih memakai algoritma sisi klien yang di-hardcode untuk mengonversi pasangan lat/lng dan level zoom menjadi URL tile, kita bisa memperkenalkan layanan perantara yang bertugas menyusun URL tile berdasarkan input yang sama. Layanan ini sangat sederhana. Fleksibilitas operasional tambahannya mungkin sepadan. Ini diskusi tradeoff menarik untuk dibahas dengan pewawancara. Alur map rendering alternatifnya ditunjukkan Gambar 12.

Saat pengguna berpindah ke lokasi baru atau level zoom baru, map tile service menentukan tile mana yang dibutuhkan dan menerjemahkan info itu menjadi sekumpulan URL tile untuk diambil.

![Alur rendering peta: (1) mobile user minta URL tile ke load balancer, (2) diteruskan ke Map Tile Service, (3) service menyusun URL tile, (4) mobile user mengunduh tile dari CDN.](/system-design/assets/19/fig-12.svg)

*Gambar 12 Map rendering*

1. Pengguna mobile memanggil map tile service untuk mengambil URL tile. Request dikirim ke load balancer.

2. Load balancer meneruskan request ke map tile service.

3. Map tile service menerima lokasi klien dan level zoom sebagai input lalu mengembalikan 9 URL tile ke klien. Tile itu mencakup tile yang akan dirender dan delapan tile di sekelilingnya.

4. Klien mobile mengunduh tile dari CDN.

Kita akan membahas map tile yang telah dihitung lebih rinci di pendalaman desain.

## Langkah 3 - Pendalaman desain

Di bagian ini, kita bahas dulu model data. Lalu kita bahas location service, navigation service, dan map rendering lebih rinci.

### Model data

Kita berurusan dengan empat tipe data: routing tile, data lokasi pengguna, data geocoding, dan gambar peta dunia yang telah dihitung.

#### Routing tiles

Seperti disebut sebelumnya, dataset jalan awal diperoleh dari berbagai sumber dan otoritas. Isinya terabyte data. Dataset ini disempurnakan seiring waktu oleh data lokasi yang terus dikumpulkan aplikasi dari pengguna saat mereka memakai aplikasi.

Dataset ini berisi banyak jalan dan metadata terkait seperti nama, county, longitude, dan latitude. Data ini tidak terorganisasi sebagai struktur data graph dan tidak bisa dipakai sebagian besar algoritma routing. Kita menjalankan pipeline pemrosesan offline berkala, bernama routing tile processing service, untuk mengubah dataset ini menjadi routing tile. Service berjalan berkala untuk menangkap perubahan baru pada data jalan.

Output routing tile processing service adalah routing tile. Ada tiga set tile dengan resolusi berbeda, seperti dijelaskan di bagian Dasar-Dasar Peta. Tiap tile berisi daftar node dan edge graph yang merepresentasikan persimpangan dan jalan di area yang ditutupi tile. Ia juga berisi referensi ke tile lain yang terhubung dengan jalannya. Tile-tile ini bersama membentuk jaringan jalan yang saling terhubung dan bisa dikonsumsi bertahap oleh algoritma routing.

Di mana routing tile processing service menyimpan tile ini? Sebagian besar data graph direpresentasikan sebagai adjacency list [14] di memori. Tile-nya terlalu banyak untuk menyimpan seluruh adjacency list di memori. Kita bisa menyimpan node dan edge sebagai baris di database, tetapi itu hanya memakai database sebagai penyimpanan, dan cara mahal untuk menyimpan potongan data. Kita juga tidak butuh fitur database apa pun untuk routing tile.

Cara lebih efisien menyimpan tile adalah di object storage seperti S3 dengan caching agresif di routing service yang memakainya. Ada banyak paket perangkat lunak berperforma tinggi untuk menyerialkan adjacency list ke file biner. Kita bisa mengorganisasi tile berdasarkan geohash di object storage. Ini menyediakan mekanisme lookup cepat untuk menemukan tile berdasarkan pasangan lat/lng.

Cara shortest path service memakai routing tile ini dibahas sebentar lagi.

#### Data lokasi pengguna

Data lokasi pengguna itu berharga. Kita memakainya memperbarui data jalan dan routing tile. Kita juga memakainya membangun database data lalu lintas live dan historis. Data lokasi ini juga dikonsumsi beberapa layanan pemrosesan data stream untuk memperbarui data peta.

Untuk data lokasi pengguna, kita butuh database yang menangani beban tulis berat dengan baik dan bisa diskalakan horizontal. Cassandra adalah kandidat bagus.

Berikut contoh satu baris:

| **user_id** | **timestamp** | **user_mode** | **driving_mode** | **location** |
|---|---|---|---|---|
| 101 | 1635740977 | active | driving | (20.0, 30.5) |

Tabel 4 Tabel lokasi

#### Database geocoding

Database ini menyimpan tempat dan pasangan lat/lng-nya. Kita bisa memakai database key-value seperti Redis untuk pembacaan cepat karena pembacaan sering dan penulisan jarang. Kita memakainya mengonversi origin atau destination ke pasangan lat/lng sebelum diteruskan ke route planner service.

#### Gambar peta dunia yang telah dihitung

Saat perangkat meminta peta area tertentu, kita perlu mengambil jalan di sekitarnya dan menghitung gambar yang merepresentasikan area itu dengan semua jalan dan detail terkait. Perhitungan ini berat dan redundan, jadi berguna menghitungnya sekali lalu meng-cache gambarnya. Kita menghitung gambar lebih dulu di berbagai level zoom dan menyimpannya di CDN, yang didukung cloud storage seperti Amazon S3. Berikut contoh gambar tersebut:

![Bagian peta area perumahan: bangunan persegi panjang abu-abu muda berjajar di sepanjang jalan bernama Crestwood Dr, latar beige muda.](/system-design/assets/19/fig-13.svg)

*Gambar 13 Tile yang telah dihitung*

### Services

Sekarang model data sudah dibahas, mari periksa beberapa service terpenting: location service, map rendering service, dan navigation service.

#### Location service

Pada desain tingkat tinggi, kita membahas cara location service bekerja. Di bagian ini kita fokus pada desain database service ini dan cara data lokasi pengguna dipakai secara rinci.

Pada Gambar 14, key-value store dipakai menyimpan data lokasi pengguna. Mari periksa lebih dekat.

![Mobile user → load balancer → Location Service → User Location DB.](/system-design/assets/19/fig-14.svg)

*Gambar 14 Database lokasi pengguna*

Karena ada 1 juta pembaruan lokasi tiap detik, kita butuh database yang mendukung penulisan cepat. Database key-value NoSQL atau database berorientasi kolom adalah pilihan bagus di sini. Selain itu, lokasi pengguna terus berubah dan menjadi basi begitu pembaruan baru datang. Karena itu kita bisa memprioritaskan availability di atas consistency. Teorema CAP [15] menyatakan kita hanya bisa memilih dua atribut di antara consistency, availability, dan partition tolerance. Dengan batasan kita, kita memilih availability dan partition tolerance. Database yang cocok adalah Cassandra. Ia bisa menangani skala kita dengan jaminan availability yang kuat.

Key-nya adalah kombinasi *(user_id, timestamp)* dan value-nya pasangan lat/lng. Dalam setup ini, *user_id* adalah primary key dan timestamp adalah clustering key. Keuntungan memakai *user_id* sebagai partition key adalah kita bisa cepat membaca posisi terbaru pengguna tertentu. Semua data dengan partition key yang sama disimpan bersama, diurutkan berdasarkan timestamp. Dengan susunan ini, pengambilan data lokasi pengguna tertentu dalam rentang waktu sangat efisien.

Berikut contoh tampilan tabelnya:

| **key (user_id)** | **timestamp** | **lat** | **long** | **user_mode** | **navigation_mode** |
|---|---|---|---|---|---|
| 51 | 132053000 | 21.9 | 89.8 | active | driving |

Tabel 5 Data lokasi

**Bagaimana data lokasi pengguna dipakai?**

Data lokasi pengguna itu esensial. Ia mendukung banyak kasus penggunaan. Data dipakai mendeteksi jalan baru dan yang baru ditutup. Data dipakai sebagai salah satu input untuk meningkatkan akurasi peta dari waktu ke waktu. Data juga input untuk lalu lintas live.

Untuk mendukung kasus penggunaan itu, selain menulis lokasi pengguna saat ini ke database, kita mencatat informasi ini ke message queue seperti Kafka. Kafka adalah platform streaming data latensi rendah dan throughput tinggi yang dirancang untuk feed data real-time. Gambar 15 menunjukkan cara Kafka dipakai di desain yang ditingkatkan.

![Arsitektur aliran data lokasi: mobile user → load balancer → Location Service → User Location DB; data masuk Kafka, lalu didistribusikan ke Traffic Update Service (Traffic DB), ML Service for Personalization (Personalization DB), Routing Tile Processing Service (Routing Tiles), dan Analytics (Analytics DB).](/system-design/assets/19/fig-15.svg)

*Gambar 15 Data lokasi dipakai layanan lain*

Layanan lain mengonsumsi stream data lokasi dari Kafka untuk berbagai kasus. Misalnya, live traffic service mencerna stream output dan memperbarui database lalu lintas live. Routing tile processing service memperbaiki peta dunia dengan mendeteksi jalan baru atau yang ditutup dan memperbarui routing tile terkait di object storage. Layanan lain juga bisa memanfaatkan stream untuk tujuan berbeda.

#### Rendering peta

Di bagian ini, kita mendalami map tile yang telah dihitung dan optimasi rendering peta. Keduanya terutama terinspirasi karya Google Design [5].

##### Tile yang telah dihitung

Seperti disebut sebelumnya, ada set map tile berbeda di berbagai level zoom untuk memberi tingkat detail peta yang sesuai berdasarkan ukuran viewport dan level zoom klien. Google Maps memakai 21 level zoom (Tabel 1). Kita juga memakainya.

Level 0 adalah level paling diperkecil. Seluruh peta direpresentasikan satu tile berukuran 256 * 256 piksel.

Dengan tiap kenaikan level zoom, jumlah map tile berlipat dua di arah utara-selatan dan timur-barat, sementara tiap tile tetap 256 * 256 piksel. Seperti ditunjukkan Gambar 16, pada level zoom 1 ada 2 x 2 tile dengan total resolusi gabungan 512 * 512 piksel. Pada level zoom 2 ada 4 x 4 tile dengan total resolusi 1024 * 1024 piksel. Dengan tiap kenaikan, seluruh set tile punya 4x piksel dibanding level sebelumnya. Bertambahnya jumlah piksel memberi tingkat detail makin tinggi. Ini memungkinkan klien merender peta pada granularitas terbaik sesuai level zoom, tanpa memakai bandwidth berlebihan untuk mengunduh tile dengan detail berlebih.

![Struktur quadtree level zoom: Zoom 0 satu tile 256px; Zoom 1 empat tile 256px (512px); Zoom 2 enam belas tile 256px (1024px), dengan label biner per kuadran.](/system-design/assets/19/fig-16.png)

*Gambar 16 Level zoom*

##### Optimasi: pakai vector

Dengan perkembangan dan implementasi WebGL, satu perbaikan potensial adalah mengubah desain dari mengirim gambar lewat jaringan menjadi mengirim informasi vector (path dan poligon). Klien menggambar path dan poligon dari informasi vector.

Satu keuntungan jelas vector tile adalah data vector terkompresi jauh lebih baik daripada gambar. Penghematan bandwidth signifikan.

Manfaat yang kurang jelas: vector tile memberi pengalaman zoom jauh lebih baik. Dengan gambar raster, saat klien zoom dari satu level ke level lain, semuanya melar dan terlihat pikselated. Efek visualnya mengganggu. Dengan gambar vector, klien bisa menskalakan tiap elemen dengan tepat, memberi pengalaman zoom jauh lebih mulus.

#### Navigation service

Berikutnya, mari mendalami navigation service. Service ini bertanggung jawab menemukan rute tercepat. Diagram desainnya ditunjukkan Gambar 17.

![Arsitektur navigation service: mobile user → Navigation Service → Geocoding Service (Geocoding DB) → Route Planner Service; Route Planner memakai Ranker (Filter Service), Shortest Path Service (Routing Tiles), dan ETA Service (Traffic DB yang diperbarui Update Traffic Service).](/system-design/assets/19/fig-17.svg)

*Gambar 17 Navigation service*

Mari bahas tiap komponen sistem.

##### Geocoding service

Pertama, kita butuh service untuk mengubah alamat menjadi lokasi pasangan latitude dan longitude. Alamat bisa dalam berbagai format, misalnya nama tempat atau alamat teks.

Berikut contoh request dan response dari geocoding API Google.

**Request**:

```
https://maps.googleapis.com/maps/api/geocode/json?address=1600+Amphitheatre+Parkway,+Mountain+View,+CA
```

**Response JSON:**

```
{
   "results" : [
      {
         "formatted_address" : "1600 Amphitheatre Parkway, Mountain View, CA 94043, USA",
         "geometry" : {
            "location" : {
               "lat" : 37.4224764,
               "lng" : -122.0842499
            },
            "location_type" : "ROOFTOP",
            "viewport" : {
               "northeast" : {
                  "lat" : 37.4238253802915,
                  "lng" : -122.0829009197085
               },
               "southwest" : {
                  "lat" : 37.4211274197085,
                  "lng" : -122.0855988802915
               }
            }
         },
         "place_id" : "ChIJ2eUgeAK6j4ARbn5u_wAGqWA",
         "plus_code": {
            "compound_code": "CWC8+W5 Mountain View, California, United States",
            "global_code": "849VCWC8+W5"
         },
         "types" : [ "street_address" ]
      }
   ],
   "status" : "OK"
}
```

Navigation service memanggil service ini untuk geocode origin dan destination sebelum meneruskan pasangan latitude/longitude ke layanan hilir untuk mencari rute.

##### Route planner service

Service ini menghitung rute yang disarankan, dioptimalkan untuk waktu tempuh sesuai lalu lintas dan kondisi jalan saat ini. Ia berinteraksi dengan beberapa service yang dibahas berikutnya.

##### Shortest-path service

Shortest-path service menerima origin dan destination dalam pasangan lat/lng dan mengembalikan top-k jalur terpendek tanpa mempertimbangkan lalu lintas atau kondisi saat ini. Perhitungan ini hanya bergantung pada struktur jalan. Di sini caching rute bisa bermanfaat karena graph jarang berubah.

Shortest-path service menjalankan variasi algoritma pencarian jalur A* terhadap routing tile di object storage. Gambarannya:

- Algoritma menerima origin dan destination dalam pasangan lat/lng. Pasangan itu dikonversi ke geohash yang lalu dipakai memuat titik awal dan akhir routing tile.

- Algoritma mulai dari routing tile asal, melintasi struktur data graph, dan memuat tile tetangga tambahan dari object store (atau cache lokal jika pernah dimuat) saat memperluas area pencarian. Perlu dicatat ada koneksi dari satu level tile ke level lain yang menutupi area sama. Begitulah algoritma bisa "masuk" ke tile lebih besar yang hanya berisi jalan tol, misalnya. Algoritma terus memperluas pencarian dengan memuat tile tetangga (atau tile resolusi berbeda) sesuai kebutuhan sampai menemukan sekumpulan rute terbaik.

Gambar 18 memberi gambaran konseptual tile yang dipakai dalam penelusuran graph.

![Bagian peta dengan titik Start dan End terhubung garis tebal berkelok melewati jalan; peta dibagi grid teal besar yang masing-masing berisi grid merah kecil.](/system-design/assets/19/fig-18.webp)

*Gambar 18 Penelusuran graph*

##### ETA service

Setelah route planner menerima daftar kemungkinan jalur terpendek, ia memanggil ETA service untuk tiap kemungkinan rute dan mendapat estimasi waktu. Untuk itu, ETA service memakai machine learning untuk memprediksi ETA berdasarkan lalu lintas saat ini dan data historis.

Salah satu tantangannya, kita tidak hanya butuh data lalu lintas real-time tetapi juga memprediksi kondisi lalu lintas 10 atau 20 menit ke depan. Tantangan seperti ini perlu diselesaikan di level algoritmik dan tidak dibahas di bagian ini. Jika tertarik, rujuk [16] dan [17].

**Ranker service**

Terakhir, setelah route planner memperoleh prediksi ETA, ia meneruskan info ke ranker untuk menerapkan filter yang ditentukan pengguna. Contoh filter termasuk opsi menghindari jalan tol atau jalan tol bebas hambatan. Ranker service lalu mengurutkan rute dari tercepat ke terlambat dan mengembalikan top-k hasil ke navigation service.

##### Updater services

Service ini memanfaatkan stream pembaruan lokasi Kafka dan memperbarui secara asinkron beberapa database penting agar tetap mutakhir. Contohnya database lalu lintas dan routing tile.

Routing tile processing service bertanggung jawab mengubah dataset jalan dengan jalan baru dan penutupan jalan menjadi set routing tile yang terus diperbarui. Ini membantu shortest path service lebih akurat.

Traffic update service mengekstrak kondisi lalu lintas dari stream pembaruan lokasi yang dikirim pengguna aktif. Wawasan ini dimasukkan ke database lalu lintas live. Ini memungkinkan ETA service memberi estimasi lebih akurat.

##### Perbaikan: ETA adaptif dan rerouting

Desain saat ini tidak mendukung ETA adaptif dan rerouting. Untuk mengatasinya, server harus melacak semua pengguna yang sedang bernavigasi dan memperbarui ETA mereka terus-menerus setiap kali kondisi lalu lintas berubah. Di sini kita perlu menjawab beberapa pertanyaan penting:

- Bagaimana melacak pengguna yang sedang bernavigasi?

- Bagaimana menyimpan data agar bisa efisien menemukan pengguna yang terdampak perubahan lalu lintas di antara jutaan rute navigasi?

Mari mulai dengan solusi naif. Pada Gambar 19, rute navigasi user_1 direpresentasikan routing tile r_1, r_2, r_3, …, r_7.

![Tujuh region r_1 sampai r_7: r_1 (origin) dan r_7 (destination), r_1–r_4 berderet horizontal, r_5 dan r_6 di bawah r_4, r_7 di kanan r_6.](/system-design/assets/19/fig-19.svg)

*Gambar 19 Rute navigasi*

Database menyimpan pengguna yang sedang bernavigasi dan info rute seperti ini:

user_1: r_1, r_2, r_3, …, r_k

user_2: r_4, r_6, r_9, …, r_n

user_3: r_2, r_8, r_9, …, r_m

…

user_n: r_2, r_10, r21, ..., r_l

Anggap ada insiden lalu lintas di routing tile 2 (r_2). Untuk mencari tahu pengguna mana yang terdampak, kita memindai tiap baris dan memeriksa apakah routing tile 2 ada di daftar routing tile-nya (lihat contoh).

user_1: r_1, **r_2**, r_3, …, r_k

user_2: r_4, r_6, r_9, …, r_n

user_3: **r_2**, r_8, r_9, …, r_m

…

user_n: **r_2**, r_10, r_21, ..., r_l

Anggap jumlah baris tabel adalah *n* dan panjang rata-rata rute navigasi adalah *m*. Kompleksitas waktu menemukan semua pengguna terdampak perubahan lalu lintas adalah O(n * m).

Bisakah dibuat lebih cepat? Mari jelajahi pendekatan berbeda. Untuk tiap pengguna yang sedang bernavigasi, kita menyimpan routing tile saat ini, routing tile pada level resolusi berikutnya yang memuatnya, dan secara rekursif menemukan routing tile pada level resolusi berikutnya sampai kita juga menemukan tujuan pengguna di tile tersebut (Gambar 20). Dengan begitu, kita mendapat baris tabel database seperti ini:

user_1, r_1, super(r_1), super(super(r_1)), …

![Sistem routing berjenjang tiga level: tile level atas hanya memuat origin, tile level 1 (grid 2x2) memuat origin, tile level 2 (grid 2x2) memuat origin dan destination.](/system-design/assets/19/fig-20.svg)

*Gambar 20 Membangun routing tile*

Untuk mencari tahu apakah pengguna terdampak perubahan lalu lintas, kita hanya perlu memeriksa apakah routing tile ada di dalam routing tile terakhir pada satu baris database. Jika tidak, pengguna tidak terdampak. Jika ya, pengguna terdampak. Dengan begitu, kita bisa cepat menyaring banyak pengguna.

Pendekatan ini belum menentukan apa yang terjadi saat lalu lintas lancar kembali. Misalnya, jika routing tile 2 lancar dan pengguna bisa kembali ke rute lama, bagaimana pengguna tahu rerouting tersedia? Salah satu ide adalah melacak semua kemungkinan rute untuk pengguna yang bernavigasi, menghitung ETA secara berkala, dan memberi tahu pengguna jika ditemukan rute baru dengan ETA lebih pendek.

**Protokol pengiriman**

Realitanya, selama navigasi kondisi rute bisa berubah dan server perlu cara andal mendorong data ke klien mobile. Untuk protokol pengiriman server ke klien, opsi kita mencakup mobile push notification, long polling, WebSocket, dan Server-Sent Events (SSE).

- Mobile push notification bukan opsi bagus karena ukuran payload sangat terbatas (4.096 byte untuk iOS) dan tidak mendukung aplikasi web.

- WebSocket umumnya dianggap lebih baik daripada long polling karena jejaknya di server sangat ringan.

- Karena mobile push notification dan long polling sudah disingkirkan, pilihannya terutama antara WebSocket dan SSE. Keduanya bisa bekerja, tetapi kita condong ke WebSocket karena mendukung komunikasi dua arah, dan fitur seperti last-mile delivery mungkin butuh komunikasi real-time dua arah.

Untuk detail ETA dan rerouting, rujuk [16].

Sekarang semua bagian desain sudah terkumpul. Lihat desain terbaru di Gambar 21.

![Desain final: mobile user → navigation service, geocoding, route planner (shortest path, ranker/filter, ETA), Adaptive ETA & Rerouting (WebSocket), location service → Kafka → updater services (Traffic DB, Routing tile processing); CDN untuk precomputed map images.](/system-design/assets/19/fig-21.svg)

*Gambar 21 Desain final*

## Langkah 4 - Penutup

Di bab ini, kita merancang aplikasi Google Maps sederhana dengan fitur utama seperti pembaruan lokasi, ETA, perencanaan rute, dan rendering peta. Jika tertarik memperluas sistem, satu perbaikan potensial adalah menyediakan kemampuan navigasi multi-perhentian untuk pelanggan enterprise. Misalnya, untuk sekumpulan tujuan, kita harus menemukan urutan optimal mengunjungi semuanya dan memberikan navigasi yang tepat berdasarkan kondisi lalu lintas live. Ini berguna untuk layanan pengiriman seperti Door Dash, Uber, Lyft, dan sebagainya.

Selamat karena sudah sampai sejauh ini! Tepuk punggung sendiri. Kerja bagus!

## Ringkasan bab

![Pohon ringkasan desain Google Maps: akar Google Maps bercabang ke Langkah 1 (kebutuhan fungsional: pembaruan lokasi pengguna, layanan navigasi, rendering peta; non-fungsional: akurasi tinggi, navigasi mulus, penggunaan data), estimasi (penyimpanan, traffic server), sistem posisi; Langkah 2 (Dasar-Dasar Peta: geocoding, geohashing, routing tile); Langkah 3 (desain tingkat tinggi, data: lokasi pengguna, tempat, gambar yang telah dihitung; services: location, navigation); Langkah 4 (penutup, referensi).](/system-design/assets/19/fig-22.webp)

## Bahan referensi

[1] Google Maps: [https://developers.google.com/maps?hl=en_US](https://developers.google.com/maps?hl=en_US)

[2] Google Maps Platform: [https://cloud.google.com/maps-platform/](https://cloud.google.com/maps-platform/)

[3] Stamen Design: [http://maps.stamen.com](http://maps.stamen.com/)

[4] OpenStreetMap: [https://www.openstreetmap.org](https://www.openstreetmap.org/)

[5] Prototyping a Smoother Map: [https://medium.com/google-design/google-maps-cb0326d165f5](https://medium.com/google-design/google-maps-cb0326d165f5)

[6] Mercator projection: [https://en.wikipedia.org/wiki/Mercator_projection](https://en.wikipedia.org/wiki/Mercator_projection)

[7] Peirce quincuncial projection: [https://en.wikipedia.org/wiki/Peirce_quincuncial_projection](https://en.wikipedia.org/wiki/Peirce_quincuncial_projection)

[8] Gall–Peters projection: [https://en.wikipedia.org/wiki/Gall%E2%80%93Peters_projection](https://en.wikipedia.org/wiki/Gall%E2%80%93Peters_projection)

[9] Winkel tripel projection: [https://en.wikipedia.org/wiki/Winkel_tripel_projection](https://en.wikipedia.org/wiki/Winkel_tripel_projection)

[10] Address geocoding: [https://en.wikipedia.org/wiki/Address_geocoding](https://en.wikipedia.org/wiki/Address_geocoding)

[11] Geohashing: [https://kousiknath.medium.com/system-design-design-a-geo-spatial-index-for-real-time-location-search-10968fe62b9c](https://kousiknath.medium.com/system-design-design-a-geo-spatial-index-for-real-time-location-search-10968fe62b9c)

[12] HTTP keep-alive: [https://en.wikipedia.org/wiki/HTTP_persistent_connection](https://en.wikipedia.org/wiki/HTTP_persistent_connection)

[13] Directions API: [https://developers.google.com/maps/documentation/directions/start?hl=en_US](https://developers.google.com/maps/documentation/directions/start?hl=en_US)

[14] Adjacency list: [https://en.wikipedia.org/wiki/Adjacency_list](https://en.wikipedia.org/wiki/Adjacency_list)

[15] CAP theorem: [https://en.wikipedia.org/wiki/CAP_theorem](https://en.wikipedia.org/wiki/CAP_theorem)

[16] ETAs with GNNs: [https://deepmind.com/blog/article/traffic-prediction-with-advanced-graph-neural-networks](https://deepmind.com/blog/article/traffic-prediction-with-advanced-graph-neural-networks)

[17] Google Maps 101: How AI helps predict traffic and determine routes: [https://blog.google/products/maps/google-maps-101-how-ai-helps-predict-traffic-and-determine-routes/](https://blog.google/products/maps/google-maps-101-how-ai-helps-predict-traffic-and-determine-routes/)
