# TLS, DNS, dan domain

Sebelum browser bisa membuka situs, ada dua hal yang harus benar: nama domain harus mengarah ke server yang tepat, dan sertifikat harus valid untuk nama tersebut. Kesalahan pada DNS atau TLS sering terlihat seperti situs mati, padahal masalahnya hanya record yang salah atau sertifikat kedaluwarsa.

## Record DNS dasar

DNS menerjemahkan nama menjadi alamat. Record `A` memetakan nama ke alamat IPv4, sedangkan `AAAA` ke alamat IPv6. Jika server punya keduanya, isi keduanya dan pastikan keduanya benar-benar melayani. Record `CNAME` mengarahkan satu nama ke nama lain, misalnya `www` ke `example.com`, dan tidak boleh dipakai di apex domain pada banyak penyedia.

```text
example.com.        A     203.0.113.10
example.com.        AAAA  2001:db8::10
www.example.com.    CNAME example.com.
api.example.com.    A     203.0.113.20
```

Record `MX` untuk email dan `TXT` untuk verifikasi atau SPF tidak boleh tertukar dengan record web. Gunakan `dig` untuk memeriksa jawaban dari resolver, bukan hanya mengandalkan panel penyedia.

```bash
dig +short example.com A
dig +short example.com AAAA
dig +short www.example.com CNAME
dig @1.1.1.1 example.com A
```

## TTL dan propagasi

TTL menentukan berapa lama resolver menyimpan jawaban DNS. Nilai rendah seperti 60 atau 300 detik memudahkan perubahan cepat, tetapi menambah jumlah query. Nilai tinggi seperti 3600 detik mengurangi query tetapi membuat perubahan butuh waktu lebih lama terlihat.

Sebelum memindahkan server, turunkan TTL beberapa jam sebelumnya, tunggu masa TTL lama habis, baru ubah record. Setelah perubahan stabil, TTL bisa dinaikkan lagi. Ingat bahwa beberapa resolver mengabaikan TTL dan menyimpan cache lebih lama, jadi jangan menjanjikan perpindahan instan.

## Dasar handshake TLS

TLS mengenkripsi koneksi dan memastikan klien berbicara dengan server yang benar. Dalam TLS modern, handshake meliputi pertukaran parameter kunci, verifikasi sertifikat terhadap certificate authority yang dipercaya, dan pembentukan kunci sesi. Setelah itu data HTTP dikirim terenkripsi.

Sertifikat berisi nama domain yang dicakup, masa berlaku, dan rantai penerbit. Browser akan menolak sertifikat jika nama tidak cocok, rantai tidak lengkap, atau masa berlakunya lewat. Uji dari luar dengan `openssl` untuk melihat masa berlaku dan rantai yang dikirim server.

```bash
openssl s_client -connect example.com:443 -servername example.com </dev/null 2>/dev/null | openssl x509 -noout -dates -subject -issuer
```

Pastikan server mengirim sertifikat antara yang diperlukan, bukan hanya sertifikat leaf. Banyak masalah TLS di klien lama berasal dari rantai yang tidak lengkap.

## Penerbitan dan pembaruan sertifikat

Let's Encrypt dan CA lain yang mendukung ACME menyediakan sertifikat gratis yang bisa diperbarui otomatis. Certbot adalah salah satu klien ACME. Verifikasi biasanya dilakukan lewat HTTP challenge, sehingga domain harus sudah mengarah ke server dan port 80 dapat dijangkau.

```bash
sudo certbot --nginx -d example.com -d www.example.com
sudo certbot renew --dry-run
sudo systemctl list-timers | grep certbot
```

Jalankan `--dry-run` untuk menguji mekanisme pembaruan tanpa memakai kuota penerbitan. Pastikan timer pembaruan aktif dan pantau tanggal kedaluwarsa sertifikat. Jika server berada di balik load balancer, sertifikat bisa dipasang di load balancer atau di host, tetapi jangan lupa memperbarui di tempat yang benar.

Untuk domain internal, Anda bisa memakai CA internal. Sertifikat itu harus didistribusikan ke trust store klien, dan masa berlakunya tetap perlu dipantau.

## HSTS dan keamanan tambahan

HSTS memberi tahu browser untuk selalu memakai HTTPS ke domain tersebut selama jangka waktu tertentu. Header ini mencegah downgrade ke HTTP setelah browser pernah melihat header tersebut.

```nginx
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
```

Aktifkan HSTS hanya setelah HTTPS di semua subdomain benar-benar berjalan. Jika ada subdomain yang masih HTTP-only, `includeSubDomains` bisa membuatnya tidak bisa diakses. Untuk masa uji, gunakan `max-age` pendek lebih dulu.

Selain HSTS, pastikan redirect HTTP ke HTTPS berjalan di semua jalur, termasuk API dan aset. Periksa juga bahwa cookie sesi memakai atribut `Secure`, `HttpOnly`, dan `SameSite` yang sesuai.

## Sertifikat wildcard dan CAA

Sertifikat wildcard seperti `*.example.com` mencakup banyak subdomain, tetapi tidak mencakup apex `example.com` kecuali dicantumkan terpisah. Wildcard membutuhkan verifikasi DNS challenge, sehingga penyedia DNS harus mendukung pembaruan record TXT otomatis. Untuk domain yang dikelola tim, record CAA dapat membatasi CA mana yang boleh menerbitkan sertifikat. Tambahkan CAA setelah memastikan CA yang dipakai memang diizinkan, karena record yang salah bisa menghambat pembaruan sertifikat berikutnya.

## Checklist

- [ ] Record A dan AAAA mengarah ke server yang benar dan keduanya melayani.
- [ ] TTL diturunkan sebelum perubahan besar dan dinaikkan lagi setelah stabil.
- [ ] Rantai sertifikat lengkap dan nama domain cocok.
- [ ] Pembaruan ACME otomatis aktif dan diuji dengan `--dry-run`.
- [ ] HSTS diaktifkan setelah seluruh subdomain mendukung HTTPS.
