# S3-like Object Storage

Di bab ini, kita merancang layanan object storage serupa Amazon Simple Storage Service (S3). S3 adalah layanan dari Amazon Web Services (AWS) yang menyediakan object storage melalui antarmuka berbasis RESTful API. Berikut beberapa fakta tentang AWS S3:

- Diluncurkan Juni 2006.

- S3 menambahkan versioning, bucket policy, dan dukungan multipart upload pada 2010.

- S3 menambahkan server-side encryption, multi-object delete, dan object expiration pada 2011.

- Amazon melaporkan 2 triliun objek tersimpan di S3 pada 2013.

- Life cycle policy, event notification, dan cross-region replication diperkenalkan pada 2014 dan 2015.

- Amazon melaporkan lebih dari 100 triliun objek tersimpan di S3 pada 2021.

Sebelum masuk ke object storage, mari tinjau dulu storage system secara umum dan definisikan beberapa istilah.

## Dasar-Dasar Sistem Penyimpanan

Pada tingkat tinggi, sistem penyimpanan terbagi menjadi tiga kategori besar:

- Block storage

- File storage

- Object storage

**Block storage**

Block storage muncul lebih dulu, pada 1960-an. Perangkat penyimpanan umum seperti hard disk drive (HDD) dan solid-state drive (SSD) yang terpasang fisik ke server termasuk block storage.

Block storage menyajikan blok mentah ke server sebagai volume. Ini bentuk penyimpanan paling fleksibel dan serbaguna. Server bisa memformat blok mentah dan memakainya sebagai file system, atau menyerahkan kendali blok itu ke aplikasi. Aplikasi seperti database atau virtual machine engine mengelola blok itu langsung untuk memeras setiap tetes performa.

Block storage tidak terbatas pada perangkat fisik. Block storage bisa terhubung ke server lewat jaringan berkecepatan tinggi atau protokol konektivitas standar industri seperti Fibre Channel (FC) [1] dan iSCSI [2]. Secara konsep, block storage yang terhubung jaringan tetap menyajikan blok mentah. Bagi server, cara kerjanya sama dengan block storage fisik.

**File storage**

File storage dibangun di atas block storage. Ia menyediakan abstraksi tingkat lebih tinggi agar file dan direktori lebih mudah ditangani. Data disimpan sebagai file dalam struktur direktori hierarkis. File storage adalah solusi penyimpanan general-purpose paling umum. File storage bisa diakses banyak server memakai protokol jaringan tingkat file umum seperti SMB/CIFS [3] dan NFS [4]. Server yang mengakses file storage tidak perlu menangani kompleksitas mengelola blok, memformat volume, dan sebagainya. Kesederhanaan file storage membuatnya solusi hebat untuk berbagi banyak file dan folder dalam organisasi.

**Object storage**

Object storage relatif baru. Ia sengaja menukar performa demi durabilitas tinggi, skala sangat besar, dan biaya rendah. Sasaran utamanya data yang relatif "dingin", terutama untuk arsip dan backup. Object storage menyimpan semua data sebagai objek dalam struktur datar. Tidak ada struktur direktori hierarkis. Akses data biasanya lewat RESTful API. Ia relatif lambat dibanding tipe penyimpanan lain. Sebagian besar penyedia cloud publik punya penawaran object storage, seperti AWS S3, Google object storage, dan Azure blob storage.

**Perbandingan**

![Tiga model penyimpanan: Block Storage (blok-blok pada volume), File Storage (struktur folder-file hierarkis), Object Storage (objek dengan payload dan metadata dalam struktur datar).](/system-design/assets/25/fig-01.svg)

*Gambar 1 Tiga opsi penyimpanan*

Tabel 1 membandingkan block storage, file storage, dan object storage.

| **Block storage** | **File storage** | **Object storage** |
|---|---|---|
| Konten mutable | Ya | Ya | Tidak (versioning didukung, pembaruan in-place tidak) |
| Biaya | Tinggi | Sedang–tinggi | Rendah |
| Performa | Sedang–tinggi, sangat tinggi | Sedang–tinggi | Rendah–sedang |
| Konsistensi | Strong consistency | Strong consistency | Strong consistency [5] |
| Akses data | SAS [6]/iSCSI/FC | Akses file standar, CIFS/SMB, NFS | RESTful API |
| Skalabilitas | Skalabilitas sedang | Skalabilitas tinggi | Skalabilitas sangat besar |
| Cocok untuk | Virtual machine (VM), aplikasi berperforma tinggi seperti database | Akses file system general-purpose | Data biner, data tidak terstruktur |

Tabel 1 Opsi penyimpanan

### Terminologi

Untuk merancang S3-like object storage, kita perlu memahami konsep inti object storage. Bagian ini meninjau istilah yang berlaku.

**Bucket**. Container logis untuk objek. Nama bucket unik secara global. Untuk mengunggah data ke S3, buat bucket lebih dulu.

**Object**. Objek adalah potongan data individual yang disimpan di bucket. Berisi data objek (payload) dan metadata. Data objek bisa urutan byte apa pun. Metadata adalah himpunan pasangan nama-nilai yang mendeskripsikan objek.

**Versioning**. Fitur yang menyimpan beberapa varian objek di bucket yang sama. Diaktifkan di level bucket. Fitur ini memungkinkan pengguna memulihkan objek yang terhapus atau tertimpa secara tak sengaja.

**Uniform Resource Identifier (URI)**. Object storage menyediakan RESTful API untuk mengakses resource, yaitu bucket dan objek. Tiap resource diidentifikasi unik oleh URI-nya.

**Service-level agreement (SLA)**. SLA adalah kontrak antara penyedia layanan dan klien. Misalnya, kelas penyimpanan Amazon S3 Standard-Infrequent Access menyediakan SLA berikut [7]:

- Dirancang untuk durabilitas 99,999999999% objek di beberapa Availability Zone.

- Data tetap aman jika satu Availability Zone hancur sepenuhnya.

- Dirancang untuk ketersediaan 99,9%.

## Langkah 1 - Pahami masalah dan tetapkan cakupan desain

Pertanyaan berikut membantu memperjelas kebutuhan dan mempersempit cakupan.

**Kandidat**: Fitur apa yang perlu ada dalam desain?
**Pewawancara**: Rancang S3-like object storage dengan fungsionalitas berikut:

- Pembuatan bucket.

- Unggah dan unduh objek.

- Versioning objek.

- Daftar objek dalam bucket. Mirip perintah "aws s3 ls" [8].

**Kandidat**: Berapa ukuran data tipikal?
**Pewawancara**: Kita perlu menyimpan objek raksasa (beberapa GB atau lebih) dan banyak objek kecil (puluhan KB) secara efisien.

**Kandidat**: Berapa banyak data yang perlu disimpan dalam setahun?
**Pewawancara**: 100 petabyte (PB).

**Kandidat**: Bisa saya anggap durabilitas data 6 nines (99,9999%) dan ketersediaan layanan 4 nines (99,99%)?
**Pewawancara**: Ya, itu wajar.

### Kebutuhan non-fungsional

- 100 PB data

- Durabilitas data 6 nines

- Ketersediaan layanan 4 nines

- Efisiensi penyimpanan. Mengurangi biaya penyimpanan sambil menjaga keandalan dan performa tinggi.

