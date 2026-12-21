# Fundamental cloud: compute, storage, network, IAM

Layanan cloud dibangun dari beberapa blok dasar yang sama di hampir semua penyedia: compute untuk menjalankan kode, storage untuk menyimpan data, network untuk menghubungkan dan membatasi akses, dan IAM untuk menentukan siapa boleh melakukan apa. Memahami blok ini penting sebelum memakai layanan yang lebih tinggi, karena kesalahan biaya dan keamanan paling sering berasal dari konfigurasi dasar yang longgar.

## Region, availability zone, dan akuntansi kegagalan

Penyedia cloud membagi infrastruktur ke dalam region geografis, dan setiap region memiliki beberapa availability zone (AZ), yaitu pusat data terpisah dengan daya dan jaringan sendiri. AZ dalam satu region saling terhubung dengan latensi rendah, sementara region terpisah memiliki latensi lebih tinggi.

Pilihan region memengaruhi latensi ke pengguna, kepatuhan data, dan biaya. Untuk ketersediaan tinggi, sebarkan beban ke minimal dua AZ. Jika satu AZ gagal, layanan tetap berjalan dari AZ lain. Namun, ini hanya berfungsi jika aplikasi Anda benar-benar stateless atau datanya direplikasi lintas AZ. Database yang hanya berada di satu AZ akan tetap menjadi titik kegagalan tunggal meskipun web server tersebar di tiga AZ.

## Compute

Ada beberapa bentuk compute yang umum:

- Virtual machine: Anda mengelola sistem operasi dan proses di dalamnya. Fleksibel, tetapi Anda bertanggung jawab atas patching dan keamanan OS.
- Container: unit yang lebih kecil dan dapat dipindahkan antar host. Biasanya dijalankan di atas layanan orkestrasi terkelola atau cluster.
- Function atau serverless: kode dijalankan atas permintaan tanpa server yang perlu dikelola. Cocok untuk beban yang jarang atau event-driven, tetapi perlu memperhatikan batas waktu eksekusi dan cold start.
- Layanan terkelola: penyedia menjalankan komponen seperti database atau message queue, dan Anda hanya mengelola konfigurasi serta data.

Pilihan compute adalah trade-off antara kontrol dan beban operasional. Semakin terkelola layanannya, semakin sedikit yang harus Anda rawat, tetapi semakin sedikit pula kendali atas runtime dan biaya rinciannya. Untuk beban yang stabil dan berat, VM atau container biasanya lebih hemat; untuk beban yang berfluktuasi, autoscaling atau serverless bisa lebih sesuai.

## Object storage

Object storage menyimpan data sebagai objek dalam bucket, diakses lewat API HTTP, bukan filesystem tradisional. Setiap objek memiliki key, isi, dan metadata. Layanan ini cocok untuk file statis, backup, log, dan artifact build, bukan untuk database yang membutuhkan latensi rendah dan operasi tulis acak.

Beberapa hal yang perlu diperhatikan saat memakai object storage:

- Bucket bersifat global atau regional tergantung penyedia, dan nama bucket harus unik.
- Akses publik harus diaktifkan secara eksplisit. Jangan pernah membuka bucket secara publik untuk data internal.
- Enkripsi at-rest sebaiknya diaktifkan.
- Aturan lifecycle dapat memindahkan objek lama ke kelas penyimpanan lebih murah atau menghapusnya setelah jangka waktu tertentu.
- Versioning melindungi dari penghapusan tidak sengaja, tetapi menambah biaya penyimpanan.

Untuk memberi akses ke aplikasi, gunakan URL bertanda tangan (presigned URL) dengan masa berlaku singkat daripada membuka bucket. Dengan begitu, aplikasi bisa memberi akses sementara ke objek tertentu tanpa mengekspos seluruh bucket.

## Jaringan: VPC, subnet, dan security group

