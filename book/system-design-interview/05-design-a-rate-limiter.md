# Merancang Rate Limiter

Dalam sistem jaringan, rate limiter dipakai untuk mengendalikan laju traffic yang dikirim klien atau layanan. Di dunia HTTP, rate limiter membatasi jumlah request klien yang boleh dikirim dalam periode tertentu. Jika jumlah request API melebihi ambang yang ditetapkan rate limiter, semua panggilan berlebih diblokir. Berikut beberapa contoh:

- Pengguna tidak boleh menulis lebih dari 2 post per detik.

- Anda maksimal bisa membuat 10 akun per hari dari alamat IP yang sama.

- Anda maksimal bisa mengklaim reward 5 kali per minggu dari perangkat yang sama.

Di bab ini, Anda diminta merancang rate limiter. Sebelum mulai, kita lihat dulu manfaat memakai rate limiter API:

- Mencegah kelaparan resource akibat serangan Denial of Service (DoS) [1]. Hampir semua API yang dipublikasikan perusahaan teknologi besar menerapkan semacam rate limiting. Misalnya, Twitter membatasi jumlah tweet menjadi 300 per 3 jam [2]. API Google Docs memiliki batas default berikut: 300 per pengguna per 60 detik untuk request baca [3]. Rate limiter mencegah serangan DoS, baik disengaja maupun tidak, dengan memblokir panggilan berlebih.

- Mengurangi biaya. Membatasi request berlebih berarti lebih sedikit server dan lebih banyak resource untuk API berprioritas tinggi. Rate limiting sangat penting bagi perusahaan yang memakai API pihak ketiga berbayar. Misalnya, Anda dikenai biaya per panggilan untuk API eksternal berikut: cek kredit, lakukan pembayaran, ambil rekam medis, dan sebagainya. Membatasi jumlah panggilan esensial untuk mengurangi biaya.

- Mencegah server kelebihan beban. Untuk mengurangi beban server, rate limiter dipakai menyaring request berlebih akibat bot atau perilaku buruk pengguna.

## Langkah 1 - Pahami masalah dan tetapkan cakupan desain

Rate limiting bisa diimplementasikan dengan berbagai algoritma, masing-masing punya kelebihan dan kekurangan. Interaksi antara pewawancara dan kandidat membantu memperjelas jenis rate limiter yang akan kita bangun.

**Kandidat**: Rate limiter seperti apa yang akan kita rancang? Rate limiter sisi klien atau rate limiter API sisi server?
**Pewawancara**: Pertanyaan bagus. Kita fokus pada rate limiter API sisi server.

**Kandidat**: Apakah rate limiter membatasi request API berdasarkan IP, user ID, atau properti lain?
**Pewawancara**: Rate limiter harus cukup fleksibel mendukung berbagai aturan pembatasan.

**Kandidat**: Seberapa besar skala sistemnya? Dibangun untuk startup atau perusahaan besar dengan basis pengguna besar?
**Pewawancara**: Sistem harus mampu menangani jumlah request yang besar.

**Kandidat**: Apakah sistem akan berjalan di lingkungan terdistribusi?
**Pewawancara**: Ya.

**Kandidat**: Apakah rate limiter berupa layanan terpisah atau diimplementasikan dalam kode aplikasi?
**Pewawancara**: Itu keputusan desain yang Anda tentukan sendiri.

**Kandidat**: Apakah kita perlu memberi tahu pengguna yang dibatasi?
**Pewawancara**: Ya.

**Kebutuhan**

Berikut ringkasan kebutuhan sistem:

- Membatasi request berlebih secara akurat.

- Latensi rendah. Rate limiter tidak boleh memperlambat waktu respons HTTP.

- Memakai memori sesedikit mungkin.

- Rate limiting terdistribusi. Rate limiter bisa dipakai bersama oleh beberapa server atau proses.

- Penanganan exception. Tampilkan exception yang jelas ke pengguna saat request mereka dibatasi.

- Toleransi kegagalan tinggi. Jika ada masalah pada rate limiter (misalnya server cache offline), itu tidak memengaruhi seluruh sistem.

## Langkah 2 - Usulkan desain tingkat tinggi dan dapatkan persetujuan

Mari kita sederhanakan dan gunakan model komunikasi dasar klien dan server.

### Di mana rate limiter ditempatkan?

