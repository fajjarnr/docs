# Digital Wallet

Platform pembayaran biasanya menyediakan layanan digital wallet kepada klien, sehingga mereka bisa menyimpan uang di dompet dan membelanjakannya nanti. Misalnya, Anda bisa menambah uang ke digital wallet dari kartu bank, dan saat membeli produk online Anda diberi opsi membayar dengan saldo dompet. Gambar 1 menunjukkan prosesnya.

![Alur pembayaran: bank/kartu bank → (deposit) payment system yang berisi digital wallet ($) → e-commerce site.](/system-design/assets/28/fig-01.svg)

*Gambar 1 Digital wallet*

Membelanjakan uang bukan satu-satunya fitur digital wallet. Untuk platform pembayaran seperti PayPal, kita bisa langsung mentransfer uang ke dompet orang lain di platform yang sama. Dibanding transfer antarbank, transfer langsung antardompet digital lebih cepat, dan yang terpenting biasanya tidak dikenai biaya tambahan. Gambar 2 menunjukkan operasi transfer saldo antar dompet.

![Dua digital wallet ($) di dalam Payment Platform, dihubungkan panah "Transfer".](/system-design/assets/28/fig-02.svg)

*Gambar 2 Transfer saldo antar dompet*

Anggap kita diminta merancang backend aplikasi digital wallet yang mendukung transfer saldo antar dompet. Di awal wawancara, kita ajukan pertanyaan klarifikasi untuk menetapkan kebutuhan.

## Langkah 1 - Pahami masalah dan tetapkan cakupan desain

**Kandidat:** Apakah kita hanya fokus pada operasi transfer saldo antara dua digital wallet? Perlu memikirkan fitur lain?
**Pewawancara**: Mari fokus pada operasi transfer saldo saja.

**Kandidat**: Berapa transaksi per detik (TPS) yang perlu didukung?
**Pewawancara**: Anggap 1.000.000 TPS.

**Kandidat**: Digital wallet punya kebutuhan kebenaran yang ketat. Bisa saya anggap jaminan transaksional [1] cukup?
**Pewawancara**: Kedengarannya bagus.

**Kandidat**: Apakah kita perlu membuktikan kebenarannya?
**Pewawancara**: Pertanyaan bagus. Kebenaran biasanya baru bisa diverifikasi setelah transaksi selesai. Salah satu cara memverifikasi adalah membandingkan catatan internal kita dengan laporan bank. Keterbatasan rekonsiliasi: ia hanya menunjukkan selisih dan tidak bisa menjelaskan bagaimana selisih itu terjadi. Karena itu kami ingin sistem yang reproducible, artinya saldo historis selalu bisa direkonstruksi dengan memutar ulang data dari awal.

**Kandidat**: Bisa saya anggap kebutuhan ketersediaan 99,99%?
**Pewawancara**: Kedengarannya bagus.

**Kandidat**: Perlu mempertimbangkan pertukaran mata uang?
**Pewawancara**: Tidak, di luar cakupan.

Ringkasnya, digital wallet kita harus mendukung:

- Transfer saldo antara dua digital wallet.

- 1.000.000 TPS.

- Keandalan minimal 99,99%.

- Dukungan transaksi.

- Dukungan reproducibility.

### Estimasi back-of-the-envelope

Saat membahas TPS, tersirat database transaksional akan dipakai. Saat ini database relasional pada node data center tipikal dapat mendukung beberapa ribu transaksi per detik. Contohnya, referensi [2] berisi benchmark performa beberapa server database transaksional populer. Anggap satu node database mendukung 1.000 TPS. Untuk mencapai 1 juta TPS, kita butuh 1.000 node database.

Namun perhitungan ini sedikit tidak akurat. Tiap perintah transfer butuh dua operasi: mengurangi uang dari satu akun dan menambahkannya ke akun lain. Untuk 1 juta transfer per detik, sistem sebenarnya harus menangani hingga 2 juta TPS, artinya butuh 2.000 node.

Tabel 1 menunjukkan jumlah node yang dibutuhkan saat "per-node TPS" berubah. Dengan perangkat keras sama, semakin banyak transaksi per detik per node, semakin sedikit node yang dibutuhkan, artinya biaya perangkat keras lebih rendah. Jadi salah satu tujuan desain kita adalah meningkatkan jumlah transaksi yang bisa ditangani satu node.

| Per-node TPS | Jumlah node |
|---|---|
| 100 | 20.000 |
| 1.000 | 2.000 |
| 10.000 | 200 |

Tabel 1 Pemetaan per-node TPS ke jumlah node

## Langkah 2 - Usulkan desain tingkat tinggi dan dapatkan persetujuan

Di bagian ini kita bahas:

- Desain API

- Tiga desain tingkat tinggi:

   1. Solusi in-memory sederhana

   2. Solusi distributed transaction berbasis database

   3. Solusi event sourcing dengan reproducibility

### Desain API

Kita memakai konvensi RESTful API. Untuk wawancara ini hanya perlu satu API:

| **API** | **Detail** |
|---|---|
| POST /v1/wallet/balance_transfer | Transfer saldo dari satu wallet ke wallet lain |

Parameter request:

| **Field** | **Deskripsi** | **Tipe** |
|---|---|---|
| from_account | Akun debit | string |
| to_account | Akun kredit | string |
| amount | Jumlah uang | string |
| currency | Tipe mata uang | string (ISO 4217 [3]) |
| transaction_id | ID untuk deduplikasi | uuid |

Contoh response body:

```
{
"Status": "success"
"Transaction_id": "01589980-2664-11ec-9621-0242ac130002"
}
```

Perlu disebut: tipe data field "amount" adalah "string", bukan "double". Alasannya dijelaskan di bab Payment System.

Dalam praktik, banyak orang tetap memilih representasi float/double karena didukung hampir semua bahasa pemrograman dan database. Itu pilihan yang tepat selama kita memahami risiko kehilangan presisi.

### Solusi sharding in-memory

Aplikasi wallet memelihara saldo untuk tiap akun pengguna. Struktur data yang baik untuk relasi <user,balance> adalah map, juga disebut hash table atau key-value store.

Untuk in-memory store, pilihan populer adalah Redis. Satu node Redis tidak cukup untuk 1 juta TPS. Kita perlu klaster Redis dan mendistribusikan akun pengguna secara merata. Proses ini disebut partitioning atau sharding.

Untuk mendistribusikan key-value di *N* partisi, kita bisa menghitung nilai hash key lalu membaginya dengan *N*. Sisanya adalah tujuan partisi. Pseudocode berikut menunjukkan proses sharding:

```
String accountID = "A";
Int partitionNumber = 7;
Int myPartition = accountID.hashCode() % partitionNumber;
```

Jumlah partisi dan alamat semua node Redis bisa disimpan di satu tempat terpusat. Zookeeper [4] bisa dipakai sebagai solusi penyimpanan konfigurasi yang tersedia tinggi.

