# Framework untuk Wawancara Desain Sistem

Anda baru saja mendapatkan wawancara on-site yang didambakan di perusahaan impian. Koordinator perekrutan mengirimkan jadwal hari itu. Saat membaca daftarnya, Anda merasa cukup percaya diri sampai mata berhenti pada sesi ini: System Design Interview.

Wawancara desain sistem sering terasa mengintimidasi. Pertanyaannya bisa sesamar "rancang produk terkenal X?". Pertanyaannya ambigu dan tampak tidak masuk akal luasnya. Kelelahan Anda wajar. Lagi pula, bagaimana mungkin seseorang merancang produk populer dalam satu jam, produk yang dibangun ratusan bahkan ribuan engineer?

Kabar baiknya, tidak ada yang mengharapkan Anda melakukannya. Desain sistem di dunia nyata sangat rumit. Misalnya, Google Search tampak sederhana; padahal jumlah teknologi yang menopang kesederhanaan itu sungguh luar biasa. Jika tidak ada yang mengharapkan Anda merancang sistem dunia nyata dalam satu jam, apa manfaat wawancara desain sistem?

Wawancara desain sistem menyimulasikan pemecahan masalah dunia nyata, tempat dua rekan kerja berkolaborasi pada masalah yang ambigu dan menghasilkan solusi yang memenuhi tujuan mereka. Masalahnya terbuka, dan tidak ada jawaban sempurna. Desain akhirnya kurang penting dibandingkan proses kerja yang Anda lakukan. Ini memungkinkan Anda menunjukkan keterampilan desain, mempertahankan pilihan desain, dan menanggapi umpan balik secara konstruktif.

Mari kita balik posisi dan bayangkan apa yang ada di kepala pewawancara saat ia masuk ke ruang rapat menemui Anda. Tujuan utama pewawancara adalah menilai kemampuan Anda secara akurat. Hal terakhir yang ia inginkan adalah evaluasi yang tidak konklusif karena sesinya berjalan buruk dan sinyal yang terkumpul tidak cukup. Apa yang dicari pewawancara dalam wawancara desain sistem?

Banyak yang mengira wawancara desain sistem hanya soal kemampuan teknis seseorang. Kenyataannya jauh lebih dari itu. Wawancara desain sistem yang efektif memberi sinyal kuat tentang kemampuan seseorang berkolaborasi, bekerja di bawah tekanan, dan menyelesaikan ambiguitas secara konstruktif. Kemampuan mengajukan pertanyaan yang baik juga keterampilan esensial, dan banyak pewawancara secara khusus mencarinya.

Pewawancara yang baik juga mencari red flag. Over-engineering adalah penyakit nyata banyak engineer karena mereka menikmati kemurnian desain dan mengabaikan tradeoff. Mereka sering tidak menyadari biaya berlapis dari sistem yang over-engineered, dan banyak perusahaan membayar mahal karena ketidaktahuan itu. Anda tentu tidak ingin menunjukkan kecenderungan ini dalam wawancara desain sistem. Red flag lain termasuk berpikiran sempit, keras kepala, dan sebagainya.

Di bab ini, kita akan membahas beberapa tips berguna dan memperkenalkan framework sederhana namun efektif untuk menyelesaikan soal wawancara desain sistem.

## Proses 4 langkah untuk wawancara desain sistem yang efektif

Setiap wawancara desain sistem berbeda. Wawancara desain sistem yang hebat bersifat terbuka dan tidak ada solusi seragam untuk semua. Namun, ada langkah-langkah dan titik temu umum yang perlu dibahas di setiap wawancara.

### Langkah 1 - Pahami masalah dan tetapkan cakupan desain

"Mengapa harimau itu mengaum?"

Sebuah tangan terangkat di belakang kelas.

"Ya, Jimmy?", guru menjawab.

"Karena dia LAPAR".

"Bagus sekali, Jimmy."

Sepanjang masa kecilnya, Jimmy selalu yang pertama menjawab pertanyaan di kelas. Setiap kali guru bertanya, selalu ada anak di kelas yang suka mencoba menjawab, tahu jawabannya atau tidak. Itulah Jimmy.

Jimmy adalah murid unggulan. Ia bangga bisa tahu semua jawaban dengan cepat. Dalam ujian, ia biasanya yang pertama selesai. Ia pilihan utama guru untuk kompetisi akademik apa pun.

