# Payment System

Di bab ini, kita merancang payment system. E-commerce meledak popularitasnya di seluruh dunia beberapa tahun terakhir. Yang membuat setiap transaksi mungkin adalah payment system yang berjalan di belakang layar. Payment system yang andal, scalable, dan fleksibel itu esensial.

Apa itu payment system? Menurut Wikipedia, "a payment system is any system used to settle financial transactions through the transfer of monetary value. This includes the institutions, instruments, people, rules, procedures, standards, and technologies that make its exchange possible" [1].

Payment system mudah dipahami di permukaan, tetapi juga mengintimidasi banyak developer. Kesalahan kecil bisa berpotensi menyebabkan kerugian pendapatan signifikan dan menghancurkan kredibilitas di mata pengguna. Tapi jangan takut! Di bab ini kita membedah payment system.

## Langkah 1 - Pahami masalah dan tetapkan cakupan desain

Payment system bisa berarti sangat berbeda bagi orang berbeda. Sebagian membayangkan digital wallet seperti Apple Pay atau Google Pay. Sebagian lain membayangkan sistem backend yang menangani pembayaran seperti PayPal atau Stripe. Sangat penting menentukan kebutuhan yang tepat di awal wawancara. Beberapa pertanyaan yang bisa diajukan:

**Kandidat**: Payment system seperti apa yang akan kita bangun?
**Pewawancara**: Anggap Anda membangun backend pembayaran untuk aplikasi e-commerce seperti Amazon.com. Saat pelanggan memesan di Amazon.com, payment system menangani semua hal terkait perpindahan uang.

**Kandidat**: Opsi pembayaran apa yang didukung? Kartu kredit, PayPal, kartu bank, dan sebagainya?
**Pewawancara**: Di dunia nyata semua opsi itu didukung. Namun di wawancara ini, kita pakai pembayaran kartu kredit sebagai contoh.

**Kandidat**: Apakah pemrosesan kartu kredit kita tangani sendiri?
**Pewawancara**: Tidak, kita memakai pemroses pembayaran pihak ketiga seperti Stripe, Braintree, Square, dan sebagainya.

**Kandidat:** Apakah kita menyimpan data kartu kredit di sistem?
**Pewawancara:** Karena kebutuhan keamanan dan kepatuhan sangat tinggi, nomor kartu tidak disimpan langsung. Data kartu kredit sensitif ditangani pemroses pembayaran pihak ketiga.

**Kandidat**: Aplikasi ini global? Perlu mendukung mata uang berbeda dan pembayaran internasional?
**Pewawancara**: Pertanyaan bagus. Ya, aplikasinya global, tetapi dalam wawancara ini anggap hanya satu mata uang dipakai.

**Kandidat**: Berapa transaksi pembayaran per hari?
**Pewawancara**: 1 juta transaksi per hari.

**Kandidat**: Apakah perlu mendukung pay-out flow, yang dipakai situs e-commerce seperti Amazon membayar penjual tiap bulan?
**Pewawancara**: Ya, perlu.

**Kandidat**: Saya rasa semua kebutuhan sudah terkumpul. Ada hal lain yang perlu diperhatikan?
**Pewawancara**: Ya. Payment system berinteraksi dengan banyak layanan internal (accounting, analytics, dan sebagainya) dan eksternal (payment service provider). Saat sebuah layanan gagal, state antarlayanan bisa tidak konsisten. Karena itu perlu rekonsiliasi untuk memperbaiki inkonsistensi. Ini juga kebutuhan.

Dari pertanyaan itu, gambaran kebutuhan fungsional dan non-fungsional jelas. Wawancara ini fokus merancang payment system yang mendukung:

### Kebutuhan fungsional

- Pay-in flow: payment system menerima uang dari pelanggan atas nama penjual.

- Pay-out flow: payment system mengirim uang ke penjual di seluruh dunia.

### Kebutuhan non-fungsional

- Keandalan dan fault tolerance. Pembayaran yang gagal harus ditangani hati-hati.

- Proses rekonsiliasi antara layanan internal (payment system, accounting system) dan eksternal (payment service provider) dibutuhkan. Proses ini memverifikasi secara asinkron bahwa info pembayaran antarsistem konsisten.

### Estimasi back-of-the-envelope

Sistem perlu memproses 1 juta transaksi per hari, yaitu 1.000.000 transaksi / 10^5 detik = 10 transaksi per detik (TPS). 10 TPS bukan angka besar untuk database tipikal, artinya fokus wawancara ini adalah cara menangani transaksi pembayaran dengan benar, bukan mengejar throughput tinggi.

## Langkah 2 - Usulkan desain tingkat tinggi dan dapatkan persetujuan

Pada tingkat tinggi, alur pembayaran dibagi menjadi dua langkah untuk mencerminkan perpindahan uang:

- Pay-in flow

- Pay-out flow

Contoh situs e-commerce Amazon. Setelah pembeli memesan, uang mengalir ke rekening bank Amazon: itu pay-in flow. Meskipun uang ada di rekening Amazon, tidak semua uang itu milik Amazon. Penjual memiliki sebagian besar, dan Amazon hanya menjadi kustodian uang dengan imbalan biaya. Lalu saat produk dikirim dan uang dilepas, saldo setelah biaya mengalir dari rekening Amazon ke rekening bank penjual. Ini pay-out flow. Pay-in dan pay-out yang disederhanakan ditunjukkan Gambar 1.

![Model transaksi e-commerce: pembeli → kartu kredit → (pay-in) rekening bank e-commerce → (pay-out) rekening bank penjual.](/system-design/assets/27/fig-01.svg)

*Gambar 1 Pay-in dan pay-out flow yang disederhanakan*

### Pay-in flow

Diagram desain tingkat tinggi pay-in flow ditunjukkan Gambar 2. Mari lihat tiap komponennya.