Secara intuitif, Anda bisa mengimplementasikan rate limiter di sisi klien atau server.

- Implementasi sisi klien. Umumnya, klien adalah tempat yang tidak andal untuk menegakkan rate limiting karena request klien mudah dipalsukan aktor jahat. Selain itu, kita mungkin tidak mengendalikan implementasi klien.

- Implementasi sisi server. Gambar 1 menunjukkan rate limiter yang ditempatkan di sisi server.

![Arsitektur klien-server sederhana: request HTTP dari klien (laptop dan ponsel) melewati rate limiter menuju sekumpulan API server.](/system-design/assets/05/fig-01.webp)

*Gambar 1*

Selain implementasi sisi klien dan server, ada cara alternatif. Alih-alih menaruh rate limiter di API server, kita membuat middleware rate limiter yang membatasi request ke API Anda seperti ditunjukkan Gambar 2.

![Rate limiter sebagai middleware: request dari klien melewati rate limiter sebelum diteruskan ke API server.](/system-design/assets/05/fig-02.webp)

*Gambar 2*

Mari pakai contoh pada Gambar 3 untuk mengilustrasikan cara rate limiting bekerja pada desain ini. Anggap API kita mengizinkan 2 request per detik, dan klien mengirim 3 request ke server dalam satu detik. Dua request pertama dirutekan ke API server. Namun, middleware rate limiter membatasi request ketiga dan mengembalikan status HTTP 429. Kode status respons HTTP 429 menandakan pengguna mengirim terlalu banyak request.

![Rate limiter memblokir satu request berlebih: dari tiga request klien, dua diteruskan ke API server dan satu dikembalikan dengan error 429 Too Many Requests.](/system-design/assets/05/fig-03.webp)

*Gambar 3*

Cloud microservices [4] menjadi populer luas dan rate limiting biasanya diimplementasikan dalam komponen bernama API gateway. API gateway adalah layanan terkelola penuh yang mendukung rate limiting, SSL termination, autentikasi, IP whitelisting, penyajian konten statis, dan sebagainya. Untuk sekarang, kita cukup tahu bahwa API gateway adalah middleware yang mendukung rate limiting.

Saat merancang rate limiter, pertanyaan penting yang perlu kita ajukan: di mana rate limiter sebaiknya diimplementasikan, di sisi server atau di gateway? Tidak ada jawaban mutlak. Tergantung technology stack perusahaan Anda saat ini, sumber daya engineering, prioritas, tujuan, dan sebagainya. Berikut beberapa panduan umum:

- Evaluasi technology stack Anda saat ini, seperti bahasa pemrograman, layanan cache, dan sebagainya. Pastikan bahasa pemrograman Anda efisien untuk mengimplementasikan rate limiting di sisi server.

- Identifikasi algoritma rate limiting yang sesuai kebutuhan bisnis Anda. Saat Anda mengimplementasikan semuanya di sisi server, Anda punya kendali penuh atas algoritmanya. Namun, pilihan Anda mungkin terbatas jika memakai gateway pihak ketiga.

- Jika Anda sudah memakai arsitektur microservice dan menyertakan API gateway dalam desain untuk autentikasi, IP whitelisting, dan sebagainya, Anda bisa menambahkan rate limiter ke API gateway.

- Membangun layanan rate limiting sendiri butuh waktu. Jika sumber daya engineering tidak cukup untuk mengimplementasikan rate limiter, API gateway komersial adalah pilihan lebih baik.

### Algoritma rate limiting

Rate limiting bisa diimplementasikan dengan berbagai algoritma, dan masing-masing punya kelebihan dan kekurangan. Meskipun bab ini tidak berfokus pada algoritma, memahaminya secara garis besar membantu memilih algoritma atau kombinasi algoritma yang tepat untuk kasus penggunaan kita. Berikut daftar algoritma populer:

- Token bucket

- Leaking bucket

- Fixed window counter

- Sliding window log

- Sliding window counter

#### Algoritma token bucket

Algoritma token bucket banyak dipakai untuk rate limiting. Algoritma ini sederhana, mudah dipahami, dan umum dipakai perusahaan internet. Amazon [5] dan Stripe [6] sama-sama memakai algoritma ini untuk membatasi request API mereka.

Algoritma token bucket bekerja sebagai berikut:

- Token bucket adalah wadah dengan kapasitas yang telah ditentukan. Token dimasukkan ke bucket dengan laju yang ditetapkan secara berkala. Saat bucket penuh, tidak ada token tambahan yang dimasukkan. Seperti ditunjukkan Gambar 4, kapasitas token bucket adalah 4. Pengisi memasukkan 2 token ke bucket setiap detik. Saat bucket penuh, token berlebih akan meluap.

![Token bucket: sumber token mengisi bucket berkapasitas tetap; saat bucket penuh, token berlebih (overfill) terbuang.](/system-design/assets/05/fig-04.svg)

*Gambar 4*

- Setiap request menghabiskan satu token. Saat request datang, kita periksa apakah token di bucket cukup. Gambar 5 menjelaskan cara kerjanya.

- Jika token cukup, kita ambil satu token untuk tiap request, dan request diteruskan.

- Jika token tidak cukup, request dibuang.

![Alur token bucket: request datang, dicek apakah token cukup; jika ya, request diproses; jika tidak, request ditolak.](/system-design/assets/05/fig-05.svg)

*Gambar 5*

Gambar 6 mengilustrasikan cara kerja konsumsi token, pengisian ulang, dan logika rate limiting. Pada contoh ini, ukuran token bucket adalah 4 dan laju pengisian ulang 4 per 1 menit.

![Empat kondisi token bucket sepanjang waktu: pada 1:00:00 ada 4 token; 1:00:05 tiga request menghabiskan tiga token; 1:00:20 request keempat ditolak karena token habis; 1:01:00 bucket terisi ulang.](/system-design/assets/05/fig-06.svg)

*Gambar 6*

Algoritma token bucket memakai dua parameter:

- Ukuran bucket: jumlah maksimum token yang diizinkan dalam bucket.

- Laju pengisian ulang: jumlah token yang dimasukkan ke bucket setiap detik.

Berapa banyak bucket yang kita butuhkan? Ini bervariasi, tergantung aturan rate limiting. Berikut beberapa contoh.

- Biasanya perlu bucket berbeda untuk endpoint API berbeda. Misalnya, jika pengguna boleh membuat 1 post per detik, menambah 150 teman per hari, dan menyukai 5 post per detik, dibutuhkan 3 bucket untuk tiap pengguna.

- Jika kita perlu membatasi request berdasarkan alamat IP, tiap alamat IP membutuhkan satu bucket.

- Jika sistem mengizinkan maksimum 10.000 request per detik, masuk akal memiliki bucket global yang dipakai bersama semua request.

Kelebihan:

- Algoritma mudah diimplementasikan.

- Efisien memori.

- Token bucket memungkinkan lonjakan traffic dalam periode singkat. Request bisa diteruskan selama masih ada token.

Kekurangan:

- Dua parameter algoritma ini adalah ukuran bucket dan laju pengisian token. Namun, menyetelnya dengan tepat bisa jadi tantangan.

#### Algoritma leaking bucket

Algoritma leaking bucket mirip token bucket, hanya saja request diproses dengan laju tetap. Biasanya diimplementasikan dengan queue first-in-first-out (FIFO). Algoritma bekerja sebagai berikut:

- Saat request datang, sistem memeriksa apakah queue penuh. Jika belum penuh, request dimasukkan ke queue.

- Jika tidak, request dibuang.

- Request diambil dari queue dan diproses pada interval tetap.

Gambar 7 menjelaskan cara kerja algoritma ini.

![Leaking bucket: request masuk ke queue jika belum penuh; jika penuh, request dibuang. Request diproses dengan laju tetap dari queue.](/system-design/assets/05/fig-07.svg)

*Gambar 7*

Algoritma leaking bucket memakai dua parameter berikut:

- Ukuran bucket: sama dengan ukuran queue. Queue menampung request yang akan diproses dengan laju tetap.

- Laju keluaran (outflow rate): menentukan berapa request yang bisa diproses dengan laju tetap, biasanya per detik.

Shopify, perusahaan ecommerce, memakai leaky bucket untuk rate limiting [7].

Kelebihan:

- Efisien memori karena ukuran queue terbatas.

- Request diproses dengan laju tetap, cocok untuk kasus yang membutuhkan laju keluaran stabil.

Kekurangan:

- Lonjakan traffic memenuhi queue dengan request lama, dan jika tidak diproses tepat waktu, request terbaru akan dibatasi.

