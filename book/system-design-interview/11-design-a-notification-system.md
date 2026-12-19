# Merancang Notification System

Notification system sudah menjadi fitur yang sangat populer di banyak aplikasi dalam beberapa tahun terakhir. Notifikasi memberi tahu pengguna informasi penting seperti breaking news, pembaruan produk, acara, penawaran, dan sebagainya. Ia sudah menjadi bagian tak terpisahkan dari kehidupan sehari-hari. Di bab ini, Anda diminta merancang notification system.

Notifikasi lebih dari sekadar push notification di ponsel. Tiga format notifikasi adalah: mobile push notification, pesan SMS, dan email. Gambar 1 menunjukkan contoh masing-masing notifikasi tersebut.

![Perbandingan tiga jenis notifikasi: push notification di pusat notifikasi ponsel, pesan SMS, dan email.](/system-design/assets/11/fig-01.svg)

*Gambar 1*

## Langkah 1 - Pahami masalah dan tetapkan cakupan desain

Membangun sistem scalable yang mengirim jutaan notifikasi per hari bukan tugas mudah. Dibutuhkan pemahaman mendalam tentang ekosistem notifikasi. Pertanyaan wawancara ini sengaja dibuat terbuka dan ambigu, dan tanggung jawab Anda adalah mengajukan pertanyaan untuk memperjelas kebutuhan.

**Kandidat**: Tipe notifikasi apa yang didukung sistem?
**Pewawancara**: Push notification, pesan SMS, dan email.

**Kandidat**: Apakah ini sistem real-time?
**Pewawancara**: Anggap ini sistem soft real-time. Kita ingin pengguna menerima notifikasi secepat mungkin. Namun, jika sistem sedang beban tinggi, penundaan sedikit bisa diterima.

**Kandidat**: Perangkat apa yang didukung?
**Pewawancara**: Perangkat iOS, Android, dan laptop/desktop.

**Kandidat**: Apa yang memicu notifikasi?
**Pewawancara**: Notifikasi bisa dipicu aplikasi klien. Bisa juga dijadwalkan di sisi server.

**Kandidat**: Apakah pengguna bisa opt-out?
**Pewawancara**: Ya, pengguna yang memilih opt-out tidak lagi menerima notifikasi.

**Kandidat**: Berapa banyak notifikasi yang dikirim per hari?
**Pewawancara**: 10 juta mobile push notification, 1 juta pesan SMS, dan 5 juta email.

## Langkah 2 - Usulkan desain tingkat tinggi dan dapatkan persetujuan

Bagian ini menunjukkan desain tingkat tinggi yang mendukung berbagai tipe notifikasi: push notification iOS, push notification Android, pesan SMS, dan email. Susunannya sebagai berikut:

- Berbagai tipe notifikasi

- Alur pengumpulan info kontak

- Alur pengiriman/penerimaan notifikasi

### Berbagai tipe notifikasi

Kita mulai dengan melihat cara kerja tiap tipe notifikasi secara garis besar.

#### Push notification iOS

![Arsitektur push notification iOS: Provider mengirim notifikasi ke APNs, lalu APNs meneruskannya ke perangkat iOS.](/system-design/assets/11/fig-02.webp)

*Gambar 2*

Kita terutama butuh tiga komponen untuk mengirim push notification iOS:

- Provider. Provider membangun dan mengirim request notifikasi ke Apple Push Notification Service (APNS). Untuk menyusun push notification, provider menyediakan data berikut:

- Device token: identifier unik yang dipakai mengirim push notification.

- Payload: kamus JSON yang berisi payload notifikasi. Berikut contohnya:

```
{
   "aps":{
      "alert":{
         "title":"Game Request",
         "body":"Bob wants to play chess",
         "action-loc-key":"PLAY"
      },
      "badge":5
   }
}
```

- APNS: layanan jarak jauh yang disediakan Apple untuk menyebarkan push notification ke perangkat iOS.

- Perangkat iOS: klien akhir yang menerima push notification.

#### Push notification Android

Android memakai alur notifikasi yang serupa. Alih-alih APNs, Firebase Cloud Messaging (FCM) umum dipakai mengirim push notification ke perangkat Android.

![Arsitektur push notification Android: Provider → Firebase Cloud Messaging (FCM) → perangkat Android.](/system-design/assets/11/fig-03.webp)

*Gambar 3*