JANGAN jadi seperti Jimmy.

Dalam wawancara desain sistem, memberi jawaban cepat tanpa berpikir tidak memberi Anda poin bonus. Menjawab tanpa memahami kebutuhan secara menyeluruh adalah red flag besar karena wawancara ini bukan kuis. Tidak ada jawaban yang benar.

Jadi, jangan langsung melompat memberi solusi. Perlambat. Berpikirlah mendalam dan ajukan pertanyaan untuk memperjelas kebutuhan dan asumsi. Ini sangat penting.

Sebagai engineer, kita suka menyelesaikan masalah sulit dan langsung masuk ke desain akhir; namun pendekatan ini cenderung membawa Anda merancang sistem yang salah. Salah satu keterampilan terpenting seorang engineer adalah mengajukan pertanyaan yang tepat, membuat asumsi yang tepat, dan mengumpulkan semua informasi yang dibutuhkan untuk membangun sistem. Jadi, jangan takut bertanya.

Saat Anda bertanya, pewawancara menjawab langsung atau meminta Anda membuat asumsi sendiri. Jika yang kedua terjadi, tuliskan asumsi Anda di papan tulis atau kertas. Anda mungkin membutuhkannya nanti.

Pertanyaan seperti apa yang diajukan? Ajukan pertanyaan untuk memahami kebutuhan yang tepat. Berikut daftar pertanyaan untuk memulai:

- Fitur spesifik apa yang akan kita bangun?

- Berapa banyak pengguna produk ini?

- Seberapa cepat perusahaan memperkirakan pertumbuhan? Berapa perkiraan skalanya dalam 3 bulan, 6 bulan, dan satu tahun?

- Apa technology stack perusahaan? Layanan yang sudah ada apa yang bisa dimanfaatkan untuk menyederhanakan desain?

#### Contoh

Jika Anda diminta merancang sistem news feed, Anda ingin mengajukan pertanyaan yang membantu memperjelas kebutuhan. Percakapan Anda dengan pewawancara mungkin seperti ini:

**Kandidat**: Ini aplikasi mobile? Atau web app? Atau keduanya?
**Pewawancara**: Keduanya.

**Kandidat**: Fitur apa yang paling penting untuk produk ini?
**Pewawancara**: Kemampuan membuat post dan melihat news feed teman.

**Kandidat**: News feed diurutkan berdasarkan kronologis terbalik atau urutan tertentu? Urutan tertentu berarti tiap post diberi bobot berbeda. Misalnya, post dari teman dekat lebih penting daripada post dari grup.
**Pewawancara**: Agar sederhana, anggap feed diurutkan secara kronologis terbalik.

**Kandidat**: Berapa banyak teman yang bisa dimiliki satu pengguna?
**Pewawancara**: 5000

**Kandidat**: Berapa volume traffic-nya?
**Pewawancara**: 10 juta daily active user (DAU)

**Kandidat**: Feed bisa berisi gambar, video, atau hanya teks?
**Pewawancara**: Bisa berisi file media, termasuk gambar dan video.

Di atas adalah contoh pertanyaan yang bisa Anda ajukan ke pewawancara. Penting untuk memahami kebutuhan dan memperjelas ambiguitas.

### Langkah 2 - Usulkan desain tingkat tinggi dan dapatkan persetujuan

Pada langkah ini, kita bertujuan menyusun desain tingkat tinggi dan mencapai kesepakatan dengan pewawancara tentang desain tersebut. Ide bagus untuk berkolaborasi dengan pewawancara selama proses.

- Susun cetak biru awal untuk desain. Minta umpan balik. Perlakukan pewawancara sebagai rekan satu tim dan bekerja samalah. Banyak pewawancara yang baik suka berbicara dan terlibat.

- Gambar diagram kotak dengan komponen utama di papan tulis atau kertas. Ini bisa mencakup klien (mobile/web), API, web server, penyimpanan data, cache, CDN, message queue, dan sebagainya.

- Lakukan perhitungan back-of-the-envelope untuk menilai apakah cetak biru Anda cocok dengan batasan skala. Berpikirlah keras. Komunikasikan dengan pewawancara apakah perhitungan back-of-the-envelope diperlukan sebelum masuk ke sana.

