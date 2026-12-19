# Merancang Unique ID Generator di Sistem Terdistribusi

Di bab ini, Anda diminta merancang unique ID generator di sistem terdistribusi. Pikiran pertama Anda mungkin memakai primary key dengan atribut *auto_increment* di database tradisional. Namun, *auto_increment* tidak bekerja di lingkungan terdistribusi karena satu database server tidak cukup besar, dan menghasilkan ID unik lintas beberapa database dengan penundaan minimal itu menantang.

Berikut beberapa contoh unique ID:

![Kolom user_id berisi deretan angka ID pengguna yang unik dan panjang.](/system-design/assets/08/fig-01.svg)

*Gambar 1*

## Langkah 1 - Pahami masalah dan tetapkan cakupan desain

Mengajukan pertanyaan klarifikasi adalah langkah pertama untuk menghadapi pertanyaan wawancara desain sistem apa pun. Berikut contoh interaksi kandidat dan pewawancara:

**Kandidat**: Apa karakteristik unique ID?
**Pewawancara**: ID harus unik dan bisa diurutkan.

**Kandidat**: Untuk tiap record baru, apakah ID bertambah 1?
**Pewawancara**: ID bertambah seiring waktu, tetapi tidak harus hanya bertambah 1. ID yang dibuat malam lebih besar daripada yang dibuat pagi di hari yang sama.

**Kandidat**: Apakah ID hanya berisi angka?
**Pewawancara**: Ya, benar.

**Kandidat**: Apa kebutuhan panjang ID?
**Pewawancara**: ID harus muat dalam 64 bit.

**Kandidat**: Seberapa besar skala sistemnya?
**Pewawancara**: Sistem harus mampu menghasilkan 10.000 ID per detik.

Di atas adalah beberapa contoh pertanyaan yang bisa Anda ajukan ke pewawancara. Penting memahami kebutuhan dan memperjelas ambiguitas. Untuk pertanyaan wawancara ini, kebutuhannya adalah sebagai berikut:

- ID harus unik.

- ID hanya berupa angka.

- ID muat dalam 64 bit.

- ID terurut berdasarkan tanggal.

- Mampu menghasilkan lebih dari 10.000 unique ID per detik.

## Langkah 2 - Usulkan desain tingkat tinggi dan dapatkan persetujuan

Beberapa opsi bisa dipakai untuk menghasilkan unique ID di sistem terdistribusi. Opsi yang kami pertimbangkan adalah:

- Multi-master replication

- Universally unique identifier (UUID)

- Ticket server

- Pendekatan Twitter snowflake

Mari kita lihat masing-masing, cara kerjanya, serta kelebihan dan kekurangannya.

### Multi-master replication

Seperti ditunjukkan Gambar 2, pendekatan pertama adalah multi-master replication.

![Dua database MySQL terhubung ke sekumpulan web server; database pertama menghasilkan ID ganjil (1, 3, 5...), yang kedua menghasilkan ID genap (2, 4, 6...).](/system-design/assets/08/fig-02.svg)

*Gambar 2*

Pendekatan ini memakai fitur *auto_increment* database. Alih-alih menaikkan ID berikutnya sebesar 1, kita menaikkannya sebesar *k*, di mana *k* adalah jumlah database server yang dipakai. Seperti diilustrasikan Gambar 2, ID berikutnya sama dengan ID sebelumnya di server yang sama ditambah 2. Ini menyelesaikan sebagian masalah skalabilitas karena ID bisa diskalakan dengan jumlah database server. Namun, strategi ini punya beberapa kelemahan besar:

- Sulit diskalakan dengan banyak data center

- ID tidak naik seiring waktu lintas beberapa server

- Tidak diskalakan dengan baik saat server ditambah atau dihapus

### UUID

UUID adalah cara mudah lain untuk mendapatkan unique ID. UUID adalah angka 128 bit yang dipakai untuk mengidentifikasi informasi di sistem komputer. UUID punya probabilitas tabrakan yang sangat rendah. Dikutip dari Wikipedia, "after generating 1 billion UUIDs every second for approximately 100 years would the probability of creating a single duplicate reach 50%" [1].

