# Merancang YouTube

Di bab ini, Anda diminta merancang YouTube. Solusi pertanyaan ini bisa diterapkan ke pertanyaan wawancara lain seperti merancang platform berbagi video seperti Netflix dan Hulu. Gambar 1 menunjukkan halaman utama YouTube.

![Screenshot halaman utama YouTube: menu vertikal di kiri (Sports, Gaming, Movies, TV Shows, News, Live, Fashion, Spotlight, 360° Video, Browse channels, More from YouTube, Settings, Help, Send feedback) dan grid thumbnail video dengan judul, nama kreator, jumlah tayangan, dan tanggal unggah.](/system-design/assets/15/fig-01.webp)

*Gambar 1*

YouTube terlihat sederhana: kreator mengunggah video dan penonton menekan play. Apakah sesederhana itu? Tidak juga. Banyak teknologi kompleks di balik kesederhanaannya. Mari lihat sebagian statistik, demografi, dan fakta menarik YouTube pada 2020 [1] [2].

- Total pengguna aktif bulanan: 2 miliar.

- Jumlah video yang ditonton per hari: 5 miliar.

- 73% orang dewasa Amerika memakai YouTube.

- 50 juta kreator di YouTube

- Pendapatan iklan YouTube 15,1 miliar dolar untuk setahun penuh 2019, naik 36% dari 2018.

- YouTube bertanggung jawab atas 37% seluruh traffic internet mobile.

- YouTube tersedia dalam 80 bahasa berbeda.

Dari statistik ini, kita tahu YouTube sangat besar, global, dan menghasilkan banyak uang.

## Langkah 1 - Pahami masalah dan tetapkan cakupan desain

Seperti terlihat pada Gambar 1, selain menonton video, Anda bisa melakukan banyak hal di YouTube. Misalnya berkomentar, membagikan, atau menyukai video, menyimpan video ke playlist, berlangganan channel, dan sebagainya. Mustahil merancang semuanya dalam wawancara 45 atau 60 menit. Karena itu penting mengajukan pertanyaan untuk mempersempit cakupan.

**Kandidat**: Fitur apa yang penting?
**Pewawancara**: Kemampuan mengunggah video dan menonton video.

**Kandidat**: Klien apa yang perlu didukung?
**Pewawancara**: Aplikasi mobile, browser web, dan smart TV.

**Kandidat**: Berapa daily active user-nya?
**Pewawancara**: 5 juta

**Kandidat**: Berapa rata-rata waktu harian yang dihabiskan pengguna di produk?
**Pewawancara**: 30 menit.

**Kandidat**: Apakah perlu mendukung pengguna internasional?
**Pewawancara**: Ya, sebagian besar pengguna adalah pengguna internasional.

**Kandidat**: Resolusi video apa yang didukung?
**Pewawancara**: Sistem menerima sebagian besar resolusi dan format video.

**Kandidat**: Apakah enkripsi diperlukan?
**Pewawancara**: Ya

**Kandidat**: Apakah ada syarat ukuran file video?
**Pewawancara**: Platform kita berfokus pada video kecil dan menengah. Ukuran video maksimum yang diizinkan 1 GB.

**Kandidat**: Apakah kita bisa memanfaatkan sebagian infrastruktur cloud yang sudah ada dari Amazon, Google, atau Microsoft?
**Pewawancara**: Pertanyaan bagus. Membangun semuanya dari nol tidak realistis untuk sebagian besar perusahaan, jadi disarankan memanfaatkan layanan cloud yang ada.

Di bab ini, kita fokus merancang layanan video streaming dengan fitur berikut:

- Kemampuan mengunggah video dengan cepat

- Streaming video yang mulus

- Kemampuan mengubah kualitas video

- Biaya infrastruktur rendah

- Kebutuhan ketersediaan tinggi, skalabilitas, dan keandalan

- Klien yang didukung: aplikasi mobile, browser web, dan smart TV

### Estimasi back-of-the-envelope

Estimasi berikut didasarkan pada banyak asumsi, jadi penting berkomunikasi dengan pewawancara agar berada di pemahaman yang sama.

- Asumsi produk punya 5 juta daily active user (DAU).

- Pengguna menonton 5 video per hari.

- 10% pengguna mengunggah 1 video per hari.

- Asumsi ukuran video rata-rata 300 MB.

- Total ruang penyimpanan harian yang dibutuhkan: 5 juta * 10% * 300 MB = 150 TB

- Biaya CDN.

- Saat CDN cloud mengirim video, Anda dikenai biaya untuk data yang keluar dari CDN.

