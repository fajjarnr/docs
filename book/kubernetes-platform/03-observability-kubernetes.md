# Observability di Kubernetes

Kubernetes membuat jumlah komponen dan titik kegagalan bertambah cepat. Observability adalah kemampuan menjawab pertanyaan tentang sistem tanpa menebak, menggunakan tiga jenis sinyal: metrics, logs, dan traces. Di atas ketiganya ada dashboard dan alert yang menghubungkan sinyal dengan keputusan operasional.

## Metrics, logs, dan traces

Metrics adalah angka teragregasi dari waktu ke waktu, cocok untuk tren, laju, dan alert. Prometheus umumnya menarik (scrape) endpoint metrics secara periodik. Di Kubernetes, kubelet menyediakan metrics container, `kube-state-metrics` mengekspos state objek seperti Deployment dan Pod, serta exporter seperti `node-exporter` melengkapi metrics node. Label yang memiliki nilai tak terbatas, seperti ID pengguna atau path mentah, dapat meledakkan jumlah time series dan memori. Batasi label pada dimensi yang terkontrol.

Logs adalah catatan peristiwa. Aplikasi sebaiknya menulis ke stdout dan stderr dalam format terstruktur, misalnya JSON berisi level, timestamp, dan request ID. Kubelet menyimpan log container di node; agar log bertahan dan dapat dicari, kumpulkan dengan agen seperti Fluent Bit atau Alloy ke backend log terpusat. Log container yang di-restart dapat hilang, jadi jangan mengandalkan `kubectl logs` sebagai satu-satunya arsip.

Traces mengikuti satu permintaan melintasi layanan. Span membentuk pohon dengan konteks yang diteruskan antar layanan, umumnya lewat header W3C `traceparent`. Propagasi konteks harus diaktifkan di semua hop; satu library yang tidak meneruskan header membuat trace terputus. Sampling diperlukan karena tidak semua permintaan perlu direkam, tetapi pertahankan sampel untuk error dan permintaan lambat.

OpenTelemetry menyatukan instrumentasi ketiganya. SDK di aplikasi menghasilkan metrics, logs, dan traces; Collector menerima, memproses, dan mengekspor ke backend pilihan. Collector dapat berjalan sebagai DaemonSet untuk mengambil log node dan metrics lokal, atau Deployment untuk pemrosesan terpusat. Atribut resource seperti `k8s.namespace.name`, `k8s.pod.name`, dan nama Deployment mengaitkan sinyal dengan beban kerja, jadi pastikan atribut itu terisi.

## Dashboard dan alert

Dashboard berguna untuk eksplorasi dan triage, bukan untuk menggantikan alert. Mulailah dari empat sinyal emas: latency, traffic, error, dan saturation. Satu dashboard per layanan yang menampilkan request rate, tingkat error, latensi persentil tinggi, pemakaian CPU dan memori relatif terhadap limit, serta status restart sudah cukup membantu penelusuran awal.

Alert sebaiknya berbasis gejala yang dirasakan pengguna, misalnya laju error atau latensi SLO yang memburuk, bukan setiap penyebab internal. Setiap alert yang membangunkan orang harus memiliki runbook dan pemilik. Alert yang sering salah perlu diperbaiki atau dihapus; kebisingan membuat tim mengabaikan sinyal penting.

```yaml
groups:
  - name: web.rules
    rules:
      - alert: HighErrorRate
        expr: >
          sum(rate(http_requests_total{status=~"5.."}[5m]))
          / sum(rate(http_requests_total[5m])) > 0.05
        for: 10m
        labels:
          severity: page
        annotations:
          summary: "Laju error 5xx tinggi pada layanan web"
```

Probe dan alert memiliki peran berbeda. `livenessProbe` adalah remediasi lokal otomatis oleh kubelet untuk container yang macet, sedangkan alert memberitahu manusia bahwa ada masalah yang tidak selesai direkonsiliasi. Readiness memutuskan apakah Pod boleh menerima trafik dan tidak boleh dijadikan sinyal untuk halaman. Liveness yang memeriksa dependensi eksternal dapat membuat seluruh replika restart serentak saat database bermasalah, jadi buat liveness sesederhana mungkin.

## Men-debug Pod

Mendiagnosis masalah Pod dimulai dari status, bukan dari tebakan. `kubectl get pods -o wide` menunjukkan status dan node. `kubectl describe pod` menampilkan ringkasan container, kondisi, dan Events terakhir. Events biasanya langsung menunjuk penyebab: `FailedScheduling` karena resource tidak cukup, `ImagePullBackOff` karena image atau autentikasi registry, `CrashLoopBackOff` karena aplikasi keluar berulang, dan `OOMKilled` karena memori.

```bash
kubectl get pods -n apps -o wide
kubectl describe pod web-7d9c85b6f9-abcde -n apps
kubectl logs -n apps deploy/web --tail=100
kubectl logs -n apps deploy/web --previous --tail=100
kubectl get events -n apps --sort-by=.lastTimestamp | tail -20
kubectl top pod -n apps
```

`--previous` membaca log container yang sudah di-restart; tanpa itu Anda hanya melihat proses terbaru. Jika container berjalan tetapi perilakunya aneh, gunakan `kubectl exec` atau sisipkan container debug sementara dengan `kubectl debug`. Periksa juga exit code dan alasan terminasi di `describe`. Pod yang `Running` tetapi tidak menerima trafik biasanya gagal readiness, bukan mati; periksa endpoint Service dan hasil probe.

## Ringkasan

Metrics cocok untuk tren dan alert, logs untuk detail peristiwa, dan traces untuk aliran lintas layanan; OpenTelemetry membantu menyeragamkan ketiganya. Dashboard memandu investigasi, alert berbasis gejala memicu manusia, dan probe menangani remediasi lokal. Debug yang efisien dimulai dari status, Events, lalu log sebelumnya.

Latihan singkat:

- Baca log container yang gagal memulai dengan `kubectl logs --previous` dan temukan baris error pertama.
- Buat Pod yang meminta CPU melebihi kapasitas node dan pelajari pesan `FailedScheduling` di Events.
- Tulis satu alert rasio error dengan `for` yang wajar dan diskusikan apakah ini gejala atau penyebab.
- Telusuri satu request dari trace sampai log Pod terkait menggunakan atribut resource.