Berikut contoh UUID: *09c93e62-50b4-468d-bf8a-c07e1040bfb2*. UUID bisa dihasilkan secara independen tanpa koordinasi antarserver. Gambar 3 menunjukkan desain UUID.

![Empat unit web server yang masing-masing berisi ID generator sendiri, tanpa koordinasi antarserver.](/system-design/assets/08/fig-03.svg)

*Gambar 3*

Pada desain ini, setiap web server memiliki ID generator, dan tiap web server bertanggung jawab menghasilkan ID secara independen.

Kelebihan:

- Membuat UUID itu sederhana. Tidak perlu koordinasi antarserver sehingga tidak ada masalah sinkronisasi.

- Sistem mudah diskalakan karena setiap web server bertanggung jawab menghasilkan ID yang dipakainya. ID generator mudah diskalakan bersama web server.

Kekurangan:

- Panjang ID 128 bit, padahal kebutuhan kita 64 bit.

- ID tidak naik seiring waktu.

- ID bisa non-numerik.

### Ticket Server

Ticket server adalah cara menarik lain untuk menghasilkan unique ID. Flickr mengembangkan ticket server untuk menghasilkan distributed primary key [2]. Layak dibahas cara kerja sistem ini.

![Empat web server terhubung ke satu Ticket Server terpusat.](/system-design/assets/08/fig-04.svg)

*Gambar 4*

Idenya adalah memakai fitur *auto_increment* terpusat di satu database server (Ticket Server). Untuk mempelajarinya lebih lanjut, rujuk artikel blog engineering Flickr [2].

Kelebihan:

- ID numerik.

- Mudah diimplementasikan, dan bekerja untuk aplikasi skala kecil hingga menengah.

Kekurangan:

- Single point of failure. Satu ticket server berarti jika ticket server down, semua sistem yang bergantung padanya akan bermasalah. Untuk menghindari single point of failure, kita bisa menyiapkan beberapa ticket server. Namun, ini menimbulkan tantangan baru seperti sinkronisasi data.

### Pendekatan Twitter snowflake

Pendekatan di atas memberi kita gambaran tentang cara kerja berbagai sistem pembangkit ID. Namun, tidak ada yang memenuhi kebutuhan spesifik kita; karena itu kita butuh pendekatan lain. Sistem pembangkit unique ID Twitter bernama "snowflake" [3] menginspirasi dan bisa memenuhi kebutuhan kita.

Divide and conquer adalah teman kita. Alih-alih menghasilkan ID secara langsung, kita membagi ID menjadi beberapa bagian. Gambar 5 menunjukkan tata letak ID 64 bit.

![Tata letak ID 64 bit terdiri dari 1 bit sign, 41 bit timestamp, 5 bit datacenter ID, 5 bit machine ID, dan 12 bit sequence number.](/system-design/assets/08/fig-05.svg)

*Gambar 5*

Setiap bagian dijelaskan di bawah.

- Sign bit: 1 bit. Selalu bernilai 0, dicadangkan untuk penggunaan mendatang. Bit ini berpotensi dipakai membedakan bilangan bertanda dan tak bertanda.

- Timestamp: 41 bit. Milidetik sejak epoch atau epoch kustom. Kita memakai epoch default Twitter snowflake 1288834974657, setara 04 Nov 2010, 01:42:54 UTC.

- Datacenter ID: 5 bit, memberi kita *2 ^ 5 = 32* data center.

- Machine ID: 5 bit, memberi kita *2 ^ 5 = 32* mesin per data center.

- Sequence number: 12 bit. Untuk setiap ID yang dihasilkan mesin/proses itu, sequence number dinaikkan 1. Angka di-reset ke 0 setiap milidetik.

## Langkah 3 - Pendalaman desain

Pada desain tingkat tinggi, kita membahas berbagai opsi merancang unique ID generator di sistem terdistribusi. Kita memilih pendekatan yang didasarkan pada ID generator Twitter snowflake. Mari kita perdalam desainnya. Sebagai pengingat, diagram desainnya ditampilkan lagi di bawah.

![Tata letak ID 64 bit: 1 bit sign, 41 bit timestamp, 5 bit datacenter, 5 bit machine, 12 bit sequence.](/system-design/assets/08/fig-06.svg)

