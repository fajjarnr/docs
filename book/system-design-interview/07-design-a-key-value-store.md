# Merancang Key-value Store

Key-value store, juga disebut database key-value, adalah database non-relasional. Setiap identifier unik disimpan sebagai key bersama value yang terkait. Pasangan data ini dikenal sebagai pasangan "key-value".

Dalam pasangan key-value, key harus unik, dan value yang terkait dengan key bisa diakses melalui key tersebut. Key bisa berupa teks biasa atau nilai hasil hash. Demi performa, key yang pendek lebih baik. Seperti apa key itu? Berikut beberapa contoh:

- Key teks biasa: "last_logged_in_at"

- Key hasil hash: 253DDEC4

Value dalam pasangan key-value bisa berupa string, list, objek, dan sebagainya. Value biasanya diperlakukan sebagai objek opaque di key-value store, seperti Amazon Dynamo [1], Memcached [2], Redis [3], dan sebagainya.

Berikut potongan data di key-value store:

| **key** | **value** |
|---|---|
| 145 | john |
| 147 | bob |
| 160 | julia |

Tabel 1

Di bab ini, Anda diminta merancang key-value store yang mendukung operasi berikut:

- put(key, value) // menyisipkan "value" yang terkait dengan "key"

- get(key) // mengambil "value" yang terkait dengan "key"

## Memahami masalah dan menetapkan cakupan desain

Tidak ada desain yang sempurna. Setiap desain mencapai keseimbangan tertentu terhadap tradeoff baca, tulis, dan penggunaan memori. Tradeoff lain yang harus diambil adalah antara konsistensi dan ketersediaan. Di bab ini kita merancang key-value store dengan karakteristik berikut:

- Ukuran pasangan key-value kecil: kurang dari 10 KB.

- Mampu menyimpan data besar.

- Ketersediaan tinggi: sistem merespons cepat, bahkan saat terjadi kegagalan.

- Skalabilitas tinggi: sistem bisa diskalakan untuk mendukung dataset besar.

- Penskalaan otomatis: penambahan/penghapusan server otomatis berdasarkan traffic.

- Konsistensi yang bisa disetel (tunable consistency).

- Latensi rendah.

## Key-value store satu server

Membangun key-value store yang berada di satu server itu mudah. Pendekatan intuitif adalah menyimpan pasangan key-value di hash table, yang menyimpan semuanya di memori. Meskipun akses memori cepat, menyimpan semuanya di memori mungkin tidak mungkin karena keterbatasan ruang. Dua optimasi bisa dilakukan agar lebih banyak data muat di satu server:

- Kompresi data

- Simpan hanya data yang sering dipakai di memori, sisanya di disk

Bahkan dengan optimasi ini, satu server bisa cepat mencapai kapasitasnya. Key-value store terdistribusi dibutuhkan untuk mendukung data besar.

## Key-value store terdistribusi

Key-value store terdistribusi juga disebut distributed hash table, yang mendistribusikan pasangan key-value ke banyak server. Saat merancang sistem terdistribusi, penting memahami teorema CAP (**C**onsistency, **A**vailability, **P**artition Tolerance).

### Teorema CAP

Teorema CAP menyatakan mustahil sebuah sistem terdistribusi secara bersamaan memberikan lebih dari dua dari tiga jaminan ini: consistency, availability, dan partition tolerance. Mari kita tetapkan beberapa definisi.

**Consistency**: consistency berarti semua klien melihat data yang sama pada waktu yang sama, tidak peduli node mana yang mereka hubungi.

**Availability**: availability berarti setiap klien yang meminta data mendapat respons, meskipun sebagian node sedang down.

**Partition Tolerance**: partition menunjukkan terputusnya komunikasi antara dua node. Partition tolerance berarti sistem tetap beroperasi meskipun terjadi network partition.

Teorema CAP menyatakan salah satu dari tiga properti harus dikorbankan untuk mendukung 2 dari 3 properti seperti ditunjukkan Gambar 1.

![Diagram teorema CAP: tiga lingkaran bertumpuk berlabel Consistency, Availability, dan Partition Tolerance; irisan CA, CP, dan AP menunjukkan kombinasi yang mungkin.](/system-design/assets/07/fig-01.svg)

*Gambar 1*

