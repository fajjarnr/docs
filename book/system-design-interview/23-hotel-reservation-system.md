# Hotel Reservation System

Di bab ini, kita merancang hotel reservation system untuk jaringan hotel seperti Marriott International. Desain dan teknik di bab ini juga berlaku untuk topik wawancara terkait pemesanan lain yang populer:

- Rancang Airbnb

- Rancang flight reservation system

- Rancang movie ticket booking system

## Langkah 1 - Pahami masalah dan tetapkan cakupan desain

Hotel reservation system itu rumit dan komponennya bervariasi tergantung kasus bisnis. Sebelum masuk desain, ajukan pertanyaan klarifikasi untuk mempersempit cakupan.

**Kandidat**: Berapa skala sistemnya?
**Pewawancara**: Anggap kita membangun situs untuk jaringan hotel dengan 5.000 hotel dan total 1 juta kamar.

**Kandidat**: Pelanggan membayar saat memesan atau saat tiba di hotel?
**Pewawancara**: Agar sederhana, mereka membayar penuh saat memesan.

**Kandidat**: Pelanggan hanya memesan kamar lewat situs hotel? Apakah perlu mendukung opsi lain seperti telepon?
**Pewawancara**: Anggap orang bisa memesan lewat situs atau aplikasi hotel.

**Kandidat**: Pelanggan bisa membatalkan reservasi?
**Pewawancara**: Ya.

**Kandidat**: Ada hal lain yang perlu dipertimbangkan?
**Pewawancara**: Ya, kita mengizinkan overbooking 10%. Kalau belum tahu, overbooking berarti hotel menjual lebih banyak kamar daripada yang dimilikinya. Hotel melakukan ini dengan perkiraan sebagian pelanggan akan membatalkan reservasi.

**Kandidat**: Karena waktu terbatas, saya anggap pencarian kamar hotel di luar cakupan. Kita fokus pada fitur berikut.

- Menampilkan halaman terkait hotel.

- Menampilkan halaman detail kamar hotel.

- Memesan kamar.

- Panel admin untuk menambah/menghapus/memperbarui info hotel atau kamar.

- Mendukung fitur overbooking.

**Pewawancara**: Kedengarannya bagus.

**Pewawancara:** Satu lagi, harga kamar hotel berubah dinamis. Harga kamar bergantung pada seberapa penuh hotel diperkirakan pada hari tertentu. Untuk wawancara ini, anggap harga bisa berbeda tiap hari.
**Kandidat**: Baik, saya catat.

Selanjutnya, mari bicarakan kebutuhan non-fungsional terpenting.

### Kebutuhan non-fungsional

- Mendukung konkurensi tinggi. Pada musim puncak atau acara besar, hotel populer bisa punya banyak pelanggan yang mencoba memesan kamar yang sama.

- Latensi moderat. Waktu respons cepat saat pengguna memesan itu ideal, tetapi bisa diterima jika sistem butuh beberapa detik memproses request reservasi.

### Estimasi back-of-the-envelope

- 5.000 hotel dan total 1 juta kamar.

- Anggap 70% kamar terisi dan rata-rata lama menginap 3 hari.

- Estimasi reservasi harian: (1 juta * 0,7) / 3 = 233.333 (dibulatkan ke ~240.000)

- Reservasi per detik = 240.000 / 10^5 detik dalam sehari = ~3. Terlihat rata-rata transaksi reservasi per detik (TPS) tidak tinggi.

Berikutnya, mari hitung kasar QPS semua halaman sistem. Ada tiga langkah dalam alur pelanggan tipikal:

1. Melihat halaman detail hotel/kamar. Pengguna menjelajah halaman ini (query).

2. Melihat halaman pemesanan. Pengguna mengonfirmasi detail pemesanan seperti tanggal, jumlah tamu, info pembayaran sebelum memesan (query).

3. Memesan kamar. Pengguna menekan tombol "book" dan kamar dipesan (transaksi).

Anggap sekitar 10% pengguna melanjutkan ke langkah berikutnya dan 90% berhenti sebelum langkah akhir. Kita juga menganggap tidak ada fitur prefetching (memuat konten sebelum pengguna mencapai langkah berikutnya). Gambar 1 menunjukkan estimasi kasar QPS untuk tiap langkah. Karena TPS reservasi akhir 3, kita bisa menghitung mundur sepanjang funnel. QPS halaman konfirmasi order adalah 30 dan QPS halaman detail 300.

![Funnel QPS: View hotel/room detail QPS=300 → Order booking page QPS=30 → Reserve rooms QPS=3.](/system-design/assets/23/fig-01.svg)

*Gambar 1 Distribusi QPS*

## Langkah 2 - Usulkan desain tingkat tinggi dan dapatkan persetujuan

Di bagian ini, kita bahas:

- Desain API

- Model data

- Desain tingkat tinggi

### Desain API

Kita jelajahi desain API hotel reservation system. API terpenting dicantumkan berikut dengan konvensi RESTful.

Catatan: bab ini berfokus pada desain hotel reservation system. Untuk situs hotel lengkap, desainnya perlu menyediakan fitur intuitif agar pelanggan bisa mencari kamar berdasarkan banyak kriteria. API fitur pencarian itu penting tetapi tidak menantang secara teknis, jadi di luar cakupan bab ini.

**API terkait hotel**

| **API** | **Detail** |
|---|---|
| GET /v1/hotels/ID | Mendapatkan informasi rinci sebuah hotel. |
| POST /v1/hotels | Menambah hotel baru. API hanya untuk staf hotel. |
| PUT /v1/hotels/ID | Memperbarui informasi hotel. API hanya untuk staf hotel. |
| DELETE /v1/hotels/ID | Menghapus hotel. API hanya untuk staf hotel. |

Tabel 1 API terkait hotel

**API terkait kamar**

