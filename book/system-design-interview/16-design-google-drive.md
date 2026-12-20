# Merancang Google Drive

Beberapa tahun terakhir, layanan penyimpanan cloud seperti Google Drive, Dropbox, Microsoft OneDrive, dan Apple iCloud menjadi sangat populer. Di bab ini, Anda diminta merancang Google Drive.

Mari luangkan waktu memahami Google Drive sebelum masuk ke desain. Google Drive adalah layanan penyimpanan dan sinkronisasi file yang membantu Anda menyimpan dokumen, foto, video, dan file lain di cloud. Anda bisa mengakses file dari komputer, ponsel, dan tablet mana pun. Anda juga bisa membagikan file itu ke teman, keluarga, dan rekan kerja [1]. Gambar 1 dan Gambar 2 menunjukkan tampilan Google Drive di browser dan aplikasi mobile.

![Tampilan Google Drive di browser: sidebar My Drive, Shared with me, Recent, Starred, Trash, Backups; tombol New; daftar file dan folder dengan nama, pemilik, dan waktu modifikasi terakhir.](/system-design/assets/16/fig-01.webp)

*Gambar 1*

![Tampilan Google Drive di aplikasi mobile: kolom pencarian, tab My Drive/Computers, daftar file dan folder terurut nama, tombol +, dan navigasi bawah.](/system-design/assets/16/fig-02.svg)

*Gambar 2*

## Langkah 1 - Pahami masalah dan tetapkan cakupan desain

Merancang Google Drive adalah proyek besar, jadi penting mengajukan pertanyaan untuk mempersempit cakupan.

**Kandidat**: Apa fitur terpentingnya?
**Pewawancara**: Mengunggah dan mengunduh file, sinkronisasi file, dan notifikasi.

**Kandidat**: Ini aplikasi mobile, web app, atau keduanya?
**Pewawancara**: Keduanya.

**Kandidat**: Format file apa yang didukung?
**Pewawancara**: Semua tipe file.

**Kandidat**: Apakah file perlu dienkripsi?
**Pewawancara**: Ya, file di penyimpanan harus terenkripsi.

**Kandidat**: Apakah ada batas ukuran file?
**Pewawancara**: Ya, ukuran file maksimum 10 GB.

**Kandidat**: Berapa banyak pengguna produknya?
**Pewawancara**: 10 juta DAU.

Di bab ini, kita fokus pada fitur berikut:

- Menambah file. Cara termudah menambah file adalah menyeret dan melepas file ke Google Drive.

- Mengunduh file.

- Sinkronisasi file di beberapa perangkat. Saat file ditambahkan di satu perangkat, file otomatis disinkronkan ke perangkat lain.

- Melihat revisi file.

- Membagikan file ke teman, keluarga, dan rekan kerja.

- Mengirim notifikasi saat file diedit, dihapus, atau dibagikan kepada Anda.

Fitur yang tidak dibahas di bab ini:

- Pengeditan dan kolaborasi Google Docs. Google Docs memungkinkan beberapa orang mengedit dokumen yang sama secara bersamaan. Ini di luar cakupan desain kita.

Selain memperjelas kebutuhan, penting memahami kebutuhan non-fungsional:

- Keandalan. Keandalan sangat penting untuk sistem penyimpanan. Kehilangan data tidak bisa diterima.

- Kecepatan sinkronisasi. Jika sinkronisasi file terlalu lama, pengguna akan tidak sabar dan meninggalkan produk.

- Penggunaan bandwidth. Jika produk memakai banyak bandwidth jaringan yang tidak perlu, pengguna akan tidak senang, terutama saat memakai paket data seluler.

- Skalabilitas. Sistem harus mampu menangani volume traffic tinggi.

- Ketersediaan tinggi. Pengguna tetap bisa memakai sistem saat sebagian server offline, melambat, atau mengalami error jaringan tak terduga.

### Estimasi back-of-the-envelope

- Asumsi aplikasi punya 50 juta pengguna terdaftar dan 10 juta DAU.

- Pengguna mendapat ruang gratis 10 GB.