#### Pesan SMS

Untuk pesan SMS, layanan SMS pihak ketiga seperti Twilio [1], Nexmo [2], dan banyak lainnya umum dipakai. Sebagian besar adalah layanan komersial.

![Alur SMS: Provider → SMS Service → ponsel penerima.](/system-design/assets/11/fig-04.webp)

*Gambar 4*

#### Email

Meskipun perusahaan bisa menyiapkan server email sendiri, banyak yang memilih layanan email komersial. Sendgrid [3] dan Mailchimp [4] termasuk layanan email paling populer, yang menawarkan delivery rate lebih baik dan analitik data.

![Alur email: Provider → Email Service (kumpulan server) → klien email di laptop.](/system-design/assets/11/fig-05.webp)

*Gambar 5*

Gambar 6 menunjukkan desain setelah semua layanan pihak ketiga disertakan.

![Desain dengan layanan pihak ketiga: notifikasi dirutekan ke APNs (iOS), FCM (Android), SMS Service, atau Email Service sesuai platform penerima.](/system-design/assets/11/fig-06.webp)

*Gambar 6*

### Alur pengumpulan info kontak

Untuk mengirim notifikasi, kita perlu mengumpulkan device token ponsel, nomor telepon, atau alamat email. Seperti ditunjukkan Gambar 7, saat pengguna memasang aplikasi kita atau mendaftar pertama kali, API server mengumpulkan info kontak pengguna dan menyimpannya di database.

![Pengumpulan info kontak: User (laptop/ponsel) saat install aplikasi atau sign up → Load balancer → API servers → database.](/system-design/assets/11/fig-07.webp)

*Gambar 7*

Gambar 8 menunjukkan tabel database sederhana untuk menyimpan info kontak. Alamat email dan nomor telepon disimpan di tabel *user*, sedangkan device token disimpan di tabel *device*. Satu pengguna bisa punya beberapa perangkat, artinya push notification bisa dikirim ke semua perangkat pengguna itu.

![Skema database: tabel user (user_id, email, country_code, phone_number, created_at) satu-ke-banyak ke tabel device (id, device_token, user_id, last_logged_in_at).](/system-design/assets/11/fig-08.svg)

*Gambar 8*

### Alur pengiriman/penerimaan notifikasi

Kita sajikan dulu desain awal; lalu usulkan beberapa optimasi.

Desain tingkat tinggi

Gambar 9 menunjukkan desainnya, dan tiap komponen sistem dijelaskan di bawah.

![Desain awal: Service 1..N → Notification System → layanan pihak ketiga (APNs, FCM, SMS Service, Email Service) → perangkat pengguna (iOS, Android, SMS, Email).](/system-design/assets/11/fig-09.webp)

*Gambar 9*

**Service 1 sampai N**: sebuah service bisa berupa microservice, cron job, atau sistem terdistribusi yang memicu event pengiriman notifikasi. Misalnya, billing service mengirim email untuk mengingatkan pelanggan tentang pembayaran yang jatuh tempo, atau situs belanja memberi tahu pelanggan bahwa paket mereka akan dikirim besok lewat pesan SMS.

**Notification system**: notification system adalah inti dari pengiriman/penerimaan notifikasi. Dimulai dari yang sederhana, hanya satu notification server yang dipakai. Server ini menyediakan API untuk service 1 sampai N dan menyusun payload notifikasi untuk layanan pihak ketiga.

**Layanan pihak ketiga**: layanan pihak ketiga bertanggung jawab mengantarkan notifikasi ke pengguna. Saat berintegrasi dengan layanan pihak ketiga, kita perlu memperhatikan ekstensibilitas. Ekstensibilitas yang baik berarti sistem fleksibel yang mudah memasang atau melepas layanan pihak ketiga. Pertimbangan penting lain adalah layanan pihak ketiga mungkin tidak tersedia di pasar baru atau di masa depan. Misalnya, FCM tidak tersedia di Tiongkok. Karena itu, layanan alternatif seperti Jpush, PushY, dan sebagainya dipakai di sana.

**iOS, Android, SMS, Email**: pengguna menerima notifikasi di perangkatnya.

Ada tiga masalah pada desain ini:

- Single point of failure (SPOF): satu notification server berarti SPOF.