| **API** | **Detail** |
|---|---|
| GET /v1/hotels/ID/rooms/ID | Mendapatkan informasi rinci sebuah kamar. |
| POST /v1/hotels/ID/rooms | Menambah kamar. API hanya untuk staf hotel. |
| PUT /v1/hotels/ID/rooms/ID | Memperbarui informasi kamar. API hanya untuk staf hotel. |
| DELETE /v1/hotels/ID/rooms/ID | Menghapus kamar. API hanya untuk staf hotel. |

Tabel 2 API terkait kamar

**API terkait reservasi**

| **API** | **Detail** |
|---|---|
| GET /v1/reservations | Mendapatkan riwayat reservasi pengguna yang login. |
| GET /v1/reservations/ID | Mendapatkan informasi rinci sebuah reservasi. |
| POST /v1/reservations | Membuat reservasi baru. |
| DELETE /v1/reservations/ID | Membatalkan reservasi. |

Tabel 3 API terkait reservasi

Membuat reservasi baru adalah fitur sangat penting. Parameter request untuk membuat reservasi baru (POST /v1/reservations) bisa seperti ini.

```
{
  "startDate":"2021-04-28",
  "endDate":"2021-04-30",
  "hotelID":"245",
  "roomID":"U12354673389",
  "reservationID":"13422445"
}
```

Catatan: *reservationID* dipakai sebagai idempotency key untuk mencegah double booking. Double booking berarti beberapa reservasi dibuat untuk kamar dan hari yang sama. Detailnya dijelaskan di "Concurrency issue" pada bagian pendalaman desain.

### Model data

Sebelum memutuskan database, mari periksa pola akses data. Untuk hotel reservation system, kita perlu mendukung query berikut:

Query 1: Melihat informasi rinci sebuah hotel.

Query 2: Menemukan tipe kamar yang tersedia untuk rentang tanggal tertentu.

Query 3: Mencatat reservasi.

Query 4: Mencari reservasi atau riwayat reservasi.

Dari estimasi back-of-the-envelope, skala sistem tidak besar, tetapi kita perlu siap menghadapi lonjakan traffic saat acara besar. Dengan kebutuhan itu, kita memilih database relasional karena:

- Database relasional cocok untuk alur kerja read-heavy dan write jarang. Sebab jumlah pengguna yang mengunjungi situs/aplikasi hotel beberapa orde magnitudo lebih tinggi daripada yang benar-benar memesan. Database NoSQL umumnya dioptimalkan untuk penulisan, dan database relasional sudah cukup baik untuk alur kerja read-heavy.

- Database relasional memberi jaminan ACID (atomicity, consistency, isolation, durability). Properti ACID penting untuk sistem reservasi. Tanpanya, tidak mudah mencegah masalah seperti saldo negatif, double charge, double reservation, dan sebagainya. Properti ACID membuat kode aplikasi jauh lebih sederhana dan sistem lebih mudah dipahami. Database relasional biasanya memberi jaminan ini.

- Database relasional mudah memodelkan data. Struktur data bisnisnya sangat jelas dan relasi antar entitas (hotel, room, room_type, dan sebagainya) stabil. Model data seperti ini mudah dimodelkan database relasional.

Sekarang database relasional dipilih, mari jelajahi desain skemanya. Gambar 2 menunjukkan desain skema yang lugas dan cara paling natural bagi banyak kandidat memodelkan hotel reservation system.

![Skema ER: Hotel Service (hotel: hotel_id PK, name, address, location); Rate Service (room_type_rate: hotel_id PK, date PK, rate); Guest Service (guest: guest_id PK, first_name, last_name, email); Reservation Service (reservation: reservation_id PK, hotel_id, room_id, start_date, end_date, status, guest_id).](/system-design/assets/23/fig-02.png)

*Gambar 2 Skema database*

Sebagian besar atribut jelas dengan sendirinya; kami hanya menjelaskan field *status* di tabel reservation. Field *status* bisa berada di salah satu state: pending, paid, refunded, canceled, rejected. State machine-nya ditunjukkan Gambar 3.

![State machine status: Pending → Paid → Refunded, Pending → Canceled, Pending → Rejected.](/system-design/assets/23/fig-03.svg)

*Gambar 3 Status reservasi*

Skema ini punya masalah besar. Model data ini cocok untuk perusahaan seperti Airbnb karena *room_id* (mungkin disebut *listing_id*) diberikan saat pengguna memesan. Namun tidak untuk hotel. Pengguna sebenarnya memesan **tipe kamar** di hotel tertentu, bukan kamar spesifik. Misalnya tipe kamar bisa standard room, king-size room, queen-size room dengan dua tempat tidur queen, dan sebagainya. Nomor kamar diberikan saat tamu check-in, bukan saat reservasi. Model data perlu diperbarui untuk kebutuhan ini. Lihat "Improved data model" di pendalaman desain untuk detailnya.

### Desain tingkat tinggi

Kita memakai arsitektur microservice untuk hotel reservation system ini. Beberapa tahun terakhir arsitektur microservice sangat populer. Perusahaan yang memakainya termasuk Amazon, Netflix, Uber, Airbnb, Twitter, dan sebagainya. Jika ingin tahu lebih banyak manfaat arsitektur microservice, lihat sumber bagus berikut [1] [2].

Desain kita dimodelkan dengan arsitektur microservice dan diagram tingkat tingginya ditunjukkan Gambar 4.

![Arsitektur hotel booking: Eksternal (user mobile → CDN → Public API Gateway → Hotel/Rate/Reservation/Payment Service; Admin → Internal API), Internal (Hotel Management Service → Hotel DB/Cache, Rate DB, Reservation DB, Payment DB).](/system-design/assets/23/fig-04.svg)

*Gambar 4 Desain tingkat tinggi*

Mari bahas tiap komponen dari atas ke bawah.