- Asumsi pengguna mengunggah 2 file per hari. Ukuran file rata-rata 500 KB.

- Rasio baca terhadap tulis 1:1.

- Total ruang yang dialokasikan: 50 juta * 10 GB = 500 Petabyte.

- QPS untuk API unggah: 10 juta * 2 unggahan / 24 jam / 3600 detik = ~240.

- Peak QPS = QPS * 2 = 480.

## Langkah 2 - Usulkan desain tingkat tinggi dan dapatkan persetujuan

Alih-alih menampilkan diagram desain tingkat tinggi sejak awal, kita memakai pendekatan sedikit berbeda. Kita mulai dari yang sederhana: bangun semuanya di satu server. Lalu bertahap menskalakannya untuk mendukung jutaan pengguna. Latihan ini menyegarkan ingatan Anda tentang beberapa topik penting yang dibahas di kursus.

Mari mulai dengan setup satu server seperti berikut:

- Web server untuk mengunggah dan mengunduh file.

- Database untuk melacak metadata seperti data pengguna, info login, info file, dan sebagainya.

- Sistem penyimpanan untuk menyimpan file. Kita mengalokasikan 1 TB ruang penyimpanan untuk file.

Kita menghabiskan beberapa jam menyiapkan web server Apache, database MySQL, dan direktori bernama *drive/* sebagai direktori akar untuk menyimpan file yang diunggah. Di bawah direktori *drive/* ada daftar direktori yang disebut namespace. Setiap namespace berisi semua file yang diunggah pengguna itu. Nama file di server dipertahankan sama dengan nama file aslinya. Setiap file atau folder bisa diidentifikasi secara unik dengan menggabungkan namespace dan path relatif.

Gambar 3 menunjukkan contoh tampilan direktori */drive* di sisi kiri dan tampilan yang diperluas di sisi kanan.

![Struktur direktori drive/: user1 berisi folder recipes dan file chicken_soup.txt; user2 berisi football.mov dan sports.txt; user3 berisi best_pic_ever.png.](/system-design/assets/16/fig-03.svg)

*Gambar 3*

### API

Seperti apa API-nya? Kita terutama butuh 3 API: mengunggah file, mengunduh file, dan mengambil revisi file.

**1. Mengunggah file ke Google Drive**

Dua tipe unggahan didukung:

- Simple upload. Pakai tipe ini saat ukuran file kecil.

- Resumable upload. Pakai tipe ini saat ukuran file besar dan kemungkinan gangguan jaringan tinggi.

Berikut contoh API resumable upload:

`https://api.example.com/files/upload?uploadType=resumable`

Params:

- uploadType=resumable

- data: File lokal yang akan diunggah.

Resumable upload dicapai dengan 3 langkah berikut [2]:

- Kirim request awal untuk mengambil URL resumable.

- Unggah data dan pantau status unggahan.

- Jika unggahan terganggu, lanjutkan unggahan.

**2. Mengunduh file dari Google Drive**

Contoh API: `https://api.example.com/files/download`

Params:

- path: path file yang diunduh.

Contoh params:

```
{
"path": "/recipes/soup/best_soup.txt"
}
```

**3. Mengambil revisi file**

Contoh API: `https://api.example.com/files/list_revisions`

Params:

- path: path file yang riwayat revisinya ingin diambil.

- limit: jumlah maksimum revisi yang dikembalikan.

Contoh params:

```
{
"path": "/recipes/soup/best_soup.txt",
"limit": 20
}
```

Semua API membutuhkan autentikasi pengguna dan memakai HTTPS. Secure Sockets Layer (SSL) melindungi transfer data antara klien dan server backend.

### Beranjak dari satu server

Seiring lebih banyak file diunggah, akhirnya Anda mendapat peringatan ruang penuh seperti ditunjukkan Gambar 4.

![Ikon hard drive dengan bilah kapasitas hampir penuh: "/drive 10 MB free of 1 TB".](/system-design/assets/16/fig-04.webp)

*Gambar 4*