- Ada dua parameter dalam algoritma ini. Menyetelnya dengan tepat mungkin tidak mudah.

#### Algoritma fixed window counter

Algoritma fixed window counter bekerja sebagai berikut:

- Algoritma membagi garis waktu menjadi jendela waktu berukuran tetap dan memberi counter untuk tiap jendela.

- Setiap request menaikkan counter sebesar satu.

- Setelah counter mencapai ambang yang telah ditentukan, request baru dibuang sampai jendela waktu baru dimulai.

Mari pakai contoh konkret. Pada Gambar 8, satuan waktunya 1 detik dan sistem mengizinkan maksimum 3 request per detik. Di tiap jendela satu detik, jika lebih dari 3 request diterima, request berlebih dibuang seperti ditunjukkan Gambar 8.

![Grafik waktu: dalam tiap jendela 1 detik maksimum 3 request berhasil; request keempat dan seterusnya pada detik yang sama dibatasi.](/system-design/assets/05/fig-08.svg)

*Gambar 8*

Masalah utama algoritma ini: lonjakan traffic di tepi jendela waktu bisa menyebabkan lebih banyak request lolos daripada kuota yang diizinkan. Perhatikan kasus berikut:

![Dua menit waktu dengan 10 request terpusat di sekitar perbatasan menit: 5 request pada menit pertama dan 5 pada menit kedua, tetapi 10 request dalam jendela bergeser 2:00:30–2:01:30.](/system-design/assets/05/fig-09.svg)

*Gambar 9*

Pada Gambar 9, sistem mengizinkan maksimum 5 request per menit, dan kuota tersedia di-reset pada menit bulat. Terlihat ada lima request antara 2:00:00 dan 2:01:00 serta lima request lagi antara 2:01:00 dan 2:02:00. Untuk jendela satu menit antara 2:00:30 dan 2:01:30, 10 request lolos. Itu dua kali lipat batas yang diizinkan.

Kelebihan:

- Efisien memori.

- Mudah dipahami.

- Reset kuota di akhir unit waktu cocok untuk kasus penggunaan tertentu.

Kekurangan:

- Lonjakan traffic di tepi jendela bisa membuat lebih banyak request lolos daripada kuota yang diizinkan.

#### Algoritma sliding window log

Seperti dibahas sebelumnya, algoritma fixed window counter punya masalah besar: ia membiarkan lebih banyak request lolos di tepi jendela. Algoritma sliding window log memperbaikinya. Cara kerjanya:

- Algoritma menyimpan jejak timestamp request. Data timestamp biasanya disimpan di cache, seperti sorted set Redis [8].

- Saat request baru datang, hapus semua timestamp yang sudah kedaluwarsa. Timestamp kedaluwarsa adalah yang lebih lama dari awal jendela waktu saat ini.

- Tambahkan timestamp request baru ke log.

- Jika ukuran log sama dengan atau lebih kecil dari jumlah yang diizinkan, request diterima. Jika tidak, request ditolak.

Kita jelaskan algoritma dengan contoh pada Gambar 10.

![Sliding window log dengan batas 2 request per menit: request pada 1:00:01 dan 1:00:30 diterima; request 1:00:50 ditolak karena log berisi 3; pada 1:01:40 dua timestamp lama dihapus sehingga request diterima.](/system-design/assets/05/fig-10.svg)

*Gambar 10*

Pada contoh ini, rate limiter mengizinkan 2 request per menit. Biasanya timestamp Linux disimpan di log. Namun, representasi waktu yang mudah dibaca dipakai pada contoh agar lebih jelas.

- Log kosong saat request baru datang pada 1:00:01. Jadi request diizinkan.

- Request baru datang pada 1:00:30, timestamp 1:00:30 dimasukkan ke log. Setelah penyisipan, ukuran log 2, tidak lebih besar dari jumlah yang diizinkan. Jadi request diizinkan.

- Request baru datang pada 1:00:50, dan timestamp dimasukkan ke log. Setelah penyisipan, ukuran log 3, lebih besar dari ukuran yang diizinkan (2). Karena itu request ditolak meskipun timestamp tetap berada di log.