- User: pengguna memesan kamar hotel di ponsel atau komputer.

- Admin (staf hotel): staf berwenang melakukan operasi administratif seperti refund pelanggan, membatalkan reservasi, memperbarui info kamar, dan sebagainya.

- CDN (content delivery network): untuk waktu muat lebih baik, CDN dipakai meng-cache semua aset statis termasuk bundle JavaScript, gambar, video, HTML, dan sebagainya.

- Public API Gateway: layanan terkelola penuh yang mendukung rate limiting, autentikasi, dan sebagainya. API gateway dikonfigurasi mengarahkan request ke layanan tertentu berdasarkan endpoint. Misalnya request ke halaman utama hotel diarahkan ke hotel service dan request memesan kamar ke reservation service.

- Internal APIs: API ini hanya tersedia untuk staf hotel berwenang, diakses lewat perangkat lunak atau situs internal. Biasanya juga dilindungi VPN (virtual private network).

- Hotel Service: menyediakan info rinci hotel dan kamar. Data hotel dan kamar umumnya statis sehingga mudah di-cache.

- Rate Service: menyediakan tarif kamar untuk berbagai tanggal mendatang. Fakta menarik industri hotel: harga kamar bergantung pada seberapa penuh hotel diperkirakan pada hari tertentu.

- Reservation Service: menerima request reservasi dan memesan kamar hotel. Layanan ini juga melacak inventory kamar saat kamar dipesan atau reservasi dibatalkan.

- Payment Service: mengeksekusi pembayaran pelanggan dan memperbarui status reservasi menjadi "paid" saat transaksi berhasil, atau "rejected" jika gagal.

- Hotel Management Service: hanya untuk staf hotel berwenang. Staf hotel bisa melihat catatan reservasi mendatang, memesan kamar untuk pelanggan, membatalkan reservasi, dan sebagainya.

Agar jelas, Gambar 4 melewatkan banyak panah interaksi antarmicroservice. Misalnya, seperti ditunjukkan Gambar 5, seharusnya ada panah antara Reservation service dan Rate service. Reservation service meng-query Rate service untuk tarif kamar, dipakai menghitung total biaya kamar reservasi. Contoh lain, seharusnya banyak panah menghubungkan Hotel Management Service dengan sebagian besar layanan lain. Saat admin membuat perubahan lewat Hotel Management Service, request diteruskan ke layanan yang benar-benar memiliki data untuk menangani perubahan.

![Dua arsitektur: kiri Reservation Service → Rate Service; kanan Hotel Management Service → Hotel/Rate/Reservation/... Service.](/system-design/assets/23/fig-05.svg)

*Gambar 5 Koneksi antarservice*

Untuk sistem produksi, komunikasi antarservice sering memakai framework remote procedure call (RPC) modern dan berperforma tinggi seperti gRPC. Ada banyak manfaat memakai framework seperti itu. Untuk mempelajari gRPC secara khusus, lihat [3].

## Langkah 3 - Pendalaman desain

Sekarang desain tingkat tinggi sudah dibahas, mari masuk lebih dalam ke:

- Model data yang ditingkatkan

- Masalah konkurensi

- Penskalaan sistem

- Menyelesaikan inkonsistensi data di arsitektur microservice

### Model data yang ditingkatkan

Seperti disebut di desain tingkat tinggi, saat memesan kamar hotel kita sebenarnya memesan tipe kamar, bukan kamar spesifik. Apa yang perlu diubah pada API dan skema untuk mengakomodasi ini?

Untuk API reservasi, roomID diganti roomTypeID di parameter request. API untuk memesan kamar jadi seperti ini:

```
POST /v1/reservations
```

Parameter request:

```
{
  "startDate":"2021-04-28",
  "endDate":"2021-04-30",
  "hotelID":"245",
  "roomTypeID":"12354673389",
  "roomCount":"3",
  "reservationID":"13422445"
}
```

Skema terbarunya ditunjukkan Gambar 6.

![Skema ER diperbarui: Hotel Service (hotel, room: room_id PK, room_type_id, floor, number, hotel_id, name, is_available); Rate Service (room_type_rate); Guest Service (guest); Reservation Service (room_type_inventory, reservation).](/system-design/assets/23/fig-06.webp)

*Gambar 6 Skema terbaru*

Mari bahas beberapa tabel terpenting.

**room**: berisi informasi kamar.

**room_type_rate**: menyimpan data harga untuk tipe kamar tertentu pada tanggal mendatang.

**reservation**: mencatat data reservasi tamu.

**room_type_inventory**: menyimpan data inventory kamar hotel. Tabel ini sangat penting untuk sistem reservasi, jadi mari periksa tiap kolomnya.

- hotel_id: ID hotel

- room_type_id: ID tipe kamar.

- date: satu tanggal.

- total_inventory: jumlah total kamar dikurangi kamar yang sementara dikeluarkan dari inventory. Sebagian kamar mungkin ditarik dari pasar untuk perawatan.

- total_reserved: jumlah total kamar yang dipesan untuk *hotel_id*, *room_type_id,* dan *date* tersebut.

Ada cara lain merancang tabel *room_type_inventory*, tetapi satu baris per tanggal memudahkan pengelolaan reservasi dalam rentang tanggal dan query. Seperti ditunjukkan Gambar 6, (*hotel_id, room_type_id, date*) adalah composite primary key. Baris tabel diisi lebih dulu dengan query data inventory untuk semua tanggal mendatang dalam 2 tahun. Ada job harian terjadwal yang mengisi inventory saat tanggal bergerak maju.

Sekarang skema selesai, mari estimasi volume penyimpanannya. Seperti di estimasi back-of-the-envelope, ada 5.000 hotel. Anggap tiap hotel punya 20 tipe kamar. Itu (5000 hotel * 20 tipe kamar * 2 tahun * 365 hari) = 73 juta baris. 73 juta bukan data besar dan satu database cukup. Namun satu server berarti single point of failure. Untuk ketersediaan tinggi, kita bisa menyiapkan replikasi database lintas beberapa region atau availability zone.