- Mari pakai CDN CloudFront Amazon untuk estimasi biaya (Gambar 2) [3]. Asumsi 100% traffic dilayani dari Amerika Serikat. Biaya rata-rata per GB adalah $0,02. Agar sederhana, kita hanya menghitung biaya streaming video.

- 5 juta * 5 video * 0,3 GB * 0,02 = $150.000 per hari.

Dari estimasi kasar, kita tahu mengirim video dari CDN memakan banyak biaya. Meskipun penyedia cloud bersedia menurunkan biaya CDN secara signifikan untuk pelanggan besar, biayanya tetap substansial. Kita akan membahas cara mengurangi biaya CDN di pendalaman desain.

![Tabel harga CloudFront per bulan menurut region (US & Canada, Europe & Israel, dst.) dan tier volume (First 10TB, Next 40TB, ... Over 5PB).](/system-design/assets/15/fig-02.webp)

*Gambar 2*

## Langkah 2 - Usulkan desain tingkat tinggi dan dapatkan persetujuan

Seperti dibahas sebelumnya, pewawancara menyarankan memanfaatkan layanan cloud yang ada alih-alih membangun semuanya dari nol. CDN dan blob storage adalah layanan cloud yang akan kita manfaatkan. Sebagian pembaca mungkin bertanya mengapa tidak membangun semuanya sendiri? Alasannya:

- Wawancara desain sistem bukan tentang membangun semuanya dari nol. Dalam waktu terbatas, memilih teknologi yang tepat untuk pekerjaan itu lebih penting daripada menjelaskan cara kerja teknologi secara rinci. Misalnya, menyebut blob storage untuk menyimpan video sumber sudah cukup untuk wawancara. Membahas desain rinci blob storage bisa berlebihan.

- Membangun blob storage atau CDN yang scalable itu sangat kompleks dan mahal. Bahkan perusahaan besar seperti Netflix atau Facebook tidak membangun semuanya sendiri. Netflix memanfaatkan layanan cloud Amazon [4], dan Facebook memakai CDN Akamai [5].

Pada tingkat tinggi, sistem terdiri dari tiga komponen (Gambar 3).

![Tiga komponen: Client (laptop, ponsel, TV) mengalirkan streaming video ke CDN, dan "everything else" ke API servers.](/system-design/assets/15/fig-03.webp)

*Gambar 3*

**Client**: Anda bisa menonton YouTube di komputer, ponsel, dan smart TV.

**CDN**: Video disimpan di CDN. Saat Anda menekan play, video dialirkan dari CDN.

**API servers**: Semua selain streaming video melewati API server. Ini mencakup rekomendasi feed, pembuatan URL unggah video, pembaruan database metadata dan cache, signup pengguna, dan sebagainya.

Pada sesi tanya jawab, pewawancara tertarik pada dua alur:

- Alur unggah video

- Alur streaming video

Kita akan menjelajahi desain tingkat tinggi untuk masing-masing.

### Alur unggah video

Gambar 4 menunjukkan desain tingkat tinggi untuk unggah video.

![Arsitektur transcoding video: user → load balancer → API servers (Metadata Cache/DB); video asli dari Original storage → Transcoding servers → Transcoded storage → CDN; Completion queue → Completion handler memperbarui metadata.](/system-design/assets/15/fig-04.webp)

*Gambar 4*

Terdiri dari komponen berikut:

- User: pengguna menonton YouTube di perangkat seperti komputer, ponsel, atau smart TV.

- Load balancer: load balancer mendistribusikan request secara merata di antara API server.

- API servers: semua request pengguna melewati API server kecuali streaming video.

- Metadata DB: metadata video disimpan di Metadata DB. Database ini di-shard dan direplikasi untuk memenuhi kebutuhan performa dan ketersediaan tinggi.

- Metadata cache: demi performa lebih baik, metadata video dan objek pengguna di-cache.

- Original storage: sistem blob storage dipakai menyimpan video asli. Kutipan Wikipedia tentang blob storage: "A Binary Large Object (BLOB) is a collection of binary data stored as a single entity in a database management system" [6].

- Transcoding servers: transcoding video juga disebut encoding video. Ini proses mengubah format video ke format lain (MPEG, HLS, dan sebagainya), yang menyediakan stream video terbaik untuk perangkat dan kapasitas bandwidth berbeda.

- Transcoded storage: blob storage yang menyimpan file video hasil transcoding.

- CDN: video di-cache di CDN. Saat Anda menekan tombol play, video dialirkan dari CDN.

- Completion queue: message queue yang menyimpan informasi tentang event selesainya transcoding video.