Komponen terakhir solusi ini adalah layanan yang menangani perintah transfer: wallet service. Tanggung jawab utamanya:

1. Menerima perintah transfer

2. Memvalidasi perintah transfer

3. Jika valid, memperbarui saldo dua pengguna yang terlibat. Di klaster, saldo itu kemungkinan ada di node Redis berbeda.

Wallet service stateless dan mudah diskalakan horizontal. Gambar 3 menunjukkan solusi in-memory.

![Solusi in-memory: dua Transfer Command → dua Wallet Service; satu menerapkan A - $1 ke Redis {A: balance}, yang lain B + $1 ke Redis {B: balance}; node Redis ketiga untuk C.](/system-design/assets/28/fig-03.svg)

*Gambar 3 Solusi in-memory*

Pada contoh ini ada 3 node Redis dan tiga klien A, B, C yang saldonya tersebar merata. Ada dua node wallet service yang menangani request transfer. Saat salah satu menerima perintah memindahkan $1 dari A ke B, ia mengirim dua perintah ke dua node Redis: mengurangi $1 dari akun A dan menambah $1 ke akun B.

**Kandidat**: Pada desain ini, saldo akun tersebar di beberapa node Redis. Zookeeper menyimpan info sharding. Wallet service yang stateless memakainya untuk menemukan node Redis klien dan memperbarui saldo.

**Pewawancara**: Desain ini bekerja, tetapi tidak memenuhi kebutuhan kebenaran. Wallet service memperbarui dua node Redis untuk tiap transfer, tanpa jaminan keduanya berhasil. Misalnya, jika node wallet service crash setelah pembaruan pertama tetapi sebelum yang kedua, transfer menjadi tidak lengkap. Kedua pembaruan harus berada dalam satu transaksi atomik.

### Distributed transactions

#### Sharding database

Bagaimana membuat pembaruan ke dua node penyimpanan atomik? Langkah pertama mengganti tiap node Redis dengan node database relasional transaksional. Gambar 4 menunjukkan arsitekturnya. Kali ini klien A, B, C dipartisi ke 3 database relasional, bukan 3 node Redis.

![Database relasional: dua Transfer Command → Wallet Service; keduanya mengakses tiga DB relasional (ID A/B/C, balance), dengan Zookeeper sebagai Partition Info.](/system-design/assets/28/fig-04.svg)

*Gambar 4 Database relasional*

Memakai database transaksional hanya menyelesaikan sebagian masalah. Seperti disebut, satu perintah transfer sangat mungkin harus memperbarui dua akun di dua database berbeda. Tidak ada jaminan kedua pembaruan ditangani pada saat yang sama. Jika wallet service restart tepat setelah memperbarui saldo akun pertama, bagaimana memastikan akun kedua juga diperbarui?

#### Distributed transaction: two-phase commit

Di sistem terdistribusi, transaksi bisa melibatkan beberapa proses di beberapa node. Untuk membuatnya atomik, distributed transaction bisa jadi jawabannya. Ada dua cara: solusi tingkat rendah dan tingkat tinggi. Mari periksa keduanya.

Solusi tingkat rendah bergantung pada database itu sendiri. Algoritma paling umum adalah two-phase commit (2PC). Sesuai namanya, ada dua fase, seperti Gambar 5.

![2PC: Coordinator (Wallet Service) mengirim write data ke Database A dan C; keduanya lock (lock A, lock C) lalu membalas ok; fase Prepare. Setelah kedua ok, fase Commit: coordinator meminta commit.](/system-design/assets/28/fig-05.svg)

*Gambar 5 Two-phase commit (sumber [5])*

1. Koordinator, dalam kasus ini wallet service, melakukan operasi baca dan tulis di beberapa database seperti biasa. Seperti Gambar 5, database A dan C terkunci.

2. Saat aplikasi akan commit, koordinator meminta semua database menyiapkan transaksi.

3. Pada fase kedua, koordinator mengumpulkan balasan semua database:

   1. Jika semua bilang "yes", koordinator meminta semua database commit.
+
+   2. Jika ada yang bilang "no", koordinator meminta semua database abort.

Ini solusi tingkat rendah karena langkah prepare membutuhkan modifikasi khusus pada transaksi database. Misalnya ada standar X/Open XA [6] untuk mengoordinasikan database heterogen mencapai 2PC. Masalah terbesar 2PC: tidak berperforma baik karena lock bisa dipegang sangat lama saat menunggu pesan dari node lain. Masalah lain: koordinator bisa menjadi single point of failure, seperti Gambar 6.

![Koordinator crash: setelah menulis ke A dan C, coordinator crash (X merah) saat fase Prepare; database menunggu tak pasti.](/system-design/assets/28/fig-06.svg)

*Gambar 6 Koordinator crash*

#### Distributed transaction: Try-Confirm/Cancel (TC/C)

TC/C adalah jenis compensating transaction [7] dengan dua langkah:

1. Pada fase pertama, koordinator meminta semua database menyediakan resource untuk transaksi.

2. Pada fase kedua, koordinator mengumpulkan balasan:

   1. Jika semua bilang "yes", koordinator meminta semua database mengonfirmasi operasi (Try-Confirm).

   2. Jika ada yang bilang "no", koordinator meminta semua database membatalkan operasi (Try-Cancel).

Penting dicatat: dua fase di 2PC dibungkus dalam satu transaksi, sedangkan di TC/C tiap fase adalah transaksi terpisah.

**Contoh TC/C**

Contoh nyata memudahkan penjelasan. Anggap kita mentransfer $1 dari akun A ke akun C. Tabel 2 merangkum eksekusi TC/C di tiap fase.

| Fase | Operasi | A | C |
|---|---|---|---|
| 1 | Try | Perubahan saldo: -$1 | Tidak melakukan apa-apa |
| 2 | Confirm | Tidak melakukan apa-apa | Perubahan saldo: +$1 |
|  | Cancel | Perubahan saldo: +$1 | Tidak melakukan apa-apa |

Tabel 2 Contoh TC/C

Anggap wallet service adalah koordinator TC/C. Di awal, saldo A $1 dan saldo C $0.

**Fase pertama: Try**

Pada fase Try, wallet service sebagai koordinator mengirim dua perintah transaksi ke dua database:

1. Untuk database akun A, koordinator memulai transaksi lokal yang mengurangi saldo A $1.

2. Untuk database akun C, koordinator mengirim NOP (no operation). Agar contoh bisa dipakai skenario lain, anggap koordinator mengirim NOP. Database tidak melakukan apa pun untuk NOP dan selalu membalas sukses.

Fase Try ditunjukkan Gambar 7. Garis tebal menandakan lock dipegang transaksi.

![Fase Try: Coordinator mengirim Try: A-$1 ke Database A (A=$1 dikunci) dan NOP ke Database C (C=$0).](/system-design/assets/28/fig-07.svg)

