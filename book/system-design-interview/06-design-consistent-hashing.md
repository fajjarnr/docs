# Merancang Consistent Hashing

Untuk mencapai horizontal scaling, penting mendistribusikan request/data secara efisien dan merata ke seluruh server. Consistent hashing adalah teknik yang umum dipakai untuk tujuan ini. Namun, mari kita lihat dulu masalahnya secara mendalam.

## Masalah rehashing

Jika Anda punya *n* server cache, cara umum menyeimbangkan beban adalah memakai metode hash berikut:

*serverIndex = hash(key) % N*, di mana *N* adalah ukuran kumpulan server.

Mari pakai contoh untuk mengilustrasikan cara kerjanya. Seperti ditunjukkan Tabel 1, kita punya 4 server dan 8 key string beserta hash-nya.

| **key** | **hash** | **hash % 4** |
|---|---|---|
| key0 | 18358617 | 1 |
| key1 | 26143584 | 0 |
| key2 | 18131146 | 2 |
| key3 | 35863496 | 0 |
| key4 | 34085809 | 1 |
| key5 | 27581703 | 3 |
| key6 | 38164978 | 2 |
| key7 | 22530351 | 3 |

Tabel 1

Untuk mengambil server tempat sebuah key disimpan, kita melakukan operasi modulo *f(key) % 4*. Misalnya, *hash(key0) % 4 = 1* berarti klien harus menghubungi server 1 untuk mengambil data cache. Gambar 1 menunjukkan distribusi key berdasarkan Tabel 1.

![Skema distribusi key ke 4 server dengan rumus serverIndex = hash % 4.](/system-design/assets/06/fig-01.svg)

*Gambar 1*

Pendekatan ini bekerja baik saat ukuran kumpulan server tetap dan distribusi data merata. Namun, masalah muncul saat server baru ditambahkan atau server lama dihapus. Misalnya, jika server 1 offline, ukuran kumpulan server menjadi 3. Memakai fungsi hash yang sama, kita mendapat nilai hash yang sama untuk sebuah key. Tapi operasi modulo memberi indeks server berbeda karena jumlah server berkurang satu. Hasilnya seperti Tabel 2 dengan *hash % 3*:

| **key** | **hash** | **hash % 3** |
|---|---|---|
| key0 | 18358617 | 0 |
| key1 | 26143584 | 0 |
| key2 | 18131146 | 1 |
| key3 | 35863496 | 2 |
| key4 | 34085809 | 1 |
| key5 | 27581703 | 0 |
| key6 | 38164978 | 1 |
| key7 | 22530351 | 0 |

Tabel 2

Gambar 2 menunjukkan distribusi key baru berdasarkan Tabel 2.

![Skema distribusi key ke 3 server dengan rumus serverIndex = hash % 3.](/system-design/assets/06/fig-02.svg)

*Gambar 2*

Seperti ditunjukkan Gambar 2, sebagian besar key dipetakan ulang, bukan hanya key yang semula tersimpan di server yang offline (server 1). Artinya, saat server 1 offline, sebagian besar klien cache akan terhubung ke server yang salah untuk mengambil data. Ini menyebabkan badai cache miss. Consistent hashing adalah teknik efektif untuk meredakan masalah ini.

## Consistent hashing

Dikutip dari Wikipedia: "Consistent hashing is a special kind of hashing such that when a hash table is re-sized and consistent hashing is used, only k/n keys need to be remapped on average, where k is the number of keys, and n is the number of slots. In contrast, in most traditional hash tables, a change in the number of array slots causes nearly all keys to be remapped [1]".

### Ruang hash dan hash ring

Sekarang kita paham definisi consistent hashing, mari cari tahu cara kerjanya. Anggap SHA-1 dipakai sebagai fungsi hash f, dan rentang keluaran fungsi hash adalah: *x0, x1, x2, x3, …, xn*. Dalam kriptografi, ruang hash SHA-1 membentang dari 0 hingga 2^160 - 1. Artinya *x0* bersesuaian dengan 0, *xn* bersesuaian dengan 2^160 – 1, dan semua nilai hash lain di antaranya jatuh antara 0 dan 2^160 - 1. Gambar 3 menunjukkan ruang hash.

![Ruang hash linear dari x0 di ujung kiri hingga xn di ujung kanan.](/system-design/assets/06/fig-03.svg)

*Gambar 3*

Dengan menyambungkan kedua ujungnya, kita mendapat hash ring seperti Gambar 4:

![Hash ring: ruang hash yang ujung-ujungnya disambungkan menjadi lingkaran, dengan x0 dan xn bertemu.](/system-design/assets/06/fig-04.svg)

*Gambar 4*

### Hash server

Memakai fungsi hash f yang sama, kita memetakan server berdasarkan IP atau nama server ke atas ring. Gambar 5 menunjukkan 4 server dipetakan pada hash ring.

![Empat server (s0–s3) dipetakan ke posisi node pada hash ring.](/system-design/assets/06/fig-05.svg)

*Gambar 5*

### Hash key