Jika memungkinkan, bahas beberapa kasus penggunaan konkret. Ini membantu Anda membingkai desain tingkat tinggi. Kemungkinan besar kasus penggunaan juga membantu Anda menemukan edge case yang belum dipikirkan.

Apakah kita perlu menyertakan endpoint API dan skema database di sini? Tergantung masalahnya. Untuk masalah desain besar seperti "Rancang mesin pencari Google", ini terlalu rendah tingkatannya. Untuk masalah seperti merancang backend game poker multi-pemain, ini wajar. Komunikasikan dengan pewawancara.

#### Contoh

Mari pakai "Rancang sistem news feed" untuk mendemonstrasikan pendekatan desain tingkat tinggi. Di sini Anda tidak dituntut memahami cara sistem itu benar-benar bekerja. Semua detailnya dijelaskan di bab "Design A News Feed System".

Pada tingkat tinggi, desain dibagi menjadi dua alur: feed publishing dan news feed building.

- Feed publishing: saat pengguna memublikasikan post, data terkait ditulis ke cache/database, dan post tersebut diisi ke news feed teman-temannya.

- Newsfeed building: news feed dibangun dengan mengagregasi post teman-teman dalam urutan kronologis terbalik.

Gambar 1 dan Gambar 2 menampilkan desain tingkat tinggi untuk alur feed publishing dan news feed building.

![Alur request news feed: user (web/mobile) lewat DNS ke load balancer, lalu ke web server; web server berkomunikasi dengan Post Service (Post Cache/Post DB), Fanout Service (News Feed Cache), dan Notification Service.](/system-design/assets/04/fig-01.webp)

*Gambar 1*

![Alur pembacaan news feed: user meminta v1/me/feed lewat DNS dan load balancer ke web server, lalu ke News Feed Service yang mengambil data dari News Feed Cache.](/system-design/assets/04/fig-02.webp)

*Gambar 2*

### Langkah 3 - Pendalaman desain

Pada langkah ini, Anda dan pewawancara seharusnya sudah mencapai tujuan berikut:

- Sepakat tentang tujuan keseluruhan dan cakupan fitur

- Membuat sketsa cetak biru tingkat tinggi untuk desain keseluruhan

- Mendapatkan umpan balik dari pewawancara tentang desain tingkat tinggi

- Punya beberapa ide awal tentang area yang akan didalami berdasarkan umpan baliknya

Anda perlu bekerja dengan pewawancara untuk mengidentifikasi dan memprioritaskan komponen dalam arsitektur. Perlu ditekankan bahwa setiap wawancara berbeda. Terkadang pewawancara memberi petunjuk bahwa ia suka berfokus pada desain tingkat tinggi. Terkadang, untuk kandidat senior, diskusi bisa menyangkut karakteristik performa sistem, kemungkinan berfokus pada bottleneck dan estimasi resource. Dalam banyak kasus, pewawancara mungkin ingin Anda menggali detail beberapa komponen sistem. Untuk URL shortener, menarik untuk mendalami desain fungsi hash yang mengubah URL panjang menjadi pendek. Untuk sistem chat, cara mengurangi latensi dan cara mendukung status online/offline adalah dua topik menarik.

Manajemen waktu itu esensial karena mudah terbawa detail kecil yang tidak menunjukkan kemampuan Anda. Anda harus bersenjata sinyal untuk ditunjukkan ke pewawancara. Usahakan tidak masuk ke detail yang tidak perlu. Misalnya, membahas algoritma EdgeRank untuk ranking feed Facebook secara detail tidak ideal dalam wawancara desain sistem karena menghabiskan banyak waktu berharga dan tidak membuktikan kemampuan Anda merancang sistem yang scalable.

#### Contoh

Pada titik ini, kita sudah membahas desain tingkat tinggi untuk sistem news feed, dan pewawancara senang dengan usulan Anda. Berikutnya, kita selidiki dua kasus penggunaan terpenting:

1. Feed publishing

2. News feed retrieval

Gambar 3 dan Gambar 4 menunjukkan desain rinci untuk dua kasus penggunaan tersebut, yang akan dijelaskan rinci di bab "Design A News Feed System".

![Desain rinci feed publishing: web server menangani autentikasi dan rate limiting, lalu Post Service (Post Cache/Post DB); Fanout Service mengambil friend ID dari Graph DB (1) dan data teman dari User Cache/User DB (2), lalu menaruhnya di Message Queue (3) yang diproses Fanout Worker (4).](/system-design/assets/04/fig-03.webp)