*Gambar 6*

Datacenter ID dan machine ID dipilih saat startup, umumnya tetap setelah sistem berjalan. Perubahan pada datacenter ID dan machine ID memerlukan peninjauan hati-hati karena perubahan tak sengaja pada nilai tersebut bisa menyebabkan konflik ID. Timestamp dan sequence number dihasilkan saat ID generator berjalan.

Timestamp

41 bit terpenting menyusun bagian timestamp. Karena timestamp bertambah seiring waktu, ID terurut berdasarkan waktu. Gambar 7 menunjukkan contoh konversi representasi biner ke UTC. Anda juga bisa mengonversi UTC kembali ke representasi biner dengan metode serupa.

![Alur konversi timestamp: ID 64 bit biner → desimal 297616116568 → ditambah epoch Twitter 1288834974657 → 1586451091225 → Apr 09 2020 16:51 UTC.](/system-design/assets/08/fig-07.svg)

*Gambar 7*

Timestamp maksimum yang bisa direpresentasikan dalam 41 bit adalah

*2 ^ 41 - 1 = 2199023255551* milidetik (ms), yang memberi kita: ~ 69 tahun = *2199023255551 ms / 1000 / 365 hari / 24 jam / 3600 detik*. Artinya ID generator akan bekerja selama 69 tahun, dan memakai epoch kustom yang dekat dengan tanggal sekarang menunda waktu overflow. Setelah 69 tahun, kita perlu epoch baru atau teknik lain untuk memigrasikan ID.

Sequence number

Sequence number adalah 12 bit, yang memberi kita 2 ^ 12 = 4096 kombinasi. Field ini bernilai 0 kecuali lebih dari satu ID dihasilkan dalam satu milidetik di server yang sama. Secara teori, satu mesin bisa mendukung maksimum 4096 ID baru per milidetik.

## Langkah 4 - Penutup

Di bab ini, kita membahas berbagai pendekatan merancang unique ID generator: multi-master replication, UUID, ticket server, dan ID generator unik mirip Twitter snowflake. Kita memilih snowflake karena mendukung semua kasus penggunaan kita dan scalable di lingkungan terdistribusi.

Jika ada waktu tambahan di akhir wawancara, berikut beberapa poin tambahan yang bisa dibahas:

- Sinkronisasi clock. Dalam desain kita, diasumsikan server pembangkit ID memiliki clock yang sama. Asumsi ini mungkin tidak benar saat server berjalan di banyak core. Tantangan yang sama ada pada skenario multi-mesin. Solusi sinkronisasi clock di luar cakupan kursus ini; namun, penting untuk memahami bahwa masalahnya ada. Network Time Protocol adalah solusi paling populer untuk masalah ini. Pembaca yang tertarik bisa merujuk bahan referensi [4].

- Penyetelan panjang bagian. Misalnya, sequence number lebih sedikit tetapi bit timestamp lebih banyak efektif untuk konkurensi rendah dan aplikasi jangka panjang.

- Ketersediaan tinggi. Karena ID generator adalah sistem mission-critical, ia harus tersedia tinggi.

Selamat karena sudah sampai sejauh ini! Tepuk punggung sendiri. Kerja bagus!

## Bahan referensi

[1] Universally unique identifier: [https://en.wikipedia.org/wiki/Universally_unique_identifier](https://en.wikipedia.org/wiki/Universally_unique_identifier)

[2] Ticket Servers: Distributed Unique Primary Keys on the Cheap: [https://code.flickr.net/2010/02/08/ticket-servers-distributed-unique-primary-keys-on-the-cheap/](https://code.flickr.net/2010/02/08/ticket-servers-distributed-unique-primary-keys-on-the-cheap/)

[3] Announcing Snowflake: [https://blog.twitter.com/engineering/en_us/a/2010/announcing-snowflake.html](https://blog.twitter.com/engineering/en_us/a/2010/announcing-snowflake.html)

[4] Network time protocol: [https://en.wikipedia.org/wiki/Network_Time_Protocol](https://en.wikipedia.org/wiki/Network_Time_Protocol)