![Arsitektur payment system: (1) payment event → (2) Payment Service → (3) payment order → (4) Payment Executor → (5) PSP eksternal (PayPal, Stripe, Adyen, VISA, MasterCard); Payment Service juga ke Wallet (6,7) dan Ledger (8,9).](/system-design/assets/27/fig-02.webp)

*Gambar 2 Pay-in flow*

**Payment service**

Payment service menerima event pembayaran dari pengguna dan mengoordinasikan proses pembayaran. Hal pertama biasanya risk check, menilai kepatuhan terhadap regulasi seperti AML/CFT [2] dan bukti aktivitas kriminal seperti money laundering atau pendanaan terorisme. Hanya pembayaran yang lolos risk check yang diproses. Biasanya risk check memakai penyedia pihak ketiga karena sangat rumit dan terspesialisasi.

**Payment executor**

Payment executor mengeksekusi satu payment order lewat Payment Service Provider (PSP). Satu payment event bisa berisi beberapa payment order.

**Payment Service Provider (PSP)**

PSP memindahkan uang dari akun A ke akun B. Pada contoh sederhana ini, PSP memindahkan uang dari akun kartu kredit pembeli.

**Card schemes**

Card scheme adalah organisasi yang memproses operasi kartu kredit. Yang terkenal: Visa, MasterCard, Discovery, dan sebagainya. Ekosistem card scheme sangat kompleks [3].

**Ledger**

Ledger menyimpan catatan keuangan transaksi pembayaran. Misalnya, saat pengguna membayar penjual $1, kita mencatat debit $1 dari pengguna dan kredit $1 ke penjual. Ledger system sangat penting untuk analisis pasca-pembayaran, seperti menghitung total pendapatan situs e-commerce atau memperkirakan pendapatan masa depan.

**Wallet**

Wallet menyimpan saldo akun merchant. Bisa juga mencatat berapa total yang sudah dibayar pengguna tertentu.

Seperti ditunjukkan Gambar 2, alur pay-in tipikal bekerja seperti ini:

1. Saat pengguna menekan tombol "place order", payment event dibuat dan dikirim ke payment service.

2. Payment service menyimpan payment event di database.

3. Satu payment event bisa berisi beberapa payment order. Misalnya Anda memilih produk dari beberapa penjual dalam satu checkout. Jika situs e-commerce memecah checkout menjadi beberapa payment order, payment service memanggil payment executor untuk tiap payment order.

4. Payment executor menyimpan payment order di database.

5. Payment executor memanggil PSP eksternal untuk memproses pembayaran kartu kredit.

6. Setelah payment executor berhasil memproses pembayaran, payment service memperbarui wallet untuk mencatat berapa uang milik penjual.

7. Wallet server menyimpan info saldo terbaru ke database.

8. Setelah wallet service berhasil memperbarui saldo penjual, payment service memanggil ledger untuk memperbaruinya.

9. Ledger service menambahkan info ledger baru ke database.

#### API payment service

Kita memakai konvensi desain RESTful API untuk payment service.

**POST /v1/payments**

Endpoint ini mengeksekusi payment event. Seperti disebut, satu payment event bisa berisi beberapa payment order. Parameter request:

| **Field** | **Deskripsi** | **Tipe** |
|---|---|---|
| buyer_info | Informasi pembeli | json |
| checkout_id | ID unik global untuk checkout ini | string |
| credit_card_info | Info kartu kredit terenkripsi atau payment token. Nilainya spesifik PSP. | json |
| payment_orders | Daftar payment order | list |

Tabel 1 Parameter request API (mengeksekusi payment event)

*payment_orders* seperti ini:

| **Field** | **Deskripsi** | **Tipe** |
|---|---|---|
| seller_account | Penjual yang akan menerima uang | string |
| amount | Jumlah transaksi untuk order | string |
| currency | Mata uang order | string (ISO 4217 [4]) |
| payment_order_id | ID unik global untuk pembayaran ini | string |

Tabel 2 payment_orders

Catatan: *payment_order_id* unik secara global. Saat payment executor mengirim request pembayaran ke PSP pihak ketiga, *payment_order_id* dipakai PSP sebagai deduplication ID, juga disebut idempotency key.

Mungkin Anda menyadari tipe data field "amount" adalah "string", bukan "double". Double bukan pilihan baik karena:

1. Protokol, perangkat lunak, dan perangkat keras berbeda bisa mendukung presisi numerik berbeda saat serialisasi/deserialisasi. Perbedaan ini bisa menyebabkan rounding error tak terduga.

2. Angkanya bisa sangat besar (misalnya GDP Jepang sekitar 5x10^14 yen pada 2020) atau sangat kecil (misalnya satu satoshi Bitcoin adalah 10^-8).

Disarankan menjaga angka dalam format string selama transmisi dan penyimpanan. Angka hanya diparse saat dipakai untuk tampilan atau perhitungan.

**GET /v1/payments/{:id}**

Endpoint ini mengembalikan status eksekusi satu payment order berdasarkan *payment_order_id*.

API pembayaran ini mirip API beberapa PSP terkenal. Jika tertarik gambaran API pembayaran lebih lengkap, lihat dokumentasi API Stripe [5].

#### Model data payment service

Butuh dua tabel untuk payment service: payment event dan payment order. Saat memilih solusi penyimpanan untuk payment system, performa biasanya bukan faktor terpenting. Kita fokus pada:

1. Stabilitas yang terbukti. Apakah sistem penyimpanan dipakai perusahaan finansial besar lain selama bertahun-tahun (misalnya lebih dari 5 tahun) dengan umpan balik positif.

2. Kelengkapan alat pendukung seperti monitoring dan investigasi.

3. Kematangan pasar kerja database administrator (DBA). Kemampuan merekrut DBA berpengalaman adalah faktor sangat penting.

Biasanya kita memilih database relasional tradisional dengan dukungan transaksi ACID daripada NoSQL/NewSQL.

Tabel payment event berisi info rinci payment event:

| **Nama** | **Tipe** |
|---|---|
| checkout_id | string **PK** |
| buyer_info | string |
| seller_info | string |
| credit_card_info | tergantung penyedia kartu |
| is_payment_done | boolean |

Tabel 3 Payment event

Tabel payment order menyimpan status eksekusi tiap payment order:

| **Nama** | **Tipe** |
|---|---|
| payment_order_id | String **PK** |
| buyer_account | string |
| amount | string |
| currency | string |
| checkout_id | string **FK** |
| payment_order_status | string |
| ledger_updated | boolean |
| wallet_updated | boolean |

Tabel 4 Payment order

Sebelum masuk detail tabel, beberapa latar belakang:

- *checkout_id* adalah foreign key. Satu checkout membuat satu payment event yang mungkin berisi beberapa payment order.

- Saat memanggil PSP pihak ketiga untuk memotong uang dari kartu kredit pembeli, uang tidak langsung ditransfer ke penjual. Uang ditransfer ke rekening bank situs e-commerce. Proses ini disebut pay-in. Saat kondisi pay-out terpenuhi, misalnya produk terkirim, penjual memulai pay-out. Baru saat itu uang berpindah dari rekening e-commerce ke rekening penjual. Karena itu, selama pay-in flow kita hanya butuh info kartu pembeli, bukan info rekening bank penjual.

Pada tabel payment order (Tabel 4), *payment_order_status* adalah tipe enumerasi (enum) yang menyimpan status eksekusi payment order. Statusnya: *NOT_STARTED, EXECUTING, SUCCESS, FAILED*. Logika pembaruannya:

1. Status awal *NOT_STARTED*.

2. Saat payment service mengirim payment order ke payment executor, status menjadi *EXECUTING*.

3. Payment service memperbarui status menjadi *SUCCESS* atau *FAILED* sesuai respons payment executor.

Setelah status *SUCCESS*, payment service memanggil wallet service untuk memperbarui saldo penjual dan mengubah field *wallet_updated* menjadi *TRUE*. Di sini desain disederhanakan dengan menganggap pembaruan wallet selalu berhasil.

Setelah itu, payment service memanggil ledger service untuk memperbarui database ledger dengan mengubah field *ledger_updated* menjadi *TRUE*.

Saat semua payment order di bawah *checkout_id* yang sama berhasil diproses, payment service mengubah *is_payment_done* menjadi TRUE di tabel payment event. Biasanya job terjadwal berjalan pada interval tetap untuk memantau status payment order yang sedang berjalan. Job mengirim alert saat payment order tidak selesai dalam ambang tertentu agar engineer bisa memeriksanya.

#### Double-entry ledger system

Ada prinsip desain sangat penting di ledger system: prinsip double-entry (juga disebut double-entry accounting/bookkeeping [6]). Sistem ini fundamental untuk payment system apa pun dan kunci pembukuan akurat. Setiap transaksi dicatat ke dua akun ledger terpisah dengan jumlah sama. Satu akun didebit dan akun lain dikredit dengan jumlah sama (Tabel 5).

| Akun | Debit | Kredit |
|---|---|---|
| pembeli | $1 | |
| penjual | | $1 |

Tabel 5 Double-entry system

Prinsip double-entry menyatakan jumlah semua entri transaksi harus 0. Satu sen yang hilang berarti orang lain mendapat satu sen. Ini memberi ketertelusuran end-to-end dan memastikan konsistensi sepanjang siklus pembayaran. Untuk detail implementasinya, lihat blog engineering Square tentang layanan database akuntansi double-entry yang immutable [7].

#### Hosted payment page

Sebagian besar perusahaan memilih tidak menyimpan info kartu kredit secara internal karena harus menangani regulasi kompleks seperti Payment Card Industry Data Security Standard (PCI DSS) [8] di Amerika Serikat. Untuk menghindarinya, perusahaan memakai halaman kartu kredit hosted dari PSP. Untuk situs web, itu widget atau iframe; untuk aplikasi mobile, bisa halaman siap pakai dari SDK pembayaran. Gambar 3 mengilustrasikan pengalaman checkout dengan integrasi PayPal. Poin kuncinya: PSP menyediakan halaman pembayaran hosted yang menangkap info kartu pelanggan langsung, bukan mengandalkan payment service kita.

![Halaman login PayPal "Pay with PayPal": field Email or mobile number, Password, checkbox stay logged in, tombol Log In, tautan "Having trouble logging in?", dan tombol alternatif.](/system-design/assets/27/fig-03.png)

*Gambar 3 Halaman hosted Pay with PayPal*

### Pay-out flow

Komponen pay-out flow sangat mirip pay-in flow. Bedanya, alih-alih memakai PSP untuk memindahkan uang dari kartu kredit pembeli ke rekening e-commerce, pay-out flow memakai penyedia pay-out pihak ketiga untuk memindahkan uang dari rekening e-commerce ke rekening bank penjual.

Biasanya payment system memakai penyedia account payable pihak ketiga seperti Tipalti [9] untuk menangani pay-out. Pay-out juga punya banyak kebutuhan pembukuan dan regulasi.

## Langkah 3 - Pendalaman desain

Di bagian ini, kita fokus membuat sistem lebih cepat, tangguh, dan aman. Di sistem terdistribusi, error dan kegagalan bukan hanya tak terhindarkan tetapi umum. Misalnya, apa yang terjadi jika pelanggan menekan tombol "pay" beberapa kali? Apakah ditagih beberapa kali? Bagaimana menangani pembayaran gagal akibat koneksi jaringan buruk? Kita mendalami beberapa topik kunci:

- Integrasi PSP

- Rekonsiliasi

- Menangani penundaan pemrosesan pembayaran

- Komunikasi antarlayanan internal

- Menangani pembayaran gagal

- Pengiriman tepat-sekali (exactly-once)

- Konsistensi

- Keamanan

### Integrasi PSP