Saat ini, key-value store diklasifikasikan berdasarkan dua karakteristik CAP yang didukung:

**Sistem CP (consistency dan partition tolerance)**: key-value store CP mendukung consistency dan partition tolerance dengan mengorbankan availability.

**Sistem AP (availability dan partition tolerance)**: key-value store AP mendukung availability dan partition tolerance dengan mengorbankan consistency.

**Sistem CA (consistency dan availability)**: key-value store CA mendukung consistency dan availability dengan mengorbankan partition tolerance. Karena kegagalan jaringan tak terhindarkan, sistem terdistribusi harus toleran terhadap network partition. Jadi, sistem CA tidak mungkin ada di aplikasi dunia nyata.

Yang Anda baca di atas sebagian besar adalah bagian definisi. Agar lebih mudah dipahami, mari lihat contoh konkret. Di sistem terdistribusi, data biasanya direplikasi beberapa kali. Anggap data direplikasi pada tiga node replica, *n1*, *n2*, dan *n3* seperti ditunjukkan Gambar 2.

**Situasi ideal**

Di dunia ideal, network partition tidak pernah terjadi. Data yang ditulis ke *n1* otomatis direplikasi ke *n2* dan *n3*. Consistency dan availability sama-sama tercapai.

![Topologi tiga node n1, n2, n3 yang saling terhubung penuh.](/system-design/assets/07/fig-02.svg)

*Gambar 2*

**Sistem terdistribusi dunia nyata**

Di sistem terdistribusi, partition tidak bisa dihindari, dan saat partition terjadi kita harus memilih antara consistency dan availability. Pada Gambar 3, *n3* down dan tidak bisa berkomunikasi dengan *n1* dan *n2*. Jika klien menulis data ke *n1* atau *n2*, data tidak bisa disebarkan ke n3. Jika data ditulis ke *n3* tetapi belum disebarkan ke *n1* dan *n2*, maka *n1* dan *n2* akan memiliki data basi.

![Topologi tiga node dengan node n3 terputus dari n1 dan n2.](/system-design/assets/07/fig-03.svg)

*Gambar 3*

Jika kita memilih consistency di atas availability (sistem CP), kita harus memblokir semua operasi tulis ke *n1* dan *n2* agar tidak terjadi inkonsistensi data di antara ketiga server. Ini membuat sistem tidak tersedia. Sistem bank biasanya menuntut konsistensi yang sangat tinggi. Misalnya, bagi sistem bank, menampilkan info saldo terbaru itu krusial. Jika terjadi inkonsistensi akibat network partition, sistem bank mengembalikan error sebelum inkonsistensi diselesaikan.

Namun, jika kita memilih availability di atas consistency (sistem AP), sistem tetap menerima pembacaan, meskipun mungkin mengembalikan data basi. Untuk penulisan, *n1* dan *n2* tetap menerima penulisan, dan data akan disinkronkan ke *n3* saat network partition pulih.

Memilih jaminan CAP yang tepat sesuai kasus penggunaan Anda adalah langkah penting dalam membangun key-value store terdistribusi. Anda bisa mendiskusikannya dengan pewawancara dan merancang sistem sesuai hasilnya.

### Komponen sistem

Di bagian ini, kita membahas komponen dan teknik inti berikut yang dipakai membangun key-value store:

- Partisi data

- Replikasi data

- Konsistensi

- Resolusi inkonsistensi

- Penanganan kegagalan

- Diagram arsitektur sistem

- Jalur tulis

- Jalur baca

Isi bagian berikut sebagian besar didasarkan pada tiga sistem key-value store populer: Dynamo [4], Cassandra [5], dan BigTable [6].

### Partisi data

Untuk aplikasi besar, menyimpan seluruh dataset di satu server tidak mungkin. Cara paling sederhana adalah memecah data menjadi partisi lebih kecil dan menyimpannya di beberapa server. Ada dua tantangan saat mempartisi data:

- Mendistribusikan data ke banyak server secara merata.

- Meminimalkan perpindahan data saat node ditambah atau dihapus.

Consistent hashing yang dibahas di bab sebelumnya adalah teknik tepat untuk menyelesaikan masalah ini. Mari kita tinjau cara kerja consistent hashing secara garis besar.

- Pertama, server ditempatkan pada hash ring. Pada Gambar 4, delapan server yang diwakili *s0, s1, …, s7* ditempatkan pada hash ring.