- Sulit diskalakan: notification system menangani semua hal terkait push notification di satu server. Sulit menskalakan database, cache, dan komponen pemrosesan notifikasi yang berbeda secara independen.

- Bottleneck performa: memproses dan mengirim notifikasi bisa memakan banyak resource. Misalnya, menyusun halaman HTML dan menunggu respons dari layanan pihak ketiga bisa memakan waktu. Menangani semuanya di satu sistem bisa membuat sistem kelebihan beban, terutama pada jam sibuk.

Desain tingkat tinggi (yang ditingkatkan)

Setelah mendaftar tantangan pada desain awal, kita memperbaiki desain sebagai berikut:

- Memindahkan database dan cache keluar dari notification server.

- Menambah notification server dan menyiapkan penskalaan horizontal otomatis.

- Memperkenalkan message queue untuk memisahkan komponen sistem.

Gambar 10 menunjukkan desain tingkat tinggi yang telah ditingkatkan.

![Desain yang ditingkatkan: Service 1..N → Notification servers (cek cache/DB) → message queue per tipe (iOS PN, Android PN, SMS, Email) → Workers → layanan pihak ketiga → perangkat.](/system-design/assets/11/fig-10.webp)

*Gambar 10*

Cara terbaik membaca diagram di atas adalah dari kiri ke kanan:

**Service 1 sampai N**: mewakili layanan berbeda yang mengirim notifikasi lewat API yang disediakan notification server.

**Notification servers**: menyediakan fungsionalitas berikut:

- Menyediakan API bagi service untuk mengirim notifikasi. API tersebut hanya bisa diakses secara internal atau oleh klien terverifikasi untuk mencegah spam.

- Melakukan validasi dasar untuk memverifikasi email, nomor telepon, dan sebagainya.

- Melakukan query ke database atau cache untuk mengambil data yang dibutuhkan menyusun notifikasi.

- Menaruh data notifikasi ke message queue untuk diproses paralel.

Berikut contoh API untuk mengirim email:

POST `https://api.example.com/v/sms/send`

Request body

```
{
   "to":[
      {
         "user_id":123456
      }
   ],
   "from":{
      "email":"from_address@example.com"
   },
   "subject":"Hello World!",
   "content":[
      {
         "type":"text/plain",
         "value":"Hello, World!"
      }
   ]
}
```

**Cache**: info pengguna, info perangkat, dan template notifikasi di-cache.

**DB**: menyimpan data tentang pengguna, notifikasi, pengaturan, dan sebagainya.

**Message queue**: menghilangkan dependensi antarkomponen. Message queue berfungsi sebagai buffer saat volume notifikasi yang dikirim tinggi. Tiap tipe notifikasi ditugaskan ke message queue tersendiri sehingga gangguan pada satu layanan pihak ketiga tidak memengaruhi tipe notifikasi lain.

**Worker**: daftar server yang mengambil event notifikasi dari message queue dan mengirimnya ke layanan pihak ketiga yang sesuai.

**Layanan pihak ketiga**: sudah dijelaskan pada desain awal.

**iOS, Android, SMS, Email**: sudah dijelaskan pada desain awal.

Berikutnya, mari periksa bagaimana setiap komponen bekerja bersama mengirim notifikasi:

1. Sebuah service memanggil API yang disediakan notification server untuk mengirim notifikasi.

2. Notification server mengambil metadata seperti info pengguna, device token, dan pengaturan notifikasi dari cache atau database.

3. Event notifikasi dikirim ke queue yang sesuai untuk diproses. Misalnya, event push notification iOS dikirim ke queue iOS PN.

4. Worker mengambil event notifikasi dari message queue.

5. Worker mengirim notifikasi ke layanan pihak ketiga.

6. Layanan pihak ketiga mengirim notifikasi ke perangkat pengguna.
## Langkah 3 - Pendalaman desain

Pada desain tingkat tinggi, kita membahas berbagai tipe notifikasi, alur pengumpulan info kontak, dan alur pengiriman/penerimaan notifikasi. Di pendalaman desain kita akan menjelajahi:

- Keandalan.

- Komponen dan pertimbangan tambahan: template notifikasi, pengaturan notifikasi, rate limiting, mekanisme retry, keamanan push notification, monitoring notifikasi dalam queue, dan event tracking.

- Desain terbaru.

### Keandalan

Kita harus menjawab beberapa pertanyaan keandalan penting saat merancang notification system di lingkungan terdistribusi.

