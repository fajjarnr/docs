export type QuizQuestion = {
  id: string;
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
  lesson: string;
};

export type UnitQuiz = {
  unitId: string;
  title: string;
  questions: QuizQuestion[];
};

export const quizzes: Record<string, UnitQuiz> = {
  foundations: {
    unitId: 'foundations',
    title: 'Foundations quiz',
    questions: [
      {
        id: 'foundations-q1',
        prompt: 'Menurut kata pengantar kursus, keterampilan apa yang terutama diuji melalui wawancara desain sistem?',
        options: [
          'Kecepatan menulis kode dan hafalan algoritma standar',
          'Kemampuan menganalisis masalah samar dan menjelaskannya secara bertahap',
          'Kemampuan mengingat konfigurasi server dan angka benchmark terbaru',
          'Kemampuan memilih satu jawaban standar yang pasti benar',
        ],
        answer: 1,
        explanation:
          'Kata pengantar menyebut penilaian kandidat didasarkan pada cara menganalisis masalah yang samar dan menyelesaikannya selangkah demi selangkah, termasuk menjelaskan ide dan berdiskusi.',
        lesson: '00-foreword',
      },
      {
        id: 'foundations-q2',
        prompt: 'Pada arsitektur dengan load balancer, mengapa web server berkomunikasi memakai IP privat?',
        options: [
          'Agar traffic bisa tersebar ke beberapa region secara otomatis',
          'Karena IP privat lebih cepat daripada IP publik untuk semua klien',
          'Untuk keamanan, karena IP privat hanya bisa dijangkau dari jaringan yang sama dan tidak dari internet',
          'Karena load balancer tidak mendukung koneksi ke IP publik',
        ],
        answer: 2,
        explanation:
          'Bab penskalaan menjelaskan bahwa dengan IP publik pada load balancer, web server tidak lagi bisa dijangkau langsung oleh klien, sedangkan IP privat hanya bisa dijangkau antar server dalam jaringan yang sama.',
        lesson: '02-scale-from-zero-to-millions-of-users',
      },
      {
        id: 'foundations-q3',
        prompt: 'Menurut tabel angka ketersediaan di bab estimasi, berapa perkiraan downtime per tahun untuk layanan dengan ketersediaan 99,99%?',
        options: [
          'Sekitar 3,65 hari',
          'Sekitar 52,60 menit',
          'Sekitar 5,26 menit',
          'Sekitar 31,56 detik',
        ],
        answer: 1,
        explanation:
          'Tabel ketersediaan mencantumkan downtime 52,60 menit per tahun untuk 99,99%, sedangkan 99% berarti 3,65 hari dan 99,999% berarti 5,26 menit.',
        lesson: '03-back-of-the-envelope-estimation',
      },
      {
        id: 'foundations-q4',
        prompt: 'Dalam framework empat langkah wawancara desain sistem, apa yang sebaiknya dilakukan pertama kali?',
        options: [
          'Langsung menggambar skema database dan endpoint API',
          'Mengusulkan algoritma hashing yang paling efisien',
          'Menyebutkan semua komponen arsitektur dari awal',
          'Memahami masalah, mengajukan pertanyaan klarifikasi, dan menetapkan cakupan desain',
        ],
        answer: 3,
        explanation:
          'Langkah pertama menekankan perlunya memahami kebutuhan dan asumsi serta menetapkan cakupan sebelum masuk ke desain; melompat ke solusi disebut red flag.',
        lesson: '04-a-framework-for-system-design-interviews',
      },
    ],
  },
  'building-blocks': {
    unitId: 'building-blocks',
    title: 'Building blocks quiz',
    questions: [
      {
        id: 'building-blocks-q1',
        prompt: 'Pada algoritma token bucket, apa yang terjadi ketika sebuah request datang tetapi token di bucket tidak cukup?',
        options: [
          'Request ditolak',
          'Request ditunda sampai bucket terisi ulang',
          'Bucket diperbesar otomatis untuk menampung request',
          'Request diubah menjadi token baru',
        ],
        answer: 0,
        explanation:
          'Algoritma token bucket memeriksa apakah token cukup; jika cukup satu token diambil dan request diteruskan, jika tidak cukup request dibuang.',
        lesson: '05-design-a-rate-limiter',
      },
      {
        id: 'building-blocks-q2',
        prompt: 'Apa tujuan utama memakai virtual node pada consistent hashing?',
        options: [
          'Menghapus kebutuhan fungsi hash pada key',
          'Membuat semua key tersimpan di satu server agar lookup lebih cepat',
          'Menyebarkan key secara lebih merata dan mengurangi ketidakseimbangan partisi antar server',
          'Menggantikan hash ring dengan tabel hash biasa',
        ],
        answer: 2,
        explanation:
          'Dengan beberapa virtual node per server, tiap server bertanggung jawab atas beberapa partisi sehingga distribusi key lebih merata dan standar deviasi mengecil.',
        lesson: '06-design-consistent-hashing',
      },
      {
        id: 'building-blocks-q3',
        prompt: 'Sistem key-value store yang memilih konsistensi dan toleransi partisi (CP) akan mengorbankan apa saat terjadi network partition?',
        options: [
          'Ketersediaan (availability)',
          'Toleransi partisi (partition tolerance)',
          'Durabilitas data di disk',
          'Kemampuan replikasi antar node',
        ],
        answer: 0,
        explanation:
          'Sistem CP mendukung consistency dan partition tolerance dengan mengorbankan availability; saat partition terjadi, operasi bisa diblokir atau mengembalikan error.',
        lesson: '07-design-a-key-value-store',
      },
      {
        id: 'building-blocks-q4',
        prompt: 'Jika layanan URL shortener ingin mengurangi beban server, redirect mana yang lebih masuk akal dan mengapa?',
        options: [
          '302, karena browser tidak pernah menyimpan URL panjang di cache',
          '301, karena browser menyimpan hasil redirect di cache dan request berikutnya langsung menuju URL panjang',
          '302, karena redirect sementara selalu lebih cepat daripada redirect permanen',
          '301, karena hanya bisa dipakai untuk URL berakhiran .com',
        ],
        answer: 1,
        explanation:
          'Redirect 301 menandai pemindahan permanen sehingga browser menyimpan respons di cache dan hanya request pertama yang dikirim ke layanan URL shortener; 302 lebih baik jika analitik klik penting.',
        lesson: '09-design-a-url-shortener',
      },
    ],
  },
  'content-and-communication': {
    unitId: 'content-and-communication',
    title: 'Content and communication quiz',
    questions: [
      {
        id: 'content-and-communication-q1',
        prompt: 'Mengapa web crawler membagi URL ke beberapa queue FIFO berdasarkan host, bukan memakai satu queue BFS untuk semua URL?',
        options: [
          'Agar crawler tidak mengirim terlalu banyak request ke host yang sama dan dianggap tidak sopan',
          'Agar semua halaman dari host yang sama diunduh dalam urutan alfabetis',
          'Agar crawler tidak perlu menyimpan URL yang sudah dikunjungi',
          'Agar halaman dengan PageRank tertinggi selalu diunduh lebih dulu tanpa prioritas terpisah',
        ],
        answer: 0,
        explanation:
          'Banyak tautan dari satu halaman mengarah ke host yang sama, sehingga tanpa pembatasan per host crawler bisa membanjiri server. Queue per host menjaga kesopanan dengan mengunduh satu halaman pada satu waktu dari host yang sama.',
        lesson: '10-design-a-web-crawler',
      },
      {
        id: 'content-and-communication-q2',
        prompt: 'Mengapa WebSocket dipilih sebagai protokol komunikasi utama pada sistem chat?',
        options: [
          'Karena WebSocket hanya bisa memakai koneksi HTTP sekali pakai',
          'Karena WebSocket menghilangkan kebutuhan autentikasi pengguna',
          'Karena WebSocket menyimpan riwayat pesan secara permanen di server',
          'Karena koneksinya dua arah dan persisten, sehingga server bisa mengirim pembaruan asinkron ke klien',
        ],
        answer: 3,
        explanation:
          'WebSocket dimulai dari HTTP lalu di-upgrade menjadi koneksi dua arah dan persisten, sehingga cocok untuk pengiriman pesan asinkron dari server ke klien dan menghindari kelemahan polling.',
        lesson: '13-design-a-chat-system',
      },
      {
        id: 'content-and-communication-q3',
        prompt: 'Pada desain search autocomplete, mengapa query teratas di-cache di setiap node trie?',
        options: [
          'Agar trie tidak perlu dibangun ulang setiap minggu',
          'Agar pengambilan query teratas cukup mengikuti prefix lalu mengembalikan cache tanpa menelusuri seluruh subtree',
          'Agar semua query pengguna bisa disimpan di memori tanpa batas',
          'Agar data gathering service tidak membutuhkan database',
        ],
        answer: 1,
        explanation:
          'Dengan menyimpan sejumlah kecil query teratas di tiap node dan membatasi panjang prefix, langkah menemukan node dan mengembalikan saran menjadi O(1), dengan tradeoff kebutuhan ruang lebih besar.',
        lesson: '14-design-a-search-autocomplete-system',
      },
      {
        id: 'content-and-communication-q4',
        prompt: 'Apa manfaat utama delta sync pada block server di sistem Google Drive?',
        options: [
          'Hanya block yang berubah yang disinkronkan, sehingga pemakaian bandwidth untuk file besar berkurang',
          'Seluruh file dikirim ulang setiap kali ada perubahan agar versi selalu sama',
          'File dipecah menjadi gambar thumbnail untuk mempercepat rendering',
          'Metadata file dihapus dari database saat sinkronisasi',
        ],
        answer: 0,
        explanation:
          'Block server memecah file menjadi block, lalu dengan delta sync hanya block yang berubah yang dikirim ke cloud storage; kompresi dan enkripsi juga diterapkan per block.',
        lesson: '16-design-google-drive',
      },
    ],
  },
  'location-services': {
    unitId: 'location-services',
    title: 'Location services quiz',
    questions: [
      {
        id: 'location-services-q1',
        prompt: 'Pada desain proximity service dengan geohash, mengapa panjang geohash yang dipakai biasanya antara 4 sampai 6 karakter?',
        options: [
          'Karena geohash 7 karakter ke atas tidak didukung oleh base32',
          'Karena panjang kurang dari 4 membuat grid terlalu besar, sedangkan lebih dari 6 membuat grid terlalu kecil',
          'Karena panjang 4 sampai 6 menjamin semua bisnis berada di dalam satu grid yang sama',
          'Karena hanya panjang itu yang bisa dihitung dengan operasi SQL prefix',
        ],
        answer: 1,
        explanation:
          'Tabel pemetaan menunjukkan panjang 4 sekitar 39,1 km x 19,5 km, panjang 5 sekitar 4,9 km x 4,9 km, dan panjang 6 sekitar 1,2 km x 609,4 m; lebih pendek terlalu kasar dan lebih panjang terlalu halus.',
        lesson: '17-proximity-service',
      },
      {
        id: 'location-services-q2',
        prompt: 'Jika bisnis yang dikembalikan dari grid geohash saat ini dan grid tetangganya belum cukup, apa solusi yang dijelaskan bab proximity service?',
        options: [
          'Menghapus digit terakhir geohash untuk memperluas cakupan pencarian secara bertahap',
          'Mengganti geohash dengan UUID untuk setiap bisnis',
          'Menghentikan pencarian dan mengembalikan hasil apa adanya',
          'Mengurangi panjang prefix query SQL menjadi satu karakter',
        ],
        answer: 0,
        explanation:
          'Bab menyarankan menghapus digit terakhir geohash dan memakai geohash baru untuk mengambil bisnis, lalu terus memperluas cakupan sampai hasil yang diinginkan tercapai.',
        lesson: '17-proximity-service',
      },
      {
        id: 'location-services-q3',
        prompt: 'Pada sistem Nearby Friends, apa fungsi TTL pada entri lokasi pengguna di Redis location cache?',
        options: [
          'Mempercepat perhitungan jarak antara dua pengguna',
          'Menyimpan riwayat lokasi pengguna secara permanen untuk analitik',
          'Menentukan bahwa pengguna tidak lagi aktif sehingga data lokasinya dihapus dari cache',
          'Membatasi jumlah pertemanan seorang pengguna',
        ],
        answer: 2,
        explanation:
          'Setiap pembaruan lokasi memperbarui TTL; saat TTL kedaluwarsa, pengguna tidak lagi aktif dan data lokasinya dihapus dari cache.',
        lesson: '18-nearby-friends',
      },
      {
        id: 'location-services-q4',
        prompt: 'Pada desain Google Maps, apa fungsi routing tile?',
        options: [
          'Menyimpan gambar peta berformat PNG untuk tiap area',
          'Menyimpan data graph persimpangan dan jalan untuk area geografis tertentu agar algoritma routing hanya memuat bagian yang dibutuhkan',
          'Mengubah latitude dan longitude menjadi alamat yang bisa dibaca manusia',
          'Menyimpan lokasi terkini setiap pengguna yang sedang bernavigasi',
        ],
        answer: 1,
        explanation:
          'Map tile adalah gambar PNG, sedangkan routing tile adalah file biner data jalan untuk grid tertentu; memecah jaringan jalan menjadi routing tile yang dimuat on-demand mengurangi konsumsi memori dan meningkatkan performa routing.',
        lesson: '19-google-maps',
      },
    ],
  },
  'data-infrastructure': {
    unitId: 'data-infrastructure',
    title: 'Data infrastructure quiz',
    questions: [
      {
        id: 'data-infrastructure-q1',
        prompt: 'Pada model publish-subscribe di distributed message queue, apa yang terjadi saat sebuah pesan dikirim ke sebuah topic?',
        options: [
          'Pesan hanya dikonsumsi oleh satu consumer yang paling cepat',
          'Pesan dihapus otomatis setelah dibaca satu consumer',
          'Pesan dikonsumsi oleh setiap consumer yang berlangganan topic tersebut',
          'Pesan diubah menjadi beberapa topic baru',
        ],
        answer: 2,
        explanation:
          'Pada publish-subscribe, pesan dikirim ke topic dan diterima consumer yang berlangganan topic itu, sehingga beberapa consumer bisa menerima salinan pesan yang sama.',
        lesson: '20-distributed-message-queue',
      },
      {
        id: 'data-infrastructure-q2',
        prompt: 'Mengapa dalam satu consumer group sebuah partition hanya boleh dikonsumsi satu consumer pada satu waktu?',
        options: [
          'Agar urutan pesan dalam partition tetap terjaga',
          'Agar setiap partition disimpan di memori consumer',
          'Agar producer tidak perlu menentukan message key',
          'Agar jumlah partition selalu sama dengan jumlah broker',
        ],
        answer: 0,
        explanation:
          'Jika dua consumer membaca partition yang sama, urutan konsumsi pesannya tidak bisa dijamin; pembatasan satu consumer per partition membuat urutan terjaga dan memungkinkan perilaku mirip point-to-point.',
        lesson: '20-distributed-message-queue',
      },
      {
        id: 'data-infrastructure-q3',
        prompt: 'Menurut perbandingan model pull dan push pada sistem metrics monitoring, keunggulan model pull adalah...',
        options: [
          'Cocok untuk short-lived batch job yang tidak cukup lama untuk ditarik',
          'Tidak membutuhkan jaringan yang bisa dijangkau dari collector',
          'Biasanya memakai UDP sehingga latensinya lebih rendah',
          'Mudah men-debug dan memeriksa kesehatan server karena endpoint metrik bisa ditarik kapan saja',
        ],
        answer: 3,
        explanation:
          'Bab menyebut endpoint /metrics pada application server bisa dipakai melihat metrik kapan saja dan ketiadaan respons langsung menunjukkan server down; push unggul untuk short-lived job, firewall rumit, dan latensi UDP.',
        lesson: '21-metrics-monitoring-and-alerting-system',
      },
      {
        id: 'data-infrastructure-q4',
        prompt: 'Mengapa sistem ad click event aggregation merekomendasikan event time dan watermark?',
        options: [
          'Karena event time dihasilkan server sehingga selalu bebas dari kesalahan jam klien',
          'Karena event time lebih akurat daripada processing time, dan watermark membantu menangani event yang tiba terlambat',
          'Karena watermark menghilangkan seluruh latensi agregasi sehingga hasil langsung tersedia',
          'Karena processing time tidak bisa dipakai untuk tumbling window',
        ],
        answer: 1,
        explanation:
          'Event time lebih akurat karena mencatat saat klik terjadi, tetapi bergantung pada timestamp klien; watermark memperpanjang jendela agregasi untuk menangkap event terlambat dengan tradeoff latensi.',
        lesson: '22-ad-click-event-aggregation',
      },
    ],
  },
  'transactions-and-storage': {
    unitId: 'transactions-and-storage',
    title: 'Transactions and storage quiz',
    questions: [
      {
        id: 'transactions-and-storage-q1',
        prompt: 'Mengapa optimistic locking bisa menurunkan pengalaman pengguna pada sistem reservasi dengan konkurensi tinggi?',
        options: [
          'Karena optimistic locking mengunci baris database sejak awal transaksi',
          'Karena optimistic locking tidak mendukung kolom versi',
          'Karena setiap transaksi yang kalah validasi versi harus retry, dan pada konkurensi tinggi banyak transaksi gagal berulang kali',
          'Karena optimistic locking tidak bisa mendeteksi konflik sama sekali',
        ],
        answer: 2,
        explanation:
          'Pada konkurensi tinggi, banyak klien membaca jumlah dan versi yang sama; hanya satu yang berhasil menulis sementara sisanya gagal validasi dan harus retry berulang.',
        lesson: '23-hotel-reservation-system',
      },
      {
        id: 'transactions-and-storage-q2',
        prompt: 'Dibandingkan replikasi tiga salinan, apa keunggulan utama erasure coding pada object storage?',
        options: [
          'Tidak membutuhkan komputasi tambahan sama sekali',
          'Durabilitas lebih tinggi dengan overhead penyimpanan lebih kecil',
          'Performa baca selalu lebih cepat karena hanya membaca satu node',
          'Tidak memerlukan parity untuk merekonstruksi data',
        ],
        answer: 1,
        explanation:
          'Tabel perbandingan menunjukkan erasure coding unggul dalam durabilitas (11 nines untuk 8+4) dan efisiensi penyimpanan (overhead 50% berbanding 200% pada replikasi), dengan tradeoff komputasi dan latensi.',
        lesson: '25-s3-like-object-storage',
      },
      {
        id: 'transactions-and-storage-q3',
        prompt: 'Pada sistem pembayaran, bagaimana idempotency key mencegah pelanggan ditagih dua kali saat tombol bayar ditekan dua kali?',
        options: [
          'Request kedua dengan key yang sama tidak diproses ulang, payment system mengembalikan status dari request sebelumnya',
          'Request kedua selalu diabaikan tanpa mengembalikan status apa pun',
          'Idempotency key menghapus transaksi pertama dari database',
          'Setiap request dengan key sama dianggap pembayaran baru dengan jumlah berbeda',
        ],
        answer: 0,
        explanation:
          'Payment system mengenali idempotency key yang sudah pernah dilihat dan mengembalikan status terbaru dari request sebelumnya; jika beberapa request dengan key sama datang bersamaan, hanya satu yang diproses dan sisanya menerima 429.',
        lesson: '27-payment-system',
      },
      {
        id: 'transactions-and-storage-q4',
        prompt: 'Pada desain order book di bab stock exchange, mengapa daftar order di dalam PriceLevel diubah dari list biasa menjadi doubly-linked list?',
        options: [
          'Agar harga saham bisa dihitung ulang setiap kali order masuk',
          'Agar query best bid dan best ask tidak lagi diperlukan',
          'Agar semua order dihapus sekaligus saat pasar tutup',
          'Agar penambahan di ekor, pencocokan di kepala, dan pembatalan order bisa dilakukan dalam O(1)',
        ],
        answer: 3,
        explanation:
          'Dengan doubly-linked list, order baru ditambahkan di ekor, order yang cocok dihapus dari kepala, dan pembatalan memakai orderMap tanpa menelusuri seluruh list sehingga semuanya O(1).',
        lesson: '29-stock-exchange',
      },
    ],
  },
};