### Estimasi back-of-the-envelope

Object storage kemungkinan punya bottleneck pada kapasitas disk atau disk IO per detik (IOPS). Mari lihat.

- Kapasitas disk. Anggap objek mengikuti distribusi berikut:

   - 20% objek adalah objek kecil (kurang dari 1 MB).

   - 60% objek sedang (1 MB – 64 MB).

   - 20% objek besar (lebih dari 64 MB).

- IOPS. Anggap satu hard disk (antarmuka SATA, 7200 rpm) mampu melakukan 100–150 random seek per detik (100–150 IOPS).

Dengan asumsi itu, kita bisa estimasi total objek yang bisa disimpan sistem. Untuk menyederhanakan, pakai ukuran median tiap tipe objek (0,5 MB kecil, 32 MB sedang, 200 MB besar). Dengan rasio pemakaian penyimpanan 40%:

- 100 PB = 100*1000*1000*1000 MB = 10^11 MB

- 10^11*0,4/(0,2*0,5MB + 0,6*32MB + 0,2*200MB) = 0,68 miliar objek.

- Jika metadata objek sekitar 1 KB, kita butuh 0,68 TB ruang untuk semua metadata.

Meskipun angka itu mungkin tidak dipakai, gambaran umum tentang skala dan batasan sistem tetap berguna.

## Langkah 2 - Usulkan desain tingkat tinggi dan dapatkan persetujuan

Sebelum masuk desain, mari jelajahi beberapa sifat menarik object storage yang bisa memengaruhinya.

**Immutability objek**. Perbedaan utama object storage dengan dua tipe lain: objek di dalam object storage immutable. Kita bisa menghapus atau menggantinya seluruhnya dengan versi baru, tetapi tidak bisa mengubahnya secara inkremental.

**Key-value store**. URI objek dipakai mengambil data objek (Listing 1). URI objek adalah key dan data objek adalah value.

```
Request:
GET /bucket1/object1.txt HTTP/1.1

Response:
HTTP/1.1 200 OK
Content-Length: 4567

[4567 bytes of object data]
```

*Listing 1 Memakai URI objek untuk mengambil data objek*

**Write once, read many times**. Pola akses data objek: ditulis sekali, dibaca berkali-kali. Menurut riset LinkedIn, 95% request adalah operasi baca [9].

**Dukung objek kecil dan besar**. Ukuran objek bervariasi dan keduanya harus didukung.

Filosofi desain object storage sangat mirip UNIX file system. Di UNIX, saat menyimpan file, nama file dan data file tidak disimpan bersama. Nama file disimpan dalam struktur data bernama "inode" [10], dan data file disimpan di lokasi disk berbeda. Inode berisi daftar pointer blok file yang menunjuk lokasi disk data file. Saat mengakses file lokal, kita mengambil metadata di inode, lalu membaca data file dengan mengikuti pointer blok ke lokasi disk sebenarnya.

Object storage bekerja serupa. Inode menjadi metadata store yang menyimpan semua metadata objek. Hard disk menjadi data store yang menyimpan data objek. Di UNIX, inode memakai pointer blok file untuk mencatat lokasi data di hard disk. Di object storage, metadata store memakai ID objek untuk menemukan data objek yang sesuai di data store, lewat request jaringan. Gambar 2 menunjukkan UNIX file system dan object storage.

![Perbandingan UNIX file system (inode: nama file, UID pemilik, grup, mode, pointer blok → hard disk) dan Object Store (MetaStore key-value nama objek → object ID; DataStore berisi data objek, diakses lewat network request).](/system-design/assets/25/fig-02.svg)

*Gambar 2 UNIX file system dan object store*

Memisahkan metadata dan data objek menyederhanakan desain. Data store berisi data immutable, metadata store berisi data mutable. Pemisahan ini memungkinkan kedua komponen dikembangkan dan dioptimalkan independen. Gambar 3 menunjukkan tampilan bucket dan objek.

![Skema sederhana: Metadata (ID, bucket name, policy, life cycle, ...) untuk Bucket; Object terhubung ke Data dan Metadata (ID, object name, version ID, expiration, access control, bucket).](/system-design/assets/25/fig-03.svg)

*Gambar 3 Bucket & object*

### Desain tingkat tinggi

Gambar 4 menunjukkan desain tingkat tingginya.

![Arsitektur: User → load balancer → API Service; API Service ↔ IAM, ↔ Metadata Service ↔ Metadata DB; API Service → DataStore (Data Store Service primary + dua secondary → Storage Nodes).](/system-design/assets/25/fig-04.svg)

*Gambar 4 Desain tingkat tinggi*

Mari bahas komponennya satu per satu.

**Load balancer**. Mendistribusikan request RESTful API ke sejumlah API server.

**API service**. Mengoordinasikan remote procedure call ke identity and access management service, metadata service, dan storage store. Layanan ini stateless sehingga bisa diskalakan horizontal.

**Identity and access management (IAM)**. Tempat pusat menangani autentikasi, otorisasi, dan access control. Autentikasi memverifikasi siapa Anda, otorisasi memvalidasi operasi apa yang boleh Anda lakukan berdasarkan identitas Anda.

**Data store**. Menyimpan dan mengambil data sebenarnya. Semua operasi terkait data berbasis object ID (UUID).

**Metadata store**. Menyimpan metadata objek.

Catatan: metadata store dan data store hanyalah komponen logis, ada berbagai cara mengimplementasikannya. Misalnya, di Ceph Rados Gateway [11], tidak ada metadata store mandiri. Semuanya, termasuk bucket objek, dipersistenkan sebagai satu atau beberapa objek Rados.

Sekarang kita paham desain tingkat tinggi, mari jelajahi alur terpenting object storage:

- Mengunggah objek.

- Mengunduh objek.

- Versioning objek dan daftar objek dalam bucket. Ini dijelaskan di bagian "Pendalaman desain".

### Mengunggah objek

![Unggah objek: User → HTTP PUT (1 buat bucket / 4 buat objek script.txt) → load balancer → API Service; (2,5) IAM; (3) Metadata Service → Metadata DB untuk bucket; (6) data objek → Data Service → primary + dua secondary Storage Nodes; (7) metadata objek → Metadata DB.](/system-design/assets/25/fig-05.svg)

*Gambar 5 Mengunggah objek*

Objek harus berada di dalam bucket. Pada contoh ini, kita membuat bucket "bucket-to-share" lalu mengunggah file "script.txt" ke bucket itu. Gambar 5 menjelaskan alurnya dalam 7 langkah.

1. Klien mengirim HTTP PUT untuk membuat bucket "bucket-to-share". Request diteruskan ke API service.

2. API service memanggil IAM untuk memastikan pengguna berwenang dan punya izin WRITE.

3. API service memanggil metadata store untuk membuat entri info bucket di metadata database. Setelah entri dibuat, pesan sukses dikembalikan ke klien.

4. Setelah bucket dibuat, klien mengirim HTTP PUT untuk membuat objek "script.txt".

5. API service memverifikasi identitas pengguna dan memastikan izin WRITE pada bucket.

6. Setelah validasi berhasil, API service mengirim data objek dalam payload HTTP PUT ke data store. Data store mempersistenkan payload sebagai objek dan mengembalikan UUID objek.