Jika payment system bisa terhubung langsung ke bank atau card scheme seperti Visa atau MasterCard, pembayaran bisa dilakukan tanpa PSP. Koneksi langsung jarang dan sangat terspesialisasi, biasanya hanya untuk perusahaan sangat besar yang bisa membenarkan investasinya. Sebagian besar perusahaan berintegrasi dengan PSP dengan salah satu dari dua cara:

1. Jika perusahaan bisa menyimpan info pembayaran sensitif dengan aman dan memilih melakukannya, PSP diintegrasikan lewat API. Perusahaan bertanggung jawab mengembangkan halaman pembayaran, mengumpulkan dan menyimpan info pembayaran sensitif. PSP bertanggung jawab terhubung ke bank atau card scheme.

2. Jika perusahaan memilih tidak menyimpan info pembayaran sensitif karena regulasi dan keamanan, PSP menyediakan halaman pembayaran hosted untuk mengumpulkan detail kartu dan menyimpannya dengan aman di PSP. Ini yang diambil sebagian besar perusahaan.

Gambar 4 menjelaskan cara kerja hosted payment page secara rinci.

![Hosted payment flow: Client browser (checkout page) → (1) Payment Service → (2) buat payment dengan nonce → (3) token → (4) simpan token ke DB; (5) tampilkan halaman pembayaran PSP; (6) user mulai bayar → (7) hasil → (8) redirect ke payment completion page; (9) webhook mengirim hasil ke payment system.](/system-design/assets/27/fig-04.webp)

*Gambar 4 Hosted payment flow*

Payment executor, ledger, dan wallet dihilangkan di Gambar 4 agar sederhana. Payment service mengoordinasikan seluruh proses.

1. Pengguna menekan tombol "checkout" di browser klien. Klien memanggil payment service dengan info payment order.

2. Setelah menerima info payment order, payment service mengirim request registrasi pembayaran ke PSP. Request ini berisi info pembayaran seperti amount, currency, tanggal kedaluwarsa request, dan redirect URL. Karena payment order hanya boleh didaftarkan sekali, ada field UUID untuk memastikan registrasi tepat-sekali. UUID ini disebut nonce [10], biasanya ID payment order.

3. PSP mengembalikan token ke payment service. Token adalah UUID di sisi PSP yang mengidentifikasi registrasi pembayaran secara unik. Registrasi dan status eksekusi bisa diperiksa nanti memakai token ini.

4. Payment service menyimpan token di database sebelum memanggil halaman pembayaran hosted PSP.

5. Setelah token dipersistenkan, klien menampilkan halaman pembayaran hosted PSP. Aplikasi mobile biasanya memakai integrasi SDK PSP. Di sini kita pakai integrasi web Stripe sebagai contoh (Gambar 5). Stripe menyediakan library JavaScript yang menampilkan UI pembayaran, mengumpulkan info sensitif, dan memanggil PSP langsung untuk menyelesaikan pembayaran. Info sensitif dikumpulkan Stripe dan tidak pernah mencapai sistem kita. Halaman hosted biasanya butuh dua informasi:

   - Token dari langkah 4. Kode JavaScript PSP memakai token untuk mengambil info rinci payment request dari backend PSP, termasuk berapa uang yang harus ditagih.

   - Redirect URL, halaman web yang dipanggil saat pembayaran selesai. Saat JavaScript PSP selesai, browser dialihkan ke URL itu, biasanya halaman e-commerce yang menunjukkan status checkout. Catatan: redirect URL berbeda dari URL webhook [11] pada langkah 9.

   ![Halaman checkout Stripe untuk toko "Powdur": ringkasan pesanan (Pure set $65, Pure glow cream 2 x $32), total $129, opsi Apple Pay atau kartu, field email, nomor kartu, masa berlaku, CVC, nama, dan tombol bayar.](/system-design/assets/27/fig-05.webp)

   *Gambar 5 Halaman pembayaran hosted Stripe*

6. Pengguna mengisi detail pembayaran di halaman PSP (nomor kartu, nama pemegang, masa berlaku, dan sebagainya), lalu menekan tombol bayar. PSP mulai memproses.

7. PSP mengembalikan status pembayaran.

8. Halaman web dialihkan ke redirect URL. Status dari langkah 7 biasanya ditambahkan ke URL. Contoh URL lengkapnya [12]: `https://your-company.com/?tokenID=JIOUIQ123NSF&payResult=X324FSa`

9. Secara asinkron, PSP memanggil payment service dengan status pembayaran lewat webhook. Webhook adalah URL di sisi payment system yang didaftarkan ke PSP saat setup awal. Saat payment system menerima event lewat webhook, ia mengekstrak status dan memperbarui field *payment_order_status* di tabel Payment Order.

Sejauh ini kita membahas happy path halaman pembayaran hosted. Kenyataannya koneksi jaringan bisa tidak andal dan kesembilan langkah di atas bisa gagal. Apakah ada cara sistematis menangani kegagalan? Jawabannya rekonsiliasi.

### Rekonsiliasi

Saat komponen sistem berkomunikasi asinkron, tidak ada jaminan pesan terkirim atau respons diterima. Ini sangat umum di bisnis pembayaran yang sering memakai komunikasi asinkron demi performa. Sistem eksternal seperti PSP atau bank juga lebih suka komunikasi asinkron. Jadi bagaimana memastikan kebenarannya?

Jawabannya rekonsiliasi, praktik membandingkan state antarlayanan terkait secara berkala untuk memverifikasi kesesuaiannya. Ini biasanya garis pertahanan terakhir payment system.

Tiap malam PSP atau bank mengirim file settlement ke klien. File berisi saldo rekening bank beserta semua transaksi hari itu. Sistem rekonsiliasi memparse file dan membandingkan detailnya dengan ledger system. Gambar 6 menunjukkan posisi proses rekonsiliasi dalam sistem.