*Gambar 7 Fase Try*

**Fase kedua: Confirm**

Jika kedua database membalas "yes", wallet service memulai fase Confirm.

Saldo A sudah diperbarui di fase pertama, jadi tidak perlu diubah. Namun C belum menerima $1 dari A. Pada fase Confirm, wallet service menambahkan $1 ke saldo C.

Proses Confirm ditunjukkan Gambar 8.

![Fase Confirm: Coordinator meminta commit; Database A melepas lock, Database C menerima +$1.](/system-design/assets/28/fig-08.svg)

*Gambar 8 Fase Confirm*

**Fase kedua: Cancel**

Bagaimana jika fase Try gagal? Pada contoh di atas kita menganggap NOP di akun C selalu berhasil, padahal dalam praktik bisa gagal. Misalnya akun C ilegal dan regulator melarang uang masuk atau keluar. Dalam kasus itu distributed transaction harus dibatalkan dan dibersihkan.

Karena saldo A sudah diperbarui di fase Try, wallet service tidak bisa membatalkan transaksi yang sudah selesai. Yang bisa dilakukan adalah memulai transaksi lain yang mengembalikan efek transaksi Try, yaitu menambahkan $1 kembali ke A.

Karena C tidak diperbarui di fase Try, wallet service cukup mengirim NOP ke database C.

Proses Cancel ditunjukkan Gambar 9.

![Fase Cancel: Coordinator meminta cancel; A dikembalikan +$1, C tetap NOP.](/system-design/assets/28/fig-09.svg)

*Gambar 9 Fase Cancel*

**Perbandingan 2PC dan TC/C**

Tabel 3 menunjukkan banyak persamaan, tetapi juga perbedaan. Pada 2PC, semua transaksi lokal belum selesai (masih terkunci) saat fase kedua dimulai; pada TC/C, semua transaksi lokal sudah selesai (tidak terkunci). Dengan kata lain, fase kedua 2PC menyelesaikan transaksi yang belum selesai (abort atau commit), sedangkan fase kedua TC/C memakai operasi balik untuk mengompensasi hasil transaksi sebelumnya saat terjadi error.

|  | **Fase pertama** | **Fase kedua: sukses** | **Fase kedua: gagal** |
|---|---|---|---|
| 2PC | Transaksi lokal belum selesai | Commit semua transaksi lokal | Batalkan semua transaksi lokal |
| TC/C | Semua transaksi lokal selesai, commit atau cancel | Jalankan transaksi lokal baru jika perlu | Balik efek transaksi yang sudah commit ("undo") |

Tabel 3 2PC vs TC/C

TC/C juga disebut distributed transaction by compensation. Ini solusi tingkat tinggi karena compensation ("undo") diimplementasikan di logika bisnis. Keunggulannya tidak bergantung database: selama database mendukung transaksi, TC/C bekerja. Kekurangannya kita harus mengelola detail dan kompleksitas distributed transaction di logika bisnis pada lapisan aplikasi.

**Tabel status fase**

Kita belum menjawab pertanyaan sebelumnya: bagaimana jika wallet service restart di tengah TC/C? Saat restart, semua riwayat operasi mungkin hilang dan sistem tidak tahu cara pulih.

Solusinya sederhana: simpan progres TC/C sebagai status fase di database transaksional. Status fase setidaknya mencakup:

- ID dan isi distributed transaction.

- Status fase Try tiap database: "belum dikirim", "sudah dikirim", "respons diterima".

- Nama fase kedua: "Confirm" atau "Cancel", bisa dihitung dari hasil fase Try.

- Status fase kedua.

- Flag out-of-order (dijelaskan di bagian "Out-of-Order Execution").

Di mana tabel status fase disimpan? Biasanya di database yang berisi akun wallet sumber dana yang dikurangi. Diagram arsitektur terbarunya ditunjukkan Gambar 10.

![Tabel status fase: dua Transfer Command → Wallet Service; tiap service mengakses tiga DB berisi Phase Status Table dan Balance Table; Zookeeper untuk Partition Info.](/system-design/assets/28/fig-10.svg)

*Gambar 10 Tabel status fase*

**Kondisi tidak seimbang**

Sadarkah Anda bahwa di akhir fase Try, $1 hilang (Gambar 11)?

Jika semua berjalan baik, di akhir fase Try $1 dikurangi dari A dan C tidak berubah. Jumlah saldo A dan C menjadi $0, lebih kecil dari awal TC/C. Ini melanggar aturan dasar akuntansi bahwa jumlah harus tetap sama setelah transaksi.

Kabar baiknya, jaminan transaksional tetap terpelihara oleh TC/C. TC/C terdiri dari beberapa transaksi lokal independen. Karena TC/C digerakkan aplikasi, aplikasi sendiri bisa melihat hasil antara transaksi-transaksi itu. Sebaliknya, transaksi database atau versi 2PC dikelola database dan tidak terlihat aplikasi tingkat atas.

Selalu ada selisih data selama eksekusi distributed transaction. Selisih itu mungkin transparan bagi kita karena sistem tingkat bawah seperti database sudah memperbaikinya. Jika tidak, kita harus menanganinya sendiri (misalnya TC/C).

Kondisi tidak seimbang ditunjukkan Gambar 11.

![Kondisi tidak seimbang: setelah fase Try, saldo A berkurang $1 dan C belum bertambah, sehingga total sementara lebih kecil $1.](/system-design/assets/28/fig-11.svg)

*Gambar 11 Kondisi tidak seimbang*

**Urutan operasi yang valid**

Ada tiga pilihan untuk fase Try:

| Pilihan fase Try | Akun A | Akun C |
|---|---|---|
| Pilihan 1 | -$1 | NOP |
| Pilihan 2 | NOP | +$1 |
| Pilihan 3 | -$1 | +$1 |

Tabel 4 Pilihan fase Try

Ketiganya tampak masuk akal, tetapi sebagian tidak valid.

Pilihan 2: jika fase Try di C berhasil tetapi di A gagal (NOP), wallet service harus masuk fase Cancel. Bisa terjadi orang lain memindahkan $1 dari C. Saat wallet service mencoba mengurangi $1 dari C, tidak ada yang tersisa, melanggar jaminan transaksional distributed transaction.

Pilihan 3: jika $1 dikurangi dari A dan ditambahkan ke C bersamaan, banyak komplikasi muncul. Misalnya $1 ditambahkan ke C tetapi gagal dikurangi dari A. Apa yang harus dilakukan?

Jadi pilihan 2 dan 3 cacat; hanya pilihan 1 yang valid.

**Eksekusi out-of-order**

Efek samping lain TC/C adalah eksekusi out-of-order. Contoh memudahkan penjelasan.