Bagaimana mencegah kehilangan data?

Salah satu kebutuhan terpenting notification system adalah tidak boleh kehilangan data. Notifikasi biasanya boleh ditunda atau diurutkan ulang, tetapi tidak boleh hilang. Untuk memenuhinya, notification system menyimpan data notifikasi secara persisten di database dan menerapkan mekanisme retry. Database log notifikasi disertakan untuk persistensi data, seperti ditunjukkan Gambar 11.

![Push notification iOS dengan persistensi: iOS PN → worker → APNs, dan worker menulis ke notification log di database.](/system-design/assets/11/fig-11.svg)

*Gambar 11*

Apakah penerima akan menerima notifikasi tepat satu kali?

Jawaban singkatnya tidak. Meskipun notifikasi sebagian besar waktu terkirim tepat sekali, sifat terdistribusi bisa menghasilkan notifikasi duplikat. Untuk mengurangi duplikasi, kita memperkenalkan mekanisme dedupe dan menangani setiap kasus kegagalan dengan hati-hati. Berikut logika dedupe sederhana:

Saat event notifikasi pertama kali datang, kita periksa apakah event itu pernah terlihat sebelumnya dengan memeriksa event ID. Jika pernah, event dibuang. Jika belum, notifikasi dikirim. Pembaca yang tertarik ingin memahami mengapa delivery exactly-once tidak mungkin bisa merujuk bahan referensi [5].

### Komponen dan pertimbangan tambahan

Kita sudah membahas cara mengumpulkan info kontak pengguna, mengirim, dan menerima notifikasi. Notification system jauh lebih dari itu. Di sini kita bahas komponen tambahan termasuk penggunaan ulang template, pengaturan notifikasi, event tracking, monitoring sistem, rate limiting, dan sebagainya.

#### Template notifikasi

Notification system berskala besar mengirim jutaan notifikasi per hari, dan banyak di antaranya mengikuti format serupa. Template notifikasi diperkenalkan untuk menghindari penyusunan setiap notifikasi dari awal. Template notifikasi adalah notifikasi terformat yang dipakai membuat notifikasi unik dengan menyesuaikan parameter, styling, tracking link, dan sebagainya. Berikut contoh template push notification.

```
BODY:
You dreamed of it. We dared it. [ITEM NAME] is back — only until [DATE].

CTA:
Order Now. Or, Save My [ITEM NAME]
```

Keuntungan memakai template notifikasi termasuk format yang konsisten, margin error yang lebih kecil, dan hemat waktu.

#### Pengaturan notifikasi

Pengguna umumnya menerima terlalu banyak notifikasi setiap hari dan mudah merasa kewalahan. Karena itu, banyak situs dan aplikasi memberi pengguna kendali detail atas pengaturan notifikasi. Informasi ini disimpan di tabel pengaturan notifikasi dengan field berikut:

user_id bigInt

channel varchar # push notification, email atau SMS

opt_in boolean # opt-in untuk menerima notifikasi

Sebelum notifikasi dikirim ke pengguna, kita periksa dulu apakah pengguna sudah opt-in menerima tipe notifikasi tersebut.

#### Rate limiting

Untuk menghindari pengguna dibanjiri terlalu banyak notifikasi, kita bisa membatasi jumlah notifikasi yang diterima pengguna. Ini penting karena penerima bisa mematikan notifikasi sepenuhnya jika kita terlalu sering mengirim.

#### Mekanisme retry

Saat layanan pihak ketiga gagal mengirim notifikasi, notifikasi ditambahkan ke message queue untuk dicoba ulang. Jika masalah berlanjut, alert dikirim ke developer.

#### Keamanan push notification

Untuk aplikasi iOS atau Android, appKey dan appSecret dipakai mengamankan API push notification [6]. Hanya klien terautentikasi atau terverifikasi yang diizinkan mengirim push notification lewat API kita. Pengguna yang tertarik bisa merujuk bahan referensi [6].

#### Monitoring notifikasi dalam queue

Metrik kunci yang perlu dipantau adalah total notifikasi dalam queue. Jika jumlahnya besar, event notifikasi tidak diproses worker dengan cukup cepat. Untuk menghindari penundaan pengiriman notifikasi, worker perlu ditambah. Gambar 12 (kredit [7]) menunjukkan contoh pesan dalam queue yang menunggu diproses.

