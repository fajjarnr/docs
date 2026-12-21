# Observability: metrics, logs, dan traces

Monitoring menjawab pertanyaan yang sudah Anda siapkan sebelumnya. Observability menjawab pertanyaan baru yang belum Anda duga saat insiden terjadi. Perbedaan ini praktis: sistem yang hanya memantau daftar alert tetap akan buta ketika muncul kegagalan dengan pola baru. Tiga pilar datanya adalah metrics, logs, dan traces, yang kini sering disatukan lewat konsep OpenTelemetry.

## Metrics

Metrics adalah angka waktu yang diagregasi, misalnya jumlah request per detik, tingkat error, atau pemakaian memori. Karena agregasi, metrics murah disimpan dan cepat di-query, tetapi kehilangan detail per request. Metrics cocok untuk tren, alert, dan dashboard.

Dua kerangka populer untuk memilih metrics:

- RED untuk layanan yang menerima request: Rate (jumlah request per detik), Errors (jumlah atau proporsi error), Duration (distribusi latency).
- USE untuk resource seperti CPU, disk, jaringan, atau queue: Utilization (persentase terpakai), Saturation (antrean atau backlog), Errors (kejadian gagal).

Contoh query Prometheus untuk RED:

```
sum(rate(http_requests_total{job="checkout"}[5m]))
sum(rate(http_requests_total{job="checkout",status=~"5.."}[5m]))
histogram_quantile(0.95, sum(rate(http_request_duration_seconds_bucket{job="checkout"}[5m])) by (le))
```

Untuk USE pada disk:

```
node_filesystem_avail_bytes / node_filesystem_size_bytes
node_disk_io_time_seconds_total
```

Perhatikan penggunaan histogram untuk latency. Rata-rata latency hampir tidak berguna untuk mendeteksi masalah ekor; percentile dari histogram lebih informatif.

## Logs terstruktur

Log mencatat kejadian individual. Log teks bebas sulit dicari dan dikorelasikan saat insiden. Log terstruktur menyimpan field kunci dalam format mesin, misalnya JSON, sehingga bisa difilter berdasarkan trace ID, user ID, atau status.

Contoh log terstruktur dalam aplikasi:

```json
{
  "timestamp": "2026-12-21T10:15:30.123Z",
  "level": "error",
  "service": "checkout",
  "trace_id": "4bf92f3577b34da6a3ce929d0e0e4736",
  "message": "payment_gateway_timeout",
  "order_id": "ord-8821",
  "duration_ms": 3020
}
```

Praktik yang membantu:

- Gunakan level secara konsisten: debug, info, warn, error.
- Jangan mencatat data sensitif seperti nomor kartu, token, atau kata sandi.
- Sertakan trace ID jika tracing aktif agar log bisa dihubungkan ke trace.
- Tetapkan kebijakan retensi. Log debug bervolume besar cukup disimpan beberapa hari, sedangkan log audit bisa disimpan lebih lama.
- Hindari log di jalur panas dengan volume berlebihan; setiap baris punya biaya penyimpanan dan pemrosesan.

## Traces dan spans

Trace mencatat satu operasi yang melewati banyak layanan. Setiap langkah disebut span, punya parent, waktu mulai, durasi, dan atribut. Dengan trace, Anda bisa melihat bahwa request checkout menghabiskan 2,8 detik di payment gateway dan hanya 100 ms di layanan internal.

Trace sangat membantu untuk sistem terdistribusi karena menunjukkan di mana waktu dihabiskan dan di mana error pertama muncul. Konsep penting:

- Trace ID yang sama diteruskan antar layanan lewat header, misalnya `traceparent`.
- Span anak mencatat operasi spesifik seperti query database atau panggilan HTTP.
- Sampling dipakai untuk mengendalikan volume. Sampling berbasis head memutuskan di awal request, sedangkan sampling berbasis tail memutuskan setelah trace selesai dan bisa memprioritaskan trace yang error atau lambat.

## OpenTelemetry

OpenTelemetry (OTel) adalah standar dan kumpulan SDK untuk menghasilkan telemetry metrics, logs, dan traces dengan format yang konsisten. Arsitektur dasarnya:

- Instrumentasi di aplikasi menghasilkan data.
- SDK mengirim data ke endpoint collector.
- Collector menerima, memproses, menyaring, dan meneruskan data ke backend seperti Prometheus, jaeger, atau layanan vendor.

Contoh konfigurasi collector sederhana:

```yaml
receivers:
  otlp:
    protocols:
      grpc:
      http:
processors:
  batch:
exporters:
  prometheus:
    endpoint: "0.0.0.0:8889"
service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [batch]
      exporters: [otlphttp]
```

Nilai utama OTel adalah mengurangi ketergantungan pada satu vendor dan menyatukan konteks antar jenis data. Namun, instrumentation tetap perlu ditata agar tidak boros.

## Kardinalitas dan biaya

Kardinalitas adalah jumlah kombinasi nilai label yang berbeda pada satu metrics. Label seperti `status_code` atau `method` punya kardinalitas rendah. Label seperti `user_id`, `request_id`, atau path dengan parameter dinamis punya kardinalitas sangat tinggi dan bisa membuat penyimpanan metrics meledak.

Aturan praktis:

- Jangan menaruh ID unik atau nilai bebas di label metrics.
- Gunakan label dengan himpunan nilai terbatas.
- Simpan detail per request di log atau trace, bukan metrics.
- Pantau jumlah seri waktu yang dihasilkan oleh aplikasi.

Untuk trace, biaya datang dari volume span. Atur sampling, batasi atribut besar seperti payload mentah, dan pertimbangkan retensi berbeda untuk trace error.

## Alert yang bisa ditindaklanjuti

Telemetry tanpa alert yang baik hanya menjadi arsip. Alert harus bisa ditindaklanjuti: setiap alert menjawab "apa yang rusak, seberapa parah, dan apa yang harus dilakukan". Utamakan alert berbasis gejala pengguna, misalnya SLO burn rate atau peningkatan error rate, bukan gejala infrastruktur seperti CPU tinggi yang sering tidak berdampak.

Saat membuat alert, tanyakan:

- Apakah alert ini menandakan pengguna sedang terganggu?
- Apakah ada runbook atau langkah awal yang jelas?
- Apakah alert akan berulang tanpa tindakan? Jika ya, itu kandidat untuk dihapus atau diubah menjadi dashboard.

Alert yang terlalu banyak membuat tim lelah dan mengabaikan sinyal penting. Lebih baik sedikit alert yang tepercaya daripada banyak alert yang berisik.

## Ringkasan

1. Pakai RED untuk layanan dan USE untuk resource.
2. Tulis log terstruktur dengan trace ID dan tanpa data sensitif.
3. Aktifkan tracing untuk alur lintas layanan dan kelola sampling.
4. Standarkan instrumentasi dengan OpenTelemetry bila memungkinkan.
5. Jaga kardinalitas metrics dan biaya telemetry.
6. Hubungkan alert dengan gejala pengguna dan langkah tindak lanjut yang jelas.