Tinggal 10 MB ruang penyimpanan! Ini darurat karena pengguna tidak bisa mengunggah file lagi. Solusi pertama yang terlintas adalah memecah (shard) data agar tersimpan di beberapa server penyimpanan. Gambar 5 menunjukkan contoh sharding berdasarkan *user_id*.

![Sharding user_id % 4: node keputusan mengarahkan data pengguna ke Server1–Server4.](/system-design/assets/16/fig-05.svg)

*Gambar 5*

Anda begadang semalaman menyiapkan sharding database dan memantaunya dengan cermat. Semuanya berjalan lancar lagi. Kebakaran sudah dipadamkan, tetapi Anda masih khawatir tentang kemungkinan kehilangan data jika server penyimpanan mati. Anda bertanya ke sana kemari, dan teman backend Anda, Frank, bilang banyak perusahaan terkemuka seperti Netflix dan Airbnb memakai Amazon S3 untuk penyimpanan. "Amazon Simple Storage Service (Amazon S3) is an object storage service that offers industry-leading scalability, data availability, security, and performance" [3]. Anda memutuskan meneliti apakah S3 cocok.

Setelah banyak membaca, Anda cukup memahami sistem penyimpanan S3 dan memutuskan menyimpan file di S3. Amazon S3 mendukung replikasi same-region dan cross-region. Region adalah area geografis tempat Amazon Web Services (AWS) punya data center. Seperti ditunjukkan Gambar 6, data bisa direplikasi di region yang sama (kiri) dan lintas region (kanan). File redundan disimpan di beberapa region untuk mencegah kehilangan data dan memastikan ketersediaan. Bucket itu seperti folder di sistem file.

![Perbandingan replikasi: same-region (bucket direplikasi ke beberapa bucket di Region A) vs cross-region (bucket di Region A direplikasi ke bucket di Region B).](/system-design/assets/16/fig-06.svg)

*Gambar 6*

Setelah file ditaruh di S3, akhirnya Anda bisa tidur nyenyak tanpa khawatir kehilangan data. Agar masalah serupa tidak terjadi lagi, Anda memutuskan meneliti lebih lanjut area yang bisa ditingkatkan. Beberapa area yang Anda temukan:

- Load balancer: tambahkan load balancer untuk mendistribusikan traffic jaringan. Load balancer memastikan traffic terdistribusi merata, dan jika web server mati, traffic akan didistribusikan ulang.

- Web servers: setelah load balancer ditambahkan, lebih banyak web server bisa ditambah/dihapus dengan mudah sesuai beban traffic.

- Metadata database: pindahkan database keluar dari server untuk menghindari single point of failure. Pada saat yang sama, siapkan replikasi data dan sharding untuk memenuhi kebutuhan ketersediaan dan skalabilitas.

- File storage: Amazon S3 dipakai untuk penyimpanan file. Untuk memastikan ketersediaan dan daya tahan, file direplikasi di dua region geografis terpisah.

Setelah menerapkan perbaikan di atas, Anda berhasil memisahkan web server, metadata database, dan file storage dari satu server. Desain terbarunya ditunjukkan Gambar 7.

![Arsitektur: User (browser/mobile) → load balancer → API servers → Metadata DB dan File storage (S3).](/system-design/assets/16/fig-07.webp)

*Gambar 7*

### Konflik sinkronisasi

Untuk sistem penyimpanan besar seperti Google Drive, konflik sinkronisasi terjadi sesekali. Saat dua pengguna mengubah file atau folder yang sama pada waktu yang sama, konflik terjadi. Bagaimana menyelesaikannya? Strategi kita: versi yang diproses lebih dulu menang, dan versi yang diproses belakangan menerima konflik. Gambar 8 menunjukkan contoh konflik sinkronisasi.

![Tiga tahap sinkronisasi: User 1 dan User 2 mengunggah; keduanya "synced"; lalu User 2 menerima "Conflict" saat mengunggah versi yang berubah bersamaan.](/system-design/assets/16/fig-08.svg)

*Gambar 8*