- Completion handler: terdiri dari daftar worker yang mengambil data event dari completion queue dan memperbarui metadata cache dan database.

Setelah memahami tiap komponen, mari periksa cara kerja alur unggah video. Alurnya terbagi menjadi dua proses yang berjalan paralel.

a. Mengunggah video sebenarnya.

b. Memperbarui metadata video. Metadata berisi informasi tentang URL video, ukuran, resolusi, format, info pengguna, dan sebagainya.

#### Alur a: mengunggah video sebenarnya

![Alur unggah video: (1) video ke Original storage; (2) Transcoding servers mengambil video; (3) transcoding; (3a) hasil ke Transcoded storage lalu (3a.1) ke CDN; (3b) event selesai ke Completion queue; (3b.1) Completion handler memperbarui Metadata DB/Cache; (4) API server memberi tahu klien bahwa video siap streaming.](/system-design/assets/15/fig-05.webp)

*Gambar 5*

Gambar 5 menunjukkan cara mengunggah video sebenarnya. Penjelasannya:

1. Video diunggah ke original storage.

2. Transcoding server mengambil video dari original storage dan mulai transcoding.

3. Setelah transcoding selesai, dua langkah berikut dijalankan paralel:

- 3a. Video hasil transcoding dikirim ke transcoded storage.

- 3b. Event selesainya transcoding dimasukkan ke completion queue.

   3a.1. Video hasil transcoding didistribusikan ke CDN.

   3b.1. Completion handler berisi banyak worker yang terus mengambil data event dari queue.

   3b.1.a. dan 3b.1.b. Completion handler memperbarui metadata database dan cache saat transcoding video selesai.

4. API server memberi tahu klien bahwa video berhasil diunggah dan siap untuk streaming.

#### Alur b: memperbarui metadata

Saat file sedang diunggah ke original storage, klien secara paralel mengirim request untuk memperbarui metadata video seperti ditunjukkan Gambar 6. Request berisi metadata video, termasuk nama file, ukuran, format, dan sebagainya. API server memperbarui metadata cache dan database.

![Pembaruan metadata: user → load balancer → API servers → Metadata Cache/Metadata DB.](/system-design/assets/15/fig-06.webp)

*Gambar 6*

### Alur streaming video

Setiap kali Anda menonton video di YouTube, biasanya video langsung mulai streaming dan Anda tidak menunggu seluruh video terunduh. Mengunduh berarti seluruh video disalin ke perangkat Anda, sedangkan streaming berarti perangkat Anda terus-menerus menerima stream video dari sumber video jarak jauh. Saat menonton video streaming, klien Anda memuat sedikit data setiap kali sehingga Anda bisa menonton segera dan berkelanjutan.

Sebelum membahas alur streaming video, mari lihat konsep penting: streaming protocol. Ini cara terstandar untuk mengendalikan transfer data streaming video. Protokol streaming populer adalah:

- MPEG–DASH. MPEG singkatan dari "Moving Picture Experts Group" dan DASH singkatan dari "Dynamic Adaptive Streaming over HTTP".

- Apple HLS. HLS singkatan dari "HTTP Live Streaming".

- Microsoft Smooth Streaming.

- Adobe HTTP Dynamic Streaming (HDS).

Anda tidak perlu sepenuhnya memahami atau bahkan mengingat nama protokol streaming itu karena itu detail tingkat rendah yang membutuhkan pengetahuan domain khusus. Yang penting di sini adalah memahami bahwa protokol streaming berbeda mendukung encoding video dan player pemutaran berbeda. Saat merancang layanan video streaming, kita harus memilih protokol streaming yang tepat untuk mendukung kasus penggunaan kita. Untuk mempelajari protokol streaming lebih lanjut, ada artikel bagus [7].

Video dialirkan langsung dari CDN. Edge server terdekat dengan Anda yang akan mengirimkan video. Jadi latensinya sangat kecil. Gambar 7 menunjukkan desain tingkat tinggi untuk streaming video.

![Streaming video: Client (laptop, ponsel, TV) → streaming video → CDN.](/system-design/assets/15/fig-07.webp)

*Gambar 7*
## Langkah 3 - Pendalaman desain

Pada desain tingkat tinggi, seluruh sistem dibagi menjadi dua bagian: alur unggah video dan alur streaming video. Di bagian ini, kita menyempurnakan kedua alur dengan optimasi penting dan memperkenalkan mekanisme penanganan error.

### Transcoding video