Satu hal yang perlu disebut: fungsi hash yang dipakai di sini berbeda dari yang dipakai pada "masalah rehashing", dan tidak ada operasi modulo. Seperti ditunjukkan Gambar 6, 4 key cache (key0, key1, key2, dan key3) di-hash ke hash ring.

![Empat key (k0–k3) dipetakan ke hash ring bersama empat node server.](/system-design/assets/06/fig-06.svg)

*Gambar 6*

### Pencarian server

Untuk menentukan server tempat sebuah key disimpan, kita bergerak searah jarum jam dari posisi key pada ring sampai menemukan server. Gambar 7 menjelaskan proses ini. Searah jarum jam, *key0* disimpan di *server 0*; *key1* di *server 1*; *key2* di *server 2*; dan *key3* di *server 3*.

![Kunci dipetakan ke server pertama yang ditemui searah jarum jam: k0→s0, k1→s1, k2→s2, k3→s3.](/system-design/assets/06/fig-07.svg)

*Gambar 7*

### Menambah server

Dengan logika di atas, menambahkan server baru hanya memerlukan redistribusi sebagian key.

Pada Gambar 8, setelah *server 4* ditambahkan, hanya *key0* yang perlu dipetakan ulang. *k1, k2,* dan *k3* tetap di server yang sama. Mari kita lihat logikanya. Sebelum *server 4* ditambahkan, *key0* tersimpan di *server 0*. Sekarang *key0* tersimpan di *server 4* karena *server 4* adalah server pertama yang ditemui searah jarum jam dari posisi *key0* pada ring. Key lain tidak dipetakan ulang berkat algoritma consistent hashing.

![Setelah server 4 ditambahkan, hanya k0 berpindah dari s0 ke s4; key lain tetap.](/system-design/assets/06/fig-08.svg)

*Gambar 8*

### Menghapus server

Saat server dihapus, hanya sebagian kecil key yang perlu dipetakan ulang dengan consistent hashing. Pada Gambar 9, saat *server 1* dihapus, hanya *key1* yang harus dipindahkan ke *server 2*. Key lainnya tidak terpengaruh.

![Setelah server 1 dihapus, hanya k1 dipetakan ulang ke server 2; key lain tetap.](/system-design/assets/06/fig-09.svg)

*Gambar 9*

### Dua masalah pada pendekatan dasar

Algoritma consistent hashing diperkenalkan Karger dkk. di MIT [1]. Langkah dasarnya:

- Petakan server dan key ke ring memakai fungsi hash yang terdistribusi merata.

- Untuk menentukan server tempat sebuah key dipetakan, bergerak searah jarum jam dari posisi key sampai server pertama pada ring ditemukan.

Ada dua masalah pada pendekatan ini. Pertama, tidak mungkin menjaga ukuran partisi yang sama pada ring untuk semua server, mengingat server bisa ditambah atau dihapus. Partisi adalah ruang hash di antara server yang berdekatan. Bisa saja ukuran partisi pada ring yang ditugaskan ke tiap server sangat kecil atau cukup besar. Pada Gambar 10, jika *s1* dihapus, partisi *s2* (ditandai panah dua arah) menjadi dua kali lebih besar daripada partisi *s0* dan *s3*.

![Ketidakseimbangan partisi: jika s1 dihapus, partisi s2 menjadi dua kali partisi s0 dan s3.](/system-design/assets/06/fig-10.svg)

*Gambar 10*

Kedua, distribusi key pada ring bisa tidak merata. Misalnya, jika server dipetakan ke posisi seperti Gambar 11, sebagian besar key tersimpan di *server 2*. Padahal *server 1* dan *server 3* tidak punya data.

![Distribusi key tidak merata: sebagian besar key jatuh ke server 2, sementara server 1 dan 3 kosong.](/system-design/assets/06/fig-11.svg)

*Gambar 11*

Teknik bernama virtual node atau replica dipakai untuk menyelesaikan masalah ini.

### Virtual node

Virtual node merujuk pada node nyata, dan setiap server direpresentasikan oleh beberapa virtual node pada ring. Pada Gambar 12, *server 0* dan *server 1* masing-masing punya 3 virtual node. Angka 3 dipilih sembarang; di sistem dunia nyata, jumlah virtual node jauh lebih besar. Alih-alih memakai *s0*, kita punya *s0_0, s0_1*, dan *s0_2* untuk merepresentasikan *server 0* pada ring. Serupa dengan itu, *s1_0, s1_1*, dan *s1_2* merepresentasikan server 1 pada ring. Dengan virtual node, setiap server bertanggung jawab atas beberapa partisi. Partisi (edge) berlabel *s0* dikelola server 0. Sebaliknya, partisi berlabel *s1* dikelola *server 1*.

![Dua server masing-masing direpresentasikan oleh tiga virtual node pada ring: s0_0–s0_2 dan s1_0–s1_2.](/system-design/assets/06/fig-12.svg)

*Gambar 12*