Pada Gambar 8, User 1 dan User 2 mencoba memperbarui file yang sama pada waktu bersamaan, tetapi file User 1 diproses sistem lebih dulu. Pembaruan User 1 berhasil, sedangkan User 2 mendapat konflik sinkronisasi. Bagaimana menyelesaikan konflik untuk User 2? Sistem menampilkan kedua salinan file yang sama: salinan lokal User 2 dan versi terbaru dari server (Gambar 9). User 2 bisa memilih menggabungkan kedua file atau menimpa satu versi dengan versi lain.

![Daftar file berisi SystemDesignInterview dan SystemDesignInterview_user_2_conflicted_copy_2019-05-01.](/system-design/assets/16/fig-09.svg)

*Gambar 9*

Saat beberapa pengguna mengedit dokumen yang sama pada waktu bersamaan, menjaga dokumen tetap sinkron itu menantang. Pembaca yang tertarik bisa merujuk bahan referensi [4] [5].

### Desain tingkat tinggi

Gambar 10 mengilustrasikan desain tingkat tinggi yang diusulkan. Mari periksa tiap komponen sistem.

![Arsitektur Google Drive: User → load balancer → API servers; API servers ↔ Metadata Cache/Metadata DB, API servers → Block servers → Cloud storage (→ Cold storage), API servers → Notification service → User; Offline backup queue.](/system-design/assets/16/fig-10.png)

*Gambar 10*

**User**: pengguna memakai aplikasi lewat browser atau aplikasi mobile.

**Block servers**: block server mengunggah block ke cloud storage. Block storage, disebut juga block-level storage, adalah teknologi menyimpan file data di lingkungan berbasis cloud. Sebuah file bisa dipecah menjadi beberapa block, masing-masing dengan nilai hash unik yang disimpan di metadata database. Setiap block diperlakukan sebagai objek independen dan disimpan di sistem penyimpanan kita (S3). Untuk merekonstruksi file, block digabung dalam urutan tertentu. Soal ukuran block, kita memakai Dropbox sebagai acuan: ukuran maksimum satu block adalah 4 MB [6].

**Cloud storage**: file dipecah menjadi block lebih kecil dan disimpan di cloud storage.

**Cold storage**: cold storage adalah sistem komputer yang dirancang menyimpan data tidak aktif, yaitu file yang lama tidak diakses.

**Load balancer**: load balancer mendistribusikan request secara merata di antara API server.

**API servers**: bertanggung jawab atas hampir semua hal selain alur unggah. API server dipakai untuk autentikasi pengguna, mengelola profil pengguna, memperbarui metadata file, dan sebagainya.

**Metadata database**: menyimpan metadata pengguna, file, block, versi, dan sebagainya. Perlu dicatat bahwa file disimpan di cloud dan metadata database hanya berisi metadata.

**Metadata cache**: sebagian metadata di-cache untuk pengambilan cepat.

**Notification service**: sistem publisher/subscriber yang memungkinkan data dikirim dari notification service ke klien saat event tertentu terjadi. Dalam kasus kita, notification service memberi tahu klien terkait saat file ditambahkan/diedit/dihapus di tempat lain sehingga mereka bisa menarik perubahan terbaru.

**Offline backup queue**: jika klien offline dan tidak bisa menarik perubahan file terbaru, offline backup queue menyimpan info itu agar perubahan disinkronkan saat klien online.

Kita sudah membahas desain Google Drive pada tingkat tinggi. Sebagian komponen cukup rumit dan layak diperiksa dengan saksama; kita bahas detailnya di pendalaman desain.
## Langkah 3 - Pendalaman desain

Di bagian ini, kita periksa lebih dekat hal-hal berikut: block server, metadata database, alur unggah, alur unduh, notification service, penghematan ruang penyimpanan, dan penanganan kegagalan.

### Block servers

Untuk file besar yang sering diperbarui, mengirim seluruh file pada setiap pembaruan menghabiskan banyak bandwidth. Dua optimasi diusulkan untuk meminimalkan jumlah traffic jaringan yang dikirim:

- Delta sync. Saat file diubah, hanya block yang berubah yang disinkronkan, bukan seluruh file, memakai algoritma sinkronisasi [7] [8].

