# Monitoring, log, dan alert

Server yang tidak dipantau hanya ketahuan bermasalah setelah pengguna melapor. Monitoring memberi sinyal lebih awal, log membantu mencari penyebab, dan alert memastikan orang yang tepat tahu kapan harus bertindak. Ketiganya saling melengkapi, tetapi tidak harus mahal atau rumit untuk mulai berguna.

## Health check

Health check memeriksa apakah layanan masih merespons. Bedakan liveness dan readiness. Liveness menjawab apakah proses masih hidup, sedangkan readiness menjawab apakah layanan siap menerima traffic. Endpoint readiness sebaiknya memeriksa dependensi penting seperti koneksi database, tetapi jangan terlalu dalam sampai satu gangguan kecil membuat semua instance dianggap tidak siap.

```bash
curl -fsS http://127.0.0.1:3000/healthz
curl -fsS http://127.0.0.1:3000/readyz
```

Load balancer dapat memakai endpoint readiness untuk mengeluarkan instance yang bermasalah dari rotasi. Untuk pemeriksaan dari luar, gunakan layanan uptime check yang mengakses URL publik dari beberapa lokasi. Ini menangkap masalah DNS, sertifikat, dan jaringan yang tidak terlihat dari dalam server.

## Metrik

Metrik adalah angka yang diukur sepanjang waktu, misalnya penggunaan CPU, memori, disk, jumlah request, dan latensi. Untuk layanan web, metode RED berguna: rate request, error rate, dan duration atau latensi. Untuk sumber daya mesin, metode USE menekankan utilization, saturation, dan errors.

`node_exporter` mengumpulkan metrik sistem, sementara aplikasi mengekspos metrik HTTP di endpoint terpisah. Prometheus atau layanan terkelola mengambil metrik itu secara berkala. Yang penting bukan jumlah metrik, melainkan apakah ada dashboard dan pertanyaan yang bisa dijawab olehnya.

```yaml
# Contoh scrape config Prometheus
scrape_configs:
  - job_name: node
    static_configs:
      - targets: ['web-01:9100', 'web-02:9100']
  - job_name: app
    metrics_path: /metrics
    static_configs:
      - targets: ['app-01:3000']
```

Pantau juga disk dan inode, bukan hanya CPU. Banyak gangguan produksi dimulai dari disk penuh atau log yang memenuhi partisi.

## Rotasi dan pengelolaan log

Log yang tidak dikelola akan memenuhi disk. `logrotate` memutar file log berdasarkan ukuran atau waktu, mengompresi yang lama, dan menghapus sesuai retensi. Untuk layanan yang menulis ke journald, atur batas ukuran di `journald.conf`.

```ini
/var/log/app/*.log {
    daily
    rotate 14
    compress
    delaycompress
    missingok
    notifempty
    create 0640 app app
    postrotate
        systemctl reload app >/dev/null 2>&1 || true
    endscript
}
```

```bash
sudo logrotate -d /etc/logrotate.d/app
sudo journalctl --vacuum-size=500M
```

Gunakan `-d` untuk mencoba konfigurasi tanpa benar-benar memutar file. Setelah yakin, jalankan tanpa `-d` atau tunggu jadwal cron systemd.

## Log terstruktur

Log terstruktur ditulis dalam format yang bisa diproses mesin, biasanya JSON dengan field yang konsisten. Sertakan timestamp, level, nama layanan, request ID, dan konteks yang relevan. Hindari mencatat password, token, atau data pribadi secara utuh.

```json
{"ts":"2026-12-21T03:15:22Z","level":"error","service":"api","request_id":"a91f","status":502,"msg":"upstream timeout"}
```

Dengan request ID yang sama di reverse proxy dan aplikasi, Anda bisa menelusuri satu request lintas layanan. Kirim log ke sistem terpusat bila memungkinkan, agar log tetap ada ketika server bermasalah dan bisa dicari dengan cepat.

## Kualitas alert

Alert yang terlalu banyak akan diabaikan. Buat alert berdasarkan gejala yang dirasakan pengguna, seperti error rate tinggi atau latensi di atas ambang, bukan setiap lonjakan CPU sesaat. Setiap alert harus punya pemilik, tingkat keparahan, dan langkah awal yang jelas. Sertakan tautan ke runbook di dalam pesan alert.

```yaml
# Contoh aturan alerting Prometheus
groups:
  - name: app
    rules:
      - alert: HighErrorRate
        expr: sum(rate(http_requests_total{status=~"5.."}[5m])) / sum(rate(http_requests_total[5m])) > 0.05
        for: 10m
        labels:
          severity: page
        annotations:
          summary: "Error rate di atas 5% selama 10 menit"
          runbook: "https://wiki.example.com/runbooks/high-error-rate"
```

Uji alert secara berkala, misalnya dengan mematikan satu instance uji, untuk memastikan notifikasi benar-benar sampai. Tinjau alert yang tidak pernah berguna dan hapus atau perbaiki ambangnya. Monitoring yang baik membuat tim bisa tidur tenang karena tahu gangguan nyata akan segera terlihat.

## Uptime check dari luar

Pemantauan internal tidak melihat masalah yang terjadi sebelum request masuk ke server, seperti DNS salah, sertifikat kedaluwarsa, atau load balancer yang tidak meneruskan traffic. Layanan uptime check eksternal melakukan request berkala dari beberapa lokasi dan memberi tahu jika status atau isi respons tidak sesuai harapan. Pilih endpoint ringan yang tidak membutuhkan autentikasi, lalu pastikan pemeriksaan itu tidak ikut membebani sistem atau memicu alert palsu saat deploy.

## Retensi data monitoring

Metrik dengan resolusi tinggi tidak perlu disimpan selamanya. Simpan data mentah untuk beberapa minggu, lalu turunkan resolusi untuk data jangka panjang. Log juga perlu kebijakan retensi yang jelas, misalnya 30 hari untuk pencarian aktif dan lebih lama untuk arsip yang diwajibkan. Dengan begitu biaya penyimpanan terkendali dan pencarian tetap cepat.