7. API service memanggil metadata store untuk membuat entri baru di metadata database. Entri berisi metadata penting seperti object_id (UUID), bucket_id (bucket tempat objek berada), object_name, dan sebagainya. Contoh entri ditunjukkan Tabel 2.

| **object_name** | **object_id** | **bucket_id** |
|---|---|---|
| script.txt | 239D5866-0052-00F6-014E-C914E61ED42B | 82AA1B2E-F599-4590-B5E4-1F51AAE5F7E4 |

Tabel 2 Contoh entri

API untuk mengunggah objek bisa seperti ini:

```
PUT /bucket-to-share/script.txt HTTP/1.1
Host: foo.s3example.org
Date: Sun, 12 Sept 2021 17:51:00 GMT
Authorization: authorization string
Content-Type: text/plain
Content-Length: 4567
x-amz-meta-author: Alex

[4567 bytes of object data]
```

*Listing 2 Mengunggah objek*

### Mengunduh objek

Bucket tidak punya hierarki direktori. Namun, hierarki logis bisa dibuat dengan menggabungkan nama bucket dan nama objek untuk menyimulasikan struktur folder. Misalnya, objek dinamai "bucket-to-share/script.txt" alih-alih "script.txt". Untuk mengambil objek, tentukan nama objek di request GET. API untuk mengunduh objek:

```
GET /bucket-to-share/script.txt HTTP/1.1
Host: foo.s3example.org
Date: Sun, 12 Sept 2021 18:30:01 GMT
Authorization: authorization string
```

*Listing 3 Mengunduh objek*

![Mengunduh objek: User → HTTP GET → load balancer → API Service; (2) validasi identitas ke IAM; (3) metadata service → Metadata DB (UUID); (4) ambil objek dari Data Store (primary + dua secondary).](/system-design/assets/25/fig-06.svg)

*Gambar 6 Mengunduh objek*

Seperti disebut, data store tidak menyimpan nama objek dan hanya mendukung operasi lewat object_id (UUID). Untuk mengunduh objek, nama objek dipetakan dulu ke UUID. Alur unduh:

1. Klien mengirim HTTP GET ke load balancer: GET /bucket-to-share/script.txt

2. API service menanyakan IAM untuk memverifikasi pengguna punya akses READ ke bucket.

3. Setelah valid, API service mengambil UUID objek dari metadata store.

4. API service mengambil data objek dari data store berdasarkan UUID.

5. API service mengembalikan data objek ke klien dalam respons HTTP GET.

## Langkah 3 - Pendalaman desain

Di bagian ini kita mendalami beberapa area:

- Data store

- Model data metadata

- Daftar objek dalam bucket

- Versioning objek

- Optimasi unggah file besar

- Garbage collection

### Data store

Mari periksa lebih dekat desain data store. Seperti dibahas, API service menangani request eksternal pengguna dan memanggil berbagai layanan internal untuk memenuhinya. Untuk mempersistenkan atau mengambil objek, API service memanggil data store. Gambar 7 menunjukkan interaksi API service dan data store untuk unggah dan unduh objek.

![API Service ↔ DataStore: Upload (request upload, payload file_content, response ObjectID=...), Download (request download, ObjectID, response file_content).](/system-design/assets/25/fig-07.svg)

*Gambar 7 Unggah dan unduh objek*

#### Desain tingkat tinggi data store

Data store punya tiga komponen utama seperti Gambar 8.

![Komponen data store: Data Routing Service → Placement Service; Placement Service → tiga storage node (heartbeat, data replication).](/system-design/assets/25/fig-08.webp)

*Gambar 8 Komponen data store*

**Data routing service**

Data routing service menyediakan RESTful atau gRPC [12] API untuk mengakses klaster data node. Ia stateless dan bisa diskalakan dengan menambah server. Tanggung jawabnya:

- Query placement service untuk mendapat data node terbaik menyimpan data.

- Membaca data dari data node dan mengembalikannya ke API service.

- Menulis data ke data node.

**Placement service**

Placement service menentukan data node (primary dan replica) mana yang dipilih menyimpan objek. Ia memelihara virtual cluster map yang menyediakan topologi fisik klaster. Virtual cluster map berisi info lokasi tiap data node, yang dipakai placement service memastikan replica terpisah secara fisik. Pemisahan ini kunci durabilitas tinggi. Lihat bagian "Durability" di bawah. Contoh virtual cluster map ditunjukkan Gambar 9.

![Virtual cluster map: Root → Default → DC-1 (Host-1, Host-2 → Partition-1/2) dan DC-2 (Host-3, Host-4 → Partition-1/2).](/system-design/assets/25/fig-09.svg)

*Gambar 9 Virtual cluster map*

Placement service terus memantau semua data node melalui heartbeat. Jika data node tidak mengirim heartbeat dalam masa tenggang 15 detik (bisa dikonfigurasi), node ditandai "down" di virtual cluster map.

Ini layanan kritis, jadi kami menyarankan klaster 5 atau 7 node placement service dengan protokol konsensus Paxos [13] atau Raft [14]. Protokol konsensus memastikan selama lebih dari separuh node sehat, layanan tetap bekerja. Misalnya klaster 7 node bisa mentoleransi kegagalan 3 node. Untuk mempelajari protokol konsensus, rujuk [13] [14].

**Data node**

Data node menyimpan data objek sebenarnya. Ia memastikan keandalan dan durabilitas dengan mereplikasi data ke beberapa data node, disebut juga replication group.

Tiap data node menjalankan data service daemon. Daemon terus mengirim heartbeat ke placement service. Pesan heartbeat berisi info penting:

- Berapa disk drive (HDD/SSD) yang dikelola data node?

- Berapa banyak data tersimpan di tiap drive?

Saat placement service menerima heartbeat pertama, ia memberi ID untuk data node, menambahkannya ke virtual cluster map, dan mengembalikan:

- ID unik data node

- virtual cluster map

- tempat mereplikasi data

#### Alur persistensi data

![Alur persistensi: (1) API Service → Data Routing Service; (2) cek Placement Service; (3) tulis ke Data Node Primary; (4) replikasi ke dua Data Node Secondary; (5) ObjId dikembalikan ke API Service.](/system-design/assets/25/fig-10.webp)

*Gambar 10 Alur persistensi data*

Cara data dipersistenkan di data node:

1. API service meneruskan data objek ke data store.

2. Data routing service membuat UUID untuk objek dan menanyakan placement service data node tujuan. Placement service memeriksa virtual cluster map dan mengembalikan primary data node.

3. Data routing service mengirim data langsung ke primary data node beserta UUID-nya.

4. Primary data node menyimpan data lokal dan mereplikasinya ke dua secondary data node. Primary merespons data routing service saat data berhasil direplikasi ke semua secondary.

5. UUID objek (ObjId) dikembalikan ke API service.

Pada langkah 2, diberikan UUID objek sebagai input, placement service mengembalikan replication group untuk objek. Bagaimana caranya? Lookup ini harus deterministik dan tetap bekerja saat replication group ditambah atau dihapus. Consistent hashing adalah implementasi umum fungsi lookup seperti itu. Rujuk [15] untuk informasi lebih lanjut.