- Berikutnya, sebuah key di-hash ke ring yang sama, dan disimpan pada server pertama yang ditemui saat bergerak searah jarum jam. Misalnya, *key0* disimpan di *s1* dengan logika ini.

![Hash ring dengan delapan node s0–s7; key0 berada di dekat s0 dan bergerak searah jarum jam menuju s1.](/system-design/assets/07/fig-04.svg)

*Gambar 4*

Memakai consistent hashing untuk mempartisi data punya kelebihan berikut:

**Penskalaan otomatis:** server bisa ditambah dan dihapus otomatis tergantung beban.

**Heterogenitas:** jumlah virtual node untuk sebuah server sebanding dengan kapasitas server. Misalnya, server berkapasitas lebih tinggi diberi lebih banyak virtual node.

### Replikasi data

Untuk mencapai ketersediaan dan keandalan tinggi, data harus direplikasi secara asinkron ke *N* server, di mana *N* adalah parameter yang bisa dikonfigurasi. *N* server ini dipilih dengan logika berikut: setelah sebuah key dipetakan ke posisi pada hash ring, bergerak searah jarum jam dari posisi itu dan pilih *N* server pertama pada ring untuk menyimpan salinan data. Pada Gambar 5 (*N = 3*), *key0* direplikasi di *s1, s2,* dan *s3*.

![Replikasi N=3: key0 dipetakan di dekat s0, lalu tiga server pertama searah jarum jam (s1, s2, s3) menyimpan salinannya.](/system-design/assets/07/fig-05.svg)

*Gambar 5*

Dengan virtual node, *N* node pertama pada ring mungkin dimiliki oleh kurang dari *N* server fisik. Untuk menghindari masalah ini, kita hanya memilih server unik saat melakukan penelusuran searah jarum jam.

Node di data center yang sama sering gagal bersamaan akibat pemadaman listrik, masalah jaringan, bencana alam, dan sebagainya. Demi keandalan yang lebih baik, replica ditempatkan di data center berbeda, dan data center saling terhubung melalui jaringan berkecepatan tinggi.

### Konsistensi

Karena data direplikasi di beberapa node, data harus disinkronkan antarreplica. Quorum consensus bisa menjamin konsistensi untuk operasi baca maupun tulis. Mari tetapkan beberapa definisi dulu.

***N*** = jumlah replica

***W*** = write quorum berukuran *W*. Agar operasi tulis dianggap berhasil, operasi tulis harus diakui oleh *W* replica.

***R*** = read quorum berukuran *R*. Agar operasi baca dianggap berhasil, operasi baca harus menunggu respons dari setidaknya *R* replica.

Perhatikan contoh berikut pada Gambar 6 dengan *N = 3*.

![Quorum dengan N=3: koordinator menerima put(key1, val1) dari klien, meneruskannya ke s0, s1, s2, lalu mengumpulkan ACK dari masing-masing node.](/system-design/assets/07/fig-06.svg)

*Gambar 6 (ACK = acknowledgement)*

*W = 1* tidak berarti data ditulis di satu server. Misalnya, dengan konfigurasi pada Gambar 6, data direplikasi di *s0*, *s1,* dan *s2*. *W = 1* berarti koordinator harus menerima setidaknya satu acknowledgement sebelum operasi tulis dianggap berhasil. Misalnya, jika kita mendapat acknowledgement dari *s1*, kita tidak perlu lagi menunggu acknowledgement dari *s0* dan *s2*. Koordinator bertindak sebagai proxy antara klien dan node.

Konfigurasi *W, R*, dan *N* adalah tradeoff tipikal antara latensi dan konsistensi. Jika *W = 1* atau *R = 1*, operasi dikembalikan dengan cepat karena koordinator hanya perlu menunggu respons dari salah satu replica. Jika *W* atau *R > 1*, sistem menawarkan konsistensi lebih baik; namun query akan lebih lambat karena koordinator harus menunggu respons dari replica paling lambat.

Jika *W + R > N*, strong consistency dijamin karena pasti ada setidaknya satu node yang tumpang tindih dan memiliki data terbaru untuk memastikan konsistensi.

Bagaimana mengonfigurasi *N, W*, dan *R* agar sesuai kasus penggunaan kita? Berikut beberapa kemungkinan setup:

Jika *R = 1* dan *W = N*, sistem dioptimalkan untuk pembacaan cepat.

Jika *W = 1 dan R = N*, sistem dioptimalkan untuk penulisan cepat.

Jika *W + R > N*, strong consistency dijamin (biasanya *N = 3, W = R = 2*).

Jika *W + R <= N*, strong consistency tidak dijamin.

Tergantung kebutuhan, kita bisa menyetel nilai *W, R, N* untuk mencapai tingkat konsistensi yang diinginkan.

#### Model konsistensi

Model konsistensi adalah faktor penting lain yang dipertimbangkan saat merancang key-value store. Model konsistensi mendefinisikan derajat konsistensi data, dan ada banyak spektrum model konsistensi yang mungkin:

- Strong consistency: setiap operasi baca mengembalikan nilai yang sesuai dengan hasil penulisan data terbaru. Klien tidak pernah melihat data usang.

- Weak consistency: operasi baca berikutnya mungkin tidak melihat nilai terbaru.

- Eventual consistency: ini bentuk khusus weak consistency. Dengan waktu yang cukup, semua pembaruan tersebar, dan semua replica konsisten.

Strong consistency biasanya dicapai dengan memaksa replica untuk tidak menerima baca/tulis baru sampai setiap replica menyetujui penulisan saat ini. Pendekatan ini tidak ideal untuk sistem dengan ketersediaan tinggi karena bisa memblokir operasi baru. Dynamo dan Cassandra mengadopsi eventual consistency, yang menjadi model konsistensi yang kami rekomendasikan untuk key-value store kita. Dari penulisan bersamaan, eventual consistency membiarkan nilai yang tidak konsisten masuk ke sistem dan memaksa klien membaca nilai-nilai itu untuk melakukan rekonsiliasi. Bagian berikutnya menjelaskan cara rekonsiliasi bekerja dengan versioning.
### Resolusi inkonsistensi: versioning

Replikasi memberi ketersediaan tinggi tetapi menyebabkan inkonsistensi antarreplica. Versioning dan vector clock dipakai untuk menyelesaikan masalah inkonsistensi. Versioning berarti memperlakukan setiap modifikasi data sebagai versi data baru yang immutable. Sebelum membahas versioning, mari pakai contoh untuk menjelaskan bagaimana inkonsistensi terjadi:

Seperti ditunjukkan Gambar 7, node replica *n1* dan *n2* sama-sama memiliki value yang sama. Sebut saja value ini *value* asli. *Server 1* dan *server 2* mendapat value yang sama untuk operasi *get("name")*.

![Dua server mengambil get("name") dari n1 dan n2; keduanya mengembalikan name: john.](/system-design/assets/07/fig-07.svg)

*Gambar 7*

Berikutnya, *server 1* mengubah name menjadi "johnSanFrancisco", dan *server 2* mengubah name menjadi "johnNewYork" seperti ditunjukkan Gambar 8. Kedua perubahan dilakukan bersamaan. Sekarang kita punya value yang saling bertentangan, disebut versi *v1* dan *v2*.

![Dua server menulis nilai berbeda secara bersamaan: n1 menyimpan johnSanFrancisco, n2 menyimpan johnNewYork.](/system-design/assets/07/fig-08.svg)

*Gambar 8*

Dalam contoh ini, value asli bisa diabaikan karena modifikasi dilakukan berdasarkan nilai itu. Namun, tidak ada cara jelas untuk menyelesaikan konflik dua versi terakhir. Untuk mengatasi masalah ini, kita butuh sistem versioning yang bisa mendeteksi dan merekonsiliasi konflik. Vector clock adalah teknik umum untuk masalah ini. Mari kita periksa cara kerja vector clock.

Vector clock adalah pasangan *[server, versi]* yang terkait dengan sebuah data item. Ini bisa dipakai untuk memeriksa apakah satu versi mendahului, menggantikan, atau berkonflik dengan versi lain.

Anggap vector clock direpresentasikan oleh *D([S1, v1], [S2, v2], …, [Sn, vn])*, di mana *D* adalah data item, *v1* adalah counter versi, dan *s1* adalah nomor server, dan seterusnya. Jika data item *D* ditulis ke server *Si*, sistem harus melakukan salah satu tugas berikut.