Tabel 4 menunjukkan contoh data tabel "room_type_inventory".

| **hotel_id** | **room_type_id** | **date** | **total_inventory** | **total_reserved** |
|---|---|---|---|---|
| 211 | 1001 | 2021-06-01 | 100 | 80 |
| 211 | 1001 | 2021-06-02 | 100 | 82 |
| 211 | 1001 | 2021-06-03 | 100 | 86 |
| 211 | 1001 | ... | ... | |
| 211 | 1001 | 2023-05-31 | 100 | 0 |
| 211 | 1002 | 2021-06-01 | 200 | 16 |
| 2210 | 101 | 2021-06-01 | 30 | 23 |
| 2210 | 101 | 2021-06-02 | 30 | 25 |

Tabel 4 Contoh data tabel "room_type_inventory"

Tabel *room_type_inventory* dipakai memeriksa apakah pelanggan bisa memesan tipe kamar tertentu. Input dan output reservasi bisa seperti ini:

- Input: startDate (2021-07-01), endDate (2021-07-03), roomTypeId, hotelId, numberOfRoomsToReserve

- Output: True jika tipe kamar yang ditentukan punya inventory dan pengguna bisa memesannya. Jika tidak, false.

Dari sisi SQL, ada dua langkah:

1. Pilih baris dalam rentang tanggal

   ```
SELECT date, total_inventory, total_reserved
FROM room_type_inventory
WHERE room_type_id = ${roomTypeId} AND hotel_id = ${hotelId}
AND date between ${startDate} and ${endDate}
```

   Query ini mengembalikan data seperti ini:

   | **date** | **total_inventory** | **total_reserved** |
   |---|---|---|
   | 2021-07-01 | 100 | 97 |
   | 2021-07-02 | 100 | 96 |
   | 2021-07-03 | 100 | 95 |

   Tabel 5 Inventory hotel

2. Untuk tiap entri, aplikasi memeriksa kondisi berikut:

   ```
if (total_reserved + ${numberOfRoomsToReserve}) <= total_inventory
```

   Jika kondisi bernilai true untuk semua entri, artinya kamar cukup untuk setiap tanggal dalam rentang.

   Salah satu kebutuhannya mendukung overbooking 10%. Dengan skema baru, mudah diimplementasikan:

   ```
if (total_reserved + ${numberOfRoomsToReserve}) <= 110% * total_inventory
```

Saat ini, pewawancara mungkin bertanya lanjut: "jika data reservasi terlalu besar untuk satu database, apa yang Anda lakukan?" Ada beberapa strategi:

- Simpan hanya data reservasi saat ini dan mendatang. Riwayat reservasi tidak sering diakses, jadi bisa diarsipkan dan sebagian dipindah ke cold storage.

- Database sharding. Query paling sering adalah memesan kamar atau mencari reservasi berdasarkan nama. Keduanya mengharuskan memilih hotel dulu, artinya *hotel_id* adalah sharding key yang baik. Data bisa di-shard dengan hash(hotel_id) % number_of_servers.

### Masalah konkurensi

Masalah penting lain adalah double booking. Kita perlu menyelesaikan dua masalah: 1) pengguna yang sama menekan tombol "book" beberapa kali. 2) beberapa pengguna mencoba memesan kamar yang sama bersamaan.

Mari lihat skenario pertama. Seperti ditunjukkan Gambar 7, dua reservasi dibuat.

![Dua klik pengguna menjalankan INSERT INTO RESERVATION dengan data sama, menghasilkan row 1 dan row 2 identik di tabel reservation.](/system-design/assets/23/fig-07.svg)

*Gambar 7 Dua reservasi dibuat*

Ada dua pendekatan umum untuk masalah ini:

- Implementasi sisi klien. Klien bisa mengaburkan, menyembunyikan, atau menonaktifkan tombol "submit" setelah request dikirim. Ini biasanya mencegah double-click. Namun pendekatan ini tidak cukup andal. Misalnya pengguna bisa menonaktifkan JavaScript sehingga melewati pengecekan klien.

- API idempoten. Tambahkan idempotency key di request API reservasi. Panggilan API idempoten jika menghasilkan hasil yang sama berapa kali pun dipanggil. Gambar 8 menunjukkan cara memakai idempotency key (*reservation_id*) untuk menghindari double reservation. Langkah detailnya dijelaskan di bawah.

![Sequence: User → Reservation Service (1 generate reservation order), (2 show reservation page dengan reservation_id); (3a submit reservation) berhasil, (3b submit kedua) gagal karena unique constraint dilanggar.](/system-design/assets/23/fig-08.svg)

*Gambar 8 Unique constraint*

1. Membuat reservation order. Setelah pelanggan mengisi info rinci reservasi (tipe kamar, tanggal check-in, check-out, dan sebagainya) dan menekan tombol "continue", reservation order dibuat reservation service.

2. Sistem membuat reservation order untuk ditinjau pelanggan. *reservation_id* unik dibuat globally unique ID generator dan dikembalikan sebagai bagian respons API. UI langkah ini mungkin seperti ini:

![Halaman konfirmasi Booking.com untuk San Francisco Marriott Marquis Union Square, 7–10 Juli 2021, King Room, rincian biaya kamar $508, pajak 14% $71.12, tourism fee $2.19, city tax 2.25% $11.43, dan form pembayaran.](/system-design/assets/23/fig-09.webp)

*Gambar 9 Halaman konfirmasi (Sumber: [4])*

3a. Submit reservasi 1. *reservation_id* disertakan di request. Ini primary key tabel reservation (Gambar 6). Catatan: idempotency key tidak harus *reservation_id*. Kami memilih *reservation_id* karena sudah ada dan cocok untuk desain kita.