Pakai contoh transfer $1 dari A ke C. Seperti Gambar 12, di fase Try operasi ke A gagal dan mengembalikan kegagalan; wallet service masuk fase Cancel dan mengirim operasi cancel ke A dan C.

Anggap database C mengalami masalah jaringan sehingga menerima instruksi Cancel sebelum instruksi Try. Dalam kasus itu tidak ada yang perlu dibatalkan.

Eksekusi out-of-order ditunjukkan Gambar 12.

![Out-of-order execution: Try ke A gagal; Cancel dikirim ke A dan C; C menerima Cancel sebelum Try.](/system-design/assets/28/fig-12.svg)

*Gambar 12 Eksekusi out-of-order*

Untuk menangani operasi out-of-order, tiap node boleh membatalkan TC/C tanpa menerima instruksi Try, dengan logika tambahan:

- Operasi Cancel out-of-order meninggalkan flag di database yang menandakan sudah melihat Cancel tetapi belum melihat Try.

- Operasi Try diperkuat agar selalu memeriksa flag out-of-order dan mengembalikan kegagalan jika ada.

Itulah sebabnya tabel status fase punya flag out-of-order.

#### Distributed transaction: Saga

**Eksekusi berurutan linear**

Ada solusi lain yang populer: Saga [8]. Saga adalah standar de facto di arsitektur microservice. Idenya sederhana:

1. Semua operasi diurutkan dalam satu urutan. Tiap operasi adalah transaksi independen pada database-nya sendiri.

2. Operasi dijalankan dari pertama sampai terakhir. Saat satu selesai, operasi berikutnya dipicu.

3. Saat satu operasi gagal, seluruh proses mulai rollback dari operasi saat ini kembali ke operasi pertama dalam urutan terbalik, memakai compensating transaction. Jadi untuk *n* operasi, kita perlu menyiapkan 2*n* operasi: *n* untuk kasus normal dan *n* kompensasi saat rollback.

Contoh: Gambar 13 menunjukkan alur Saga transfer $1 dari A ke C. Garis atas adalah urutan normal. Dua garis vertikal menunjukkan yang dilakukan sistem saat error. Saat error, operasi transfer di-rollback dan klien menerima pesan error. Seperti disebut di bagian "Urutan operasi yang valid", operasi pengurangan harus mendahului operasi penambahan.

![Alur Saga: Start → A-$1 → C+$1 → Success; pada error setelah A-$1, jalankan A+$1 (kompensasi); pada error setelah C+$1, jalankan C-$1 lalu A+$1.](/system-design/assets/28/fig-13.svg)

*Gambar 13 Alur Saga*

Bagaimana operasi dikoordinasikan? Ada dua cara:

1. Choreography. Di arsitektur microservice, semua layanan dalam Saga melakukan tugasnya dengan berlangganan event layanan lain. Koordinasinya sepenuhnya terdesentralisasi.

2. Orchestration. Satu koordinator menginstruksikan semua layanan melakukan tugasnya dalam urutan yang benar.

Pemilihan model koordinasi bergantung kebutuhan bisnis. Tantangan choreography: layanan berkomunikasi sepenuhnya asinkron, jadi tiap layanan harus memelihara state machine internal untuk tahu apa yang harus dilakukan saat layanan lain memancarkan event. Ini sulit dikelola jika layanan banyak. Orchestration menangani kompleksitas dengan baik, jadi biasanya solusi yang dipilih di digital wallet.

**Perbandingan TC/C dan Saga**

Keduanya distributed transaction tingkat aplikasi. Tabel 5 merangkum persamaan dan perbedaannya.

|  | TC/C | Saga |
|---|---|---|
| Aksi kompensasi | Fase Cancel | Fase rollback |
| Koordinasi pusat | Ya | Ya (mode orchestration) |
| Urutan eksekusi operasi | Bebas | Linear |
| Kemungkinan eksekusi paralel | Ya | Tidak (linear) |
| Bisa melihat kondisi tidak konsisten parsial | Ya | Ya |
| Logika aplikasi atau database | Aplikasi | Aplikasi |

Tabel 5 TC/C vs Saga

Mana yang dipakai dalam praktik? Tergantung kebutuhan latensi. Seperti Tabel 5, operasi Saga harus berurutan linear, sedangkan TC/C bisa paralel. Keputusannya bergantung beberapa faktor:

1. Jika tidak ada kebutuhan latensi atau layanannya sedikit seperti contoh transfer uang, keduanya bisa. Jika ingin mengikuti tren microservice, pilih Saga.

2. Jika sistem sensitif latensi dan berisi banyak layanan/operasi, TC/C mungkin lebih baik.

**Kandidat**: Untuk membuat transfer saldo transaksional, kami mengganti Redis dengan database relasional dan memakai TC/C atau Saga untuk distributed transaction.

**Pewawancara**: Kerja bagus! Solusi distributed transaction bekerja, tetapi ada kasus yang tidak ideal. Misalnya pengguna salah memasukkan operasi di aplikasi sehingga jumlah uang yang ditentukan keliru. Kita butuh cara melacak akar masalah dan mengaudit semua operasi akun. Bagaimana caranya?

### Event sourcing

#### Latar belakang

Di dunia nyata, penyedia digital wallet bisa diaudit. Auditor eksternal mungkin mengajukan pertanyaan menantang, misalnya:

1. Apakah kita tahu saldo akun pada waktu tertentu?

2. Bagaimana kita tahu saldo historis dan saat ini benar?

3. Bagaimana membuktikan logika sistem benar setelah perubahan kode?

Event sourcing adalah filosofi desain yang secara sistematis menjawab pertanyaan itu. Teknik ini dikembangkan dalam Domain-Driven Design (DDD) [9].

#### Definisi

Ada empat istilah penting dalam event sourcing:

1. Command

2. Event

3. State

4. State machine

**Command**

Command adalah niat aksi dari dunia luar. Misalnya request transfer $1 dari klien A ke C adalah command.

Dalam event sourcing, urutan sangat penting. Karena itu command biasanya dimasukkan ke queue FIFO (first in, first out).

**Event**

Command adalah niat, bukan fakta, karena sebagian command mungkin tidak valid dan tidak bisa dipenuhi. Misalnya transfer gagal jika saldo akun menjadi negatif setelahnya.

Command harus divalidasi sebelum ditindaklanjuti. Setelah lolos validasi, command valid dan harus dipenuhi. Hasil pemenuhannya disebut event.

Ada dua perbedaan utama command dan event:

1. Event harus dieksekusi karena merepresentasikan fakta tervalidasi. Biasanya event memakai bentuk lampau. Jika command "transfer $1 dari A ke C", event-nya "telah mentransfer $1 dari A ke C".

2. Command bisa berisi keacakan atau I/O, tetapi event harus deterministik. Event merepresentasikan fakta historis.

Ada dua sifat penting proses pembuatan event:

1. Satu command bisa menghasilkan berapa pun event, termasuk nol.