Saat Anda merekam video, perangkat (biasanya ponsel atau kamera) memberi file video format tertentu. Agar video bisa diputar mulus di perangkat lain, video harus di-encode ke bitrate dan format yang kompatibel. Bitrate adalah laju bit diproses seiring waktu. Bitrate lebih tinggi umumnya berarti kualitas video lebih tinggi. Stream bitrate tinggi membutuhkan daya pemrosesan lebih besar dan kecepatan internet cepat.

Transcoding video penting karena:

- Video mentah menghabiskan banyak ruang penyimpanan. Video high definition satu jam yang direkam 60 frame per detik bisa memakan ruang beberapa ratus GB.

- Banyak perangkat dan browser hanya mendukung tipe format video tertentu. Jadi penting meng-encode video ke format berbeda demi kompatibilitas.

- Untuk memastikan pengguna menonton video berkualitas tinggi sambil menjaga pemutaran mulus, sebaiknya kirim video resolusi tinggi ke pengguna dengan bandwidth jaringan tinggi dan video resolusi lebih rendah ke pengguna bandwidth rendah.

- Kondisi jaringan bisa berubah, terutama di perangkat mobile. Untuk memastikan video diputar terus-menerus, mengganti kualitas video otomatis atau manual berdasarkan kondisi jaringan itu esensial bagi pengalaman pengguna yang mulus.

Banyak tipe format encoding tersedia; namun, sebagian besar terdiri dari dua bagian:

- Container: seperti keranjang yang berisi file video, audio, dan metadata. Format container bisa diketahui dari ekstensi file, seperti .avi, .mov, atau .mp4.

- Codec: algoritma kompresi dan dekompresi yang bertujuan mengurangi ukuran video sambil mempertahankan kualitas. Codec video paling banyak dipakai adalah H.264, VP9, dan HEVC.

### Model directed acyclic graph (DAG)

Transcoding video itu mahal secara komputasi dan memakan waktu. Selain itu, kreator konten berbeda mungkin punya kebutuhan pemrosesan video berbeda. Misalnya, sebagian kreator membutuhkan watermark di atas video mereka, sebagian menyediakan gambar thumbnail sendiri, dan sebagian mengunggah video high definition sementara yang lain tidak.

Untuk mendukung pipeline pemrosesan video berbeda dan menjaga paralelisme tinggi, penting menambahkan tingkat abstraksi dan membiarkan programmer klien menentukan tugas apa yang dijalankan. Misalnya, mesin video streaming Facebook memakai model pemrograman directed acyclic graph (DAG), yang mendefinisikan tugas secara bertahap sehingga bisa dijalankan berurutan atau paralel [8]. Dalam desain kita, kita mengadopsi model DAG serupa untuk mencapai fleksibilitas dan paralelisme. Gambar 8 merepresentasikan DAG untuk transcoding video.

![DAG transcoding: Original video dipecah menjadi Video, Audio, dan Metadata; stream Video melewati Tasks (Inspection, Video..., Thumbnail, Watermark), Audio diproses, lalu semuanya dirakit di Assemble.](/system-design/assets/15/fig-08.webp)

*Gambar 8*

Pada Gambar 8, video asli dipecah menjadi video, audio, dan metadata. Berikut beberapa tugas yang bisa diterapkan pada file video:

- Inspection: memastikan video berkualitas baik dan tidak cacat.

- Video encoding: video dikonversi untuk mendukung resolusi, codec, bitrate, dan sebagainya yang berbeda. Gambar 9 menunjukkan contoh file video hasil encoding.

- Thumbnail: thumbnail bisa diunggah pengguna atau dihasilkan otomatis sistem.

- Watermark: overlay gambar di atas video yang berisi informasi identitas video Anda.

![Video hasil encoding dalam beberapa resolusi: 360p.mp4, 480p.mp4, 720p.mp4, 1080p.mp4, 4k.mp4.](/system-design/assets/15/fig-09.svg)

*Gambar 9*

### Arsitektur transcoding video

Arsitektur transcoding video yang diusulkan, memanfaatkan layanan cloud, ditunjukkan Gambar 10.

![Arsitektur transcoding: Preprocessor → DAG scheduler → Resource manager → Task workers → Encoded video; Preprocessor dan Task workers terhubung ke Temporary storage.](/system-design/assets/15/fig-10.webp)

*Gambar 10*

Arsitektur ini punya enam komponen utama: preprocessor, DAG scheduler, resource manager, task worker, temporary storage, dan encoded video sebagai output. Mari periksa tiap komponen.

#### Preprocessor

![Posisi Preprocessor dalam pipeline: Preprocessor → DAG scheduler → Resource manager → Task workers → Encoded video; Preprocessor juga menulis ke Temporary storage.](/system-design/assets/15/fig-11.svg)