Untuk menentukan server tempat sebuah key disimpan, kita bergerak searah jarum jam dari posisi key dan menemukan virtual node pertama pada ring. Pada Gambar 13, untuk mengetahui di server mana *k0* disimpan, kita bergerak searah jarum jam dari posisi *k0* dan menemukan virtual node *s1_1*, yang merujuk ke *server 1*.

![Pencarian dengan virtual node: dari k0 searah jarum jam ditemukan s1_1, sehingga k0 disimpan di server 1.](/system-design/assets/06/fig-13.svg)

*Gambar 13*

Semakin banyak virtual node, distribusi key makin seimbang. Ini karena standar deviasi mengecil seiring bertambahnya virtual node, sehingga distribusi data lebih merata. Standar deviasi mengukur seberapa tersebar data. Hasil eksperimen riset online [2] menunjukkan bahwa dengan seratus atau dua ratus virtual node, standar deviasi berada antara 5% (200 virtual node) dan 10% (100 virtual node) dari rata-rata. Standar deviasi akan lebih kecil saat jumlah virtual node ditingkatkan. Namun, lebih banyak ruang dibutuhkan untuk menyimpan data tentang virtual node. Ini tradeoff, dan jumlah virtual node bisa disetel sesuai kebutuhan sistem.

### Menemukan key yang terdampak

Saat server ditambah atau dihapus, sebagian data perlu didistribusikan ulang. Bagaimana menemukan rentang yang terdampak untuk mendistribusikan ulang key?

Pada Gambar 14, *server 4* ditambahkan ke ring. Rentang terdampak dimulai dari *s4* (node yang baru ditambahkan) dan bergerak berlawanan arah jarum jam mengelilingi ring sampai menemukan server (*s3*). Jadi key yang berada di antara *s3* dan *s4* perlu dipindahkan ke *s4*.

![Rentang terdampak saat menambah s4: key antara s3 dan s4 dipindahkan ke s4.](/system-design/assets/06/fig-14.svg)

*Gambar 14*

Saat server (*s1*) dihapus seperti Gambar 15, rentang terdampak dimulai dari *s1* (node yang dihapus) dan bergerak berlawanan arah jarum jam sampai menemukan server (*s0*). Jadi key yang berada di antara *s0* dan *s1* harus dipindahkan ke *s2*.

![Rentang terdampak saat menghapus s1: key antara s0 dan s1 dipindahkan ke s2.](/system-design/assets/06/fig-15.svg)

*Gambar 15*

## Penutup

Di bab ini kita membahas consistent hashing secara mendalam, termasuk mengapa teknik ini dibutuhkan dan cara kerjanya. Manfaat consistent hashing meliputi:

- Key yang dipetakan ulang diminimalkan saat server ditambah atau dihapus.

- Mudah diskalakan secara horizontal karena data lebih terdistribusi merata.

- Meredakan masalah hotspot key. Akses berlebihan ke shard tertentu bisa menyebabkan server kelebihan beban. Bayangkan data Katy Perry, Justin Bieber, dan Lady Gaga semuanya berakhir di shard yang sama. Consistent hashing membantu meredakan masalah itu dengan mendistribusikan data lebih merata.

Consistent hashing banyak dipakai di sistem dunia nyata, termasuk beberapa yang terkenal:

- Komponen partisi database Amazon Dynamo [3]

- Partisi data lintas klaster di Apache Cassandra [4]

- Aplikasi chat Discord [5]

- Content delivery network Akamai [6]

- Network load balancer Maglev [7]

Selamat karena sudah sampai sejauh ini! Tepuk punggung sendiri. Kerja bagus!

## Bahan referensi

[1] Consistent hashing: [https://en.wikipedia.org/wiki/Consistent_hashing](https://en.wikipedia.org/wiki/Consistent_hashing)

[2] Consistent Hashing: [https://tom-e-white.com/2007/11/consistent-hashing.html](https://tom-e-white.com/2007/11/consistent-hashing.html)

[3] Dynamo: Amazon's Highly Available Key-value Store: [https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf](https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf)

[4] Cassandra - A Decentralized Structured Storage System: [http://www.cs.cornell.edu/Projects/ladis2009/papers/Lakshman-ladis2009.PDF](http://www.cs.cornell.edu/Projects/ladis2009/papers/Lakshman-ladis2009.PDF)

[5] How Discord Scaled Elixir to 5,000,000 Concurrent Users: [https://discord.com/blog/how-discord-scaled-elixir-to-5-000-000-concurrent-users](https://discord.com/blog/how-discord-scaled-elixir-to-5-000-000-concurrent-users)

[6] CS168: The Modern Algorithmic Toolbox Lecture #1: Introduction and Consistent Hashing: [http://theory.stanford.edu/~tim/s16/l/l1.pdf](http://theory.stanford.edu/~tim/s16/l/l1.pdf)

[7] Maglev: A Fast and Reliable Software Network Load Balancer: [https://static.googleusercontent.com/media/research.google.com/en//pubs/archive/44824.pdf](https://static.googleusercontent.com/media/research.google.com/en//pubs/archive/44824.pdf)
