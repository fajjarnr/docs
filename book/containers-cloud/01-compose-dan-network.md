# Compose, volume, dan networking

Menjalankan satu container dengan `docker run` cukup untuk mencoba image, tetapi aplikasi nyata biasanya terdiri dari beberapa layanan: web, database, cache, dan mungkin worker. Docker Compose mendefinisikan semua layanan itu dalam satu file YAML sehingga lingkungan lokal bisa dinyalakan dan dimatikan dengan satu perintah. Bab ini membahas cara menyusun Compose yang bersih, mengelola volume, dan memahami jaringan yang menghubungkan layanan.

## Mendefinisikan layanan di Compose

File `compose.yaml` mendeklarasikan layanan, image atau build context, port, volume, dan dependensi. Contoh untuk aplikasi web dengan PostgreSQL dan Redis:

```yaml
services:
  web:
    build: .
    ports:
      - "8080:8080"
    environment:
      DATABASE_URL: postgres://app:app@db:5432/app
      REDIS_URL: redis://cache:6379
    depends_on:
      db:
        condition: service_healthy
    restart: unless-stopped

  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: app
      POSTGRES_DB: app
    volumes:
      - db-data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app -d app"]
      interval: 5s
      timeout: 3s
      retries: 10

  cache:
    image: redis:7-alpine
    volumes:
      - cache-data:/data

volumes:
  db-data:
  cache-data:
```

`depends_on` dengan `condition: service_healthy` menunda start layanan `web` sampai healthcheck database lulus. Tanpa healthcheck, Compose hanya menunggu container dibuat, bukan siap menerima koneksi, sehingga aplikasi bisa gagal saat startup. Perintah dasar untuk menjalankan dan menghentikan stack:

```bash
docker compose up -d --build
docker compose ps
docker compose logs -f web
docker compose exec web sh
docker compose down
```

`docker compose down` menghapus container dan network, tetapi volume tetap ada kecuali Anda menambahkan `-v`. Ingat bahwa `down -v` menghapus data database lokal secara permanen, jadi gunakan hanya jika memang ingin memulai dari keadaan kosong.

## Environment dan rahasia

Nilai environment di Compose bisa ditulis langsung, dibaca dari file `.env` di direktori proyek, atau lewat `env_file`. Untuk nilai non-rahasia seperti nama database dan URL layanan, file `.env` yang di-commit sebagai contoh (misalnya `.env.example`) memudahkan onboarding. Untuk rahasia seperti password dan token API, jangan pernah commit ke repository. Di Compose, Anda bisa memakai file `.env` yang masuk `.gitignore`, atau mekanisme secrets:

```yaml
services:
  web:
    environment:
      DATABASE_URL: postgres://app:app@db:5432/app
    secrets:
      - api_token

secrets:
  api_token:
    file: ./secrets/api_token.txt
```

Secret akan tersedia sebagai file di `/run/secrets/api_token` di dalam container, bukan sebagai environment variable yang bisa terlihat lewat `docker inspect` atau `/proc`. Perlu diingat, secret ini hanya melindungi dari paparan yang tidak sengaja di lokal; untuk produksi, gunakan secret manager dari platform atau cloud.

Hindari juga menaruh kredensial di `docker-compose.override.yml` yang tidak sengaja ikut ter-commit. Kebiasaan yang baik adalah menyediakan `.env.example` dengan placeholder dan memvalidasi variabel wajib saat aplikasi start.

## Volume dan persistensi data

Filesystem container bersifat sementara: ketika container dihapus, data di layer tulis ikut hilang. Untuk data yang harus bertahan, gunakan volume. Ada dua jenis utama:

- Named volume, dikelola Docker dan cocok untuk data database atau cache.
- Bind mount, memetakan direktori host ke container dan cocok untuk pengembangan kode atau file konfigurasi.

```yaml
services:
  web:
    volumes:
      - ./src:/app/src:ro
  db:
    volumes:
      - db-data:/var/lib/postgresql/data
```

Bind mount `./src:/app/src:ro` membuat perubahan kode di host langsung terlihat di container tanpa rebuild, dan flag `ro` mencegah container mengubah file host. Di produksi, bind mount lebih rapuh karena bergantung pada struktur direktori host; named volume atau volume driver yang dikelola platform lebih dapat diprediksi. Backup tetap tanggung jawab Anda: volume tidak otomatis dicadangkan.

## Bridge network dan DNS internal

Secara default, Compose membuat satu bridge network untuk proyek dan menempelkan semua layanan ke jaringan itu. Di dalam jaringan tersebut, Docker menyediakan DNS internal: nama layanan di file Compose dapat langsung dipakai sebagai hostname. Itulah sebabnya `web` bisa menghubungi `db:5432` dan `cache:6379` tanpa mengetahui alamat IP container, yang bisa berubah setiap kali container dibuat ulang.

Port yang dideklarasikan dengan `ports` dipublikasikan ke host. Formatnya `HOST:CONTAINER`, misalnya `"8080:8080"`. Hanya port yang benar-benar perlu diakses dari host yang dipublikasikan. Database dan cache tidak perlu `ports`; jika tidak ada layanan lain di host yang membutuhkannya, cukup biarkan mereka dapat diakses lewat jaringan internal Compose. Jika Anda mempublikasikan port database ke host, semua proses di mesin Anda bisa menjangkaunya.

Untuk isolasi yang lebih ketat, definisikan beberapa network, misalnya `frontend` dan `backend`, lalu hubungkan layanan hanya ke network yang relevan:

```yaml
services:
  web:
    networks: [frontend, backend]
  api:
    networks: [backend]
  db:
    networks: [backend]

networks:
  frontend:
  backend:
```

Dengan topologi ini, `web` bisa menjangkau `api`, tetapi layanan yang hanya berada di `frontend` tidak bisa langsung menghubungi database. Prinsip ini sama dengan segmentasi jaringan di produksi dan membantu Anda mendeteksi dependensi yang tidak seharusnya ada.

## Paritas dengan lingkungan lain

Compose berguna untuk pengembangan lokal dan pengujian integrasi, tetapi jangan berasumsi lingkungannya identik dengan produksi. Perbedaan yang umum: versi image, variabel environment, volume, dan mekanisme jaringan. Untuk mengurangi selisih, pakai image yang sama dengan produksi (bukan build berbeda), definisikan healthcheck yang sama, dan jadikan Compose sebagai cara standar menjalankan tes integrasi. Jika produksi memakai Kubernetes atau layanan terkelola, catat perbedaan yang disengaja dan pastikan konfigurasi aplikasi tidak bergantung pada keanehan lokal.

## Ringkasan praktik

- Gunakan healthcheck dan `depends_on` dengan kondisi sehat untuk urutan startup.
- Simpan rahasia di luar repository; gunakan file `.env` yang di-ignore atau secrets.
- Bedakan named volume untuk data dan bind mount untuk pengembangan.
- Manfaatkan DNS internal dan hanya publikasikan port yang perlu.
- Pisahkan network untuk membatasi akses antar layanan.