- Menaikkan *vi* jika *[Si, vi]* ada.

- Jika tidak, membuat entri baru *[Si, 1]*.

Logika abstrak di atas dijelaskan dengan contoh konkret seperti ditunjukkan Gambar 9.

![Alur vector clock: D1([Sx,1]) ditulis Sx; D2([Sx,2]) ditulis Sx; bercabang menjadi D3([Sx,2],[Sy,1]) oleh Sy dan D4([Sx,2],[Sz,1]) oleh Sz; konflik direkonsiliasi menjadi D5([Sx,3],[Sy,1],[Sz,1]) oleh Sx.](/system-design/assets/07/fig-09.svg)

*Gambar 9*

1. Klien menulis data item *D1* ke sistem, dan penulisan ditangani server *Sx*, yang kini memiliki vector clock *D1[(Sx, 1)]*.

2. Klien lain membaca *D1* terbaru, memperbaruinya menjadi *D2*, dan menulisnya kembali. *D2* merupakan turunan *D1* sehingga menimpa *D1*. Anggap penulisan ditangani server yang sama, *Sx*, yang kini memiliki vector clock *D2([Sx, 2])*.

3. Klien lain membaca *D2* terbaru, memperbaruinya menjadi *D3*, dan menulisnya kembali. Anggap penulisan ditangani server *Sy*, yang kini memiliki vector clock *D3([Sx, 2], [Sy, 1]))*.

4. Klien lain membaca *D2* terbaru, memperbaruinya menjadi *D4*, dan menulisnya kembali. Anggap penulisan ditangani server *Sz*, yang kini memiliki *D4([Sx, 2], [Sz, 1]))*.

5. Saat klien lain membaca *D3* dan *D4*, ia menemukan konflik yang disebabkan data item *D2* dimodifikasi oleh *Sy* dan *Sz*. Konflik diselesaikan klien, dan data yang diperbarui dikirim ke server. Anggap penulisan ditangani *Sx*, yang kini memiliki *D5([Sx, 3], [Sy, 1], [Sz, 1])*. Cara mendeteksi konflik akan dijelaskan sebentar lagi.

Dengan vector clock, mudah diketahui bahwa versi *X* adalah leluhur (artinya tidak ada konflik) dari versi *Y* jika counter versi setiap partisipan pada vector clock *Y* lebih besar dari atau sama dengan yang ada di versi *X*. Misalnya, vector clock *D([s0, 1], [s1, 1])* adalah leluhur *D([s0, 1], [s1, 2])*. Karena itu tidak ada konflik yang dicatat.

Serupa dengan itu, Anda bisa mengetahui bahwa versi *X* adalah saudara (artinya ada konflik) dari *Y* jika ada partisipan tertentu di vector clock *Y* yang counter-nya lebih kecil dari counter yang bersesuaian di *X*. Misalnya, dua vector clock berikut menunjukkan konflik: *D([s0, 1], [s1, 2])* dan *D([s0, 2], [s1, 1]).*

Meskipun vector clock bisa menyelesaikan konflik, ada dua kelemahan penting. Pertama, vector clock menambah kompleksitas di sisi klien karena klien perlu mengimplementasikan logika resolusi konflik.

Kedua, pasangan *[server: versi]* di vector clock bisa tumbuh cepat. Untuk memperbaikinya, kita menetapkan ambang batas panjang, dan jika melebihi batas, pasangan tertua dihapus. Ini bisa menyebabkan inefisiensi dalam rekonsiliasi karena relasi keturunan tidak bisa ditentukan secara akurat. Namun, berdasarkan paper Dynamo [4], Amazon belum pernah menghadapi masalah ini di produksi; karena itu, ini kemungkinan solusi yang bisa diterima bagi sebagian besar perusahaan.

### Menangani kegagalan

Seperti sistem besar lain pada skala apa pun, kegagalan tidak hanya tak terhindarkan tetapi juga umum. Menangani skenario kegagalan sangat penting. Di bagian ini, kita bahas dulu teknik mendeteksi kegagalan. Lalu kita bahas strategi penyelesaian kegagalan yang umum.

#### Deteksi kegagalan

Di sistem terdistribusi, tidak cukup mempercayai bahwa sebuah server down hanya karena server lain mengatakannya. Biasanya dibutuhkan setidaknya dua sumber informasi independen untuk menandai server down.