*Gambar 11*

Preprocessor punya 4 tanggung jawab:

1. Pemecahan video. Stream video dipecah atau dipecah lebih lanjut menjadi Group of Pictures (GOP) yang lebih kecil. GOP adalah kelompok/potongan frame yang disusun dalam urutan tertentu. Setiap potongan adalah unit yang bisa diputar mandiri, biasanya beberapa detik.

2. Sebagian perangkat mobile atau browser lama mungkin tidak mendukung pemecahan video. Preprocessor memecah video berdasarkan GOP alignment untuk klien lama.

3. Pembuatan DAG. Processor menghasilkan DAG berdasarkan file konfigurasi yang ditulis programmer klien. Gambar 12 adalah representasi DAG sederhana dengan 2 node dan 1 edge:

![DAG sederhana dua node: Download → Transcode.](/system-design/assets/15/fig-12.svg)

*Gambar 12*

Representasi DAG ini dihasilkan dari dua file konfigurasi berikut (Gambar 13):

![Dua potongan konfigurasi: task download-input bertipe Download dengan input config.url dan output context.inputVideo, next: transcode; task transcode bertipe Transcode dengan input context.inputVideo dan config.transConfig, output context.file.](/system-design/assets/15/fig-13.svg)

*Gambar 13 (sumber: [9])*

4. Cache data. Preprocessor adalah cache untuk video tersegmentasi. Demi keandalan lebih baik, preprocessor menyimpan GOP dan metadata di temporary storage. Jika encoding video gagal, sistem bisa memakai data tersimpan untuk operasi retry.

#### DAG scheduler

![Posisi DAG scheduler: Preprocessor → DAG scheduler → Resource manager → Task workers → Encoded video.](/system-design/assets/15/fig-14.svg)

*Gambar 14*

DAG scheduler memecah graf DAG menjadi tahap-tahap tugas dan menaruhnya di task queue pada resource manager. Gambar 15 menunjukkan contoh cara kerja DAG scheduler.

![DAG scheduler memecah DAG menjadi stage: Stage 1 memecah Original menjadi Video, Audio, Metadata; Stage 2 memproses Video (Video..., Thumbnail) dan Audio (Audio...).](/system-design/assets/15/fig-15.svg)

*Gambar 15*

Seperti ditunjukkan Gambar 15, video asli dipecah menjadi tiga tahap: Stage 1: video, audio, dan metadata. File video dipecah lagi menjadi dua tugas di stage 2: video encoding dan thumbnail. File audio membutuhkan audio encoding sebagai bagian tugas stage 2.

#### Resource manager

![Posisi Resource manager: DAG scheduler → Resource manager → Task workers.](/system-design/assets/15/fig-16.svg)

*Gambar 16*

Resource manager bertanggung jawab mengelola efisiensi alokasi resource. Ia berisi 3 queue dan satu task scheduler seperti ditunjukkan Gambar 17.

- Task queue: priority queue yang berisi tugas yang akan dieksekusi.

- Worker queue: priority queue yang berisi info utilisasi worker.

- Running queue: berisi info tentang tugas yang sedang berjalan dan worker yang menjalankannya.

- Task scheduler: memilih tugas/worker optimal, dan memerintahkan task worker terpilih menjalankan job.

![Task scheduler memilih task berprioritas tertinggi dari Task queue dan worker optimal dari Worker queue, lalu mengirim tugas ke Task worker (Watermark, Encoder, Thumbnail, Merger); info tugas/worker disimpan di Running queue.](/system-design/assets/15/fig-17.svg)

*Gambar 17*

Resource manager bekerja sebagai berikut:

- Task scheduler mengambil tugas berprioritas tertinggi dari task queue.

- Task scheduler mengambil task worker optimal untuk menjalankan tugas dari worker queue.

- Task scheduler memerintahkan task worker terpilih menjalankan tugas.

- Task scheduler menyatukan info tugas/worker dan menaruhnya di running queue.

- Task scheduler menghapus job dari running queue saat job selesai.

#### Task workers

![Posisi Task workers: Preprocessor → DAG scheduler → Resource manager → Task workers → Temporary storage/Encoded video.](/system-design/assets/15/fig-18.svg)

*Gambar 18*

Task worker menjalankan tugas yang didefinisikan di DAG. Task worker berbeda bisa menjalankan tugas berbeda seperti ditunjukkan Gambar 19.

![Task workers terdiri dari beberapa worker: Watermark, Encoder, Thumbnail, Merger, dan seterusnya.](/system-design/assets/15/fig-19.svg)