2. Pembuatan event bisa berisi keacakan, artinya tidak dijamin command selalu menghasilkan event yang sama. Prosesnya bisa melibatkan I/O eksternal atau angka acak. Sifat ini dibahas lagi di akhir bab.

Urutan event harus mengikuti urutan command. Karena itu event juga disimpan di queue FIFO.

**State**

State adalah yang berubah saat event diterapkan. Di wallet system, state adalah saldo semua akun, yang bisa direpresentasikan map. Key-nya nama/ID akun, value-nya saldo. Key-value store biasanya dipakai menyimpan map ini. Database relasional juga bisa dipandang sebagai key-value store, dengan key berupa primary key dan value berupa baris tabel.

**State machine**

State machine menggerakkan proses event sourcing. Ia punya dua fungsi utama:

1. Memvalidasi command dan menghasilkan event.

2. Menerapkan event untuk memperbarui state.

Event sourcing menuntut perilaku state machine deterministik. Karena itu state machine tidak boleh mengandung keacakan. Misalnya tidak boleh membaca apa pun secara acak dari luar lewat I/O atau memakai angka acak. Saat menerapkan event ke state, hasilnya harus selalu sama.

Gambar 14 menunjukkan tampilan statis arsitektur event sourcing. State machine bertanggung jawab mengonversi command menjadi event dan menerapkannya. Karena dua fungsi utama itu, biasanya digambar dua state machine: satu untuk memvalidasi command, satu untuk menerapkan event.

![Static view event sourcing: Command → State Machine (validate, membaca State) → Event → State Machine (apply) → State.](/system-design/assets/28/fig-14.svg)

*Gambar 14 Tampilan statis event sourcing*

Jika ditambahkan dimensi waktu, Gambar 15 menunjukkan tampilan dinamis event sourcing. Sistem terus menerima command dan memprosesnya satu per satu.

![Dynamic view: garis waktu Command, Event, State; command divalidasi menjadi event lalu diterapkan ke state, berulang.](/system-design/assets/28/fig-15.svg)

*Gambar 15 Tampilan dinamis event sourcing*

#### Contoh wallet service

Untuk wallet service, command adalah request transfer saldo. Command ini dimasukkan ke queue FIFO. Pilihan populer untuk command queue adalah Kafka [10]. Command queue ditunjukkan Gambar 16.

![Command queue: command "A -$1-> C" masuk (in) ke Command Queue (Kafka) yang berisi A -$1-> C, A -$1-> B, A -$1-> D, lalu keluar (out).](/system-design/assets/28/fig-16.svg)

*Gambar 16 Command queue*

Anggap state (saldo akun) disimpan di database relasional. State machine memeriksa tiap command satu per satu dalam urutan FIFO. Untuk tiap command, ia memeriksa apakah saldo cukup. Jika ya, ia menghasilkan event untuk tiap akun. Misalnya command "A->$1->C" menghasilkan dua event: "A:-$1" dan "C:+$1".

Gambar 17 menunjukkan cara kerja state machine dalam 5 langkah.

1. Membaca command dari command queue.

2. Membaca state saldo dari database.

3. Memvalidasi command. Jika valid, menghasilkan dua event untuk tiap akun.

4. Membaca event berikutnya.

5. Menerapkan event dengan memperbarui saldo di database.

![State machine: Command Queue (Kafka) → state machine → Event Queue; state machine ↔ State DB; event diterapkan ke state.](/system-design/assets/28/fig-17.svg)

*Gambar 17 Cara kerja state machine*

#### Reproducibility

Keunggulan terpenting event sourcing dibanding arsitektur lain adalah reproducibility.

Pada solusi distributed transaction sebelumnya, wallet service menyimpan saldo terbaru (state) ke database. Sulit mengetahui mengapa saldo berubah. Sementara itu, info saldo historis hilang selama operasi pembaruan. Pada event sourcing, semua perubahan disimpan dulu sebagai riwayat immutable. Database hanya dipakai sebagai tampilan terbaru dari saldo pada titik waktu tertentu.

Saldo historis selalu bisa direkonstruksi dengan memutar ulang event dari awal. Karena daftar event immutable dan logika state machine deterministik, dijamin state historis hasil tiap replay sama.

Gambar 18 menunjukkan cara mereproduksi state wallet service dengan memutar ulang event.

![Reproduce states: Command Queue → Event Queue → Historical States; event diputar ulang menghasilkan state historis.](/system-design/assets/28/fig-18.svg)

*Gambar 18 Mereproduksi state*

Reproducibility membantu menjawab pertanyaan sulit auditor di awal bagian:

1. Apakah kita tahu saldo akun pada waktu tertentu?

2. Bagaimana kita tahu saldo historis dan saat ini benar?

3. Bagaimana membuktikan logika sistem benar setelah perubahan kode?

Pertama: putar ulang event dari awal sampai titik waktu yang ingin diketahui saldonya.

Kedua: verifikasi kebenaran saldo dengan menghitung ulang dari daftar event.

Ketiga: jalankan versi kode berbeda terhadap event yang sama dan pastikan hasilnya identik.

Karena kemampuan audit ini, event sourcing sering dipilih sebagai solusi de facto untuk wallet service.

#### Command-query responsibility segregation (CQRS)

Sejauh ini kita merancang wallet service untuk memindahkan uang antarakun secara efisien. Namun klien masih tidak tahu saldo akun. Perlu ada cara memublikasikan state (info saldo) agar klien di luar framework event sourcing bisa mengetahuinya.

Secara intuitif, kita bisa membuat salinan database read-only (state historis) dan membagikannya keluar. Event sourcing menjawab dengan cara sedikit berbeda.

Alih-alih memublikasikan state (info saldo), event sourcing memublikasikan semua event. Dunia luar bisa membangun state kustom sendiri. Filosofi desain ini disebut CQRS [11].

Di CQRS ada satu state machine untuk bagian tulis, tetapi bisa ada banyak state machine read-only yang bertanggung jawab membangun view state untuk query.

State machine read-only bisa menurunkan representasi state berbeda dari event queue. Misalnya klien ingin tahu saldonya dan satu state machine read-only menyimpan state di database untuk melayani query saldo. State machine lain bisa membangun state untuk periode waktu tertentu guna menyelidiki masalah seperti kemungkinan double charge. Info state adalah audit trail yang membantu merekonsiliasi catatan keuangan.

State machine read-only tertinggal sampai batas tertentu, tetapi selalu mengejar. Arsitekturnya eventual consistent.

Gambar 19 menunjukkan arsitektur CQRS klasik.

![CQRS: Write Path (Command → Command Queue → State Machine (validate) → Event Queue → apply → State) dan Read Path (Event Queue → banyak Read-only State Machine → View DB untuk query).](/system-design/assets/28/fig-19.svg)

*Gambar 19 Arsitektur CQRS*