Seperti ditunjukkan Gambar 10, multicasting all-to-all adalah solusi langsung. Namun ini tidak efisien saat banyak server berada dalam sistem.

![Graf lengkap empat node S0–S3 yang saling terhubung dengan panah dua arah.](/system-design/assets/07/fig-10.svg)

*Gambar 10*

Solusi lebih baik adalah memakai metode deteksi kegagalan terdesentralisasi seperti gossip protocol. Gossip protocol bekerja sebagai berikut:

- Setiap node memelihara daftar keanggotaan node yang berisi member ID dan heartbeat counter.

- Setiap node secara berkala menaikkan heartbeat counter-nya.

- Setiap node secara berkala mengirim heartbeat ke sekumpulan node acak, yang lalu menyebarkannya ke kumpulan node lain.

- Setelah node menerima heartbeat, daftar keanggotaan diperbarui ke info terbaru.

- Jika heartbeat tidak bertambah lebih dari periode yang telah ditentukan, anggota dianggap offline.

![Gossip protocol: daftar keanggotaan di s0 berisi member ID, heartbeat counter, dan waktu; pada ring, s0 mendeteksi s2 down dan menyebarkan info itu ke node lain.](/system-design/assets/07/fig-11.svg)

*Gambar 11*

Seperti ditunjukkan Gambar 11:

- Node *s0* memelihara daftar keanggotaan node yang ditampilkan di sisi kiri.

- Node *s0* menyadari bahwa heartbeat counter node s2 (member ID = 2) tidak bertambah untuk waktu yang lama.

- Node *s0* mengirim heartbeat yang menyertakan info *s2* ke sekumpulan node acak. Setelah node lain mengonfirmasi bahwa heartbeat counter *s2* tidak diperbarui untuk waktu lama, node *s2* ditandai down, dan informasi ini disebarkan ke node lain.

#### Menangani kegagalan sementara

Setelah kegagalan terdeteksi melalui gossip protocol, sistem perlu menerapkan mekanisme tertentu untuk memastikan ketersediaan. Pada pendekatan quorum yang ketat, operasi baca dan tulis bisa terblokir seperti diilustrasikan pada bagian quorum consensus.

Teknik bernama "sloppy quorum" [4] dipakai untuk meningkatkan ketersediaan. Alih-alih menegakkan persyaratan quorum, sistem memilih *W* server sehat pertama untuk penulisan dan *R* server sehat pertama untuk pembacaan pada hash ring. Server yang offline diabaikan.

Jika sebuah server tidak tersedia karena kegagalan jaringan atau server, server lain akan memproses request untuk sementara. Saat server yang down hidup kembali, perubahan didorong balik untuk mencapai konsistensi data. Proses ini disebut hinted handoff. Karena *s2* tidak tersedia pada Gambar 12, pembacaan dan penulisan ditangani *s3* untuk sementara. Saat *s2* kembali online, *s3* menyerahkan data kembali ke *s2*.

![Hinted handoff: koordinator mengirim put(key1, val1) ke s0 dan s1 (ACK), serta ke s2 yang tidak tersedia; s3 menangani sementara lalu menyerahkan data saat s2 pulih.](/system-design/assets/07/fig-12.svg)

*Gambar 12*

#### Menangani kegagalan permanen

Hinted handoff dipakai untuk menangani kegagalan sementara. Bagaimana jika sebuah replica tidak tersedia secara permanen? Untuk menangani situasi ini, kita menerapkan anti-entropy protocol agar replica tetap sinkron. Anti-entropy melibatkan perbandingan tiap bagian data pada replica dan pembaruan tiap replica ke versi terbaru. Merkle tree dipakai untuk deteksi inkonsistensi dan meminimalkan jumlah data yang ditransfer.

Dikutip dari Wikipedia [7]: "A hash tree or Merkle tree is a tree in which every non-leaf node is labeled with the hash of the labels or values (in case of leaves) of its child nodes. Hash trees allow efficient and secure verification of the contents of large data structures".

Anggap ruang key adalah 1 sampai 12, langkah berikut menunjukkan cara membangun Merkle tree. Kotak yang disorot menunjukkan inkonsistensi.