![Rekonsiliasi: Payment event → Payment Service → Ledger/Wallet; Payment Service → Payment Executor → PSP eksternal (PayPal, Stripe, Adyen, VISA, MasterCard); laporan payment system → Reconciliation (pink) dibandingkan dengan Ledger.](/system-design/assets/27/fig-06.webp)

*Gambar 6 Rekonsiliasi*

Rekonsiliasi juga dipakai memverifikasi konsistensi internal payment system. Misalnya state di ledger dan wallet bisa berbeda, dan rekonsiliasi bisa mendeteksi selisihnya.

Untuk memperbaiki ketidakcocokan hasil rekonsiliasi, biasanya tim finance melakukan penyesuaian manual. Ketidakcocokan dan penyesuaian diklasifikasikan menjadi tiga kategori:

1. Ketidakcocokan bisa diklasifikasi dan penyesuaian bisa diotomasi. Kita tahu penyebabnya, cara memperbaikinya, dan menulis program otomasi itu hemat biaya. Engineer mengotomasi klasifikasi dan penyesuaian.

2. Ketidakcocokan bisa diklasifikasi, tetapi penyesuaian tidak bisa diotomasi. Penyebab dan perbaikannya diketahui, tetapi biaya menulis program otomasi terlalu tinggi. Ketidakcocokan dimasukkan ke job queue dan tim finance memperbaikinya manual.

3. Ketidakcocokan tidak bisa diklasifikasi. Kita tidak tahu penyebabnya. Masalah dimasukkan ke job queue khusus dan tim finance menyelidikinya manual.

### Menangani penundaan pemrosesan pembayaran

Request pembayaran end-to-end melewati banyak komponen dan melibatkan pihak internal serta eksternal. Biasanya selesai dalam hitungan detik, tetapi ada kondisi request tertahan dan baru selesai atau ditolak setelah beberapa jam atau hari. Contohnya:

- PSP menilai request berisiko tinggi dan membutuhkan peninjauan manusia.

- Kartu kredit membutuhkan perlindungan ekstra seperti 3D Secure Authentication [13] yang meminta detail tambahan dari pemegang kartu.

Payment service harus menangani request yang butuh waktu lama ini. Jika halaman pembelian di-host PSP eksternal, yang umum saat ini, PSP menanganinya dengan cara:

- PSP mengembalikan status pending ke klien, yang menampilkannya ke pengguna. Klien juga menyediakan halaman untuk mengecek status pembayaran.

- PSP melacak pembayaran pending atas nama kita dan memberi tahu payment service setiap pembaruan status lewat webhook yang didaftarkan.

Saat request akhirnya selesai, PSP memanggil webhook terdaftar. Payment service memperbarui sistem internalnya dan menyelesaikan pengiriman ke pelanggan.

Alternatifnya, sebagian PSP membebankan ke payment service untuk melakukan polling status pembayaran pending, alih-alih memberi tahu lewat webhook.

### Komunikasi antarlayanan internal

Ada dua pola komunikasi yang dipakai layanan internal: sinkron vs asinkron.

**Komunikasi sinkron**

Komunikasi sinkron seperti HTTP bekerja baik untuk sistem skala kecil, tetapi kekurangannya terlihat saat skala meningkat. Rantai request-respons panjang bergantung pada banyak layanan. Kekurangannya:

- Performa rendah. Jika satu layanan dalam rantai lambat, seluruh sistem terdampak.

- Isolasi kegagalan buruk. Jika PSP atau layanan lain gagal, klien tidak lagi menerima respons.

- Kopling ketat. Pengirim request harus tahu penerimanya.

- Sulit diskalakan. Tanpa queue sebagai buffer, sulit menskalakan sistem untuk lonjakan traffic.

**Komunikasi asinkron**

Komunikasi asinkron terbagi dua kategori:

- Single receiver: tiap request (pesan) diproses satu receiver atau layanan. Biasanya lewat shared message queue. Queue bisa punya banyak subscriber, tetapi setelah pesan diproses ia dihapus dari queue. Contoh konkret: pada Gambar 7, service A dan B berlangganan queue yang sama. Saat m1 dan m2 dikonsumsi A dan B, keduanya dihapus dari queue seperti Gambar 8.

![Message queue berisi m1–m4; panah menuju Service A dan Service B.](/system-design/assets/27/fig-07.svg)

*Gambar 7 Message queue*

![Setelah diproses: m1 diterima Service A, m2 diterima Service B; m3 dan m4 tetap di queue.](/system-design/assets/27/fig-08.svg)

*Gambar 8 Single receiver untuk tiap pesan*

- Multiple receivers: tiap request diproses beberapa receiver atau layanan. Kafka cocok di sini. Saat consumer menerima pesan, pesan tidak dihapus dari Kafka. Pesan yang sama bisa diproses layanan berbeda. Model ini cocok untuk payment system karena request yang sama bisa memicu banyak efek samping seperti push notification, pembaruan laporan keuangan, analytics, dan sebagainya. Contoh di Gambar 9: payment event dipublikasikan ke Kafka dan dikonsumsi payment system, analytics service, dan billing service.

![Events → Message Queue (m1–m4) → m1 disalin ke Payment System, Analytics, Billing.](/system-design/assets/27/fig-09.svg)

*Gambar 9 Multiple receiver untuk pesan yang sama*

Umumnya komunikasi sinkron lebih sederhana, tetapi tidak membuat layanan mandiri. Saat graph dependensi tumbuh, performa keseluruhan menurun. Komunikasi asinkron menukar kesederhanaan desain dan konsistensi dengan skalabilitas dan ketahanan kegagalan. Untuk payment system berskala besar dengan logika bisnis kompleks dan banyak dependensi pihak ketiga, komunikasi asinkron pilihan lebih baik.

### Menangani pembayaran gagal

Setiap payment system harus menangani transaksi gagal. Keandalan dan fault tolerance adalah kebutuhan kunci. Berikut beberapa tekniknya.

#### Melacak state pembayaran