**Kandidat**: Pada desain ini, kami memakai arsitektur event sourcing agar seluruh sistem reproducible. Semua catatan bisnis valid disimpan di event queue immutable yang bisa dipakai memverifikasi kebenaran.

**Pewawancara**: Bagus. Tetapi arsitektur event sourcing Anda hanya memproses satu event pada satu waktu dan perlu berkomunikasi dengan beberapa sistem eksternal. Bisa dibuat lebih cepat?

## Langkah 3 - Pendalaman desain

Di bagian ini kita mendalami teknik mencapai performa, keandalan, dan skalabilitas tinggi.

### Event sourcing berperforma tinggi

Pada contoh sebelumnya, Kafka dipakai sebagai command dan event store, dan database sebagai state store. Mari jelajahi beberapa optimasi.

#### Daftar command dan event berbasis file

Optimasi pertama: menyimpan command dan event ke disk lokal, bukan ke remote store seperti Kafka. Ini menghindari waktu transit jaringan. Daftar event memakai struktur data append-only. Appending adalah operasi tulis sekuensial yang umumnya sangat cepat. Ini bekerja baik bahkan untuk hard disk magnetik karena sistem operasi sangat dioptimalkan untuk baca/tulis sekuensial. Menurut artikel ACM Queue [12], akses disk sekuensial dalam sebagian kasus bisa lebih cepat daripada akses memori acak.

Optimasi kedua: meng-cache command dan event terbaru di memori. Seperti dijelaskan, command dan event diproses tepat setelah dipersistenkan. Kita bisa meng-cache-nya di memori untuk menghemat waktu memuat ulang dari disk lokal.

Untuk detail implementasi, teknik bernama mmap [13] cocok untuk optimasi sebelumnya. Mmap bisa menulis ke disk lokal sekaligus meng-cache konten terbaru di memori. Ia memetakan file disk ke memori sebagai array. Sistem operasi meng-cache sebagian file di memori untuk mempercepat baca/tulis. Untuk operasi append-only, hampir dipastikan semua data ada di memori, sangat cepat.

Gambar 20 menunjukkan penyimpanan command dan event berbasis file.

![Memory (Command List → proses → Event List) dan disk (Command File, Event File) dihubungkan mmap.](/system-design/assets/28/fig-20.svg)

*Gambar 20 Penyimpanan command dan event berbasis file*

#### State berbasis file

Pada desain sebelumnya, state (info saldo) disimpan di database relasional. Di produksi, database biasanya berjalan di server terpisah yang hanya bisa diakses lewat jaringan. Serupa optimasi command dan event, info state bisa disimpan ke disk lokal.

Lebih spesifik, kita bisa memakai SQLite [14], database relasional lokal berbasis file, atau RocksDB [15], key-value store lokal berbasis file.

RocksDB dipilih karena memakai log-structured merge-tree (LSM) yang dioptimalkan untuk penulisan. Untuk performa baca, data terbaru di-cache.

Gambar 21 menunjukkan solusi berbasis file untuk command, event, dan state.

![Memory (Command List, proses, Event List, State/RocksDB In-memory cache) dan disk (Command File, Event File, RocksDB File) dihubungkan mmap.](/system-design/assets/28/fig-21.svg)

*Gambar 21 Solusi berbasis file untuk command, event, dan state*

#### Snapshot

Setelah semuanya berbasis file, bagaimana mempercepat proses reproducibility? Saat pertama diperkenalkan, state machine harus memproses event dari awal setiap kali. Optimasinya: secara berkala menghentikan state machine dan menyimpan state saat ini ke file. Ini disebut snapshot.

Snapshot adalah tampilan immutable dari state historis. Setelah snapshot disimpan, state machine tidak perlu mulai dari awal. Ia bisa membaca data dari snapshot, memverifikasi posisi terakhir, dan melanjutkan pemrosesan dari sana.

Untuk aplikasi finansial seperti wallet service, tim finance sering mewajibkan snapshot pada 00:00 agar bisa memverifikasi semua transaksi hari itu. Saat CQRS event sourcing pertama diperkenalkan, solusinya menyiapkan state machine read-only yang membaca dari awal sampai waktu yang ditentukan. Dengan snapshot, state machine read-only hanya perlu memuat satu snapshot.

Snapshot adalah file biner besar, dan solusi umumnya menyimpannya di object storage seperti HDFS [16].

Gambar 22 menunjukkan arsitektur event sourcing berbasis file. Saat semuanya berbasis file, sistem bisa memanfaatkan maksimum throughput I/O perangkat keras.

![State machine direplikasi untuk akses read-only: primary (Command List, Event List, RocksDB) dengan file mmap di disk; Event List direplikasi ke read-only state machine.](/system-design/assets/28/fig-22.svg)

*Gambar 22 Snapshot*

**Kandidat**: Kami bisa merefaktor desain event sourcing sehingga command list, event list, state, dan snapshot semuanya disimpan di file. Arsitektur ini memproses event list secara linear, cocok dengan desain hard disk dan cache sistem operasi.

**Pewawancara**: Performa solusi lokal berbasis file lebih baik daripada sistem yang mengakses Kafka dan database jarak jauh. Namun ada masalah lain: karena data disimpan di disk lokal, server menjadi stateful dan single point of failure. Bagaimana meningkatkan keandalan sistem?

### Event sourcing andal berperforma tinggi

Sebelum menjelaskan solusinya, mari periksa bagian sistem yang membutuhkan jaminan keandalan.

#### Analisis keandalan

Secara konsep, semua yang dilakukan node berkisar pada dua hal: data dan komputasi. Selama data durabel, hasil komputasi mudah dipulihkan dengan menjalankan kode yang sama di node lain. Artinya kita hanya perlu khawatir tentang keandalan data karena data yang hilang hilang selamanya. Keandalan sistem sebagian besar adalah keandalan data.

Ada empat tipe data dalam sistem:

1. Command berbasis file

2. Event berbasis file

3. State berbasis file

4. Snapshot state

Mari periksa keandalan tiap tipe data.

State dan snapshot selalu bisa diregenerasi dengan memutar ulang event list. Untuk meningkatkan keandalannya, cukup pastikan event list sangat andal.

Sekarang command. Sepintas, event dihasilkan dari command, jadi jaminan keandalan untuk command mungkin cukup. Tampaknya benar, tetapi ada yang terlewat: pembuatan event tidak dijamin deterministik dan bisa berisi faktor acak seperti angka acak, I/O eksternal, dan sebagainya. Jadi command tidak menjamin reproducibility event.

Sekarang event. Event merepresentasikan fakta historis yang mengubah state (saldo akun). Event immutable dan bisa dipakai membangun ulang state.

Dari analisis ini, data event adalah satu-satunya yang membutuhkan jaminan keandalan tinggi. Cara mencapainya dijelaskan berikutnya.

#### Consensus