*Gambar 19*

#### Temporary storage

![Posisi Temporary storage dalam pipeline: Preprocessor dan Task workers menulis/membaca data sementara.](/system-design/assets/15/fig-20.svg)

*Gambar 20*

Beberapa sistem penyimpanan dipakai di sini. Pilihan sistem penyimpanan bergantung pada faktor seperti tipe data, ukuran data, frekuensi akses, masa hidup data, dan sebagainya. Misalnya, metadata sering diakses worker dan ukurannya biasanya kecil. Jadi meng-cache metadata di memori adalah ide bagus. Untuk data video atau audio, kita menyimpannya di blob storage. Data di temporary storage dibebaskan setelah pemrosesan video terkait selesai.

#### Encoded video

![Posisi Encoded video sebagai output akhir pipeline.](/system-design/assets/15/fig-21.svg)

*Gambar 21*

Encoded video adalah output akhir pipeline encoding. Contoh output: funny_720p.mp4.
### Optimasi sistem

Sampai di sini, Anda semestinya sudah memahami alur unggah video, alur streaming video, dan transcoding video. Berikutnya kita menyempurnakan sistem dengan optimasi, termasuk kecepatan, keamanan, dan penghematan biaya.

#### Optimasi kecepatan: unggah video secara paralel

Mengunggah video sebagai satu unit utuh tidak efisien. Kita bisa memecah video menjadi potongan lebih kecil berdasarkan GOP alignment seperti ditunjukkan Gambar 22.

![Original video dipecah berdasarkan GOP alignment menjadi GOP 1, GOP 2, ..., GOP N.](/system-design/assets/15/fig-22.svg)

*Gambar 22*

Ini memungkinkan unggahan yang cepat dan bisa dilanjutkan saat unggahan sebelumnya gagal. Tugas memecah file video berdasarkan GOP bisa diimplementasikan di klien untuk meningkatkan kecepatan unggah seperti ditunjukkan Gambar 23.

![Klien mengambil GOP1, GOP2, GOP3 langsung dari Original storage secara paralel.](/system-design/assets/15/fig-23.svg)

*Gambar 23*

#### Optimasi kecepatan: tempatkan pusat unggah dekat pengguna

Cara lain meningkatkan kecepatan unggah adalah menyiapkan beberapa pusat unggah di seluruh dunia (Gambar 24). Orang di Amerika Serikat bisa mengunggah video ke pusat unggah Amerika Utara, dan orang di Tiongkok ke pusat unggah Asia. Untuk itu, kita memakai CDN sebagai pusat unggah.

![Peta dunia dengan empat pusat unggah: North America, South America, Europe, dan Asian upload center.](/system-design/assets/15/fig-24.svg)

*Gambar 24*

#### Optimasi kecepatan: paralelisme di mana-mana

Mencapai latensi rendah membutuhkan usaha serius. Optimasi lain adalah membangun sistem yang loosely coupled dan memungkinkan paralelisme tinggi.

Desain kita perlu beberapa modifikasi untuk mencapai paralelisme tinggi. Mari perbesar alur perpindahan video dari original storage ke CDN. Alurnya ditunjukkan Gambar 25, yang mengungkap bahwa output bergantung pada input langkah sebelumnya. Ketergantungan ini menyulitkan paralelisme.

![Pipeline berurutan: Original storage → download → pemecahan → encoding → upload → CDN.](/system-design/assets/15/fig-25.svg)

*Gambar 25*

Untuk membuat sistem lebih loosely coupled, kita memperkenalkan message queue seperti ditunjukkan Gambar 26. Mari pakai contoh untuk menjelaskan bagaimana message queue membuat sistem lebih loosely coupled.

- Sebelum message queue diperkenalkan, modul encoding harus menunggu output modul download.

- Setelah message queue diperkenalkan, modul encoding tidak perlu lagi menunggu output modul download. Jika ada event di message queue, modul encoding bisa menjalankan pekerjaan itu secara paralel.

![Pipeline dengan message queue: Original storage → Message queue → Download → Message queue → Encoding → Message queue → Encoded storage → CDN.](/system-design/assets/15/fig-26.svg)

*Gambar 26*

#### Optimasi keamanan: pre-signed upload URL

Keamanan adalah salah satu aspek terpenting setiap produk. Untuk memastikan hanya pengguna berwenang yang mengunggah video ke lokasi yang benar, kita memperkenalkan pre-signed URL seperti ditunjukkan Gambar 27.