State pembayaran yang pasti di setiap tahap siklus itu krusial. Saat kegagalan terjadi, kita bisa menentukan state transaksi saat ini dan memutuskan retry atau refund. State bisa dipersistenkan di tabel database append-only.

#### Retry queue dan dead letter queue

Untuk menangani kegagalan dengan mulus, kita memakai retry queue dan dead letter queue seperti Gambar 10.

- Retry queue: error yang bisa dicoba ulang seperti transient error dirutekan ke retry queue.

- Dead letter queue [14]: jika pesan gagal berulang kali, akhirnya masuk dead letter queue. Ini berguna untuk debugging dan mengisolasi pesan bermasalah agar bisa diperiksa mengapa tidak berhasil diproses.

![Alur kegagalan: Failure → Retryable? (1a ya → Retry Queue (2) → Payment System; 1b tidak → Database); setelah payment system, Failure lagi → Retryable? (3a ya → ulang; 3b tidak → Dead Letter Queue).](/system-design/assets/27/fig-10.svg)

*Gambar 10 Menangani pembayaran gagal*

1. Periksa apakah kegagalan bisa dicoba ulang.

   1a. Kegagalan yang bisa dicoba ulang dirutekan ke retry queue.

   1b. Untuk kegagalan yang tidak bisa dicoba ulang seperti input tidak valid, error disimpan di database.

2. Payment system mengonsumsi event dari retry queue dan mencoba ulang transaksi gagal.

3. Jika transaksi gagal lagi:

   3a. Jika jumlah retry belum melewati ambang, event dirutekan ke retry queue.

   3b. Jika melewati ambang, event dimasukkan ke dead letter queue untuk diselidiki.

Jika tertarik contoh nyata, lihat payment system Uber yang memakai Kafka untuk memenuhi kebutuhan keandalan dan fault tolerance [16].

### Pengiriman tepat-sekali

Salah satu masalah paling serius payment system adalah menagih pelanggan dua kali. Penting memastikan payment system mengeksekusi payment order tepat-sekali [16].

Sekilas tepat-sekali tampak sangat sulit, tetapi jika masalah dipecah menjadi dua bagian, jauh lebih mudah. Secara matematis, operasi dieksekusi tepat-sekali jika:

1. Dieksekusi setidaknya sekali (at-least-once).

2. Pada saat yang sama, dieksekusi paling banyak sekali (at-most-once).

Kita jelaskan cara mengimplementasikan at-least-once dengan retry, dan at-most-once dengan idempotency check.

#### Retry

Kadang transaksi pembayaran perlu dicoba ulang karena error jaringan atau timeout. Retry memberikan jaminan at-least-once. Contoh pada Gambar 11: klien mencoba membayar $10, tetapi request terus gagal karena koneksi buruk. Pada percobaan keempat, jaringan pulih dan request berhasil.

![Retry: klien mengirim Pay $10 empat kali; tiga pertama gagal (X merah), keempat berhasil (centang biru).](/system-design/assets/27/fig-11.svg)

*Gambar 11 Retry*

Menentukan interval retry penting. Strategi umum:

- Immediate retry: klien langsung mengirim ulang.

- Fixed intervals: menunggu waktu tetap antara kegagalan dan retry.

- Incremental intervals: menunggu sebentar untuk retry pertama, lalu menambah waktu untuk retry berikutnya.

- Exponential backoff [17]: menggandakan waktu tunggu setelah tiap kegagalan. Misalnya gagal pertama tunggu 1 detik, gagal kedua 2 detik, gagal ketiga 4 detik.

- Cancel: klien membatalkan request saat kegagalan permanen atau request berulang kemungkinan tidak berhasil.

Menentukan strategi retry yang tepat sulit; tidak ada solusi seragam. Sebagai panduan umum, pakai exponential backoff jika masalah jaringan kemungkinan tidak cepat selesai. Strategi retry terlalu agresif membuang resource komputasi dan bisa membuat layanan kelebihan beban. Praktik baik: sertakan error code dengan header Retry-After.

Masalah potensial retry adalah pembayaran ganda. Dua skenario:

**Skenario 1**: Payment system terintegrasi dengan PSP memakai hosted payment page, dan klien menekan tombol bayar dua kali.

**Skenario 2**: Pembayaran berhasil diproses PSP, tetapi respons gagal sampai ke payment system karena error jaringan. Pengguna menekan tombol "pay" lagi atau klien mencoba ulang.

Untuk menghindari pembayaran ganda, pembayaran harus dieksekusi paling banyak sekali (at-most-once). Jaminan ini disebut idempotensi.

#### Idempotensi

Idempotensi kunci jaminan at-most-once. Menurut Wikipedia, "idempotence is the property of certain operations in mathematics and computer science whereby they can be applied multiple times without changing the result beyond the initial application" [18]. Dari sudut pandang API, idempotensi berarti klien bisa memanggil berulang dan hasilnya sama.

Untuk komunikasi klien (web dan mobile) dengan server, idempotency key biasanya nilai unik yang dibuat klien dan kedaluwarsa setelah periode tertentu. UUID umum dipakai sebagai idempotency key dan direkomendasikan perusahaan teknologi seperti Stripe [19] dan PayPal [20]. Untuk request pembayaran idempoten, idempotency key ditambahkan ke header HTTP: *<idempotency-key: key_value>*.

Sekarang kita paham dasarnya, mari lihat cara menyelesaikan pembayaran ganda di atas.

**Skenario 1: pelanggan menekan tombol "pay" dua kali cepat?**

Pada Gambar 12, saat pengguna menekan "pay", idempotency key dikirim ke payment system sebagai bagian request HTTP. Di situs e-commerce, idempotency key biasanya ID keranjang tepat sebelum checkout.

Request kedua diperlakukan sebagai retry karena payment system sudah pernah melihat idempotency key itu. Saat idempotency key yang sama disertakan di header, payment system mengembalikan status terbaru dari request sebelumnya.