Untuk keandalan tinggi, event list harus direplikasi ke beberapa node. Selama replikasi, kita harus menjamin:

1. Tidak ada data hilang.

2. Urutan relatif data di log file tetap sama antarnode.

Replikasi berbasis konsensus cocok untuk itu. Algoritma konsensus memastikan beberapa node sepakat tentang event list. Mari pakai algoritma konsensus Raft [17] sebagai contoh.

Raft menjamin selama lebih dari separuh node online, append-only list mereka berisi data yang sama. Misalnya 5 node dengan Raft: selama minimal 3 (lebih dari separuh) node up seperti Gambar 23, sistem tetap bekerja dengan baik.

![Lima node: tiga hijau "Up", dua putih "Down".](/system-design/assets/28/fig-23.svg)

*Gambar 23 Raft*

Node punya tiga peran di Raft:

1. Leader

2. Candidate

3. Follower

Implementasi Raft bisa ditemukan di paper Raft. Di sini hanya konsep tingkat tinggi. Di Raft, paling banyak satu node menjadi leader klaster dan sisanya follower. Leader bertanggung jawab menerima command eksternal dan mereplikasi data dengan andal ke node lain.

Dengan Raft, sistem andal selama mayoritas node beroperasi. Misalnya 3 node bisa mentoleransi kegagalan 1 node, dan 5 node bisa mentoleransi 2 node.

#### Solusi andal

Dengan replikasi, tidak ada single point of failure di arsitektur event sourcing berbasis file. Mari lihat detail implementasinya. Gambar 24 menunjukkan arsitektur event sourcing dengan jaminan keandalan.

![Raft node group: tiga node (Follower, Leader/Commands, Follower); user mengirim command ke leader, leader menghasilkan event, Raft mereplikasi event ke follower; tiap node punya Events, Raft, dan database.](/system-design/assets/28/fig-24.svg)

*Gambar 24 Raft node group*

Pada Gambar 24, kita menyiapkan 3 node event sourcing. Node-node ini memakai Raft untuk menyinkronkan event list dengan andal.

Leader menerima request command dari pengguna eksternal, mengonversinya menjadi event, dan menambahkannya ke event list lokal. Raft mereplikasi event baru ke follower.

Semua node, termasuk follower, memproses event list dan memperbarui state. Raft memastikan leader dan follower punya event list yang sama, sedangkan event sourcing menjamin semua state sama selama event list-nya sama.

Sistem yang andal harus menangani kegagalan dengan baik. Jika leader crash, Raft otomatis memilih leader baru dari node sehat yang tersisa. Leader baru menerima command dari pengguna. Dijamin klaster secara keseluruhan tetap melayani saat satu node down.

Saat leader crash, mungkin crash terjadi sebelum command list dikonversi menjadi event. Klien mengetahuinya lewat timeout atau respons error, lalu mengirim ulang command yang sama ke leader baru.

Kegagalan follower lebih mudah ditangani. Jika follower crash, request ke sana gagal. Raft menanganinya dengan retry tanpa henti sampai node crash restart atau digantikan node baru.

**Kandidat**: Pada desain ini, kami memakai algoritma konsensus Raft untuk mereplikasi event list ke beberapa node. Leader menerima command dan mereplikasi event ke node lain.

**Pewawancara**: Ya, sistem lebih andal dan fault-tolerant. Namun untuk menangani 1 juta TPS, satu server tidak cukup. Bagaimana membuat sistem lebih scalable?

### Event sourcing terdistribusi

Di bagian sebelumnya, kita menjelaskan cara mengimplementasikan arsitektur event sourcing andal berperforma tinggi. Itu menyelesaikan masalah keandalan, tetapi punya dua keterbatasan.

1. Saat digital wallet diperbarui, kita ingin langsung menerima hasilnya. Namun pada desain CQRS, alur request/response bisa lambat karena klien tidak tahu persis kapan wallet diperbarui dan mungkin bergantung pada polling berkala.

2. Kapasitas satu Raft group terbatas. Pada skala tertentu, data perlu di-shard dan distributed transaction diimplementasikan.

Mari lihat cara dua masalah itu diselesaikan.

#### Pull vs push

Pada model pull, pengguna eksternal berkala melakukan polling status eksekusi dari state machine read-only. Model ini tidak real-time dan bisa membebani wallet service jika frekuensi polling terlalu tinggi. Gambar 25 menunjukkan model pull.

![Periodical pulling: user → Command → Raft node group; user melakukan polling berkala ke read path untuk status.](/system-design/assets/28/fig-25.svg)

*Gambar 25 Periodical pulling*

Model pull naif bisa diperbaiki dengan menambahkan reverse proxy [18] antara pengguna eksternal dan node event sourcing. Pengguna mengirim command ke reverse proxy, yang meneruskannya ke node event sourcing dan melakukan polling status secara berkala. Ini menyederhanakan logika klien, tetapi komunikasinya tetap tidak real-time.

Gambar 26 menunjukkan model pull dengan reverse proxy.

![Pull dengan reverse proxy: user → Reverse Proxy → Command → Raft node group; proxy melakukan polling status.](/system-design/assets/28/fig-26.svg)

*Gambar 26 Model pull dengan reverse proxy*

Setelah ada reverse proxy, respons bisa dipercepat dengan memodifikasi state machine read-only. Seperti disebut, state machine read-only bisa punya perilakunya sendiri. Misalnya, ia bisa mendorong status eksekusi kembali ke reverse proxy segera setelah menerima event. Pengguna pun merasa mendapat respons real-time.

Gambar 27 menunjukkan model push.

![Push model: user → reverse proxy → Command → Raft node group; read path mendorong status kembali ke proxy.](/system-design/assets/28/fig-27.svg)

*Gambar 27 Model push*

#### Distributed transaction

Setelah eksekusi sinkron diadopsi untuk tiap grup node event sourcing, solusi distributed transaction TC/C atau Saga bisa dipakai ulang. Anggap data dipartisi dengan membagi nilai hash key dengan 2.

Gambar 28 menunjukkan desain terbarunya.

![Desain final: Partition 1 (akun A) dan Partition 2 (akun C), masing-masing Raft node group (dua follower + satu leader); TCC/Saga Coordinator mengirim command dan menerima respons; reverse proxy per partisi.](/system-design/assets/28/fig-28.svg)

*Gambar 28 Desain final*

Mari lihat bagaimana transfer uang bekerja pada arsitektur event sourcing terdistribusi final. Agar mudah, kita pakai model Saga dan hanya menjelaskan happy path tanpa rollback.

Operasi transfer berisi 2 operasi terdistribusi: A-$1 dan C+$1. Koordinator Saga mengoordinasikan eksekusinya seperti Gambar 29:

1. User A mengirim distributed transaction ke Saga coordinator berisi dua operasi: A-$1 dan C+$1.

2. Saga coordinator membuat record di tabel status fase untuk melacak transaksi.