![Unggah dengan pre-signed URL: user POST /upload (1) ke API servers, menerima pre-signed URL (2), lalu mengunggah video langsung ke Original storage (3).](/system-design/assets/15/fig-27.svg)

*Gambar 27*

Alur unggah diperbarui sebagai berikut:

1. Klien membuat request HTTP ke API server untuk mengambil pre-signed URL, yang memberi izin akses ke objek yang diidentifikasi URL tersebut. Istilah pre-signed URL dipakai Amazon S3 untuk mengunggah file. Penyedia cloud lain mungkin memakai nama berbeda. Misalnya, blob storage Microsoft Azure mendukung fitur yang sama, tetapi menyebutnya "Shared Access Signature" [10].

2. API server merespons dengan pre-signed URL.

3. Setelah klien menerima respons, klien mengunggah video memakai pre-signed URL.

#### Optimasi keamanan: lindungi video Anda

Banyak pembuat konten enggan mengunggah video online karena takut video aslinya dicuri. Untuk melindungi video berhak cipta, kita bisa mengadopsi salah satu dari tiga opsi keamanan berikut:

- Sistem digital rights management (DRM): Tiga sistem DRM utama adalah Apple FairPlay, Google Widevine, dan Microsoft PlayReady.

- Enkripsi AES: Anda bisa mengenkripsi video dan mengonfigurasi kebijakan otorisasi. Video terenkripsi akan didekripsi saat diputar. Ini memastikan hanya pengguna berwenang yang bisa menonton video terenkripsi.

- Watermark visual: overlay gambar di atas video yang berisi informasi identitas video Anda. Bisa berupa logo atau nama perusahaan.

#### Optimasi penghematan biaya

CDN adalah komponen krusial sistem kita. Ia memastikan pengiriman video cepat dalam skala global. Namun, dari perhitungan back-of-the-envelope, kita tahu CDN itu mahal, terutama saat ukuran data besar. Bagaimana mengurangi biayanya?

Riset sebelumnya menunjukkan stream video YouTube mengikuti distribusi long-tail [11] [12]. Artinya sebagian kecil video populer sering diakses, tetapi banyak video lain hanya punya sedikit atau tidak ada penonton. Berdasarkan pengamatan ini, kita menerapkan beberapa optimasi:

1. Hanya layani video paling populer dari CDN dan video lain dari video server berkapasitas tinggi kita (Gambar 28).

![Streaming: user → video paling populer dari CDN; video lain dari Video servers.](/system-design/assets/15/fig-28.webp)

*Gambar 28*

2. Untuk konten kurang populer, kita mungkin tidak perlu menyimpan banyak versi video hasil encoding. Video pendek bisa di-encode on-demand.

3. Sebagian video populer hanya di region tertentu. Tidak perlu mendistribusikan video itu ke region lain.

4. Bangun CDN sendiri seperti Netflix dan bermitra dengan Internet Service Provider (ISP). Membangun CDN sendiri adalah proyek raksasa; namun, ini bisa masuk akal untuk perusahaan streaming besar. ISP bisa Comcast, AT&T, Verizon, atau penyedia internet lain. ISP tersebar di seluruh dunia dan dekat dengan pengguna. Dengan bermitra bersama ISP, Anda bisa meningkatkan pengalaman menonton dan mengurangi biaya bandwidth.

Semua optimasi ini didasarkan pada popularitas konten, pola akses pengguna, ukuran video, dan sebagainya. Penting menganalisis pola menonton historis sebelum melakukan optimasi apa pun. Berikut beberapa artikel menarik tentang topik ini: [12] [13].

### Penanganan error

Untuk sistem berskala besar, error sistem tak terhindarkan. Untuk membangun sistem yang sangat fault-tolerant, kita harus menangani error dengan mulus dan pulih dengan cepat. Ada dua tipe error:

- Error yang bisa dipulihkan. Untuk error yang bisa dipulihkan seperti gagalnya transcoding segmen video, ide umumnya mengulang operasi beberapa kali. Jika tugas terus gagal dan sistem yakin tidak bisa dipulihkan, ia mengembalikan kode error yang tepat ke klien.

- Error yang tidak bisa dipulihkan. Untuk error yang tidak bisa dipulihkan seperti format video cacat, sistem menghentikan tugas yang berjalan terkait video dan mengembalikan kode error yang tepat ke klien.

Error tipikal untuk tiap komponen sistem dirangkum playbook berikut:

- Error unggah: ulangi beberapa kali.

- Error pemecahan video: jika versi klien lama tidak bisa memecah video berdasarkan GOP alignment, seluruh video dikirim ke server. Tugas pemecahan video dilakukan di sisi server.

