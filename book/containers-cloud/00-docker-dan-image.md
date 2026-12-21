# Docker, image, dan lifecycle container

Container menyatukan aplikasi dengan seluruh dependensi runtime-nya ke dalam satu unit yang bisa dijalankan konsisten di laptop, server CI, dan cluster produksi. Untuk memakainya dengan benar, Anda perlu memahami tiga hal yang saling terkait: bagaimana image dibentuk dari layer, bagaimana container hidup dan berhenti, dan bagaimana proses di dalamnya menangani sinyal dari luar.

## Image, layer, dan cache

Image Docker adalah kumpulan layer filesystem yang bersifat read-only dan ditumpuk satu di atas yang lain. Setiap instruksi di `Dockerfile` yang mengubah filesystem, seperti `RUN`, `COPY`, atau `ADD`, menghasilkan satu layer baru. Saat container dijalankan, Docker menambahkan satu layer tulis (writeable layer) di atas tumpukan tersebut. Layer yang sama dapat dipakai bersama oleh banyak image dan banyak container, sehingga image yang menggunakan base image sama tidak perlu menyimpan salinan kedua.

Pemahaman tentang layer ini menjelaskan mengapa urutan instruksi sangat memengaruhi kecepatan build. Docker membangun image baris demi baris dan memakai cache untuk setiap layer yang instruksinya tidak berubah serta input-nya identik. Jika satu layer invalidated, semua layer sesudahnya harus dibangun ulang. Karena itu, salin file dependensi lebih dulu, jalankan instalasi, baru salin kode aplikasi:

```dockerfile
FROM node:22-alpine

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY . .

USER node
CMD ["node", "server.js"]
```

Dengan urutan ini, perubahan kode tidak membatalkan cache instalasi dependensi. Sebaliknya, menyalin seluruh direktori kerja sebelum `npm ci` membuat setiap perubahan satu file memicu instalasi ulang penuh. Perhatikan juga bahwa `COPY . .` tanpa `.dockerignore` akan menyalin `node_modules`, `.git`, dan file rahasia ke dalam image. Buat `.dockerignore` yang mengecualikan minimal:

```text
node_modules
.git
.env
dist
```

## Praktik Dockerfile dan multi-stage build

Dockerfile yang baik memakai base image spesifik, menjalankan satu proses utama, dan tidak memasukkan tool build ke image akhir. Untuk aplikasi yang dikompilasi, seperti Go, Java, atau aplikasi frontend, multi-stage build memisahkan tahap kompilasi dari tahap runtime:

```dockerfile
FROM golang:1.23-alpine AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -o /out/app ./cmd/app

FROM gcr.io/distroless/static-debian12:nonroot
COPY --from=build /out/app /app
USER nonroot:nonroot
ENTRYPOINT ["/app"]
```

Tahap `build` memuat compiler dan source code, tetapi hanya binary hasilnya yang masuk ke image akhir. Hasilnya image jauh lebih kecil, permukaan serangan berkurang, dan tidak ada source code yang ikut terkirim. Image distroless tidak memiliki shell, jadi jangan mengandalkan `docker exec` untuk debugging interaktif di produksi; siapkan mekanisme log dan health check yang memadai.

Menjalankan proses sebagai root di dalam container adalah kebiasaan buruk. Container yang berjalan sebagai root dapat, tergantung konfigurasi runtime, menulis ke filesystem container dan berinteraksi dengan socket Docker atau volume yang di-mount. Buat user non-root di Dockerfile atau gunakan user bawaan image, lalu set `USER` sebelum `CMD`. Hindari juga `latest` sebagai tag di produksi karena tag itu bergeser tanpa jejak; gunakan tag versi atau digest.

## Registry dan distribusi image

Registry adalah tempat menyimpan dan mendistribusikan image, misalnya Docker Hub, GitHub Container Registry, atau registry privat di cloud. Alur kerja standarnya: build image, beri tag yang bermakna, login ke registry, lalu push.

```bash
docker build -t registry.example.com/team/app:1.4.2 .
docker login registry.example.com
docker push registry.example.com/team/app:1.4.2
```

Saat container dijalankan di mesin lain atau di cluster, runtime akan menarik image dari registry. Untuk registry privat, node atau CI perlu kredensial yang sesuai, dan kredensial itu sebaiknya diberikan lewat mekanisme pull secret atau identity workload, bukan ditempel di Dockerfile atau repository.

## Lifecycle container dan sinyal

Satu container menjalankan satu proses utama (PID 1 di dalam namespace container). Perintah `docker run` membuat container dari image lalu menjalankannya:

```bash
docker run -d --name web -p 8080:8080 registry.example.com/team/app:1.4.2
docker ps
docker logs -f web
docker exec -it web sh
```

Perintah `exec` menjalankan proses tambahan di dalam container yang sudah berjalan. Ini berguna untuk inspeksi, tetapi jangan dijadikan bagian dari startup aplikasi. `logs` menampilkan stdout dan stderr proses utama, jadi aplikasi sebaiknya menulis log ke stdout alih-alih ke file di dalam container.

Saat Anda menjalankan `docker stop`, Docker mengirim sinyal `SIGTERM` ke proses utama, menunggu sepuluh detik secara default, lalu mengirim `SIGKILL` jika proses belum berhenti. Karena itu aplikasi harus menangkap `SIGTERM`, berhenti menerima koneksi baru, menyelesaikan request yang sedang berjalan, dan menutup koneksi database. Jika aplikasi dijalankan lewat shell (`CMD npm start` dalam bentuk shell), shell menjadi PID 1 dan bisa saja tidak meneruskan sinyal ke proses anak. Gunakan bentuk exec (`CMD ["node", "server.js"]`) atau `ENTRYPOINT` yang meneruskan sinyal.

## Ringkasan praktik

- Urutkan instruksi Dockerfile agar layer dependensi ter-cache dan perubahan kode tidak memicu instalasi ulang.
- Gunakan multi-stage build untuk memisahkan tool build dari runtime.
- Jalankan sebagai user non-root dan pakai tag image yang eksplisit.
- Tulis log ke stdout dan tangani `SIGTERM` dengan graceful shutdown.
- Jangan pernah menyimpan rahasia di image atau Dockerfile; injeksikan saat runtime.