- Request baru datang pada 1:01:40. Request dalam rentang [1:00:40,1:01:40) berada dalam kerangka waktu terbaru, tetapi request sebelum 1:00:40 sudah kedaluwarsa. Dua timestamp kedaluwarsa, 1:00:01 dan 1:00:30, dihapus dari log. Setelah penghapusan, ukuran log menjadi 2; karena itu request diterima.

Kelebihan:

- Rate limiting yang diimplementasikan algoritma ini sangat akurat. Pada jendela bergulir mana pun, request tidak akan melebihi batas.

Kekurangan:

- Algoritma memakai banyak memori karena bahkan request yang ditolak timestamp-nya mungkin tetap tersimpan di memori.

#### Algoritma sliding window counter

Algoritma sliding window counter adalah pendekatan hibrida yang menggabungkan fixed window counter dan sliding window log. Algoritma bisa diimplementasikan dengan dua pendekatan berbeda. Kita akan jelaskan satu implementasi di bagian ini dan merujuk implementasi lainnya di akhir bagian. Gambar 11 mengilustrasikan cara kerja algoritma ini.

![Sliding window counter: jendela bergulir 1 menit mencakup 70% menit sebelumnya dan 30% menit sekarang; jumlah request diperkirakan dari rata-rata tertimbang kedua jendela.](/system-design/assets/05/fig-11.svg)

*Gambar 11*

Anggap rate limiter mengizinkan maksimum 7 request per menit, dan ada 5 request pada menit sebelumnya serta 3 pada menit sekarang. Untuk request baru yang datang pada posisi 30% di menit sekarang, jumlah request dalam jendela bergulir dihitung dengan rumus berikut:

- Request di jendela sekarang **+** request di jendela sebelumnya ***** persentase tumpang tindih jendela bergulir dan jendela sebelumnya

- Dengan rumus itu, kita mendapat 3 + 5 * 0,7 = 6,5 request. Tergantung kasus penggunaan, angka bisa dibulatkan ke atas atau ke bawah. Pada contoh ini dibulatkan ke bawah menjadi 6.

Karena rate limiter mengizinkan maksimum 7 request per menit, request saat ini bisa diteruskan. Namun, batas akan tercapai setelah satu request lagi.

Karena keterbatasan ruang, implementasi lainnya tidak dibahas di sini. Pembaca yang tertarik bisa merujuk bahan referensi [9]. Algoritma ini tidak sempurna. Ia punya kelebihan dan kekurangan.

Kelebihan:

- Menghaluskan lonjakan traffic karena laju didasarkan pada laju rata-rata jendela sebelumnya.

- Efisien memori.

Kekurangan:

- Hanya bekerja untuk look-back window yang tidak terlalu ketat. Ini aproksimasi laju sebenarnya karena mengasumsikan request di jendela sebelumnya tersebar merata. Namun, masalah ini mungkin tidak seburuk kelihatannya. Menurut eksperimen Cloudflare [10], hanya 0,003% request yang salah diizinkan atau dibatasi dari 400 juta request.

### Arsitektur tingkat tinggi

Ide dasar algoritma rate limiting sederhana. Pada tingkat tinggi, kita butuh counter untuk melacak berapa request yang dikirim dari pengguna, alamat IP, dan sebagainya yang sama. Jika counter lebih besar dari batas, request tidak diizinkan.

Di mana counter disimpan? Memakai database bukan ide bagus karena akses disk lambat. Cache in-memory dipilih karena cepat dan mendukung strategi kedaluwarsa berbasis waktu. Misalnya, Redis [11] adalah opsi populer untuk implementasi rate limiting. Ini penyimpanan in-memory yang menawarkan dua perintah: INCR dan EXPIRE.

- INCR: menaikkan counter tersimpan sebesar 1.

- EXPIRE: menetapkan timeout untuk counter. Jika timeout habis, counter otomatis dihapus.

Gambar 12 menunjukkan arsitektur tingkat tinggi untuk rate limiting, yang bekerja sebagai berikut:

![Arsitektur rate limiting: klien mengirim request ke middleware rate limiter; middleware mengecek counter di Redis, lalu meneruskan request ke API server atau menolaknya.](/system-design/assets/05/fig-12.webp)

*Gambar 12*

- Klien mengirim request ke middleware rate limiter.

- Middleware rate limiter mengambil counter dari bucket yang sesuai di Redis dan memeriksa apakah batas tercapai.

- Jika batas tercapai, request ditolak.