3. Coordinator memeriksa urutan operasi dan menentukan A-$1 ditangani dulu. Ia mengirim A-$1 sebagai command ke Partition 1 yang berisi akun A.

4. Raft leader Partition 1 menerima command A-$1 dan menyimpannya di command list. Command divalidasi, lalu dikonversi menjadi event. Raft dipakai menyinkronkan data antarnode. Event (mengurangi saldo A $1) dieksekusi setelah sinkronisasi.

5. Setelah event tersinkron, framework event sourcing Partition 1 menyinkronkan data ke read path lewat CQRS. Read path merekonstruksi state dan status eksekusi.

6. Read path Partition 1 mendorong status kembali ke pemanggil framework, yaitu Saga coordinator.

7. Saga coordinator menerima status sukses dari Partition 1.

8. Saga coordinator membuat record yang menandakan operasi Partition 1 berhasil di tabel status fase.

9. Karena operasi pertama berhasil, coordinator menjalankan operasi kedua, C+$1, sebagai command ke Partition 2 yang berisi akun C.

10. Raft leader Partition 2 menerima command C+$1 dan menyimpannya ke command list. Jika valid, dikonversi menjadi event. Raft menyinkronkan data antarnode. Event (menambah $1 ke akun C) dieksekusi setelah sinkronisasi.

11. Setelah event tersinkron, framework event sourcing Partition 2 menyinkronkan data ke read path lewat CQRS. Read path merekonstruksi state dan status eksekusi.

12. Read path Partition 2 mendorong status kembali ke Saga coordinator.

13. Coordinator menerima status sukses dari Partition 2.

14. Coordinator mencatat keberhasilan operasi Partition 2 di tabel status fase.

15. Semua operasi berhasil dan distributed transaction selesai. Coordinator mengembalikan hasil ke pemanggilnya.

![Desain final bernomor: Coordinator → Reverse Proxy → Commands (3,9) → Raft leader (4,10) → Events (4,5,10,11) → read path → respons ke coordinator (6,12); Phase Status Table mencatat status (8,14).](/system-design/assets/28/fig-29.svg)

*Gambar 29 Desain final dalam urutan bernomor*

## Langkah 4 - Penutup

Di bab ini, kita merancang wallet service yang mampu memproses lebih dari 1 juta perintah pembayaran per detik. Dari estimasi back-of-the-envelope, kita menyimpulkan butuh beberapa ribu node untuk menangani beban itu.

Pada desain pertama, solusi memakai in-memory key-value store seperti Redis. Masalahnya, data tidak durabel.

Pada desain kedua, cache in-memory diganti database transaksional. Untuk mendukung banyak node, protokol berbeda seperti 2PC, TC/C, dan Saga diusulkan. Masalah utama solusi berbasis transaksi: audit data tidak mudah dilakukan.

Berikutnya, event sourcing diperkenalkan. Pertama-tama diimplementasikan dengan database dan queue eksternal, tetapi tidak berperforma tinggi. Performa ditingkatkan dengan menyimpan command, event, dan state di node lokal.

Satu node berarti single point of failure. Untuk meningkatkan keandalan, algoritma konsensus Raft dipakai mereplikasi event list ke beberapa node.

Peningkatan terakhir: mengadopsi fitur CQRS dari event sourcing. Reverse proxy ditambahkan agar framework event sourcing asinkron menjadi sinkron bagi pengguna eksternal. Protokol TC/C atau Saga dipakai mengoordinasikan eksekusi command lintas node group.

Selamat karena sudah sampai sejauh ini! Tepuk punggung sendiri. Kerja bagus!

## Ringkasan bab

![Ringkasan desain Digital Wallet: Langkah 1 kebutuhan fungsional (transfer uang antar akun, 1 juta TPS) dan non-fungsional (keandalan 99,99%, transaksi, reproducibility); Langkah 2 desain API (wallet/balance_transfer) dan solusi database (sharding in-memory, sharding database, 2PC, TC/C, Saga, eksekusi out-of-order, event sourcing); Langkah 3 event sourcing berperforma tinggi, andal (Raft), terdistribusi (pull/push, distributed transaction); Langkah 4 penutup dan referensi.](/system-design/assets/28/fig-30.webp)

## Bahan referensi

[1] Transactional guarantees: [https://docs.oracle.com/cd/E17275_01/html/programmer_reference/rep_trans.html](https://docs.oracle.com/cd/E17275_01/html/programmer_reference/rep_trans.html)

[2] TPC-E Top Price/Performance Results: [http://tpc.org/tpce/results/tpce_price_perf_results5.asp?resulttype=all](http://tpc.org/tpce/results/tpce_price_perf_results5.asp?resulttype=all)

[3] ISO 4217 CURRENCY CODES: [https://en.wikipedia.org/wiki/ISO_4217](https://en.wikipedia.org/wiki/ISO_4217)

[4] Apache Zookeeper: [https://zookeeper.apache.org/](https://zookeeper.apache.org/)

[5] Martin Kleppmann (2017). Designing Data-Intensive Applications. O'Reilly Media.

[6] X/Open XA: [https://en.wikipedia.org/wiki/X/Open_XA](https://en.wikipedia.org/wiki/X/Open_XA)

[7] Compensating transaction: [https://en.wikipedia.org/wiki/Compensating_transaction](https://en.wikipedia.org/wiki/Compensating_transaction)

[8] SAGAS, HectorGarcia-Molina: [https://www.cs.cornell.edu/andru/cs711/2002fa/reading/sagas.pdf](https://www.cs.cornell.edu/andru/cs711/2002fa/reading/sagas.pdf)

[9] Evans, E. (2003). Domain-Driven Design: Tackling Complexity in the Heart of Software. Addison-Wesley Professional.

[10] Apache Kafka. [https://kafka.apache.org/](https://kafka.apache.org/)

[11] CQRS: [https://martinfowler.com/bliki/CQRS.html](https://martinfowler.com/bliki/CQRS.html)

[12] Comparing Random and Sequential Access in Disk and Memory: [https://deliveryimages.acm.org/10.1145/1570000/1563874/jacobs3.jpg](https://deliveryimages.acm.org/10.1145/1570000/1563874/jacobs3.jpg)

[13] mmap: [https://man7.org/linux/man-pages/man2/mmap.2.html](https://man7.org/linux/man-pages/man2/mmap.2.html)

[14] SQLite: [https://www.sqlite.org/index.html](https://www.sqlite.org/index.html)

[15] RocksDB. [https://rocksdb.org/](https://rocksdb.org/)

[16] Apache Hadoop: [https://hadoop.apache.org/](https://hadoop.apache.org/)

[17] Raft: [https://raft.github.io/](https://raft.github.io/)

[18] Reverse proxy: [https://en.wikipedia.org/wiki/Reverse_proxy](https://en.wikipedia.org/wiki/Reverse_proxy)