3b. Jika pengguna menekan tombol "Complete my booking" kedua kali, reservasi 2 dikirim. Karena *reservation_id* adalah primary key tabel reservation, kita bisa mengandalkan unique constraint key untuk memastikan tidak terjadi double reservation.

Gambar 10 menjelaskan mengapa double reservation bisa dihindari.

![Unique constraint violation: klik pertama INSERT berhasil (row 1), klik kedua INSERT dengan data sama ditolak karena reservation_id sudah ada.](/system-design/assets/23/fig-10.svg)

*Gambar 10 Pelanggaran unique constraint*

Skenario 2: apa yang terjadi jika beberapa pengguna memesan tipe kamar yang sama bersamaan saat hanya tersisa satu kamar? Perhatikan skenario pada Gambar 11.

![Race condition: User 1 dan User 2 membaca total_inventory=100, total_reserved=99 bersamaan; keduanya memesan dan meng-commit sehingga total_reserved=100 padahal hanya satu kamar tersisa.](/system-design/assets/23/fig-11.svg)

*Gambar 11 Race condition*

1. Anggap isolation level database bukan serializable [5]. User 1 dan User 2 mencoba memesan tipe kamar yang sama bersamaan, tetapi tersisa 1 kamar. Sebut eksekusi User 1 "transaction 1" dan User 2 "transaction 2". Saat itu, hotel berisi 100 kamar dan 99 sudah dipesan.

2. Transaction 2 memeriksa apakah kamar cukup dengan *(total_reserved + rooms_to_book) <= total_inventory*. Karena tersisa 1 kamar, hasilnya true.

3. Transaction 1 memeriksa hal yang sama. Karena tersisa 1 kamar, hasilnya juga true.

4. Transaction 1 memesan kamar dan memperbarui inventory: *reserved_room* menjadi 100.

5. Lalu transaction 2 memesan kamar. Properti **isolation** di ACID berarti transaksi database harus menyelesaikan tugasnya secara independen dari transaksi lain. Jadi perubahan data transaction 1 tidak terlihat oleh transaction 2 sampai transaction 1 selesai (commit). Akibatnya transaction 2 masih melihat *total_reserved* 99 dan memesan kamar dengan memperbarui inventory: *reserved_room* menjadi 100. Sistem akhirnya mengizinkan kedua pengguna memesan kamar padahal hanya tersisa satu.

6. Transaction 1 berhasil commit.

7. Transaction 2 berhasil commit.

Solusi masalah ini umumnya membutuhkan mekanisme locking. Kita jelajahi teknik berikut:

- Pessimistic locking

- Optimistic locking

- Database constraints

Sebelum memperbaikinya, mari lihat pseudo-code SQL untuk memesan kamar. SQL-nya punya dua bagian:

- Memeriksa inventory kamar

- Memesan kamar

   ```
# step 1: check room inventory
SELECT date, total_inventory, total_reserved
FROM room_type_inventory
WHERE room_type_id = ${roomTypeId} AND hotel_id = ${hotelId}
AND date between ${startDate} and ${endDate}

# Untuk setiap entri yang dikembalikan dari langkah 1
if((total_reserved + ${numberOfRoomsToReserve}) > 110% * total_inventory) {
  Rollback
}

# step 2: reserve rooms
UPDATE room_type_inventory
SET total_reserved = total_reserved + ${numberOfRoomsToReserve}
WHERE room_type_id = ${roomTypeId}
AND date between ${startDate} and ${endDate}

Commit
```

#### Opsi 1: Pessimistic locking

Pessimistic locking [6], juga disebut pessimistic concurrency control, mencegah pembaruan bersamaan dengan menaruh lock pada record begitu satu pengguna mulai memperbaruinya. Pengguna lain yang mencoba memperbarui record harus menunggu lock dilepas (perubahan di-commit).

Untuk MySQL, statement "SELECT ... FOR UPDATE" bekerja dengan mengunci baris hasil query. Anggap sebuah transaksi dimulai "transaction 1". Transaksi lain harus menunggu transaction 1 selesai sebelum memulai transaksi lain. Penjelasan rincinya di Gambar 12.

![Pessimistic locking: Transaction 1 (Begin → SELECT FOR UPDATE → UPDATE → Commit) mengunci baris; Transaction 2 menunggu sampai selesai, lalu membaca total_reserved=100.](/system-design/assets/23/fig-12.svg)

*Gambar 12 Pessimistic locking*

Pada Gambar 12, "SELECT ... FOR UPDATE" transaction 2 menunggu transaction 1 selesai karena transaction 1 mengunci baris. Setelah transaction 1 selesai, *total_reserved* menjadi 100, artinya tidak ada kamar untuk User 2.

Kelebihan:

- Mencegah aplikasi memperbarui data yang sedang atau sudah diubah.

- Mudah diimplementasikan dan menghindari konflik dengan menyerialkan pembaruan. Pessimistic locking berguna saat data contention berat.

Kekurangan:

- Deadlock bisa terjadi saat beberapa resource dikunci. Menulis kode aplikasi bebas deadlock bisa menantang.

- Pendekatan ini tidak scalable. Jika transaksi mengunci terlalu lama, transaksi lain tidak bisa mengakses resource. Ini berdampak signifikan pada performa database, terutama jika transaksi berlangsung lama atau melibatkan banyak entitas.

Karena keterbatasan itu, kami tidak merekomendasikan pessimistic locking untuk sistem reservasi.

#### Opsi 2: Optimistic locking

Optimistic locking [7], juga disebut optimistic concurrency control, memungkinkan beberapa pengguna konkuren mencoba memperbarui resource yang sama.

