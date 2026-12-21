# Objek inti Kubernetes

Kubernetes adalah control plane yang menjaga agar kondisi cluster sesuai dengan state yang dideklarasikan. Alih-alih memberi perintah imperatif seperti "jalankan container ini", Anda membuat manifest dan membiarkan controller melakukan rekonsiliasi terus-menerus. Pemahaman tentang beberapa objek inti sudah cukup untuk membaca sebagian besar manifest di lingkungan produksi.

## Control plane dan desired state

API server adalah pintu masuk semua operasi. Ia memvalidasi objek, menyimpannya di etcd, dan memberi tahu controller serta scheduler. Scheduler memilih node untuk Pod yang belum ditempatkan, sedangkan controller manager menjalankan loop rekonsiliasi: membandingkan state yang diamati dengan state yang diinginkan lalu mengambil langkah koreksi.

Karena semua operasi melewati API server, manifest bersifat deklaratif dan idempoten. Menjalankan `kubectl apply` berulang kali tidak menggandakan objek. Gunakan `kubectl diff` sebelum apply untuk melihat perubahan yang akan terjadi.

```bash
kubectl diff -f deployment.yaml
kubectl apply -f deployment.yaml
kubectl get deployment web -o wide
```

Jika ingin memeriksa objek apa adanya, `kubectl get <resource> <name> -o yaml` lebih tepat daripada menebak field yang diisi default oleh API server.

## Pod, ReplicaSet, dan Deployment

Pod adalah unit terkecil yang dijadwalkan: satu atau lebih container yang berbagi jaringan dan volume. Dalam praktik, hampir selalu satu container utama per Pod, dengan sidecar bila perlu. Pod bersifat sementara dan punya nama unik; jangan mengandalkan identitas Pod.

Deployment mengelola ReplicaSet, dan ReplicaSet mengelola sejumlah replika Pod. Deployment memberi rolling update, riwayat revisi, serta rollback. Atur `strategy`, misalnya `maxSurge` dan `maxUnavailable`, sesuai toleransi kapasitas.

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
spec:
  replicas: 3
  selector:
    matchLabels:
      app: web
  template:
    metadata:
      labels:
        app: web
    spec:
      containers:
        - name: web
          image: registry.example.com/web:1.4.2
          ports:
            - containerPort: 8080
```

Hindari tag `latest` di produksi. Tag yang bisa berubah membuat dua Pod dengan manifest sama dapat menjalankan kode berbeda. Gunakan tag versi atau digest image.

## Service

Pod datang dan pergi dengan alamat IP berbeda, sehingga konsumen membutuhkan alamat stabil. Service menyediakan nama DNS dan IP virtual yang memilih Pod berdasarkan label. Default-nya `ClusterIP`, hanya terjangkau di dalam cluster. `NodePort` membuka port di setiap node, sedangkan `LoadBalancer` meminta load balancer eksternal dari penyedia infrastruktur.

```yaml
apiVersion: v1
kind: Service
metadata:
  name: web
spec:
  selector:
    app: web
  ports:
    - port: 80
      targetPort: 8080
  type: ClusterIP
```

Selector yang tidak cocok dengan label Pod adalah penyebab umum Service tanpa endpoint. Periksa dengan `kubectl get endpointslices`. Trafik masuk dari luar cluster biasanya melewati Ingress atau Gateway, bukan Service `LoadBalancer` untuk setiap aplikasi.

## ConfigMap dan Secret

ConfigMap menyimpan konfigurasi non-rahasia, sedangkan Secret untuk data sensitif. Keduanya dapat dipasang sebagai environment variable atau volume file. Secret hanya meng-encode nilai dengan base64, jadi penyimpanan etcd tetap perlu enkripsi at rest dan kontrol akses yang ketat. Untuk kredensial jangka panjang, pertimbangkan penyedia secret eksternal.

```bash
kubectl create configmap web-config --from-file=config.yaml
kubectl create secret generic db-credentials \
  --from-literal=password='<password>'
```

Perubahan ConfigMap atau Secret yang di-mount sebagai volume akhirnya menyebar ke container, tetapi environment variable tidak berubah sampai Pod dibuat ulang. Menyimpan checksum konfigurasi di anotasi Pod template memudahkan Deployment memicu rolling update.

## Namespace

Namespace membagi cluster secara logis untuk nama, kuota, dan aturan RBAC. Objek seperti Deployment, Service, dan ConfigMap berada dalam satu Namespace. DNS antar Namespace memakai `<service>.<namespace>.svc.cluster.local`. Selalu sebutkan Namespace secara eksplisit di perintah agar tidak salah konteks.

```bash
kubectl get pods -n apps
kubectl config set-context --current --namespace=apps
```

## Probe

Kubelet memakai tiga probe untuk menilai container. `livenessProbe` me-restart container yang macet, `readinessProbe` mengeluarkan Pod dari endpoint Service saat belum siap melayani, dan `startupProbe` menunda probe lain selama aplikasi memulai dengan lambat. Endpoint probe sebaiknya ringan dan tidak bergantung pada layanan eksternal. Gagal menghubungi database bukan alasan untuk me-restart Pod; liveness yang terlalu agresif justru memperparah gangguan.

```yaml
readinessProbe:
  httpGet:
    path: /readyz
    port: 8080
  periodSeconds: 5
livenessProbe:
  httpGet:
    path: /healthz
    port: 8080
  periodSeconds: 10
  failureThreshold: 3
```

## Requests dan limits

`requests` adalah jumlah resource yang dijamin scheduler saat menempatkan Pod. `limits` adalah batas yang ditegakkan kernel untuk container. Container yang melampaui limit CPU akan di-throttle, sedangkan yang melampaui limit memori dapat di-OOMKill. Tanpa requests, penjadwalan menjadi tidak dapat diprediksi dan node bisa kelebihan beban. Tanpa limits, satu Pod bisa menghabiskan resource node.

Mulai dari nilai requests yang realistis berdasarkan pengukuran, lalu tetapkan limits yang memberi ruang untuk lonjakan wajar. Kelas QoS `Guaranteed` didapat ketika requests dan limits disetel sama, `Burstable` ketika ada perbedaan, dan `BestEffort` ketika keduanya tidak ditetapkan. `LimitRange` di Namespace dapat memberi default agar manifest yang lupa mengisi tetap aman.

## Ringkasan

Kubernetes bekerja dengan merekonsiliasi objek deklaratif. Pilih objek sesuai peran: Deployment untuk workload tanpa identitas, Service untuk alamat stabil, ConfigMap dan Secret untuk konfigurasi, Namespace untuk batas logis, probe untuk kesiapan, serta requests dan limits untuk penjadwalan dan perlindungan node.

Latihan singkat:

- Terapkan Deployment, Service, dan ConfigMap di Namespace baru, lalu periksa endpointnya.
- Rusak selector Service dengan sengaja dan amati `Endpoints` kosong sebelum memperbaikinya.
- Ubah readiness probe menjadi gagal dan amati Pod tetap berjalan tetapi keluar dari endpoint.
- Turunkan limit memori di bawah kebutuhan aplikasi dan baca alasan `OOMKilled` di `kubectl describe pod`.
