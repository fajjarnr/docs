# Merancang URL Shortener

Di bab ini, kita membahas pertanyaan wawancara desain sistem yang menarik dan klasik: merancang layanan pemendek URL seperti TinyURL.

## Langkah 1 - Pahami masalah dan tetapkan cakupan desain

Pertanyaan wawancara desain sistem sengaja dibuat terbuka. Untuk merancang sistem yang matang, sangat penting mengajukan pertanyaan klarifikasi.

**Kandidat**: Bisa beri contoh cara kerja URL shortener?
**Pewawancara**: Anggap URL `https://www.systeminterview.com/q=chatsystem&c=loggedin&v=v3&l=long` adalah URL asli. Layanan Anda membuat alias dengan panjang lebih pendek: `https://tinyurl.com/y7keocwj`. Jika alias diklik, pengguna dialihkan ke URL asli.

**Kandidat**: Berapa volume traffic-nya?
**Pewawancara**: 100 juta URL dihasilkan per hari.

**Kandidat**: Seberapa pendek URL hasilnya?
**Pewawancara**: Se-pendek mungkin.

**Kandidat**: Karakter apa yang diperbolehkan pada URL pendek?
**Pewawancara**: URL pendek bisa berupa kombinasi angka (0-9) dan huruf (a-z, A-Z).

**Kandidat**: Apakah URL pendek bisa dihapus atau diubah?
**Pewawancara**: Agar sederhana, anggap URL pendek tidak bisa dihapus atau diubah.

Berikut kasus penggunaan dasarnya:

1. Pemendekan URL: diberikan URL panjang => kembalikan URL yang jauh lebih pendek

2. Pengalihan URL: diberikan URL pendek => alihkan ke URL asli

3. Pertimbangan ketersediaan tinggi, skalabilitas, dan toleransi kegagalan

### Estimasi back-of-the-envelope

- Operasi tulis: 100 juta URL dihasilkan per hari.

- Operasi tulis per detik: 100 juta / 24 / 3600 = 1160

- Operasi baca: dengan asumsi rasio baca terhadap tulis 10:1, operasi baca per detik: 1160 * 10 = 11.600

- Dengan asumsi layanan URL shortener berjalan 10 tahun, kita harus mendukung 100 juta * 365 * 10 = 365 miliar record.

- Asumsi panjang URL rata-rata 100.

- Kebutuhan penyimpanan selama 10 tahun: 365 miliar * 100 byte = 36,5 TB

Penting untuk membahas asumsi dan perhitungan bersama pewawancara agar kalian berdua berada di pemahaman yang sama.

## Langkah 2 - Usulkan desain tingkat tinggi dan dapatkan persetujuan

Di bagian ini, kita membahas endpoint API, alur pengalihan URL, dan alur pemendekan URL.

### Endpoint API

Endpoint API memfasilitasi komunikasi antara klien dan server. Kita merancang API bergaya REST. Jika belum familiar dengan RESTful API, Anda bisa merujuk materi eksternal seperti pada bahan referensi [1]. URL shortener pada dasarnya membutuhkan dua endpoint API.

1. **Pemendekan URL.** Untuk membuat URL pendek baru, klien mengirim request POST yang berisi satu parameter: URL panjang asli. API-nya seperti ini:

   ```
POST api/v1/data/shorten

- request parameter: {longUrl: longURLString}
- return: shortURL
```

2. **Pengalihan URL.** Untuk mengalihkan URL pendek ke URL panjang yang sesuai, klien mengirim request GET. API-nya seperti ini:

   ```
GET api/v1/shortUrl

- return: longURL untuk pengalihan HTTP
```

### Pengalihan URL

Gambar 1 menunjukkan apa yang terjadi saat Anda mengetik tinyurl di browser. Setelah server menerima request tinyurl, server mengubah URL pendek menjadi URL panjang dengan redirect 301.