Pada langkah 4, primary data node mereplikasi data ke semua secondary sebelum merespons. Ini membuat data strongly consistent di semua data node, dengan biaya latensi karena harus menunggu replica paling lambat. Gambar 11 menunjukkan tradeoff konsistensi dan latensi.

![Tiga strategi replikasi dengan garis waktu: (1) tunggu semua node (latensi tertinggi, konsistensi terbaik); (2) tunggu primary + satu secondary (sedang); (3) tunggu primary saja (latensi terendah, konsistensi terburuk).](/system-design/assets/25/fig-11.svg)

*Gambar 11 Tradeoff konsistensi dan latensi*

1. Data dianggap berhasil disimpan setelah ketiga node menyimpannya. Konsistensi terbaik, latensi tertinggi.

2. Data dianggap berhasil setelah primary dan satu secondary menyimpannya. Konsistensi dan latensi sedang.

3. Data dianggap berhasil setelah primary mempersistenkannya. Konsistensi terburuk, latensi terendah.

Keduanya, opsi 2 dan 3, adalah bentuk eventual consistency.

#### Cara data diorganisasi

Mari lihat cara tiap data node mengelola data. Solusi sederhana: simpan tiap objek di file terpisah. Ini bekerja, tetapi performanya menurun saat banyak file kecil. Dua masalah muncul saat terlalu banyak file kecil di file system. Pertama, banyak blok data terbuang. File system menyimpan file dalam blok disk diskret. Ukuran blok sama dan tetap saat volume diinisialisasi, umumnya sekitar 4 KB. File lebih kecil dari 4 KB tetap memakai satu blok penuh. Dengan banyak file kecil, banyak blok disk terbuang karena tiap blok hanya terisi sedikit.

Kedua, kapasitas inode sistem bisa habis. File system menyimpan lokasi dan info file di tipe blok khusus bernama inode. Di banyak file system, jumlah inode tetap saat disk diinisialisasi. Dengan jutaan file kecil, semua inode berisiko terpakai. Sistem operasi juga tidak menangani inode dalam jumlah sangat besar dengan baik meski metadata file system di-cache agresif. Karena itu, menyimpan objek kecil sebagai file individual tidak bekerja baik dalam praktik.

Untuk mengatasinya, banyak objek kecil digabung ke file lebih besar. Konsepnya mirip write-ahead log (WAL). Saat objek disimpan, ia ditambahkan ke file baca-tulis yang ada. Saat file mencapai ambang kapasitas (biasanya beberapa GB), file ditandai read-only dan file baca-tulis baru dibuat untuk objek baru. File read-only hanya melayani request baca. Gambar 12 menjelaskan prosesnya.

![API Service menulis object 4 ke Local File System: dua Read-only File dan satu Read-write File berisi object 1-4.](/system-design/assets/25/fig-12.svg)

*Gambar 12 Menyimpan banyak objek kecil dalam satu file besar*

Akses tulis ke file baca-tulis harus diserialkan. Seperti Gambar 12, objek disimpan berurutan di file. Untuk menjaga tata letak on-disk ini, banyak core yang memproses request tulis paralel harus bergantian menulis. Pada server modern dengan banyak core dan request paralel, ini serius membatasi throughput tulis. Solusinya, sediakan file baca-tulis khusus untuk tiap core pemroses request.

#### Pencarian objek

Karena tiap file data menampung banyak objek kecil, bagaimana data node menemukan objek berdasarkan UUID? Data node butuh:

- File data yang berisi objek

- Offset awal objek di file

- Ukuran objek

Skema database untuk mendukung pencarian ini ditunjukkan Tabel 3.

![Skema tabel object_mapping: object_id, file_name, start_offset, object_size.](/system-design/assets/25/fig-13.webp)

*Tabel 3 Tabel object_mapping*

| **Field** | **Deskripsi** |
|---|---|
| object_id | UUID objek |
| file_name | Nama file yang berisi objek |
| start_offset | Alamat awal objek di file |
| object_size | Jumlah byte objek |

Tabel 4 Field object_mapping

Kami mempertimbangkan dua opsi menyimpan mapping ini: key-value store berbasis file seperti RocksDB [16] atau database relasional. RocksDB berbasis SSTable [17], cepat untuk tulis tetapi lebih lambat untuk baca. Database relasional biasanya memakai storage engine berbasis B+ tree [18], cepat untuk baca tetapi lebih lambat untuk tulis. Seperti disebut, pola aksesnya write once read multiple times. Karena database relasional memberi performa baca lebih baik, ia pilihan lebih baik daripada RocksDB.

Bagaimana menerapkan database relasional ini? Pada skala kita, volume data tabel mapping sangat besar. Satu klaster besar untuk semua data node bisa bekerja, tetapi sulit dikelola. Data mapping ini terisolasi di tiap data node; tidak perlu dibagi antardata node. Untuk memanfaatkan sifat itu, kita bisa menerapkan database relasional sederhana di tiap data node. SQLite [19] pilihan bagus: database relasional berbasis file dengan reputasi solid.

#### Alur persistensi data terbaru

Karena cukup banyak perubahan di data node, mari tinjau kembali cara menyimpan objek baru (Gambar 13).

1. API service mengirim request menyimpan objek baru bernama "object 4".

2. Data node service menambahkan "object 4" di akhir file baca-tulis "/data/c".

3. Record baru "object 4" disisipkan ke tabel *object_mapping*.

4. Data node service mengembalikan UUID ke API service.

![Alur terbaru: API Service (1) → Data Node Service; (2) append object 4 ke /data/c; (3) insert ke Object Mapping Database; (4) return UUID.](/system-design/assets/25/fig-14.svg)

*Gambar 13 Alur persistensi data terbaru*

#### Durabilitas

Keandalan data sangat penting untuk sistem penyimpanan. Bagaimana membuat sistem penyimpanan dengan durabilitas enam nines? Tiap kasus kegagalan harus dipertimbangkan dan data direplikasi dengan tepat.

##### Kegagalan perangkat keras dan failure domain

Kegagalan hard drive tak terhindarkan apa pun medianya. Sebagian media lebih durabel, tetapi kita tidak bisa mengandalkan satu hard drive. Cara terbukti meningkatkan durabilitas: mereplikasi data ke beberapa hard drive agar satu kegagalan disk tidak memengaruhi ketersediaan data secara keseluruhan. Desain kita mereplikasi data tiga kali.

Anggap hard drive berputar punya annual failure rate 0,81% [20]. Angka ini sangat bergantung merek dan tipe. Tiga salinan memberi 1-(0,0081)^3 = ~0,999999 keandalan. Ini estimasi sangat kasar. Untuk perhitungan lebih canggih, baca [20].

Untuk evaluasi durabilitas lengkap, pertimbangkan failure domain. Failure domain adalah bagian fisik atau logis lingkungan yang terdampak negatif saat layanan kritis bermasalah. Di data center modern, server biasanya diletakkan di rack [21], rack dikelompokkan per baris/lantai/ruangan. Karena tiap rack berbagi switch jaringan dan daya, semua server satu rack berada di failure domain tingkat rack. Server modern berbagi komponen seperti motherboard, prosesor, power supply, dan HDD; komponen dalam satu server berada di failure domain tingkat node.