- Error transcoding: ulangi.

- Error preprocessor: buat ulang diagram DAG.

- Error DAG scheduler: jadwalkan ulang tugas.

- Queue resource manager down: pakai replica.

- Task worker down: ulangi tugas di worker baru.

- API server down: API server stateless sehingga request diarahkan ke API server lain.

- Server metadata cache down: data direplikasi beberapa kali. Jika satu node down, node lain tetap bisa diakses untuk mengambil data. Kita bisa menyalakan server cache baru untuk menggantikan yang mati.

- Server metadata DB down:

- Master down. Jika master down, promosikan salah satu slave menjadi master baru.

- Slave down. Jika slave down, Anda bisa memakai slave lain untuk pembacaan dan menyalakan server database baru untuk menggantikan yang mati.

## Langkah 4 - Penutup

Di bab ini, kita menyajikan desain arsitektur untuk layanan video streaming seperti YouTube. Jika ada waktu tambahan di akhir wawancara, berikut beberapa poin tambahan:

- Skalakan API tier: karena API server stateless, API tier mudah diskalakan secara horizontal.

- Skalakan database: Anda bisa membahas replikasi dan sharding database.

- Live streaming: merujuk pada proses bagaimana video direkam dan disiarkan secara real-time. Meskipun sistem kita tidak dirancang khusus untuk live streaming, live streaming dan non-live streaming punya beberapa kesamaan: keduanya membutuhkan unggah, encoding, dan streaming. Perbedaan pentingnya:

- Live streaming punya kebutuhan latensi lebih tinggi, jadi mungkin perlu protokol streaming berbeda.

- Live streaming punya kebutuhan paralelisme lebih rendah karena potongan data kecil sudah diproses real-time.

- Live streaming membutuhkan penanganan error yang berbeda. Penanganan error yang memakan terlalu banyak waktu tidak bisa diterima.

- Penurunan video (takedown): video yang melanggar hak cipta, pornografi, atau tindakan ilegal lain harus dihapus. Sebagian bisa ditemukan sistem selama proses unggah, sebagian lain mungkin ditemukan melalui laporan pengguna.

Selamat karena sudah sampai sejauh ini! Tepuk punggung sendiri. Kerja bagus!

## Bahan referensi

[1] YouTube by the numbers: [https://www.omnicoreagency.com/youtube-statistics/](https://www.omnicoreagency.com/youtube-statistics/)

[2] 2019 YouTube Demographics: [https://blog.hubspot.com/marketing/youtube-demographics](https://blog.hubspot.com/marketing/youtube-demographics)

[3] Cloudfront Pricing: [https://aws.amazon.com/cloudfront/pricing/](https://aws.amazon.com/cloudfront/pricing/)

[4] Netflix on AWS: [https://aws.amazon.com/solutions/case-studies/netflix/](https://aws.amazon.com/solutions/case-studies/netflix/)

[5] Akamai homepage: [https://www.akamai.com/](https://www.akamai.com/)

[6] Binary large object: [https://en.wikipedia.org/wiki/Binary_large_object](https://en.wikipedia.org/wiki/Binary_large_object)

[7] Here's What You Need to Know About Streaming Protocols: [https://www.dacast.com/blog/streaming-protocols/](https://www.dacast.com/blog/streaming-protocols/)

[8] SVE: Distributed Video Processing at Facebook Scale: [https://www.cs.princeton.edu/~wlloyd/papers/sve-sosp17.pdf](https://www.cs.princeton.edu/~wlloyd/papers/sve-sosp17.pdf)

[9] Weibo video processing architecture (dalam bahasa Mandarin): [https://www.upyun.com/opentalk/399.html](https://www.upyun.com/opentalk/399.html)

[10] Delegate access with a shared access signature: [https://docs.microsoft.com/en-us/rest/api/storageservices/delegate-access-with-shared-access-signature](https://docs.microsoft.com/en-us/rest/api/storageservices/delegate-access-with-shared-access-signature)

[11] YouTube scalability talk by early YouTube employee: [https://www.youtube.com/watch?v=w5WVu624fY8](https://www.youtube.com/watch?v=w5WVu624fY8)

[12] Understanding the characteristics of internet short video sharing: A youtube-based measurement study: [https://arxiv.org/pdf/0707.3670.pdf](https://arxiv.org/pdf/0707.3670.pdf)

[13] Content Popularity for Open Connect: [https://netflixtechblog.com/content-popularity-for-open-connect-b86d56f613b](https://netflixtechblog.com/content-popularity-for-open-connect-b86d56f613b)