Langkah 1: Bagi ruang key menjadi bucket (4 pada contoh kita) seperti ditunjukkan Gambar 13. Bucket dipakai sebagai node tingkat akar untuk menjaga kedalaman tree tetap terbatas.

![Langkah 1 Merkle tree: ruang key dibagi menjadi empat bucket (1..., ..., 7..., 10...) pada server 1 dan server 2.](/system-design/assets/07/fig-13.svg)

*Gambar 13*

Langkah 2: Setelah bucket dibuat, hash setiap key dalam bucket memakai metode hashing yang seragam (Gambar 14).

![Langkah 2: setiap key di dalam bucket di-hash, misalnya 1 -> 2343..., 7 -> 9654..., 10 -> 3542..., pada kedua server.](/system-design/assets/07/fig-14.svg)

*Gambar 14*

Langkah 3: Buat satu hash node per bucket (Gambar 15).

![Langkah 3: tiap bucket menghasilkan satu hash node, misalnya 6901, 6773, 8601, 7975, 7812.](/system-design/assets/07/fig-15.svg)

*Gambar 15*

Langkah 4: Bangun tree ke atas hingga akar dengan menghitung hash anak-anaknya (Gambar 16).

![Langkah 4: tree dibangun ke atas; akar server 1 bernilai 5357 dan akar server 2 bernilai 9213.](/system-design/assets/07/fig-16.svg)

*Gambar 16*

Untuk membandingkan dua Merkle tree, mulai dengan membandingkan hash akar. Jika hash akar cocok, kedua server memiliki data yang sama. Jika hash akar berbeda, hash anak kiri dibandingkan, lalu hash anak kanan. Anda bisa menelusuri tree untuk menemukan bucket mana yang tidak sinkron dan hanya menyinkronkan bucket tersebut.

Dengan Merkle tree, jumlah data yang perlu disinkronkan sebanding dengan perbedaan antara dua replica, bukan jumlah data yang mereka simpan. Di sistem dunia nyata, ukuran bucket cukup besar. Misalnya, konfigurasi yang mungkin adalah satu juta bucket per satu miliar key, sehingga tiap bucket hanya berisi 1000 key.

#### Menangani data center outage

Data center outage bisa terjadi akibat pemadaman listrik, gangguan jaringan, bencana alam, dan sebagainya. Untuk membangun sistem yang mampu menangani data center outage, penting mereplikasi data ke beberapa data center. Meskipun satu data center sepenuhnya offline, pengguna tetap bisa mengakses data melalui data center lain.

### Diagram arsitektur sistem

Setelah membahas berbagai pertimbangan teknis dalam merancang key-value store, kita bisa beralih ke diagram arsitektur yang ditunjukkan Gambar 17.

![Arsitektur key-value store: klien mengirim read/write ke koordinator n6; n6 mendistribusikan data ke node n0–n5, n7 pada ring consistent hashing dan menerima respons.](/system-design/assets/07/fig-17.svg)

*Gambar 17*

Fitur utama arsitektur ini adalah sebagai berikut:

- Klien berkomunikasi dengan key-value store melalui API sederhana: *get(key)* dan *put(key, value)*.

- Koordinator adalah node yang bertindak sebagai proxy antara klien dan key-value store.

- Node didistribusikan pada ring memakai consistent hashing.

- Sistem sepenuhnya terdesentralisasi sehingga penambahan dan perpindahan node bisa otomatis.

- Data direplikasi di beberapa node.

- Tidak ada single point of failure karena setiap node punya tanggung jawab yang sama.

Karena desainnya terdesentralisasi, setiap node menjalankan banyak tugas seperti ditunjukkan Gambar 18.

![Satu node terdiri dari Client API, Failure detection, Conflict resolution, Failure repair mechanism, Replication, dan Storage engine.](/system-design/assets/07/fig-18.svg)

*Gambar 18*

### Jalur tulis

Gambar 19 menjelaskan apa yang terjadi setelah request tulis diarahkan ke node tertentu. Catat bahwa desain jalur tulis/baca yang diusulkan terutama didasarkan pada arsitektur Cassandra [8].

![Jalur tulis: klien mengirim write ke server; server menulis ke memory cache (2) dan commit log di disk (1); saat cache penuh, data di-flush (3) ke SSTable di disk.](/system-design/assets/07/fig-19.svg)