- Jika batas belum tercapai, request dikirim ke API server. Sementara itu, sistem menaikkan counter dan menyimpannya kembali ke Redis.
## Langkah 3 - Pendalaman desain

Desain tingkat tinggi pada Gambar 12 belum menjawab pertanyaan berikut:

- Bagaimana aturan rate limiting dibuat? Di mana aturan disimpan?

- Bagaimana menangani request yang dibatasi?

Di bagian ini, kita akan menjawab pertanyaan tentang aturan rate limiting lebih dulu, lalu membahas strategi menangani request yang dibatasi. Terakhir, kita bahas rate limiting di lingkungan terdistribusi, desain rinci, optimasi performa, dan monitoring.

### Aturan rate limiting

Lyft membuka source code komponen rate-limiting mereka [12]. Mari kita intip komponen itu dan lihat beberapa contoh aturan rate limiting:

```
domain: messaging
descriptors:
  - key: message_type
    value: marketing
    rate_limit:
      unit: day
      requests_per_unit: 5
```

Pada contoh di atas, sistem dikonfigurasi mengizinkan maksimum 5 pesan marketing per hari. Berikut contoh lain:

```
domain: auth
descriptors:
  - key: auth_type
    value: login
    rate_limit:
      unit: minute
      requests_per_unit: 5
```

Aturan ini menunjukkan klien tidak boleh login lebih dari 5 kali dalam 1 menit. Aturan umumnya ditulis dalam file konfigurasi dan disimpan di disk.

### Melebihi batas rate limit

Jika request dibatasi, API mengembalikan kode respons HTTP 429 (too many requests) ke klien. Tergantung kasus penggunaan, request yang dibatasi mungkin dimasukkan ke queue untuk diproses belakangan. Misalnya, jika sebagian order dibatasi karena sistem kelebihan beban, order itu bisa disimpan untuk diproses nanti.

#### Header rate limiter

Bagaimana klien tahu request-nya dibatasi? Dan bagaimana klien tahu sisa request yang diizinkan sebelum dibatasi? Jawabannya ada pada header respons HTTP. Rate limiter mengembalikan header HTTP berikut ke klien:

```
X-Ratelimit-Remaining: The remaining number of allowed requests within the window.

X-Ratelimit-Limit: It indicates how many calls the client can make per time window.

X-Ratelimit-Retry-After: The number of seconds to wait until you can make a request again without being throttled.
```

Saat pengguna mengirim terlalu banyak request, error 429 too many requests dan header *X-Ratelimit-Retry-After* dikembalikan ke klien.

### Desain rinci

Gambar 13 menampilkan desain rinci sistem.

![Desain rinci: klien → middleware rate limiter; aturan diambil dari cache (yang diisi worker dari disk); counter dan timestamp diambil dari Redis; request lolos diteruskan ke API server, yang ditolak dikembalikan 429 atau dimasukkan ke message queue.](/system-design/assets/05/fig-13.webp)

*Gambar 13*

- Aturan disimpan di disk. Worker secara berkala mengambil aturan dari disk dan menyimpannya di cache.

- Saat klien mengirim request ke server, request lebih dulu dikirim ke middleware rate limiter.

- Middleware rate limiter memuat aturan dari cache. Ia mengambil counter dan timestamp request terakhir dari cache Redis. Berdasarkan respons itu, rate limiter memutuskan:

- jika request tidak dibatasi, request diteruskan ke API server.

- jika request dibatasi, rate limiter mengembalikan error 429 too many requests ke klien. Sementara itu, request dibuang atau diteruskan ke queue.

### Rate limiter di lingkungan terdistribusi

Membangun rate limiter yang bekerja di lingkungan satu server tidak sulit. Namun, menskalakan sistem untuk mendukung banyak server dan thread konkuren adalah cerita lain. Ada dua tantangan:

- Race condition

- Masalah sinkronisasi

#### Race condition

Seperti dibahas sebelumnya, pada tingkat tinggi rate limiter bekerja sebagai berikut:

- Baca nilai *counter* dari Redis.

- Periksa apakah (*counter + 1*) melebihi ambang.

- Jika tidak, naikkan nilai counter sebesar 1 di Redis.

Race condition bisa terjadi di lingkungan yang sangat konkuren seperti ditunjukkan Gambar 14.