Ada dua cara umum mengimplementasikan optimistic locking: nomor versi dan timestamp. Nomor versi umumnya lebih baik karena jam server bisa tidak akurat seiring waktu. Kita jelaskan cara kerja optimistic locking dengan nomor versi.

Gambar 13 menunjukkan kasus berhasil dan kasus gagal.

![Perbandingan: tanpa konflik (User 1 baca v1 → tulis v2; User 2 baca v2 → tulis v3) dan dengan konflik (keduanya baca v1, User 1 tulis v2, User 2 gagal validasi versi).](/system-design/assets/23/fig-13.svg)

*Gambar 13 Optimistic locking*

1. Kolom baru bernama "version" ditambahkan ke tabel database.

2. Sebelum pengguna mengubah baris database, aplikasi membaca nomor versi baris itu.

3. Saat pengguna memperbarui baris, aplikasi menaikkan nomor versi 1 dan menulisnya kembali.

4. Ada validasi database; nomor versi berikutnya harus tepat 1 lebih besar dari versi saat ini. Transaksi dibatalkan jika validasi gagal, dan pengguna mencoba lagi dari langkah 2.

Optimistic locking biasanya lebih cepat daripada pessimistic karena tidak mengunci database. Namun performanya turun drastis saat konkurensi tinggi.

Untuk memahaminya, anggap banyak klien mencoba memesan kamar bersamaan. Karena tidak ada batas berapa klien bisa membaca jumlah kamar tersedia, semuanya membaca jumlah dan versi yang sama. Saat berbeda klien memesan dan menulis hasilnya kembali, hanya satu yang berhasil, sisanya menerima pesan gagal validasi versi dan harus retry. Di putaran retry berikutnya hanya satu yang berhasil lagi, sisanya retry lagi. Hasil akhirnya benar, tetapi retry berulang memberi pengalaman pengguna yang sangat tidak menyenangkan.

Kelebihan:

- Mencegah aplikasi mengubah data basi.

- Tidak perlu mengunci resource database. Dari sudut pandang database tidak ada locking; sepenuhnya aplikasi yang menangani logika nomor versi.

- Optimistic locking umumnya dipakai saat data contention rendah. Saat konflik jarang, transaksi bisa selesai tanpa biaya mengelola lock.

Kekurangan:

- Performa buruk saat data contention berat.

Optimistic locking adalah opsi bagus untuk hotel reservation system karena QPS reservasi biasanya tidak tinggi.

#### Opsi 3: Database constraints

Pendekatan ini sangat mirip optimistic locking. Mari jelajahi cara kerjanya. Pada tabel *room_type_inventory*, tambahkan constraint:

```
CONSTRAINT `check_room_count` CHECK((`total_inventory - total_reserved` >= 0))
```

Dengan contoh yang sama seperti Gambar 14, saat User 2 mencoba memesan kamar, *total_reserved* menjadi 101, yang melanggar constraint *total_inventory (100) - total_reserved (101) >= 0*. Transaksi di-rollback.

![Database constraint: User 1 dan 2 mengecek inventory (99 terpakai); User 1 berhasil commit; User 2 mencoba commit total_reserved=101 dan gagal karena constraint.](/system-design/assets/23/fig-14.svg)

*Gambar 14 Database constraint*

Kelebihan:

- Mudah diimplementasikan.

- Bekerja baik saat data contention minimal.

Kekurangan:

- Mirip optimistic locking, saat data contention berat bisa terjadi banyak kegagalan. Pengguna mungkin melihat kamar tersedia, tetapi saat mencoba memesan mendapat respons "no rooms available". Pengalaman itu bisa membuat pengguna frustrasi.

- Constraint database tidak mudah di-version-control seperti kode aplikasi.

- Tidak semua database mendukung constraint. Ini bisa menimbulkan masalah saat migrasi ke solusi database lain.

Karena pendekatan ini mudah diimplementasikan dan data contention hotel reservation biasanya tidak tinggi (QPS rendah), ini opsi bagus lain untuk hotel reservation system.

### Skalabilitas

Biasanya beban hotel reservation system tidak tinggi. Namun pewawancara mungkin bertanya lanjut: "bagaimana jika sistem ini dipakai bukan hanya untuk jaringan hotel, tetapi situs travel populer seperti booking.com atau expedia.com?" Dalam kasus itu, QPS bisa 1.000 kali lebih tinggi.

Saat beban tinggi, kita perlu tahu apa yang mungkin menjadi bottleneck. Semua layanan kita stateless, jadi mudah diperluas dengan menambah server. Namun database menyimpan semua state dan tidak bisa diskalakan hanya dengan menambah database. Mari jelajahi cara menskalakan database.

#### Database sharding

Salah satu cara menskalakan database adalah sharding. Idenya membagi data ke beberapa database sehingga masing-masing hanya menyimpan sebagian data.

Saat sharding, kita perlu mempertimbangkan cara mendistribusikan data. Dari bagian model data, sebagian besar query perlu memfilter berdasarkan *hotel_id*. Jadi kesimpulan naturalnya: shard data berdasarkan *hotel_id*. Pada Gambar 15, beban tersebar di 16 shard. Anggap QPS 30.000. Setelah sharding, tiap shard menangani 30.000 / 16 = 1.875 QPS, yang masih dalam kapasitas satu server MySQL.

![Sharding: Reservation Service → Shard 0..15 dengan routing hotel_id % 16.](/system-design/assets/23/fig-15.svg)

*Gambar 15 Database sharding*

#### Caching

Data inventory hotel punya karakteristik menarik: hanya data inventory saat ini dan mendatang yang bermakna karena pelanggan hanya bisa memesan kamar untuk waktu dekat.

Untuk pilihan penyimpanan, idealnya kita punya mekanisme time-to-live (TTL) untuk mengedaluwarsakan data lama secara otomatis. Data historis bisa di-query di database lain. Redis pilihan bagus karena TTL dan kebijakan eviction Least Recently Used (LRU) membantu memakai memori secara optimal.