Contoh isolasi failure domain skala besar: data center membagi infrastruktur yang tidak berbagi apa pun ke Availability Zone (AZ) berbeda. Kita mereplikasi data ke AZ berbeda untuk meminimalkan dampak kegagalan (Gambar 14). Pilihan level failure domain tidak langsung menaikkan durabilitas data, tetapi memberi keandalan lebih baik pada kasus ekstrem seperti pemadaman listrik besar, kegagalan pendingin, bencana alam, dan sebagainya.

![Replikasi multi-AZ: AZ1 (primary, dua rack × dua node) mereplikasi ke AZ2 dan AZ3, masing-masing dengan daya dan jaringan independen.](/system-design/assets/25/fig-15.svg)

*Gambar 14 Replikasi multi-data center*

##### Erasure coding

Tiga salinan penuh data memberi sekitar 6 nines durabilitas. Ada opsi lain untuk meningkatkannya? Ya, erasure coding. Erasure coding [22] menangani durabilitas dengan cara berbeda. Data dipotong menjadi bagian lebih kecil (ditempatkan di server berbeda) dan dibuat parity untuk redundansi. Saat terjadi kegagalan, data dan parity dipakai merekonstruksi data. Contoh konkret (4 + 2 erasure coding) ditunjukkan Gambar 15.

![Empat tahap: (1) data dipecah menjadi d1-d4; (2) hitung parity p1, p2; (3) d3 dan d4 hilang karena node crash; (4) rekonstruksi dari d1, d2, p1, p2.](/system-design/assets/25/fig-16.svg)

*Gambar 15 Erasure coding*

1. Data dipecah menjadi empat chunk berukuran sama d1, d2, d3, dan d4.

2. Rumus matematika [23] dipakai menghitung parity p1 dan p2. Contoh sangat disederhanakan: p1 = d1 + 2*d2 - d3 + 4*d4 dan p2 = -d1 + 5*d2 + d3 - 3*d4 [24].

3. Data d3 dan d4 hilang karena node crash.

4. Rumus matematika dipakai merekonstruksi d3 dan d4 dari d1, d2, p1, p2 yang diketahui.

Contoh lain pada Gambar 16 menjelaskan erasure coding dengan failure domain. Setup (8+4) memecah data asli menjadi 8 chunk dan menghitung 4 parity. Ke-12 bagian berukuran sama, didistribusikan ke 12 failure domain berbeda. Matematikanya memastikan data asli bisa direkonstruksi saat paling banyak 4 node down.

![Erasure coding (8+4): 8 data + 4 parity didistribusikan ke 12 failure domain.](/system-design/assets/25/fig-17.svg)

*Gambar 16 (8+4) erasure coding*

Dibanding replikasi yang hanya perlu membaca dari satu node sehat, erasure coding harus membaca dari setidaknya 8 node sehat. Ini tradeoff arsitektural: solusi lebih kompleks dan akses lebih lambat, ditukar dengan durabilitas lebih tinggi dan biaya penyimpanan lebih rendah. Untuk object storage yang biaya utamanya penyimpanan, tradeoff ini mungkin sepadan.

Berapa ruang ekstra yang dibutuhkan erasure coding? Untuk setiap dua chunk data, dibutuhkan satu blok parity, jadi overhead 50% (Gambar 17). Sementara replikasi 3 salinan punya overhead 200%.

![Perbandingan: 3-copy replication 3 GB tersebar 3 node @1 GB; erasure coding (4+2) 3 GB dipecah 6 chunk @0,25 GB.](/system-design/assets/25/fig-18.svg)

*Gambar 17 Ruang ekstra untuk replikasi dan erasure coding*

Apakah erasure coding meningkatkan durabilitas? Anggap node punya annual failure rate 0,81%. Menurut perhitungan Backblaze [20], erasure coding bisa mencapai 11 nines durabilitas. Matematikanya rumit; detail di [20].

Tabel 5 membandingkan replikasi dan erasure coding.

| | **Replikasi** | **Erasure coding** |
|---|---|---|
| Durabilitas | 6 nines (data 3 salinan) | 11 nines (8+4). **Erasure coding unggul**. |
| Efisiensi penyimpanan | Overhead 200%. | Overhead 50%. **Erasure coding unggul**. |
| Resource komputasi | Tanpa komputasi. **Replikasi unggul.** | Pemakaian komputasi lebih tinggi untuk menghitung parity. |
| Performa tulis | Replikasi ke beberapa node tanpa perhitungan. **Replikasi unggul.** | Latensi tulis meningkat karena parity dihitung sebelum ditulis ke disk. |
| Performa baca | Normalnya dibaca dari satu replica. Saat kegagalan tidak terdampak karena bisa dari replica sehat. **Replikasi unggul.** | Normalnya tiap baca dari beberapa node. Saat kegagalan lebih lambat karena data hilang harus direkonstruksi dulu. |

Tabel 5 Replikasi vs erasure coding

Ringkasnya, replikasi banyak dipakai aplikasi sensitif latensi, sedangkan erasure coding sering dipakai untuk meminimalkan biaya penyimpanan. Erasure coding menarik karena hemat biaya dan durabel, tetapi sangat memperumit desain data node. Karena itu desain ini terutama memakai replikasi.

#### Verifikasi kebenaran

Erasure coding meningkatkan durabilitas dengan biaya penyimpanan sebanding. Sekarang kita selesaikan tantangan sulit lain: korupsi data.

Jika disk gagal total dan terdeteksi, itu ditangani sebagai kegagalan data node dan data bisa direkonstruksi dengan erasure coding. Namun korupsi data di memori sering terjadi di sistem berskala besar.

Masalah ini ditangani dengan memverifikasi checksum [25] antar batas proses. Checksum adalah blok data kecil yang dipakai mendeteksi error data. Gambar 18 mengilustrasikan pembuatan checksum.

![Data biner → checksum algorithm → checksum "F7 33 51 1B 9D F6".](/system-design/assets/25/fig-19.svg)

*Gambar 18 Membuat checksum*

Jika checksum data asli diketahui, checksum data setelah transmisi bisa dihitung:

- Jika berbeda, data korup.

- Jika sama, probabilitas sangat tinggi data tidak korup. Bukan 100%, tetapi dalam praktik bisa dianggap sama.

![Checksum data asli "F7 33 51 1B 9D F6" dibandingkan dengan checksum data diterima "F7 33 51 1B 9D F6".](/system-design/assets/25/fig-20.svg)

*Gambar 19 Membandingkan checksum*

Banyak algoritma checksum: MD5 [26], SHA1 [27], HMAC [28], dan sebagainya. Algoritma checksum yang baik menghasilkan nilai sangat berbeda bahkan untuk perubahan kecil. Untuk bab ini kita pilih yang sederhana seperti MD5.

Pada desain kita, checksum ditambahkan di akhir tiap objek. Sebelum file ditandai read-only, checksum seluruh file ditambahkan di akhirnya. Gambar 20 menunjukkan tata letaknya.

![Tata letak: Read-only File dengan blok data dan Checksum di akhir; Read-write File berisi object 1-5 masing-masing dengan checksum, plus ruang kosong.](/system-design/assets/25/fig-21.svg)

*Gambar 20 Menambahkan checksum ke data node*