*Gambar 3*

![Desain rinci news feed retrieval: user meminta /v1/me/feed lewat DNS dan load balancer (1); web server (2) meneruskan ke News Feed Service (3) yang membaca News Feed Cache (4); service juga mengisi User Cache dan Post Cache (5) yang terhubung ke User DB dan Post DB.](/system-design/assets/04/fig-04.webp)

*Gambar 4*

### Langkah 4 - Penutup

Pada langkah akhir ini, pewawancara mungkin mengajukan beberapa pertanyaan lanjutan atau memberi kebebasan membahas poin tambahan. Berikut beberapa arah yang bisa diikuti:

- Pewawancara mungkin ingin Anda mengidentifikasi bottleneck sistem dan membahas potensi perbaikan. Jangan pernah bilang desain Anda sempurna dan tidak ada yang bisa diperbaiki. Selalu ada yang bisa ditingkatkan. Ini kesempatan bagus untuk menunjukkan critical thinking dan meninggalkan kesan akhir yang baik.

- Berguna untuk memberi pewawancara ringkasan desain Anda. Ini penting terutama jika Anda mengusulkan beberapa solusi. Menyegarkan ingatan pewawancara bisa membantu setelah sesi panjang.

- Kasus error (server gagal, jaringan putus, dan sebagainya) menarik untuk dibahas.

- Masalah operasional layak disebut. Bagaimana Anda memantau metrik dan log error? Bagaimana cara merilis sistem?

- Cara menghadapi kurva skala berikutnya juga topik menarik. Misalnya, jika desain Anda saat ini mendukung 1 juta pengguna, perubahan apa yang perlu dilakukan untuk mendukung 10 juta pengguna?

- Usulkan penyempurnaan lain yang Anda perlukan jika punya lebih banyak waktu.

Sebagai penutup, berikut ringkasan hal yang sebaiknya dan sebaiknya tidak dilakukan.

Yang sebaiknya dilakukan

- Selalu minta klarifikasi. Jangan menganggap asumsi Anda benar.

- Pahami kebutuhan masalah.

- Tidak ada jawaban benar maupun jawaban terbaik. Solusi untuk masalah startup muda berbeda dari solusi perusahaan mapan dengan jutaan pengguna. Pastikan Anda memahami kebutuhannya.

- Beri tahu pewawancara apa yang Anda pikirkan. Berkomunikasilah dengan pewawancara Anda.

- Usulkan beberapa pendekatan jika memungkinkan.

- Setelah sepakat dengan pewawancara tentang cetak biru, masuk ke detail tiap komponen. Rancang komponen paling kritis lebih dulu.

- Lempar ide ke pewawancara. Pewawancara yang baik bekerja bersama Anda sebagai rekan satu tim.

- Jangan pernah menyerah.

Yang sebaiknya tidak dilakukan

- Jangan tidak siap menghadapi pertanyaan wawancara yang tipikal.

- Jangan melompat ke solusi tanpa memperjelas kebutuhan dan asumsi.

- Jangan masuk terlalu detail pada satu komponen di awal. Berikan desain tingkat tinggi dulu, baru perdalam.

- Jika macet, jangan ragu meminta petunjuk.

- Sekali lagi, berkomunikasilah. Jangan berpikir dalam diam.

- Jangan menganggap wawancara selesai setelah Anda memberikan desain. Anda belum selesai sampai pewawancara mengatakan selesai. Minta umpan balik lebih awal dan sering.

### Alokasi waktu tiap langkah

Pertanyaan wawancara desain sistem biasanya sangat luas, dan 45 menit atau satu jam tidak cukup untuk mencakup seluruh desain. Manajemen waktu itu esensial. Berapa banyak waktu untuk tiap langkah? Berikut panduan kasar untuk membagi waktu dalam sesi wawancara 45 menit. Ingat, ini perkiraan kasar, dan distribusi waktu sebenarnya tergantung cakupan masalah dan kebutuhan dari pewawancara.

Langkah 1 Pahami masalah dan tetapkan cakupan desain: 3 - 10 menit
Langkah 2 Usulkan desain tingkat tinggi dan dapatkan persetujuan: 10 - 15 menit
Langkah 3 Pendalaman desain: 10 - 25 menit
Langkah 4 Penutup: 3 - 5 menit