![Idempotensi: request pertama POST dengan idempotency key → Charge succeeded; retry POST dengan key sama → "Return previous message" tanpa memproses ulang.](/system-design/assets/27/fig-12.svg)

*Gambar 12 Idempotensi*

Jika beberapa request bersamaan terdeteksi dengan idempotency key sama, hanya satu diproses dan sisanya menerima status *"429 Too Many Requests"*.

Untuk mendukung idempotensi, bisa dipakai unique key constraint database. Misalnya primary key tabel database dijadikan idempotency key. Caranya:

1. Saat payment system menerima pembayaran, ia mencoba menyisipkan baris ke tabel.

2. Penyisipan berhasil berarti request ini belum pernah terlihat.

3. Jika gagal karena primary key sudah ada, request sudah pernah terlihat. Request kedua tidak diproses.

**Skenario 2: PSP berhasil memproses pembayaran, tetapi respons gagal sampai ke sistem kita karena error jaringan. Pengguna menekan "pay" lagi.**

Seperti Gambar 4 (langkah 2 dan 3), payment service mengirim nonce ke PSP dan PSP mengembalikan token. Nonce mewakili payment order secara unik, dan token memetakan unik ke nonce, jadi token juga memetakan unik ke payment order.

Saat pengguna menekan "pay" lagi, payment order-nya sama, jadi token yang dikirim ke PSP juga sama. Karena token dipakai sebagai idempotency key di sisi PSP, PSP bisa mengenali pembayaran ganda dan mengembalikan status eksekusi sebelumnya.

### Konsistensi

Beberapa layanan stateful dipanggil saat eksekusi pembayaran:

1. Payment service menyimpan data terkait pembayaran: nonce, token, payment order, status eksekusi, dan sebagainya.

2. Ledger menyimpan semua data akuntansi.

3. Wallet menyimpan saldo akun merchant.

4. PSP menyimpan status eksekusi pembayaran.

5. Data mungkin direplikasi di beberapa replica database untuk keandalan.

Di lingkungan terdistribusi, komunikasi antara dua layanan bisa gagal, menyebabkan inkonsistensi data. Berikut beberapa teknik untuk menyelesaikannya.

Untuk menjaga konsistensi antara layanan internal, memastikan pemrosesan tepat-sekali sangat penting.

Untuk menjaga konsistensi antara layanan internal dan eksternal (PSP), biasanya kita mengandalkan idempotensi dan rekonsiliasi. Jika layanan eksternal mendukung idempotensi, pakai idempotency key yang sama untuk retry. Meskipun API eksternal idempoten, rekonsiliasi tetap dibutuhkan karena kita tidak boleh menganggap sistem eksternal selalu benar.

Jika data direplikasi, replication lag bisa menyebabkan inkonsistensi antara primary dan replica. Umumnya ada dua opsi:

1. Layani baca dan tulis hanya dari primary. Mudah disiapkan, tetapi jelas tidak scalable. Replica hanya untuk keandalan data, tidak melayani traffic, membuang resource.

2. Pastikan semua replica selalu sinkron. Bisa memakai algoritma konsensus seperti Paxos [21] dan Raft [22], atau database terdistribusi berbasis konsensus seperti YugabyteDB [23] atau CockroachDB [24].

### Keamanan pembayaran

Keamanan pembayaran sangat penting. Di bagian akhir desain ini, kita bahas singkat beberapa teknik untuk melawan serangan siber dan pencurian kartu.

| **Masalah** | **Solusi** |
|---|---|
| Penyadapan request/response | Pakai HTTPS |
| Manipulasi data | Terapkan enkripsi dan monitoring integritas |
| Man-in-the-middle attack | Pakai SSL dengan certificate pinning |
| Kehilangan data | Replikasi database lintas region dan snapshot data |
| Distributed denial-of-service attack (DDoS) | Rate limiting dan firewall [25] |
| Pencurian kartu | Tokenisasi. Alih-alih nomor kartu asli, token disimpan dan dipakai untuk pembayaran |
| Kepatuhan PCI | PCI DSS adalah standar keamanan informasi untuk organisasi yang menangani kartu kredit branded |
| Fraud | Verifikasi alamat, card verification value (CVV), analisis perilaku pengguna, dan sebagainya [26] [27] |

Tabel 6 Keamanan pembayaran

## Langkah 4 - Penutup

Di bab ini, kita menyelidiki pay-in flow dan pay-out flow. Kita juga membahas mendalam retry, idempotensi, dan konsistensi. Penanganan error pembayaran dan keamanan juga dicakup di akhir bab.

Payment system sangat kompleks. Meskipun banyak topik sudah dibahas, masih ada yang layak disebut. Berikut daftar representatif, bukan lengkap:

- Monitoring. Memantau metrik kunci adalah bagian kritis aplikasi modern. Dengan monitoring menyeluruh, kita bisa menjawab pertanyaan seperti "berapa acceptance rate rata-rata untuk metode pembayaran tertentu?" atau "berapa penggunaan CPU server kita?". Metrik itu bisa dibuat dan ditampilkan di dashboard.

- Alerting. Saat ada yang tidak normal, penting memberi alert ke developer on-call agar segera merespons.

- Alat debugging. "Mengapa pembayaran gagal?" adalah pertanyaan umum. Untuk memudahkan debugging engineer dan customer support, penting mengembangkan alat yang memungkinkan staf meninjau status transaksi, riwayat server pemrosesan, catatan PSP, dan sebagainya.

- Pertukaran mata uang. Ini pertimbangan penting untuk basis pengguna internasional.

- Geografi. Region berbeda bisa punya set metode pembayaran yang sama sekali berbeda.

- Pembayaran tunai. Sangat umum di India, Brasil, dan beberapa negara lain. Uber [28] dan Airbnb [29] menulis blog engineering rinci tentang cara menangani pembayaran tunai.

- Integrasi Google/Apple Pay. Baca [30] jika tertarik.