Dengan (8+4) erasure coding dan verifikasi checksum, saat membaca data:

1. Ambil data objek dan checksum-nya.

2. Hitung checksum dari data yang diterima.

   (a). Jika kedua checksum sama, data bebas error.

   (b). Jika berbeda, data korup. Kita coba pulihkan dengan membaca dari failure domain lain.

3. Ulangi langkah 1 dan 2 sampai 8 potongan data terkumpul. Lalu rekonstruksi data dan kirim kembali ke klien.

### Model data metadata

Di bagian ini kita bahas skema database lalu penskalaan database.

##### Skema

Skema database perlu mendukung 3 query:

Query 1: Menemukan object ID dari nama objek.

Query 2: Menyisipkan dan menghapus objek berdasarkan nama objek.

Query 3: Menampilkan objek dalam bucket yang berbagi prefix sama.

Gambar 21 menunjukkan desain skema. Kita butuh dua tabel: bucket dan object.

![Dua tabel: bucket (bucket_name, bucket_id, owner_id, enable_versioning) dan object (bucket_name, object_name, object_version, object_id).](/system-design/assets/25/fig-22.webp)

*Gambar 21 Tabel database*

##### Skalabilitas tabel bucket

Karena biasanya ada batas jumlah bucket per pengguna, ukuran tabel bucket kecil. Anggap 1 juta pelanggan, masing-masing punya 10 bucket, dan tiap record 1 KB. Berarti butuh 10 GB (1 juta * 10 * 1KB). Seluruh tabel mudah muat di server database modern. Namun satu server database mungkin tidak punya cukup CPU atau bandwidth jaringan untuk semua request baca. Jika demikian, beban baca bisa disebar ke beberapa replica database.

##### Skalabilitas tabel object

Tabel object menyimpan metadata objek. Dataset pada skala desain kita kemungkinan tidak muat di satu instance database. Tabel object bisa diskalakan dengan sharding.

Satu opsi: shard berdasarkan *bucket_id* agar semua objek satu bucket tersimpan di satu shard. Ini tidak bekerja karena menimbulkan shard hotspot; satu bucket bisa berisi miliaran objek.

Opsi lain: shard berdasarkan *object_id*. Keuntungannya beban tersebar merata. Tetapi query 1 dan query 2 tidak bisa dieksekusi efisien karena keduanya berbasis URI.

Kami memilih shard berdasarkan kombinasi *bucket_name* dan *object_name*. Sebab sebagian besar operasi metadata berbasis URI objek, misalnya menemukan object ID berdasarkan URI atau mengunggah objek lewat URI. Untuk menyebar data merata, hash dari (*bucket_name*, *object_name)* dipakai sebagai sharding key.

Dengan skema sharding ini, dua query pertama mudah didukung, tetapi query terakhir kurang jelas. Mari lihat.

### Daftar objek dalam bucket

Object store menyusun file dalam struktur datar, bukan hierarki seperti file system. Objek diakses dengan path berformat *s3://bucket-name/object-name.* Misalnya *s3://mybucket/abc/d/e/f/file.txt* berisi:

- Nama bucket: mybucket

- Nama objek: abc/d/e/f/file.txt

Untuk membantu pengguna mengorganisasi objek di bucket, S3 memperkenalkan konsep "prefix". Prefix adalah string di awal nama objek. S3 memakai prefix untuk mengorganisasi data mirip direktori. Namun prefix bukan direktori. Menampilkan bucket berdasarkan prefix membatasi hasil hanya ke nama objek yang dimulai prefix itu.

Pada contoh path *s3://mybucket/abc/d/e/f/file.txt*, prefix-nya adalah *abc/d/e/f/.*

Perintah listing AWS S3 punya 3 penggunaan tipikal:

1. Menampilkan semua bucket milik pengguna:

   ```
aws s3 list-buckets
```

2. Menampilkan semua objek di bucket pada level yang sama dengan prefix tertentu:

   ```
aws s3 ls s3://mybucket/abc/
```

   Pada mode ini, objek dengan slash lebih banyak dalam namanya setelah prefix digulung menjadi prefix umum. Misalnya, dengan objek-objek ini di bucket:

   ```
CA/cities/losangeles.txt
CA/cities/sanfrancisco.txt
NY/cities/ny.txt
federal.txt
```

   Listing bucket dengan prefix '/' menghasilkan:

   CA/ NY/ federal.txt

3. Menampilkan semua objek secara rekursif yang berbagi prefix sama:

   ```
aws s3 ls s3://mybucket/abc/ --recursive
```

   Dengan contoh yang sama, listing dengan prefix `CA/` menghasilkan:

   ```
CA/cities/losangeles.txt
CA/cities/sanfrancisco.txt
```

#### Satu database

Mari jelajahi cara mendukung perintah listing dengan satu database. Untuk menampilkan semua bucket milik pengguna:

```
SELECT * FROM bucket WHERE owner_id={id}
```

Untuk menampilkan semua objek di bucket yang berbagi prefix sama:

```
SELECT * FROM object WHERE bucket_id = "123" AND object_name LIKE `abc/%`
```

Pada contoh ini, kita menemukan semua objek dengan bucket_id "123" yang berbagi prefix "abc/". Objek dengan slash lebih banyak setelah prefix digulung di kode aplikasi seperti disebut di kasus penggunaan 2.

Query yang sama mendukung mode listing rekursif (kasus penggunaan 3). Kode aplikasi menampilkan setiap objek yang berbagi prefix, tanpa penggulungan.

#### Database terdistribusi

Saat tabel metadata di-shard, fungsi listing sulit diimplementasikan karena kita tidak tahu shard mana yang berisi data. Solusi paling jelas: jalankan query pencarian di semua shard lalu agregasi hasilnya:

1. Metadata service menanyakan setiap shard dengan:

   ```
SELECT * FROM object WHERE bucket_id = “123” AND object_name LIKE `a/b/%`
```

2. Metadata service mengagregasi semua objek dari tiap shard dan mengembalikannya ke pemanggil.

Solusi ini bekerja, tetapi mengimplementasikan pagination cukup rumit. Sebelum menjelaskan alasannya, mari tinjau cara pagination bekerja pada satu database sederhana. Untuk mengembalikan halaman listing 10 objek per halaman, query SELECT dimulai dengan:

```
SELECT * FROM object WHERE
bucket_id = "123" AND object_name LIKE `a/b/%`
ORDER BY object_name OFFSET 0 LIMIT 10
```

OFFSET dan LIMIT membatasi hasil ke 10 objek pertama. Pada panggilan berikutnya, pengguna mengirim request dengan petunjuk agar server tahu menyusun query halaman kedua dengan OFFSET 10. Petunjuk ini biasanya berupa cursor yang dikembalikan server bersama tiap halaman ke klien. Info offset dienkode di cursor. Klien menyertakan cursor di request halaman berikutnya. Server mendekode cursor dan memakai info offset-nya untuk menyusun query berikutnya. Melanjutkan contoh:

```
SELECT * FROM metadata
WHERE bucket_id = "123" AND object_name LIKE `a/b/%`
ORDER BY object_name OFFSET 10 LIMIT 10
```

Loop request-respons ini berlanjut sampai server mengembalikan cursor khusus yang menandai akhir listing.