Jika kecepatan pemuatan dan skalabilitas database menjadi masalah (misalnya pada skala booking.com atau expedia.com), kita bisa menambah lapisan cache di atas database dan memindahkan logika cek inventory dan pesan kamar ke lapisan cache, seperti ditunjukkan Gambar 16. Pada desain ini hanya sebagian kecil request yang mencapai inventory database karena sebagian besar request tidak memenuhi syarat diblokir cache. Satu hal penting: meskipun Redis menunjukkan inventory cukup, kita tetap perlu memeriksa ulang inventory di sisi database sebagai kehati-hatian. Database adalah sumber kebenaran data inventory.

![Caching: Reservation Service → Query inventory (cache) dan Update inventory → Async update cache + Shard 15 (DB).](/system-design/assets/23/fig-16.webp)

*Gambar 16 Caching*

Mari bahas tiap komponen:

**Reservation service**: mendukung API manajemen inventory berikut:

- Query jumlah kamar tersedia untuk hotel ID, tipe kamar, dan rentang tanggal.

- Memesan kamar dengan mengeksekusi *total_reserved + 1*.

- Memperbarui inventory saat pengguna membatalkan reservasi.

**Inventory cache**: semua operasi query inventory dipindah ke cache (Redis) dan data inventory perlu diisi lebih dulu. Cache adalah key-value store dengan struktur:

```
key: hotelID_roomTypeID_{date}
value: jumlah kamar tersedia untuk hotel ID, tipe kamar, dan tanggal tersebut.
```

Untuk hotel reservation system, volume operasi baca (cek inventory) satu orde magnitudo lebih tinggi daripada operasi tulis. Sebagian besar operasi baca dijawab cache.

**Inventory DB**: menyimpan data inventory sebagai sumber kebenaran.

**Tantangan baru akibat cache**

Menambah lapisan cache signifikan meningkatkan skalabilitas dan throughput, tetapi juga menimbulkan tantangan baru: bagaimana menjaga konsistensi data antara database dan cache.

Saat pengguna memesan kamar, dua operasi dijalankan pada happy path:

1. Query inventory kamar untuk tahu apakah tersisa cukup kamar. Query berjalan di inventory cache.

2. Memperbarui data inventory. Inventory DB diperbarui dulu. Perubahannya lalu disebarkan ke cache secara asinkron. Pembaruan cache asinkron ini bisa dipanggil kode aplikasi yang memperbarui cache setelah data disimpan ke database. Bisa juga disebarkan memakai change data capture (CDC) [8]. CDC adalah mekanisme yang membaca perubahan data dari database dan menerapkannya ke sistem data lain. Solusi umumnya Debezium [9]. Ia memakai source connector untuk membaca perubahan dari database dan menerapkannya ke solusi cache seperti Redis [10].

Karena data inventory diperbarui di database dulu, ada kemungkinan cache tidak mencerminkan data terbaru. Misalnya cache menyatakan masih ada kamar kosong padahal database bilang kamar habis, atau sebaliknya.

Jika dipikir cermat, inkonsistensi antara inventory cache dan database sebenarnya tidak masalah selama database melakukan validasi akhir inventory.

Contoh: cache menyatakan masih ada kamar kosong, tetapi database bilang tidak. Pengguna yang query inventory melihat kamar tersedia, lalu mencoba memesannya. Saat request mencapai inventory database, database memvalidasi dan menemukan kamar habis. Klien menerima error bahwa orang lain baru saja memesan kamar terakhir. Saat pengguna me-refresh, kemungkinan besar ia melihat kamar habis karena database sudah menyinkronkan inventory ke cache sebelum tombol refresh ditekan.

Kelebihan:

- Beban database berkurang. Karena query baca dijawab cache, beban database signifikan berkurang.

- Performa tinggi. Query baca sangat cepat karena hasil diambil dari memori.

Kekurangan:

- Menjaga konsistensi data antara database dan cache itu sulit. Kita perlu memikirkan cermat bagaimana inkonsistensi ini memengaruhi pengalaman pengguna.

### Konsistensi data antarlayanan

Dalam arsitektur monolitik tradisional [11], database relasional bersama dipakai untuk memastikan konsistensi data. Pada desain microservice, kita memilih pendekatan hibrida dengan Reservation Service menangani API reservasi dan inventory sehingga tabel inventory dan reservasi berada di database relasional yang sama. Seperti dijelaskan di bagian "Concurrency Issues", susunan ini memungkinkan kita memanfaatkan properti ACID database relasional untuk menangani dengan elegan banyak masalah konkurensi dalam alur reservasi.

Namun, jika pewawancara Anda puritan microservice, mereka mungkin menantang pendekatan hibrida ini. Menurut mereka, di arsitektur microservice tiap layanan punya database sendiri, seperti di sisi kanan Gambar 17.

![Monolitik vs microservice: kiri Reservation/Inventory/Payment Service → satu Hotel DB; kanan tiap service → Reservation DB, Inventory DB, Payment DB sendiri.](/system-design/assets/23/fig-17.svg)

*Gambar 17 Monolitik vs microservice*

Desain murni ini menimbulkan banyak masalah konsistensi data. Karena ini pertama kali kita membahas microservice, mari jelaskan bagaimana dan mengapa itu terjadi. Agar mudah dipahami, hanya dua layanan dipakai dalam diskusi. Di dunia nyata, bisa ada ratusan microservice dalam satu perusahaan. Pada arsitektur monolitik, seperti ditunjukkan Gambar 18, berbagai operasi bisa dibungkus dalam satu transaksi untuk memastikan properti ACID.

![Monolithic architecture: User → Database; Manage room inventory dan Reserve room masing-masing mendapat respons, keduanya dalam satu transaksi.](/system-design/assets/23/fig-18.svg)