![Race condition: dua request membaca counter bernilai 3 secara bersamaan, keduanya menaikkan menjadi 4 dan menulis kembali; nilai akhir 4 padahal seharusnya 5.](/system-design/assets/05/fig-14.svg)

*Gambar 14*

Anggap nilai *counter* di Redis adalah 3. Jika dua request membaca nilai *counter* secara bersamaan sebelum salah satunya menulis kembali, masing-masing akan menaikkan *counter* satu dan menulisnya kembali tanpa memeriksa thread lain. Kedua request (thread) mengira memiliki nilai *counter* 4 yang benar. Padahal nilai *counter* yang benar seharusnya 5.

Lock adalah solusi paling jelas untuk race condition. Namun, lock akan memperlambat sistem secara signifikan. Dua strategi yang umum dipakai: skrip Lua [13] dan struktur data sorted sets di Redis [8]. Pembaca yang tertarik bisa merujuk bahan referensi terkait [8] [13].

#### Masalah sinkronisasi

Sinkronisasi adalah faktor penting lain di lingkungan terdistribusi. Untuk mendukung jutaan pengguna, satu server rate limiter mungkin tidak cukup menangani traffic. Saat beberapa server rate limiter dipakai, sinkronisasi diperlukan. Misalnya, di sisi kiri Gambar 15, klien 1 mengirim request ke rate limiter 1, dan klien 2 mengirim request ke rate limiter 2. Karena web tier stateless, klien bisa mengirim request ke rate limiter berbeda seperti di sisi kanan Gambar 15. Tanpa sinkronisasi, rate limiter 1 tidak memiliki data tentang klien 2. Akibatnya rate limiter tidak bisa bekerja dengan benar.

![Dua arsitektur: kiri, tiap klien terikat ke rate limiter-nya sendiri; kanan, klien bisa mengirim ke rate limiter mana pun sehingga state harus dibagi.](/system-design/assets/05/fig-15.png)

*Gambar 15*

Salah satu solusi adalah memakai sticky session agar klien mengirim traffic ke rate limiter yang sama. Solusi ini tidak dianjurkan karena tidak scalable dan tidak fleksibel. Pendekatan lebih baik adalah memakai penyimpanan data terpusat seperti Redis. Desainnya ditunjukkan Gambar 16.

![Rate limiter terdistribusi: Rate limiter 1 dan 2 berbagi satu instance Redis sebagai penyimpanan counter.](/system-design/assets/05/fig-16.webp)

*Gambar 16*

### Optimasi performa

Optimasi performa adalah topik umum dalam wawancara desain sistem. Kita akan bahas dua area perbaikan.

Pertama, setup multi-data center penting untuk rate limiter karena latensi tinggi bagi pengguna yang jauh dari data center. Sebagian besar penyedia layanan cloud membangun banyak lokasi edge server di seluruh dunia. Misalnya, per 20 Mei 2020, Cloudflare memiliki 194 edge server tersebar geografis [14]. Traffic otomatis dirutekan ke edge server terdekat untuk mengurangi latensi.

![Peta sebaran edge server: traffic diarahkan ke lokasi edge terdekat dari pengguna.](/system-design/assets/05/fig-17.webp)

*Gambar 17 (Sumber: [10])*

Kedua, sinkronkan data dengan model eventual consistency. Jika belum jelas tentang model eventual consistency, rujuk bagian "Consistency" di bab "Design a Key-value Store".

### Monitoring

Setelah rate limiter terpasang, penting mengumpulkan data analitik untuk memeriksa efektivitasnya. Utamanya, kita ingin memastikan:

- Algoritma rate limiting efektif.

- Aturan rate limiting efektif.

Misalnya, jika aturan rate limiting terlalu ketat, banyak request sah yang dibuang. Dalam kasus itu, kita ingin melonggarkan aturan sedikit. Contoh lain, kita melihat rate limiter menjadi tidak efektif saat traffic melonjak seperti flash sale. Pada skenario ini, kita mungkin mengganti algoritma agar mendukung traffic burst. Token bucket cocok di sini.

## Langkah 4 - Penutup

Di bab ini, kita membahas berbagai algoritma rate limiting beserta kelebihan dan kekurangannya. Algoritma yang dibahas meliputi:

- Token bucket

- Leaking bucket

- Fixed window

- Sliding window log

- Sliding window counter