Sekarang mengapa pagination sulit untuk database yang di-shard? Karena objek tersebar di beberapa shard, tiap shard bisa mengembalikan jumlah hasil berbeda. Sebagian shard berisi satu halaman penuh 10 objek, sebagian parsial atau kosong. Kode aplikasi menerima hasil dari setiap shard, mengagregasi dan mengurutkannya, lalu mengembalikan hanya 10 objek. Objek yang tidak masuk putaran ini harus dipertimbangkan lagi di putaran berikutnya. Artinya tiap shard kemungkinan punya offset berbeda. Server harus melacak offset semua shard dan mengaitkannya dengan cursor. Jika ada ratusan shard, ada ratusan offset yang harus dilacak.

Kami punya solusi untuk masalah itu, tetapi ada tradeoff. Karena object storage disetel untuk skala besar dan durabilitas tinggi, performa listing objek jarang menjadi prioritas. Kenyataannya, semua object storage komersial mendukung listing dengan performa sub-optimal. Untuk memanfaatkannya, data listing bisa didenormalisasi ke tabel terpisah yang di-shard berdasarkan bucket ID. Tabel ini hanya dipakai untuk listing objek. Dengan setup ini, bahkan bucket berisi miliaran objek memberi performa yang bisa diterima. Ini mengisolasi query listing ke satu database sehingga implementasinya jauh lebih sederhana.

### Versioning objek

Versioning adalah fitur yang menyimpan beberapa versi objek di bucket. Dengan versioning, objek yang tak sengaja terhapus atau tertimpa bisa dipulihkan. Misalnya, dokumen diubah dan disimpan dengan nama yang sama di bucket yang sama. Tanpa versioning, metadata versi lama digantikan versi baru di metadata store. Versi lama ditandai terhapus sehingga ruangnya diklaim garbage collector. Dengan versioning, object storage menyimpan semua versi sebelumnya di metadata store, dan versi lama tidak pernah ditandai terhapus di object store.

Gambar 22 menjelaskan cara mengunggah objek berversi. Untuk itu, versioning harus diaktifkan dulu pada bucket.

![Unggah objek berversi: User (1) PUT object → load balancer → API Service; (2) Identity Service; (1) unggah data ke Storage Service (primary + secondary); (4) cek keberadaan objek dan status versioning; (5) buat metadata objek → Metadata Service → Metadata DB.](/system-design/assets/25/fig-23.svg)

*Gambar 22 Versioning objek*

1. Klien mengirim HTTP PUT untuk mengunggah objek "script.txt".

2. API service memverifikasi identitas pengguna dan memastikan izin WRITE pada bucket.

3. Setelah terverifikasi, API service mengunggah data ke data store. Data store mempersistenkan data sebagai objek baru dan mengembalikan UUID baru ke API service.

4. API service memanggil metadata store untuk menyimpan metadata objek.

5. Untuk mendukung versioning, tabel object di metadata store punya kolom *object_version* yang hanya dipakai saat versioning aktif. Alih-alih menimpa record lama, record baru disisipkan dengan bucket_id dan object_name yang sama, tetapi object_id dan object_version baru. object_id adalah UUID objek baru dari langkah 3. object_version adalah TIMEUUID [29] yang dibuat saat baris baru disisipkan. Apa pun database metadata store-nya, lookup versi saat ini harus efisien. Versi saat ini adalah TIMEUUID terbesar di antara entri dengan object_name sama. Lihat Gambar 23 untuk ilustrasi penyimpanan metadata berversi.

![Metadata Store berisi versi script.txt: fas3 (current), bn31, 1ag1, masing-masing object_id berbeda; panah ke Data Store.](/system-design/assets/25/fig-24.svg)

*Gambar 23 Metadata berversi*

Selain mengunggah objek berversi, objek juga bisa dihapus. Saat objek dihapus, semua versi tetap di bucket dan kita menyisipkan delete marker, seperti ditunjukkan Gambar 24.

![Delete marker: Metadata Store berisi kk1h (current, dengan Delete Marker), fas3, bn31, 1ag1; object_id masing-masing menunjuk data di Data Store.](/system-design/assets/25/fig-25.svg)

*Gambar 24 Menghapus objek dengan menyisipkan delete marker*

Delete marker adalah versi baru objek, dan menjadi versi saat ini setelah disisipkan. GET saat versi saat ini adalah delete marker mengembalikan 404 Object Not Found.

### Optimasi unggah file besar

Pada estimasi back-of-the-envelope, 20% objek berukuran besar. Sebagian bisa lebih dari beberapa GB. Mengunggah file sebesar itu sekaligus mungkin, tetapi lama. Jika koneksi jaringan gagal di tengah unggahan, semuanya harus diulang. Solusi lebih baik: potong objek besar menjadi bagian lebih kecil dan unggah terpisah. Setelah semua bagian terunggah, object store menyusun ulang objek dari bagian-bagiannya. Proses ini disebut multipart upload.

Gambar 25 mengilustrasikan cara kerja multipart upload:

![Multipart upload: (1) user mulai multipart upload → (2) Data Store mengembalikan uploadID; (3) kirim Part 1-8 dengan uploadID → (4) ETag per part; (5) complete multipart upload (uploadID, part number, ETag) → (6) sukses.](/system-design/assets/25/fig-26.svg)

*Gambar 25 Multipart upload*

1. Klien memanggil object storage untuk memulai multipart upload.

2. Data store mengembalikan uploadID yang mengidentifikasi unggahan secara unik.

3. Klien memecah file besar menjadi objek kecil dan mulai mengunggah. Anggap file 1,6 GB dipecah menjadi 8 bagian, masing-masing 200 MB. Klien mengunggah bagian pertama bersama uploadID dari langkah 2.

4. Saat satu bagian terunggah, data store mengembalikan ETag, dasarnya checksum md5 bagian itu. ETag dipakai memverifikasi multipart upload.

5. Setelah semua bagian terunggah, klien mengirim request complete multipart upload yang menyertakan uploadID, nomor bagian, dan ETag.

6. Data store menyusun ulang objek dari bagian-bagiannya berdasarkan nomor bagian. Karena objek sangat besar, proses ini bisa beberapa menit. Setelah selesai, pesan sukses dikembalikan ke klien.

Masalah potensial pendekatan ini: bagian lama tidak berguna setelah objek disusun ulang. Solusinya, perkenalkan garbage collection service yang membebaskan ruang dari bagian yang tidak dibutuhkan lagi.

### Garbage collection

Garbage collection adalah proses otomatis mengklaim kembali ruang penyimpanan yang tidak dipakai lagi. Ada beberapa cara data menjadi sampah:

- Penghapusan objek secara lazy. Objek ditandai terhapus saat waktu hapus tanpa benar-benar dihapus.

- Data yatim. Misalnya data setengah terunggah atau multipart upload terbengkalai.

- Data korup. Data yang gagal verifikasi checksum.

Garbage collector tidak langsung menghapus objek dari data store. Objek terhapus dibersihkan berkala dengan mekanisme compaction.

Garbage collector juga bertanggung jawab mengklaim kembali ruang tak terpakai di replica. Untuk replikasi, objek dihapus dari primary dan backup node. Untuk erasure coding (8+4), objek dihapus dari 12 node.