- Kompresi. Menerapkan kompresi pada block bisa mengurangi ukuran data secara signifikan. Karena itu, block dikompresi memakai algoritma kompresi sesuai tipe file. Misalnya, gzip dan bzip2 dipakai mengompres file teks. Algoritma kompresi berbeda dibutuhkan untuk gambar dan video.

Di sistem kita, block server melakukan pekerjaan berat untuk mengunggah file. Block server memproses file dari klien dengan memecah file menjadi block, mengompres tiap block, dan mengenkripsinya. Alih-alih mengunggah seluruh file ke sistem penyimpanan, hanya block yang berubah yang dikirim.

Gambar 11 menunjukkan cara block server bekerja saat file baru ditambahkan.

![Block server: file besar dipecah menjadi Block 1..N, masing-masing dikompres lalu dienkripsi, lalu dikirim ke Cloud storage.](/system-design/assets/16/fig-11.webp)

*Gambar 11*

- File dipecah menjadi block lebih kecil.

- Setiap block dikompresi memakai algoritma kompresi.

- Untuk memastikan keamanan, setiap block dienkripsi sebelum dikirim ke cloud storage.

- Block diunggah ke cloud storage.

Gambar 12 mengilustrasikan delta sync, artinya hanya block yang berubah yang dikirim ke cloud storage. Block yang disorot, "block 2" dan "block 5", merepresentasikan block yang berubah. Dengan delta sync, hanya dua block itu yang diunggah ke cloud storage.

![Delta sync: dari grid block di Block servers, hanya block yang berubah dikirim ("changed only") ke Cloud storage.](/system-design/assets/16/fig-12.svg)

*Gambar 12*

Block server memungkinkan kita menghemat traffic jaringan dengan delta sync dan kompresi.

### Kebutuhan konsistensi tinggi

Sistem kita secara default membutuhkan strong consistency. Tidak bisa diterima jika sebuah file ditampilkan berbeda oleh klien berbeda pada waktu yang sama. Sistem harus menyediakan strong consistency untuk lapisan metadata cache dan database.

Memory cache secara default memakai model eventual consistency, artinya replica berbeda bisa punya data berbeda. Untuk mencapai strong consistency, kita harus memastikan:

- Data di replica cache dan master konsisten.

- Cache di-invalidate saat penulisan database untuk memastikan cache dan database menyimpan nilai yang sama.

Mencapai strong consistency di database relasional itu mudah karena database relasional memelihara properti ACID (Atomicity, Consistency, Isolation, Durability) [9]. Namun, database NoSQL tidak mendukung properti ACID secara default. Properti ACID harus dimasukkan secara programatis ke logika sinkronisasi. Dalam desain kita, kita memilih database relasional karena ACID didukung secara native.

### Metadata database

Gambar 13 menunjukkan desain skema database. Perlu dicatat ini versi yang sangat disederhanakan karena hanya mencakup tabel dan field terpenting.

![Diagram ER: user (user_id, user_name, created_at) 1-ke-banyak workspace; workspace (id, owner_id, is_shared, created_at); file (id, file_name, relative_path, is_directory, latest_version, ...); file_version; device.](/system-design/assets/16/fig-13.svg)

*Gambar 13*

**User**: tabel user berisi informasi dasar pengguna seperti username, email, foto profil, dan sebagainya.

**Device**: tabel device menyimpan info perangkat. *Push_id* dipakai mengirim dan menerima push notification mobile. Perlu dicatat satu pengguna bisa punya beberapa perangkat.

**Namespace**: namespace adalah direktori akar pengguna.

**File**: tabel file menyimpan semua yang berkaitan dengan file terbaru.

**File_version**: menyimpan riwayat versi file. Baris yang ada bersifat read-only untuk menjaga integritas riwayat revisi file.

**Block**: menyimpan semua yang berkaitan dengan block file. File versi mana pun bisa direkonstruksi dengan menggabungkan semua block dalam urutan yang benar.

### Alur unggah