Lalu kita membahas arsitektur sistem, rate limiter di lingkungan terdistribusi, optimasi performa, dan monitoring. Seperti pertanyaan wawancara desain sistem lainnya, ada poin tambahan yang bisa disebutkan jika waktu memungkinkan:

- Hard vs soft rate limiting.

- Hard: jumlah request tidak boleh melebihi ambang.

- Soft: request boleh melebihi ambang dalam periode singkat.

- Rate limiting pada level berbeda. Di bab ini kita hanya membahas rate limiting pada level aplikasi (HTTP: layer 7). Rate limiting bisa diterapkan pada layer lain. Misalnya, Anda bisa menerapkan rate limiting berdasarkan alamat IP memakai Iptables [15] (IP: layer 3). Catatan: Open Systems Interconnection model (model OSI) punya 7 layer [16]: Layer 1: Physical layer, Layer 2: Data link layer, Layer 3: Network layer, Layer 4: Transport layer, Layer 5: Session layer, Layer 6: Presentation layer, Layer 7: Application layer.

- Menghindari terkena rate limit. Rancang klien Anda dengan praktik terbaik:

- Gunakan cache klien untuk menghindari panggilan API yang terlalu sering.

- Pahami batasnya dan jangan mengirim terlalu banyak request dalam waktu singkat.

- Sertakan kode untuk menangkap exception atau error agar klien bisa pulih dengan mulus.

- Tambahkan waktu back off yang cukup pada logika retry.

Selamat karena sudah sampai sejauh ini! Tepuk punggung sendiri. Kerja bagus!

## Bahan referensi

[1] Rate-limiting strategies and techniques: [https://cloud.google.com/solutions/rate-limiting-strategies-techniques](https://cloud.google.com/solutions/rate-limiting-strategies-techniques)

[2] Twitter rate limits: [https://developer.twitter.com/en/docs/basics/rate-limits](https://developer.twitter.com/en/docs/basics/rate-limits)

[3] Google docs usage limits: [https://developers.google.com/docs/api/limits](https://developers.google.com/docs/api/limits)

[4] IBM microservices: [https://www.ibm.com/cloud/learn/microservices](https://www.ibm.com/cloud/learn/microservices)

[5] Throttle API requests for better throughput: [https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-request-throttling.html](https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-request-throttling.html)

[6] Stripe rate limiters: [https://stripe.com/blog/rate-limiters](https://stripe.com/blog/rate-limiters)

[7] Shopify REST Admin API rate limits: [https://help.shopify.com/en/api/reference/rest-admin-api-rate-limits](https://help.shopify.com/en/api/reference/rest-admin-api-rate-limits)

[8] Better Rate Limiting With Redis Sorted Sets: [https://engineering.classdojo.com/blog/2015/02/06/rolling-rate-limiter/](https://engineering.classdojo.com/blog/2015/02/06/rolling-rate-limiter/)

[9] System Design — Rate limiter and Data modelling: [https://medium.com/@saisandeepmopuri/system-design-rate-limiter-and-data-modelling-9304b0d18250](https://medium.com/@saisandeepmopuri/system-design-rate-limiter-and-data-modelling-9304b0d18250)

[10] How we built rate limiting capable of scaling to millions of domains: [https://blog.cloudflare.com/counting-things-a-lot-of-different-things/](https://blog.cloudflare.com/counting-things-a-lot-of-different-things/)

[11] Redis website: [https://redis.io/](https://redis.io/)

[12] Lyft rate limiting: [https://github.com/lyft/ratelimit](https://github.com/lyft/ratelimit)

[13] Scaling your API with rate limiters: [https://gist.github.com/ptarjan/e38f45f2dfe601419ca3af937fff574d#request-rate-limiter](https://gist.github.com/ptarjan/e38f45f2dfe601419ca3af937fff574d#request-rate-limiter)

[14] What is edge computing: [https://www.cloudflare.com/learning/serverless/glossary/what-is-edge-computing/](https://www.cloudflare.com/learning/serverless/glossary/what-is-edge-computing/)

[15] Rate Limit Requests with Iptables: [https://blog.programster.org/rate-limit-requests-with-iptables](https://blog.programster.org/rate-limit-requests-with-iptables)

[16] OSI model: [https://en.wikipedia.org/wiki/OSI_model#Layer_architecture](https://en.wikipedia.org/wiki/OSI_model#Layer_architecture)