![Detail HTTP GET ke https://tinyurl.com/qtj5opu: status 301 dan response header (alt-svc, cache-control, cf-cache-status, cf-ray, content-type, dll.).](/system-design/assets/09/fig-01.svg)

*Gambar 1*

Komunikasi rinci antara klien dan server ditunjukkan Gambar 2.

![Alur pengalihan: klien membuka https://tinyurl.com/qtj5opu, tinyurl server membalas 301 dengan header location berisi URL Amazon, lalu klien mengikuti redirect ke server Amazon.](/system-design/assets/09/fig-02.webp)

*Gambar 2*

Satu hal yang layak dibahas di sini adalah redirect 301 versus redirect 302.

**301 redirect**. Redirect 301 menunjukkan bahwa URL yang diminta dipindahkan "secara permanen" ke URL panjang. Karena permanen, browser menyimpan respons di cache, dan request berikutnya untuk URL yang sama tidak dikirim ke layanan URL shortener. Request langsung dialihkan ke server URL panjang.

**302 redirect**. Redirect 302 berarti URL dipindahkan "sementara" ke URL panjang, artinya request berikutnya untuk URL yang sama dikirim lebih dulu ke layanan URL shortener. Baru kemudian dialihkan ke server URL panjang.

Masing-masing metode pengalihan punya kelebihan dan kekurangan. Jika prioritasnya mengurangi beban server, 301 redirect masuk akal karena hanya request pertama untuk URL yang sama yang dikirim ke server URL shortener. Namun, jika analitik penting, 302 redirect lebih baik karena lebih mudah melacak click rate dan sumber klik.

Cara paling intuitif mengimplementasikan pengalihan URL adalah memakai hash table. Dengan asumsi hash table menyimpan pasangan *<shortURL, longURL>*, pengalihan URL bisa diimplementasikan sebagai berikut:

- Ambil longURL: longURL = hashTable.get(shortURL)

- Setelah longURL didapat, lakukan pengalihan URL.

### Pemendekan URL

Anggap URL pendek berbentuk seperti ini: `www.tinyurl.com/{hashValue}`. Untuk mendukung kasus penggunaan pemendekan URL, kita harus menemukan fungsi hash *fx* yang memetakan URL panjang ke *hashValue*, seperti ditunjukkan Gambar 3.

![Alur pemendekan: longURL diproses fungsi hash ƒ(x) menghasilkan URL pendek https://tinyurl.com/qtj5opu.](/system-design/assets/09/fig-03.svg)

*Gambar 3*

Fungsi hash harus memenuhi persyaratan berikut:

- Setiap *longURL* harus di-hash menjadi satu *hashValue*.

- Setiap *hashValue* bisa dipetakan kembali ke *longURL*.

Desain rinci fungsi hash dibahas di pendalaman desain.

## Langkah 3 - Pendalaman desain

Sampai sekarang, kita membahas desain tingkat tinggi pemendekan URL dan pengalihan URL. Di bagian ini, kita mendalami data model, fungsi hash, pemendekan URL, dan pengalihan URL.

### Data model

Pada desain tingkat tinggi, semuanya disimpan di hash table. Ini titik awal yang baik; namun, pendekatan ini tidak layak untuk sistem dunia nyata karena resource memori terbatas dan mahal. Opsi lebih baik adalah menyimpan pemetaan *<shortURL, longURL>* di database relasional. Gambar 4 menunjukkan desain tabel database sederhana. Versi sederhana tabel ini berisi 3 kolom: *id*, *shortURL, longURL*.

![Skema tabel url: id (PK), shortURL, longURL.](/system-design/assets/09/fig-04.svg)

*Gambar 4*

### Fungsi hash

Fungsi hash dipakai untuk meng-hash URL panjang menjadi URL pendek, yang juga dikenal sebagai *hashValue*.

#### Panjang hash value

*hashValue* terdiri dari karakter [0-9, a-z, A-Z], berisi 10 + 26 + 26 = 62 karakter yang mungkin. Untuk menentukan panjang *hashValue*, cari *n* terkecil sehingga *62^n ≥ 365 miliar*. Sistem harus mendukung hingga 365 miliar URL berdasarkan estimasi back-of-the-envelope. Tabel 1 menunjukkan panjang *hashValue* dan jumlah maksimum URL yang didukungnya.

| **n** | **Jumlah URL maksimum** |
|---|---|
| 1 | 62^1 = 62 |
| 2 | 62^2 = 3.844 |
| 3 | 62^3 = 238.328 |
| 4 | 62^4 = 14.776.336 |
| 5 | 62^5 = 916.132.832 |
| 6 | 62^6 = 56.800.235.584 |
| **7** | **62^7 = 3.521.614.606.208 = ~3,5 triliun** |
| 8 | 62^8 = 218.340.105.584.896 |

Tabel 1

Saat *n = 7, 62 ^ n = ~3,5 triliun*, 3,5 triliun lebih dari cukup menampung 365 miliar URL, jadi panjang *hashValue* adalah 7.

Kita akan menjelajahi dua jenis fungsi hash untuk URL shortener. Yang pertama "hash + resolusi tabrakan", dan yang kedua "konversi base 62". Mari kita lihat satu per satu.

#### Hash + resolusi tabrakan

Untuk memendekkan URL panjang, kita harus mengimplementasikan fungsi hash yang mengubah URL panjang menjadi string 7 karakter. Solusi lurus ke depan adalah memakai fungsi hash terkenal seperti CRC32, MD5, atau SHA-1. Tabel berikut membandingkan hasil hash setelah menerapkan fungsi hash berbeda pada URL ini: `https://en.wikipedia.org/wiki/Systems_design`

| **Fungsi hash** | **Hash value (Heksadesimal)** |
|---|---|
| CRC32 | 5cb54054 |
| MD5 | 5a62509a84df9ee03fe1230b9df8b84e |
| SHA-1 | 0eeae7916c06853901d9ccbefbfcaf4de57ed85b |

Tabel 2

Seperti ditunjukkan Tabel 2, bahkan hash value terpendek (dari CRC32) terlalu panjang (lebih dari 7 karakter). Bagaimana membuatnya lebih pendek?

Pendekatan pertama adalah mengambil 7 karakter pertama hash value; namun metode ini bisa menyebabkan tabrakan hash. Untuk menyelesaikan tabrakan hash, kita bisa secara rekursif menambahkan string predefined baru sampai tidak lagi ditemukan tabrakan. Proses ini dijelaskan Gambar 5.

![Diagram alur pemendekan dengan deteksi tabrakan: mulai, input longURL, hitung hash, hasil shortURL, cek apakah sudah ada di DB; jika ya, tambahkan string predefined ke longURL lalu hash ulang.](/system-design/assets/09/fig-05.svg)

*Gambar 5*

Metode ini bisa menghilangkan tabrakan; namun, query ke database untuk memeriksa apakah shortURL sudah ada pada setiap request itu mahal. Teknik bernama bloom filter [2] bisa meningkatkan performa. Bloom filter adalah teknik probabilistik hemat ruang untuk menguji apakah sebuah elemen anggota suatu himpunan. Rujuk bahan referensi [2] untuk detailnya.

#### Konversi base 62

Konversi basis adalah pendekatan lain yang umum dipakai URL shortener. Konversi basis membantu mengubah angka yang sama antar sistem representasi bilangan yang berbeda. Konversi base 62 dipakai karena ada 62 karakter yang mungkin untuk *hashValue*. Mari pakai contoh untuk menjelaskan cara konversinya: ubah 11157 (basis 10) ke representasi base 62.

- Sesuai namanya, base 62 adalah cara memakai 62 karakter untuk encoding. Pemetaannya: *0-0, ..., 9-9, 10-a, 11-b, ..., 35-z, 36-A, ..., 61-Z*, di mana 'a' berarti 10, 'Z' berarti 61, dan seterusnya.

- 11157 (basis 10) = 2 x 62² + 55 x 62¹ + 59 x 62⁰ = [2, 55, 59] → [2, T, X] dalam representasi base 62. Gambar 6 menunjukkan proses konversinya.

![Konversi 11157 ke base 62 melalui pembagian berulang: 11157/62 = 179 sisa 59 (X), 179/62 = 2 sisa 55 (T), 2/62 = 0 sisa 2; hasil dibaca terbalik menjadi 2TX.](/system-design/assets/09/fig-06.svg)

*Gambar 6*

- Jadi URL pendeknya adalah

   https://tinyurl.com/

   2TX

#### Perbandingan dua pendekatan

Tabel 3 menunjukkan perbedaan kedua pendekatan.

| **Hash + resolusi tabrakan** | **Konversi base 62** |
|---|---|
| Panjang URL pendek tetap. | Panjang URL pendek tidak tetap. Bertambah sesuai ID. |
| Tidak perlu unique ID generator. | Opsi ini bergantung pada unique ID generator. |
| Tabrakan mungkin terjadi dan harus diselesaikan. | Tabrakan tidak mungkin terjadi karena ID unik. |
| Tidak mungkin menebak URL pendek berikutnya karena tidak bergantung pada ID. | Mudah menebak URL pendek berikutnya jika ID bertambah 1 untuk entri baru. Ini bisa menjadi risiko keamanan. |

Tabel 3

### Pendalaman pemendekan URL

Sebagai salah satu bagian inti sistem, kita ingin alur pemendekan URL sederhana secara logika dan fungsional. Konversi base 62 dipakai dalam desain kita. Diagram berikut (Gambar 7) menunjukkan alurnya.

![Diagram alur: input longURL; cek apakah ada di DB; jika ada kembalikan shortURL; jika tidak, buat ID unik baru, konversi ID ke base 62, simpan ID+shortURL+longURL.](/system-design/assets/09/fig-07.svg)

*Gambar 7*

1. longURL adalah input.

2. Sistem memeriksa apakah longURL ada di database.

3. Jika ada, berarti longURL pernah dikonversi menjadi shortURL. Dalam kasus ini, ambil shortURL dari database dan kembalikan ke klien.

4. Jika tidak, longURL adalah URL baru. ID unik baru (primary key) dihasilkan oleh unique ID generator.

5. Konversi ID ke shortURL dengan konversi base 62.

6. Buat baris database baru berisi ID, shortURL, dan longURL.

Agar alurnya lebih mudah dipahami, mari lihat contoh konkret.

- Anggap longURL input: `https://en.wikipedia.org/wiki/Systems_design`

- Unique ID generator mengembalikan ID: 2009215674938.

- Konversi ID ke shortURL memakai konversi base 62. ID (2009215674938) dikonversi menjadi "zn9edcu".

- Simpan ID, shortURL, dan longURL ke database seperti ditunjukkan Tabel 4.

| id | shortURL | longURL |
|---|---|---|
| 2009215674938 | zn9edcu | `https://en.wikipedia.org/wiki/Systems_design` |

Tabel 4

Distributed unique ID generator layak disebut. Fungsi utamanya adalah menghasilkan ID unik secara global, yang dipakai membuat shortURL. Di lingkungan yang sangat terdistribusi, mengimplementasikan unique ID generator itu menantang. Untungnya, kita sudah membahas beberapa solusi di bab "Design A Unique ID Generator in Distributed Systems". Anda bisa merujuk kembali ke sana untuk menyegarkan ingatan.

### Pendalaman pengalihan URL

Gambar 8 menunjukkan desain rinci pengalihan URL. Karena jumlah baca lebih banyak daripada tulis, pemetaan *<shortURL, longURL>* disimpan di cache untuk meningkatkan performa.

![Arsitektur pengalihan: user (laptop/ponsel) GET https://tinyurl.com/zn9edcu (1) ke load balancer (2), lalu ke web server; web server mengecek cache (3), jika tidak ada ke database (4), lalu mengembalikan URL panjang ke user (5).](/system-design/assets/09/fig-08.webp)

*Gambar 8*

Alur pengalihan URL dirangkum sebagai berikut:

1. Pengguna mengklik tautan URL pendek: `https://tinyurl.com/zn9edcu`

2. Load balancer meneruskan request ke web server.

3. Jika shortURL sudah ada di cache, longURL langsung dikembalikan.

4. Jika shortURL tidak ada di cache, longURL diambil dari database. Jika tidak ada di database, kemungkinan pengguna memasukkan shortURL yang tidak valid.

5. longURL dikembalikan ke pengguna.

## Langkah 4 - Penutup

Di bab ini, kita membahas desain API, data model, fungsi hash, pemendekan URL, dan pengalihan URL.

Jika ada waktu tambahan di akhir wawancara, berikut beberapa poin tambahan yang bisa dibahas.

- Rate limiter: masalah keamanan yang mungkin kita hadapi adalah pengguna jahat mengirim request pemendekan URL dalam jumlah sangat besar. Rate limiter membantu menyaring request berdasarkan alamat IP atau aturan penyaringan lain. Untuk menyegarkan ingatan tentang rate limiting, rujuk bab "Design a rate limiter".

- Penskalaan web server: karena web tier stateless, mudah diskalakan dengan menambah atau menghapus web server.

- Penskalaan database: replikasi database dan sharding adalah teknik yang umum.

- Analitik: data semakin penting untuk keberhasilan bisnis. Mengintegrasikan solusi analitik ke URL shortener bisa membantu menjawab pertanyaan penting seperti berapa orang yang mengklik tautan? Kapan mereka mengkliknya? dan sebagainya.

- Ketersediaan, konsistensi, dan keandalan. Konsep ini adalah inti keberhasilan sistem besar apa pun. Kita membahasnya rinci di bab "Scale From Zero To Millions Of Users"; silakan segarkan ingatan tentang topik ini.

Selamat karena sudah sampai sejauh ini! Tepuk punggung sendiri. Kerja bagus!

## Bahan referensi

[1] A RESTful Tutorial: [https://www.restapitutorial.com/index.html](https://www.restapitutorial.com/index.html)

[2] Bloom filter: [https://en.wikipedia.org/wiki/Bloom_filter](https://en.wikipedia.org/wiki/Bloom_filter)