Mari bahas apa yang terjadi saat klien mengunggah file. Untuk memahami alur lebih baik, kita gambar sequence diagram seperti ditunjukkan Gambar 14.

![Sequence diagram unggah: Client 1 mengirim "add file..." ke API Servers; API Servers menyimpan metadata ke Metadata DB; Notification service memberi tahu Client 2. Client 1 mengunggah file ke Block servers (2.1) yang meneruskannya ke Cloud storage (2.2); Cloud storage memicu callback (2.3); API Servers memperbarui status (2.4) dan memberi tahu Notification service (2.5).](/system-design/assets/16/fig-14.svg)

*Gambar 14*

Pada Gambar 14, dua request dikirim paralel: menambah metadata file dan mengunggah file ke cloud storage. Kedua request berasal dari Client 1.

**Menambah metadata file**

1. Client 1 mengirim request untuk menambahkan metadata file baru.

2. Metadata file baru disimpan di metadata DB dan status unggah file diubah menjadi "pending".

3. Notification service diberi tahu bahwa file baru sedang ditambahkan.

4. Notification service memberi tahu klien terkait (Client 2) bahwa file sedang diunggah.

**Mengunggah file ke cloud storage**

2.1. Client 1 mengunggah isi file ke block server.

2.2. Block server memecah file menjadi block, mengompres, mengenkripsi, dan mengunggahnya ke cloud storage.

2.3. Setelah file diunggah, cloud storage memicu callback selesainya unggahan. Request dikirim ke API server.

2.4. Status file diubah menjadi "uploaded" di Metadata DB.

2.5. Notification service diberi tahu bahwa status file berubah menjadi "uploaded".

2.6. Notification service memberi tahu klien terkait (Client 2) bahwa file sudah selesai diunggah.

Saat file diedit, alurnya mirip, jadi tidak kita ulang.

### Alur unduh

Alur unduh dipicu saat file ditambahkan atau diedit di tempat lain. Bagaimana klien tahu jika file ditambahkan atau diedit oleh klien lain? Ada dua cara:

- Jika Client A online saat file diubah klien lain, notification service memberi tahu Client A bahwa ada perubahan di suatu tempat sehingga ia perlu menarik data terbaru.

- Jika Client A offline saat file diubah klien lain, data disimpan ke cache. Saat klien offline kembali online, ia menarik perubahan terbaru.

Setelah klien tahu file berubah, ia lebih dulu meminta metadata lewat API server, lalu mengunduh block untuk menyusun file. Gambar 15 menunjukkan alur rincinya. Perlu dicatat, hanya komponen terpenting yang ditampilkan karena keterbatasan ruang.

![Sequence diagram unduh: Notification service memberi tahu Client 2 (1); Client 2 meminta perubahan (2) ke API Servers; API Servers mengambil dari Metadata DB (3,4) dan mengembalikannya (5); Client 2 meminta block (6) ke Block servers, yang mengambil dari Cloud storage (7,8); Client 2 menerima block (9).](/system-design/assets/16/fig-15.svg)

*Gambar 15*

1. Notification service memberi tahu Client 2 bahwa file berubah di tempat lain.

2. Setelah Client 2 tahu ada pembaruan baru, ia mengirim request untuk mengambil metadata.

3. API server memanggil metadata DB untuk mengambil metadata perubahan.

4. Metadata dikembalikan ke API server.

5. Client 2 menerima metadata.

6. Setelah klien menerima metadata, ia mengirim request ke block server untuk mengunduh block.

7. Block server lebih dulu mengunduh block dari cloud storage.

8. Cloud storage mengembalikan block ke block server.

9. Client 2 mengunduh semua block baru untuk merekonstruksi file.

### Notification service

Untuk menjaga konsistensi file, setiap mutasi file yang dilakukan lokal harus diberitahukan ke klien lain agar konflik berkurang. Notification service dibangun untuk tujuan ini. Pada tingkat tinggi, notification service memungkinkan data dikirim ke klien saat event terjadi. Berikut beberapa opsi:

- Long polling. Dropbox memakai long polling [10].