*Gambar 19*

1. Request tulis disimpan secara persisten di file commit log.

2. Data disimpan di memory cache.

3. Saat memory cache penuh atau mencapai ambang yang telah ditentukan, data di-flush ke SSTable [9] di disk. Catatan: sorted-string table (SSTable) adalah daftar pasangan <key, value> yang terurut. Pembaca yang ingin mempelajari SSTable lebih lanjut bisa merujuk bahan referensi [9].

### Jalur baca

Setelah request baca diarahkan ke node tertentu, node lebih dulu memeriksa apakah data ada di memory cache. Jika ada, data dikembalikan ke klien seperti ditunjukkan Gambar 20.

![Jalur baca dari memory cache: klien mengirim read request ke server; data ditemukan di memory cache lalu dikembalikan.](/system-design/assets/07/fig-20.svg)

*Gambar 20*

Jika data tidak ada di memori, data diambil dari disk. Kita butuh cara efisien untuk mengetahui SSTable mana yang berisi key. Bloom filter [10] umum dipakai untuk menyelesaikan masalah ini.

Jalur baca saat data tidak ada di memori ditunjukkan Gambar 21.

![Jalur baca dari disk: server mengecek memory cache (1), lalu disk (2); bloom filter (3) menentukan SSTable yang mungkin berisi key, SSTable mengembalikan result data (4), dan hasilnya dikirim ke klien (5).](/system-design/assets/07/fig-21.svg)

*Gambar 21*

1. Sistem lebih dulu memeriksa apakah data ada di memori. Jika tidak, lanjut ke langkah 2.

2. Jika data tidak ada di memori, sistem memeriksa bloom filter.

3. Bloom filter dipakai untuk mengetahui SSTable mana yang mungkin berisi key.

4. SSTable mengembalikan hasil dari dataset.

5. Hasil dataset dikembalikan ke klien.

## Ringkasan

Bab ini membahas banyak konsep dan teknik. Untuk menyegarkan ingatan, tabel berikut merangkum fitur dan teknik yang bersesuaian untuk key-value store terdistribusi.

| **Tujuan/Masalah** | **Teknik** |
|---|---|
| Mampu menyimpan data besar | Gunakan consistent hashing untuk menyebar beban ke server |
| Pembacaan dengan ketersediaan tinggi | Replikasi data, setup multi-data center |
| Penulisan dengan ketersediaan tinggi | Versioning dan resolusi konflik dengan vector clock |
| Partisi dataset | Consistent hashing |
| Skalabilitas inkremental | Consistent hashing |
| Heterogenitas | Consistent hashing |
| Konsistensi yang bisa disetel | Quorum consensus |
| Menangani kegagalan sementara | Sloppy quorum dan hinted handoff |
| Menangani kegagalan permanen | Merkle tree |
| Menangani data center outage | Replikasi lintas data center |

Tabel 2

## Bahan referensi

[1] Amazon DynamoDB: [https://aws.amazon.com/dynamodb/](https://aws.amazon.com/dynamodb/)

[2] memcached: [https://memcached.org/](https://memcached.org/)

[3] Redis: [https://redis.io/](https://redis.io/)

[4] Dynamo: Amazon's Highly Available Key-value Store: [https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf](https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf)

[5] Cassandra: [https://cassandra.apache.org/](https://cassandra.apache.org/)

[6] Bigtable: A Distributed Storage System for Structured Data: [https://static.googleusercontent.com/media/research.google.com/en//archive/bigtable-osdi06.pdf](https://static.googleusercontent.com/media/research.google.com/en//archive/bigtable-osdi06.pdf)

[7] Merkle tree: [https://en.wikipedia.org/wiki/Merkle_tree](https://en.wikipedia.org/wiki/Merkle_tree)

[8] Cassandra architecture: [https://cassandra.apache.org/doc/latest/architecture/](https://cassandra.apache.org/doc/latest/architecture/)

[9] SStable: [https://www.igvita.com/2012/02/06/sstable-and-log-structured-storage-leveldb/](https://www.igvita.com/2012/02/06/sstable-and-log-structured-storage-leveldb/)

[10] Bloom filter: [https://en.wikipedia.org/wiki/Bloom_filter](https://en.wikipedia.org/wiki/Bloom_filter)