Virtual Private Cloud (VPC) adalah jaringan virtual terisolasi tempat sumber daya Anda berada. Di dalamnya Anda membuat subnet, yaitu rentang alamat IP yang ditempatkan di satu AZ. Subnet publik memiliki rute ke internet gateway, sedangkan subnet privat tidak memiliki rute langsung ke internet dan biasanya mengakses layanan luar melalui NAT gateway.

```text
VPC 10.0.0.0/16
  subnet publik   10.0.1.0/24  (AZ-a) -> route ke internet gateway
  subnet publik   10.0.2.0/24  (AZ-b) -> route ke internet gateway
  subnet privat   10.0.11.0/24 (AZ-a) -> route ke NAT gateway
  subnet privat   10.0.12.0/24 (AZ-b) -> route ke NAT gateway
```

Security group berfungsi sebagai firewall virtual yang mengatur traffic masuk dan keluar pada tingkat sumber daya. Aturan security group bersifat allow-only; tidak ada aturan deny eksplisit, dan semua traffic yang tidak diizinkan akan ditolak. Prinsip least privilege di sini berarti membuka hanya port dan sumber yang diperlukan:

```yaml
# Ilustrasi aturan security group untuk aplikasi web
ingress:
  - protocol: tcp
    port: 443
    source: 0.0.0.0/0
  - protocol: tcp
    port: 8080
    source: sg-load-balancer
egress:
  - protocol: tcp
    port: 5432
    destination: sg-database
```

Referensi ke security group lain (`sg-load-balancer`, `sg-database`) lebih aman daripada membuka rentang IP yang luas, karena aturan mengikuti keanggotaan sumber daya. Database sebaiknya berada di subnet privat dan hanya menerima koneksi dari security group aplikasi, bukan dari internet.

## DNS

DNS memetakan nama ke alamat IP atau layanan lain. Untuk aplikasi yang menghadap pengguna, biasanya ada record yang mengarah ke load balancer atau CDN, lalu load balancer meneruskan ke target di subnet. Perhatikan TTL: nilai rendah mempercepat perubahan saat failover, tetapi meningkatkan jumlah query. Untuk domain internal, gunakan zona privat agar nama layanan tidak terekspos ke publik.

Saat men-deploy perubahan DNS, periksa dulu bahwa record lama dan baru menunjuk ke tujuan yang benar. Perubahan record yang salah dapat membuat seluruh layanan tidak dapat dijangkau meskipun server berjalan normal.

## IAM dan least privilege

IAM mengatur identitas (user, role, service account) dan izin yang mereka miliki. Dua prinsip utama:

1. Least privilege: berikan hanya izin yang diperlukan untuk tugas tertentu, pada sumber daya tertentu.
2. Hindari kredensial jangka panjang: gunakan role yang diasumsikan oleh layanan atau pipeline, bukan access key yang disimpan selamanya.

Contoh kebijakan yang terlalu longgar adalah `Action: "*"` pada `Resource: "*"`. Sebaliknya, kebijakan yang lebih sempit menyebutkan aksi dan resource secara eksplisit:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["s3:GetObject", "s3:PutObject"],
      "Resource": "arn:aws:s3:::my-app-uploads/*"
    }
  ]
}
```

Pisahkan identitas untuk setiap komponen dan environment. Aplikasi staging tidak boleh memakai role produksi. Untuk manusia, aktifkan MFA dan gunakan akses sementara lewat role, bukan akun dengan hak penuh. Audit izin secara berkala; izin yang tidak lagi dipakai sebaiknya dicabut.

## Ringkasan praktik

- Sebarkan beban ke beberapa AZ dan pastikan data juga memiliki redundansi.
- Pilih compute sesuai pola beban dan tingkat kontrol yang dibutuhkan.
- Jangan buka bucket object storage ke publik; gunakan URL bertanda tangan.
- Tempatkan database di subnet privat dan batasi security group seketat mungkin.
- Gunakan role dan kebijakan IAM spesifik, serta hindari kredensial jangka panjang.