![Grafik garis jumlah pesan dalam queue sepanjang waktu, dengan lonjakan di tengah periode.](/system-design/assets/11/fig-12.svg)

*Gambar 12*

#### Event tracking

Metrik notifikasi seperti open rate, click rate, dan engagement penting untuk memahami perilaku pelanggan. Layanan analitik mengimplementasikan event tracking. Integrasi antara notification system dan layanan analitik biasanya diperlukan. Gambar 13 menunjukkan contoh event yang mungkin dilacak untuk tujuan analitik.

![Diagram state siklus notifikasi: start → pending → sent → deliver → click/unsubscribe, dengan transisi ke error dari pending atau sent.](/system-design/assets/11/fig-13.svg)

*Gambar 13*

### Desain terbaru

Menyatukan semuanya, Gambar 14 menunjukkan desain notification system terbaru.

![Desain terbaru: Service N → Notification servers (autentikasi, rate limiting) → iOS PN → Worker → APNs → iOS; worker memakai template, menulis notification log, dan berintegrasi dengan analytics service (send pending, click tracking, retry on error); tersedia cache dan DB pengaturan perangkat.](/system-design/assets/11/fig-14.webp)

*Gambar 14*

Pada desain ini, banyak komponen baru ditambahkan dibandingkan desain sebelumnya.

- Notification server dilengkapi dua fitur kritis tambahan: autentikasi dan rate limiting.

- Kita juga menambahkan mekanisme retry untuk menangani kegagalan notifikasi. Jika sistem gagal mengirim notifikasi, notifikasi dimasukkan kembali ke message queue dan worker mencoba ulang sejumlah kali yang telah ditentukan.

- Selanjutnya, template notifikasi menyediakan proses pembuatan notifikasi yang konsisten dan efisien.

- Terakhir, sistem monitoring dan tracking ditambahkan untuk pemeriksaan kesehatan sistem dan perbaikan di masa depan.

## Langkah 4 - Penutup

Notifikasi tak tergantikan karena membuat kita selalu mendapat informasi penting. Bisa berupa push notification tentang film favorit di Netflix, email tentang diskon produk baru, atau pesan konfirmasi pembayaran belanja online.

Di bab ini, kita menjelaskan desain notification system yang scalable yang mendukung beberapa format notifikasi: push notification, pesan SMS, dan email. Kita mengadopsi message queue untuk memisahkan komponen sistem.

Selain desain tingkat tinggi, kita mendalami beberapa komponen dan optimasi.

- Keandalan: kita mengusulkan mekanisme retry yang tangguh untuk meminimalkan tingkat kegagalan.

- Keamanan: pasangan AppKey/appSecret dipakai memastikan hanya klien terverifikasi yang bisa mengirim notifikasi.

- Tracking dan monitoring: diimplementasikan di setiap tahap alur notifikasi untuk menangkap statistik penting.

- Menghormati pengaturan pengguna: pengguna bisa opt-out menerima notifikasi. Sistem kita memeriksa pengaturan pengguna lebih dulu sebelum mengirim notifikasi.

- Rate limiting: pengguna akan menghargai pembatasan frekuensi jumlah notifikasi yang mereka terima.

Selamat karena sudah sampai sejauh ini! Tepuk punggung sendiri. Kerja bagus!

## Bahan referensi

[1] Twilio SMS: [https://www.twilio.com/sms](https://www.twilio.com/sms)

[2] Nexmo SMS: [https://www.nexmo.com/products/sms](https://www.nexmo.com/products/sms)

[3] Sendgrid: [https://sendgrid.com/](https://sendgrid.com/)

[4] Mailchimp: [https://mailchimp.com/](https://mailchimp.com/)

[5] You Cannot Have Exactly-Once Delivery: [https://bravenewgeek.com/you-cannot-have-exactly-once-delivery/](https://bravenewgeek.com/you-cannot-have-exactly-once-delivery/)

[6] Security in Push Notifications: [https://cloud.ibm.com/docs/event-notifications?topic=event-notifications-en-push-apns](https://cloud.ibm.com/docs/event-notifications?topic=event-notifications-en-push-apns)

[7] Key metrics for RabbitMQ monitoring: [https://www.datadoghq.com/blog/rabbitmq-monitoring/](https://www.datadoghq.com/blog/rabbitmq-monitoring/)