*Gambar 18 Arsitektur monolitik*

Namun di arsitektur microservice, tiap layanan punya database sendiri. Satu operasi yang secara logis atomik bisa melintasi beberapa layanan. Artinya kita tidak bisa memakai satu transaksi untuk memastikan konsistensi. Seperti ditunjukkan Gambar 19, jika operasi update gagal di reservation database, jumlah kamar yang dipesan di inventory database perlu di-rollback. Umumnya hanya ada satu happy path, tetapi banyak kasus gagal yang bisa menyebabkan inkonsistensi data.

![Microservice architecture: User → Inventory Service (Manage room inventory) dan User → Reservation Service (Reserve room); masing-masing transaksi terpisah, sehingga kegagalan reservasi tidak otomatis membatalkan inventory.](/system-design/assets/23/fig-19.svg)

*Gambar 19 Arsitektur microservice*

Untuk mengatasi inkonsistensi data, berikut ringkasan tingkat tinggi teknik yang terbukti di industri. Detailnya bisa dibaca di bahan referensi.

- Two-phase commit (2PC) [12]. 2PC adalah protokol database untuk menjamin commit transaksi atomik lintas beberapa node, yaitu semua node berhasil atau semua gagal. Karena 2PC protokol blocking, kegagalan satu node memblokir kemajuan sampai node pulih. Performanya tidak bagus.

- Saga. Saga adalah urutan transaksi lokal. Tiap transaksi memperbarui dan memublikasikan pesan untuk memicu langkah berikutnya. Jika satu langkah gagal, saga menjalankan compensating transaction untuk membatalkan perubahan transaksi sebelumnya [13]. 2PC bekerja sebagai satu commit untuk transaksi ACID, sedangkan Saga terdiri dari beberapa langkah dan bergantung pada eventual consistency.

Perlu dicatat, mengatasi inkonsistensi data antarmicroservice membutuhkan mekanisme rumit yang sangat menambah kompleksitas keseluruhan desain. Sebagai arsitek, Anda yang memutuskan apakah kompleksitas tambahan itu sepadan. Untuk masalah ini, kami memutuskan tidak sepadan dan memilih pendekatan lebih pragmatis dengan menyimpan data reservasi dan inventory di database relasional yang sama.

## Langkah 4 - Penutup

Di bab ini, kita menyajikan desain hotel reservation system. Kita mulai dengan mengumpulkan kebutuhan dan menghitung estimasi back-of-the-envelope untuk memahami skala. Pada desain tingkat tinggi, kita menyajikan desain API, draf pertama model data, dan diagram arsitektur sistem. Di pendalaman desain, kita menjelajahi alternatif skema database setelah menyadari reservasi seharusnya dilakukan pada tingkat tipe kamar, bukan kamar spesifik. Kita membahas race condition secara mendalam dan mengusulkan beberapa solusi:

- pessimistic locking

- optimistic locking

- database constraints

Lalu kita membahas pendekatan berbeda untuk menskalakan sistem, termasuk database sharding dan Redis cache. Terakhir, kita menangani masalah konsistensi data di arsitektur microservice dan meninjau beberapa solusinya.

Selamat karena sudah sampai sejauh ini! Tepuk punggung sendiri. Kerja bagus!

## Ringkasan bab

![Mind map Hotel Reservation: Langkah 1 kebutuhan fungsional (pesan kamar, panel admin, overbooking) dan non-fungsional (konkurensi tinggi, latensi moderat); Langkah 2 desain API (hotel, kamar, reservasi) dan model data; Langkah 3 desain tingkat tinggi, model data roomTypeID, masalah konkurensi (pessimistic, optimistic, constraint), skalabilitas (sharding, caching), konsistensi data; Langkah 4 penutup.](/system-design/assets/23/fig-20.webp)

## Bahan referensi

[1] Microservices: [https://en.wikipedia.org/wiki/Microservices](https://en.wikipedia.org/wiki/Microservices)

[2] What Are The Benefits of Microservices Architecture?: [https://www.appdynamics.com/topics/benefits-of-microservices](https://www.appdynamics.com/topics/benefits-of-microservices)

[3] gRPC: [https://www.grpc.io/docs/what-is-grpc/introduction/](https://www.grpc.io/docs/what-is-grpc/introduction/)

[4] Sumber: Booking.com iOS app

[5] Serializability: [https://en.wikipedia.org/wiki/Serializability](https://en.wikipedia.org/wiki/Serializability)

[6] Optimistic and pessimistic record locking: [https://www.ibm.com/docs/en/rational-clearquest/10.0.7?topic=clearquest-optimistic-pessimistic-record-locking](https://www.ibm.com/docs/en/rational-clearquest/10.0.7?topic=clearquest-optimistic-pessimistic-record-locking)

[7] Optimistic concurrency control: [https://en.wikipedia.org/wiki/Optimistic_concurrency_control](https://en.wikipedia.org/wiki/Optimistic_concurrency_control)

[8] Change data capture: [https://docs.oracle.com/cd/B10500_01/server.920/a96520/cdc.htm](https://docs.oracle.com/cd/B10500_01/server.920/a96520/cdc.htm)

[9] Debezium: [https://debezium.io/](https://debezium.io/)

[10] Redis sink: [https://debezium.io/documentation/reference/stable/operations/debezium-server.html](https://debezium.io/documentation/reference/stable/operations/debezium-server.html)

[11] Monolithic Architecture: [https://microservices.io/patterns/monolithic.html](https://microservices.io/patterns/monolithic.html)

[12] Two-phase commit protocol: [https://en.wikipedia.org/wiki/Two-phase_commit_protocol](https://en.wikipedia.org/wiki/Two-phase_commit_protocol)

[13] Saga: [https://microservices.io/patterns/data/saga.html](https://microservices.io/patterns/data/saga.html)