Gambar 26 menunjukkan contoh cara kerja compaction.

1. Garbage collector menyalin objek dari "/data/b" ke file baru "/data/d". Objek 2 dan 5 dilewati karena delete flag bernilai true.

2. Setelah semua objek disalin, garbage collector memperbarui tabel object_mapping. Misalnya field obj_id dan object_size "Object 3" tetap sama, tetapi file_name dan start_offset diperbarui ke lokasi baru. Untuk menjaga konsistensi data, sebaiknya operasi pembaruan file_name dan start_offset dibungkus transaksi database.

![Compaction: sebelum (file /data/b berisi object 2, 3, 5; object_mapping) dan sesudah (file /data/d berisi object 3; mapping diperbarui).](/system-design/assets/25/fig-27.svg)

*Gambar 26 Compaction*

Seperti terlihat di Gambar 26, ukuran file baru setelah compaction lebih kecil. Untuk menghindari banyak file kecil, garbage collector biasanya menunggu sampai ada banyak file read-only untuk dikompaksi, dan prosesnya menggabungkan objek dari banyak file read-only ke beberapa file baru yang besar.

## Langkah 4 - Penutup

Di bab ini, kita menjelaskan desain tingkat tinggi S3-like object storage dan membandingkan block storage, file storage, dan object storage.

Fokus wawancara ini adalah desain object storage, jadi kita mendaftar bagaimana unggah, unduh, listing objek dalam bucket, dan versioning biasanya dilakukan.

Lalu kita mendalami desainnya. Object storage terdiri dari data store dan metadata store. Kita menjelaskan cara data dipersistenkan ke data store dan dua metode meningkatkan keandalan serta durabilitas: replikasi dan erasure coding. Untuk metadata store, kita menjelaskan cara multipart upload dieksekusi dan cara merancang skema database untuk kasus penggunaan tipikal. Terakhir, kita menjelaskan cara sharding metadata store untuk mendukung volume data lebih besar.

Selamat karena sudah sampai sejauh ini! Tepuk punggung sendiri. Kerja bagus!

## Ringkasan bab

![Mind map S3-like Object Storage: Langkah 1 kebutuhan fungsional (bucket, unggah/unduh, versioning, listing) dan non-fungsional (100 PB, 6 nines durabilitas, 4 nines ketersediaan, efisiensi penyimpanan); Langkah 2 desain tingkat tinggi (unggah, unduh); Langkah 3 data store (persistensi, organisasi data, durabilitas lewat replikasi/erasure coding, verifikasi kebenaran), metadata data model, listing objek, versioning, multipart upload, garbage collection; Langkah 4 penutup dan referensi.](/system-design/assets/25/fig-28.webp)

## Bahan referensi

[1] Fibre channel: [https://en.wikipedia.org/wiki/Fibre_Channel](https://en.wikipedia.org/wiki/Fibre_Channel)

[2] iSCSI: [https://en.wikipedia.org/wiki/ISCSI](https://en.wikipedia.org/wiki/ISCSI)

[3] Server Message Block: [https://en.wikipedia.org/wiki/Server_Message_Block](https://en.wikipedia.org/wiki/Server_Message_Block)

[4] Network File System: [https://en.wikipedia.org/wiki/Network_File_System](https://en.wikipedia.org/wiki/Network_File_System)

[5] Amazon S3 Strong Consistency: [https://aws.amazon.com/s3/consistency/](https://aws.amazon.com/s3/consistency/)

[6] Serial Attached SCSI: [https://en.wikipedia.org/wiki/Serial_Attached_SCSI](https://en.wikipedia.org/wiki/Serial_Attached_SCSI)

[7] AWS CLI ls command: [https://docs.aws.amazon.com/cli/latest/reference/s3/ls.html](https://docs.aws.amazon.com/cli/latest/reference/s3/ls.html)

[8] Amazon S3 Service Level Agreement: [https://aws.amazon.com/s3/sla/](https://aws.amazon.com/s3/sla/)

[9] Ambry: LinkedIn's Scalable Geo-Distributed Object Store: [https://assured-cloud-computing.illinois.edu/files/2014/03/Ambry-LinkedIns-Scalable-GeoDistributed-Object-Store.pdf](https://assured-cloud-computing.illinois.edu/files/2014/03/Ambry-LinkedIns-Scalable-GeoDistributed-Object-Store.pdf)

[10] inode: [https://en.wikipedia.org/wiki/Inode](https://en.wikipedia.org/wiki/Inode)

[11] Ceph's Rados Gateway: [https://docs.ceph.com/en/pacific/radosgw/index.html](https://docs.ceph.com/en/pacific/radosgw/index.html)

[12] grpc: [https://grpc.io/](https://grpc.io/)

[13] Paxos: [https://en.wikipedia.org/wiki/Paxos_(computer_science)](https://en.wikipedia.org/wiki/Paxos_(computer_science))

[14] Raft: [https://raft.github.io/](https://raft.github.io/)

[15] Consistent hashing: [https://www.toptal.com/big-data/consistent-hashing](https://www.toptal.com/big-data/consistent-hashing)

[16] RocksDB: [https://github.com/facebook/rocksdb](https://github.com/facebook/rocksdb)

[17] SSTable: [https://www.igvita.com/2012/02/06/sstable-and-log-structured-storage-leveldb/](https://www.igvita.com/2012/02/06/sstable-and-log-structured-storage-leveldb/)

[18] B+ tree: [https://en.wikipedia.org/wiki/B%2B_tree](https://en.wikipedia.org/wiki/B%2B_tree)

[19] SQLite: [https://www.sqlite.org/index.html](https://www.sqlite.org/index.html)

[20] Data Durability Calculation: [https://www.backblaze.com/blog/cloud-storage-durability/](https://www.backblaze.com/blog/cloud-storage-durability/)

[21] Rack: [https://en.wikipedia.org/wiki/19-inch_rack](https://en.wikipedia.org/wiki/19-inch_rack)

[22] Erasure Coding: [https://en.wikipedia.org/wiki/Erasure_code](https://en.wikipedia.org/wiki/Erasure_code)

[23] Reed–Solomon error correction: [https://en.wikipedia.org/wiki/Reed%E2%80%93Solomon_error_correction](https://en.wikipedia.org/wiki/Reed%E2%80%93Solomon_error_correction)

[24] Erasure Coding Demystified: [https://www.youtube.com/watch?v=Q5kVuM7zEUI](https://www.youtube.com/watch?v=Q5kVuM7zEUI)

[25] Checksum: [https://en.wikipedia.org/wiki/Checksum](https://en.wikipedia.org/wiki/Checksum)

[26] Md5: [https://en.wikipedia.org/wiki/MD5](https://en.wikipedia.org/wiki/MD5)

[27] Sha1: [https://en.wikipedia.org/wiki/SHA-1](https://en.wikipedia.org/wiki/SHA-1)

[28] Hmac: [https://en.wikipedia.org/wiki/HMAC](https://en.wikipedia.org/wiki/HMAC)

[29] TIMEUUID: [https://docs.datastax.com/en/cql-oss/3.3/cql/cql_reference/timeuuid_functions_r.html](https://docs.datastax.com/en/cql-oss/3.3/cql/cql_reference/timeuuid_functions_r.html)