- WebSocket. WebSocket menyediakan koneksi persisten antara klien dan server. Komunikasinya dua arah.

Meskipun kedua opsi bekerja baik, kita memilih long polling karena dua alasan:

- Komunikasi untuk notification service tidak dua arah. Server mengirim informasi tentang perubahan file ke klien, bukan sebaliknya.

- WebSocket cocok untuk komunikasi dua arah real-time seperti aplikasi chat. Untuk Google Drive, notifikasi dikirim jarang tanpa lonjakan data.

Dengan long polling, setiap klien membangun koneksi long poll ke notification service. Jika perubahan file terdeteksi, klien menutup koneksi long poll. Menutup koneksi berarti klien harus terhubung ke metadata server untuk mengunduh perubahan terbaru. Setelah respons diterima atau timeout koneksi tercapai, klien segera mengirim request baru untuk menjaga koneksi tetap terbuka.

### Menghemat ruang penyimpanan

Untuk mendukung riwayat versi file dan memastikan keandalan, beberapa versi file yang sama disimpan di beberapa data center. Ruang penyimpanan bisa cepat penuh karena seringnya backup semua revisi file. Tiga teknik diusulkan untuk mengurangi biaya penyimpanan:

- De-duplikasi block data. Menghilangkan block redundan pada level akun adalah cara mudah menghemat ruang. Dua block identik jika nilai hash-nya sama.

- Adopsi strategi backup data yang cerdas. Dua strategi optimasi bisa diterapkan:

- Tetapkan batas: kita bisa menetapkan batas jumlah versi yang disimpan. Jika batas tercapai, versi tertua digantikan versi baru.

- Simpan hanya versi berharga: sebagian file mungkin sering diedit. Misalnya, menyimpan setiap versi hasil edit dokumen yang banyak diubah bisa berarti file disimpan lebih dari 1000 kali dalam waktu singkat. Untuk menghindari salinan yang tidak perlu, kita bisa membatasi jumlah versi yang disimpan. Kita memberi bobot lebih pada versi terbaru. Eksperimen membantu menemukan jumlah versi optimal yang disimpan.

- Memindahkan data yang jarang dipakai ke cold storage. Cold data adalah data yang tidak aktif selama berbulan-bulan atau bertahun-tahun. Cold storage seperti Amazon S3 Glacier [11] jauh lebih murah daripada S3.

### Penanganan kegagalan

Kegagalan bisa terjadi di sistem berskala besar, dan kita harus menerapkan strategi desain untuk mengatasinya. Pewawancara mungkin tertarik mendengar cara Anda menangani kegagalan sistem berikut:

- Kegagalan load balancer: jika load balancer gagal, yang sekunder akan aktif dan mengambil alih traffic. Load balancer biasanya saling memantau memakai heartbeat, sinyal berkala yang dikirim antarload balancer. Load balancer dianggap gagal jika tidak mengirim heartbeat selama beberapa waktu.

- Kegagalan block server: jika block server gagal, server lain mengambil alih job yang belum selesai atau tertunda.

- Kegagalan cloud storage: bucket S3 direplikasi beberapa kali di region berbeda. Jika file tidak tersedia di satu region, file bisa diambil dari region lain.

- Kegagalan API server: ini layanan stateless. Jika API server gagal, traffic dialihkan ke API server lain oleh load balancer.

- Kegagalan metadata cache: server metadata cache direplikasi beberapa kali. Jika satu node mati, Anda masih bisa mengakses node lain untuk mengambil data. Kita akan menyalakan cache server baru untuk menggantikan yang gagal.

- Kegagalan metadata DB:

- Master down: jika master down, promosikan salah satu slave menjadi master baru dan nyalakan node slave baru.

- Slave down: jika slave down, Anda bisa memakai slave lain untuk operasi baca dan menyalakan server database lain untuk menggantikan yang gagal.

