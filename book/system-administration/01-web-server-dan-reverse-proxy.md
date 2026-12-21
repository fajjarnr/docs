# Web server dan reverse proxy

Web server menyajikan file statis dan meneruskan request ke aplikasi. Reverse proxy menempatkan diri di depan satu atau beberapa proses aplikasi, sehingga klien tidak berbicara langsung ke aplikasi. Pola ini umum karena TLS, kompresi, pembatasan laju, dan load balancing bisa ditangani di satu tempat. Nginx adalah salah satu pilihan yang banyak dipakai, meski Caddy atau HAProxy juga layak dipertimbangkan.

## Nginx untuk file statis

Blok `server` mendefinisikan bagaimana Nginx menangani request untuk sebuah domain. Untuk situs statis, tentukan `root`, `index`, dan lokasi file. Aktifkan kompresi dan cache untuk aset yang jarang berubah.

```nginx
server {
    listen 80;
    server_name example.com www.example.com;

    root /var/www/example;
    index index.html;

    location /assets/ {
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    location / {
        try_files $uri $uri/ =404;
    }
}
```

File HTML sebaiknya tidak di-cache terlalu lama karena isinya bisa berubah. Aset dengan nama ber-hash di direktori terpisah aman di-cache lebih lama.

## Reverse proxy dan upstream

Untuk aplikasi, Nginx menerima koneksi lalu meneruskannya ke proses lokal atau server lain. Blok `upstream` memungkinkan beberapa backend dan health check pasif. Header `Host`, `X-Forwarded-For`, dan `X-Forwarded-Proto` perlu diteruskan agar aplikasi tahu host asli, alamat klien, dan skema yang dipakai.

```nginx
upstream app_backend {
    server 127.0.0.1:3000;
    server 127.0.0.1:3001 backup;
    keepalive 32;
}

server {
    listen 80;
    server_name app.example.com;

    location / {
        proxy_pass http://app_backend;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Connection "";
    }
}
```

Hati-hati dengan `X-Forwarded-For`: jangan langsung memercayainya jika Nginx bisa dijangkau langsung dari internet. Aplikasi harus membaca header hanya dari proxy yang dikenal. Atur juga timeout koneksi dan pembacaan agar request yang menggantung tidak menahan worker selamanya.

```nginx
proxy_connect_timeout 5s;
proxy_read_timeout 30s;
client_max_body_size 10m;
```

## TLS termination

TLS bisa diakhiri di reverse proxy, lalu traffic ke backend berjalan di jaringan privat. Ini menyederhanakan pengelolaan sertifikat karena hanya satu titik yang perlu diperbarui. Jika backend berada di host lain, pertimbangkan TLS internal atau jaringan yang benar-benar tertutup.

```nginx
server {
    listen 443 ssl http2;
    server_name app.example.com;

    ssl_certificate /etc/letsencrypt/live/app.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/app.example.com/privkey.pem;

    location / {
        proxy_pass http://app_backend;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto https;
    }
}
```

Arahkan juga port 80 ke 443 dengan redirect permanen. Detail penerbitan dan pembaruan sertifikat dibahas di pelajaran TLS dan DNS.

## Menjalankan aplikasi dengan systemd

Proses aplikasi sebaiknya dikelola systemd, bukan dijalankan di dalam sesi SSH atau terminal. Unit service memberi restart otomatis, log terpusat ke journald, dan batasan izin.

```ini
[Unit]
Description=Example application
After=network.target

[Service]
User=app
WorkingDirectory=/srv/app
ExecStart=/usr/bin/node server.js
Restart=on-failure
RestartSec=3
EnvironmentFile=/etc/app/app.env
NoNewPrivileges=true

[Install]
WantedBy=multi-user.target
```

Jika aplikasi mendengarkan di localhost, pastikan `127.0.0.1` bukan `0.0.0.0` kecuali memang perlu diakses dari host lain. Setelah membuat unit, jalankan `systemctl daemon-reload` lalu `systemctl enable --now app`.

## Log dan reload

Nginx menulis access log dan error log. Pastikan format log memuat status, waktu respons, dan identitas request yang bisa dikorelasikan dengan log aplikasi. Untuk produksi, kirim log ke sistem terpusat agar tidak hilang saat server diganti.

Setiap perubahan konfigurasi harus diuji dulu. Reload lebih baik daripada restart karena koneksi yang sedang berjalan tidak langsung terputus.

```bash
sudo nginx -t
sudo systemctl reload nginx
sudo journalctl -u app -n 50 --no-pager
```

Jika `nginx -t` gagal, jangan reload. Perbaiki file lebih dulu, karena konfigurasi yang rusak dapat membuat seluruh situs tidak dapat diakses. Setelah reload, periksa log error dan lakukan request nyata ke endpoint penting untuk memastikan backend masih terjangkau.

## Header dan batas laju

Reverse proxy juga tempat yang tepat untuk menambahkan header keamanan seperti `X-Content-Type-Options`, `X-Frame-Options`, dan `Referrer-Policy`. Untuk endpoint publik yang sensitif, terapkan rate limit di Nginx atau di lapisan aplikasi. Rate limit di proxy berguna untuk menahan banjir request sebelum mencapai aplikasi, tetapi jangan menggantikannya dengan autentikasi dan otorisasi yang benar.

```nginx
limit_req_zone $binary_remote_addr zone=api_limit:10m rate=10r/s;

location /api/ {
    limit_req zone=api_limit burst=20 nodelay;
    proxy_pass http://app_backend;
}
```

Saat menambah header atau aturan, ingat bahwa `add_header` di blok `location` dapat menimpa header dari blok induk. Periksa respons aktual dengan `curl -I` untuk memastikan header yang diharapkan benar-benar terkirim.

## Pemeriksaan setelah perubahan

Setiap perubahan konfigurasi sebaiknya diikuti pemeriksaan singkat: status layanan, log terbaru, dan request ke halaman utama serta endpoint kesehatan. Untuk deployment aplikasi, pastikan proses lama berhenti dengan bersih dan port tidak bentrok. Jika memakai beberapa instance backend, keluarkan satu per satu dari upstream atau matikan sementara dengan `backup` agar pengguna tidak melihat error.