Selamat karena sudah sampai sejauh ini! Tepuk punggung sendiri. Kerja bagus!

## Ringkasan bab

![Ringkasan desain Payment Service: Langkah 1 kebutuhan fungsional (pay-in, pay-out) dan non-fungsional (keandalan, rekonsiliasi), estimasi 10 TPS; Langkah 2 pay-in flow (payment service, executor, PSP, card scheme, ledger, wallet) dan pay-out flow; Langkah 3 integrasi PSP, rekonsiliasi, penanganan penundaan, komunikasi internal, penanganan kegagalan, exactly-once, konsistensi, keamanan; Langkah 4 penutup dan referensi.](/system-design/assets/27/fig-13.webp)

## Bahan referensi

[1] Payment system: [https://en.wikipedia.org/wiki/Payment_system](https://en.wikipedia.org/wiki/Payment_system)

[2] AML/CFT: [https://en.wikipedia.org/wiki/Money_laundering](https://en.wikipedia.org/wiki/Money_laundering)

[3] Card scheme: [https://en.wikipedia.org/wiki/Card_scheme](https://en.wikipedia.org/wiki/Card_scheme)

[4] ISO 4217: [https://en.wikipedia.org/wiki/ISO_4217](https://en.wikipedia.org/wiki/ISO_4217)

[5] Stripe API Reference: [https://stripe.com/docs/api](https://stripe.com/docs/api)

[6] Double-entry bookkeeping: [https://en.wikipedia.org/wiki/Double-entry_bookkeeping](https://en.wikipedia.org/wiki/Double-entry_bookkeeping)

[7] Books, an immutable double-entry accounting database service: [https://developer.squareup.com/blog/books-an-immutable-double-entry-accounting-database-service/](https://developer.squareup.com/blog/books-an-immutable-double-entry-accounting-database-service/)

[8] Payment Card Industry Data Security Standard: [https://en.wikipedia.org/wiki/Payment_Card_Industry_Data_Security_Standard](https://en.wikipedia.org/wiki/Payment_Card_Industry_Data_Security_Standard)

[9] Tipalti: [https://tipalti.com/](https://tipalti.com/)

[10] Nonce: [https://en.wikipedia.org/wiki/Cryptographic_nonce](https://en.wikipedia.org/wiki/Cryptographic_nonce)

[11] Webhooks: [https://stripe.com/docs/webhooks](https://stripe.com/docs/webhooks)

[12] Customize your success page: [https://stripe.com/docs/payments/checkout/custom-success-page](https://stripe.com/docs/payments/checkout/custom-success-page)

[13] 3D Secure: [https://en.wikipedia.org/wiki/3-D_Secure](https://en.wikipedia.org/wiki/3-D_Secure)

[14] Kafka Connect Deep Dive – Error Handling and Dead Letter Queues: [https://www.confluent.io/blog/kafka-connect-deep-dive-error-handling-dead-letter-queues/](https://www.confluent.io/blog/kafka-connect-deep-dive-error-handling-dead-letter-queues/)

[15] Reliable Processing in a Streaming Payment System: [https://www.youtube.com/watch?v=5TD8m7w1xE0&list=PLLEUtp5eGr7Dz3fWGUpiSiG3d_WgJe-KJ](https://www.youtube.com/watch?v=5TD8m7w1xE0&list=PLLEUtp5eGr7Dz3fWGUpiSiG3d_WgJe-KJ)

[16] Chain Services with Exactly-Once Guarantees: [https://www.confluent.io/blog/chain-services-exactly-guarantees/](https://www.confluent.io/blog/chain-services-exactly-guarantees/)

[17] Exponential backoff: [https://en.wikipedia.org/wiki/Exponential_backoff](https://en.wikipedia.org/wiki/Exponential_backoff)

[18] Idempotence: [https://en.wikipedia.org/wiki/Idempotence](https://en.wikipedia.org/wiki/Idempotence)

[19] Stripe idempotent requests: [https://stripe.com/docs/api/idempotent_requests](https://stripe.com/docs/api/idempotent_requests)

[20] Idempotency: [https://developer.paypal.com/docs/platforms/develop/idempotency/](https://developer.paypal.com/docs/platforms/develop/idempotency/)

[21] Paxos: [https://en.wikipedia.org/wiki/Paxos_(computer_science)](https://en.wikipedia.org/wiki/Paxos_(computer_science))

[22] Raft: [https://raft.github.io/](https://raft.github.io/)

[23] YugabyteDB: [https://www.yugabyte.com/](https://www.yugabyte.com/)

[24] Cockroachdb: [https://www.cockroachlabs.com/](https://www.cockroachlabs.com/)

[25] What is DDoS attack: [https://www.cloudflare.com/learning/ddos/what-is-a-ddos-attack/](https://www.cloudflare.com/learning/ddos/what-is-a-ddos-attack/)

[26] How Payment Gateways Can Detect and Prevent Online Fraud: [https://www.chargebee.com/blog/optimize-online-billing-stop-online-fraud/](https://www.chargebee.com/blog/optimize-online-billing-stop-online-fraud/)

[27] Advanced Technologies for Detecting and Preventing Fraud at Uber: [https://www.uber.com/en-PK/blog/project-radar-intelligent-early-fraud-detection/](https://www.uber.com/en-PK/blog/project-radar-intelligent-early-fraud-detection/)

[28] Re-Architecting Cash and Digital Wallet Payments for India with Uber Engineering: [https://eng.uber.com/india-payments/](https://eng.uber.com/india-payments/)

[29] Scaling Airbnb's Payment Platform: [https://medium.com/airbnb-engineering/scaling-airbnbs-payment-platform-43ebfc99b324](https://medium.com/airbnb-engineering/scaling-airbnbs-payment-platform-43ebfc99b324)

[30] Payments Integration at Uber: A Case Study: [https://www.youtube.com/watch?v=yooCE5B0SRA](https://www.youtube.com/watch?v=yooCE5B0SRA)