- Kegagalan notification service: setiap pengguna online memelihara koneksi long poll dengan notification server. Jadi, setiap notification server terhubung dengan banyak pengguna. Menurut presentasi Dropbox pada 2012 [6], lebih dari 1 juta koneksi terbuka per mesin. Jika satu server mati, semua koneksi long poll hilang sehingga klien harus tersambung ulang ke server berbeda. Meskipun satu server bisa memelihara banyak koneksi terbuka, ia tidak bisa menyambungkan ulang semua koneksi yang hilang sekaligus. Menyambung ulang dengan semua klien yang hilang itu proses yang relatif lambat.

- Kegagalan offline backup queue: queue direplikasi beberapa kali. Jika satu queue gagal, consumer queue mungkin perlu berlangganan ulang ke backup queue.

## Langkah 4 - Penutup

Di bab ini, kita mengusulkan desain sistem untuk mendukung Google Drive. Kombinasi strong consistency, bandwidth jaringan rendah, dan sinkronisasi cepat membuat desain ini menarik. Desain kita berisi dua alur: mengelola metadata file dan sinkronisasi file. Notification service adalah komponen penting lain. Ia memakai long polling untuk menjaga klien tetap mendapat perubahan file terbaru.

Seperti pertanyaan wawancara desain sistem lainnya, tidak ada solusi sempurna. Setiap perusahaan punya kendala uniknya, dan Anda harus merancang sistem yang sesuai kendala tersebut. Memahami tradeoff desain dan pilihan teknologi itu penting. Jika masih ada beberapa menit, Anda bisa membahas pilihan desain yang berbeda.

Misalnya, kita bisa mengunggah file langsung ke cloud storage dari klien alih-alih melewati block server. Kelebihan pendekatan ini adalah unggahan file lebih cepat karena file hanya perlu ditransfer sekali ke cloud storage. Pada desain kita, file ditransfer dulu ke block server, lalu ke cloud storage. Namun, pendekatan baru punya beberapa kekurangan:

- Pertama, logika pemecahan, kompresi, dan enkripsi yang sama harus diimplementasikan di platform berbeda (iOS, Android, Web). Ini rawan error dan membutuhkan banyak usaha engineering. Pada desain kita, semua logika itu diimplementasikan di satu tempat terpusat: block server.

- Kedua, karena klien mudah diretas atau dimanipulasi, menerapkan logika enkripsi di sisi klien tidak ideal.

Evolusi menarik lain dari sistem ini adalah memindahkan logika online/offline ke layanan terpisah. Sebut saja presence service. Dengan memindahkan presence service keluar dari notification server, fungsionalitas online/offline mudah diintegrasikan layanan lain.

Selamat karena sudah sampai sejauh ini! Tepuk punggung sendiri. Kerja bagus!

## Bahan referensi

[1] Google Drive: [https://www.google.com/drive/](https://www.google.com/drive/)

[2] Upload file data: [https://developers.google.com/drive/api/v2/manage-uploads](https://developers.google.com/drive/api/v2/manage-uploads)

[3] Amazon S3: [https://aws.amazon.com/s3](https://aws.amazon.com/s3/)

[4] Differential Synchronization: [https://neil.fraser.name/writing/sync/](https://neil.fraser.name/writing/sync/)

[5] Differential Synchronization YouTube talk: [https://www.youtube.com/watch?v=S2Hp_1jqpY8](https://www.youtube.com/watch?v=S2Hp_1jqpY8)

[6] How we design Dropbox: [https://blog.dropbox.com/topics/company/how-we-design-dropbox](https://blog.dropbox.com/topics/company/how-we-design-dropbox)

[7] rsync algorithm: [https://rsync.samba.org/tech_report/node2.html](https://rsync.samba.org/tech_report/node2.html)

[8] Differential synchronization: [https://neil.fraser.name/writing/sync/](https://neil.fraser.name/writing/sync/)

[9] ACID: [https://en.wikipedia.org/wiki/ACID](https://en.wikipedia.org/wiki/ACID)

[10] Dropbox's architecture: [https://www.youtube.com/watch?v=PE4gwstWhmc](https://www.youtube.com/watch?v=PE4gwstWhmc)

[11] Amazon S3 Glacier: [https://aws.amazon.com/glacier/](https://aws.amazon.com/glacier/)
