# Abstraksi workload, multi-tenancy, dan guardrail

Platform yang matang cenderung menyembunyikan detail Kubernetes dari pengguna tanpa menghilangkan kontrol. Caranya adalah memperluas API, membagi cluster secara aman, dan menegakkan batasan secara otomatis. Tiga topik itu bertemu dalam gagasan self-service with guardrails.

## CRD dan operator

CustomResourceDefinition (CRD) menambahkan jenis objek baru ke API Kubernetes. Custom Resource (CR) adalah instance-nya. Tanpa pengendali, CR hanya data yang tersimpan; operator atau controller memberi makna dengan merekonsiliasi CR menjadi resource lain.

```yaml
apiVersion: platform.example.com/v1alpha1
kind: PostgresCluster
metadata:
  name: orders-db
spec:
  version: "16"
  instances: 3
  storage: 50Gi
```

Operator `PostgresCluster` di atas dapat membuat StatefulSet, Service, secret, backup, dan alert. Bagi pengguna, satu objek kecil ini lebih mudah dipahami daripada puluhan manifest. Operator mengemas pengetahuan operasional: failover, upgrade, backup, dan pemulihan.

Rancang CRD sebagai API publik. Tambahkan versi dan skema validasi yang jelas, karena mengubah skema setelah banyak objek dipakai mahal. Gunakan status condition untuk melaporkan kesiapan, dan finalizer untuk membersihkan resource eksternal sebelum objek dihapus. Uji upgrade operator di lingkungan non-produksi. Hindari menulis operator untuk masalah yang sudah diselesaikan controller bawaan atau chart yang terpelihara.

## Crossplane dan abstraksi infrastruktur

Crossplane memperluas cluster sebagai control plane untuk resource di luar Kubernetes, misalnya database terkelola, bucket, atau jaringan cloud. Provider-nya berkomunikasi dengan API penyedia, sedangkan pengguna berinteraksi dengan custom resource. Melalui Composite Resource Definition (XRD) dan Composition, tim platform dapat membuat abstraksi seperti `XPostgresCluster` yang memetakan ke beberapa resource cloud.

```yaml
apiVersion: apiextensions.crossplane.io/v1
kind: CompositeResourceDefinition
metadata:
  name: xpostgresclusters.platform.example.com
spec:
  group: platform.example.com
  names:
    kind: XPostgresCluster
    plural: xpostgresclusters
  versions:
    - name: v1alpha1
      served: true
      referenceable: true
      schema:
        openAPIV3Schema:
          type: object
          properties:
            spec:
              type: object
              properties:
                storage:
                  type: string
```

Dengan abstraksi ini, tim aplikasi meminta database tanpa mengetahui detail VPC, subnet, atau IAM. Rekonsiliasi berjalan terus-menerus, sehingga perubahan manual di sisi penyedia dilacak dan dikoreksi. Hati-hati jika Terraform atau alat IaC lain mengelola resource yang sama; tetapkan satu pemilik untuk setiap resource agar tidak terjadi pertarungan.

## Multi-tenancy dan isolasi

Multi-tenancy berarti beberapa tim atau pelanggan berbagi cluster atau platform. Model paling sederhana adalah Namespace per tim, yang murah tetapi isolasinya lunak. Batas Namespace tidak memisahkan kernel, network data plane, atau resource node secara penuh. Untuk pelanggan eksternal atau tim yang saling tidak tepercaya, pertimbangkan virtual cluster atau cluster terpisah.

Pada model Namespace, lengkapi isolasi dengan:

- RBAC yang membatasi pengguna ke Namespace-nya.
- `ResourceQuota` per Namespace untuk membatasi total CPU, memori, jumlah Pod, dan object storage.
- `LimitRange` untuk mencegah Pod tanpa requests atau limits.
- `NetworkPolicy` default deny dan izin eksplisit antar layanan.
- Admission policy untuk melarang konfigurasi berbahaya seperti hostPath, container privileged, atau hostNetwork.

```yaml
apiVersion: v1
kind: ResourceQuota
metadata:
  name: team-a
  namespace: team-a
spec:
  hard:
    requests.cpu: "20"
    requests.memory: 40Gi
    pods: "80"
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny
  namespace: team-a
spec:
  podSelector: {}
  policyTypes:
    - Ingress
    - Egress
```

NetworkPolicy hanya efektif jika plugin CNI yang dipakai mendukungnya. Uji dengan sengaja menghubungi Pod lain sebelum mengandalkannya. Untuk beban yang saling mengganggu, pertimbangkan taint dan toleration pada node khusus, priority class, dan pemisahan node pool. Isolasi adalah spektrum biaya dan keamanan; pilih sesuai tingkat kepercayaan.

## Policy as code

Guardrail menegakkan batas tanpa meminta setiap perubahan melalui tiket. Admission controller seperti OPA Gatekeeper atau Kyverno mengevaluasi objek sebelum disimpan ke API server dan dapat menolak, mengubah, atau hanya mencatat pelanggaran. Aturan disimpan di Git dan diuji seperti kode.

```yaml
apiVersion: kyverno.io/v1
kind: ClusterPolicy
metadata:
  name: require-limits
spec:
  validationFailureAction: Enforce
  rules:
    - name: require-resources
      match:
        any:
          - resources:
              kinds:
                - Pod
      validate:
        message: "Container harus mendefinisikan requests dan limits."
        pattern:
          spec:
            containers:
              - resources:
                  requests:
                    memory: "?*"
                  limits:
                    memory: "?*"
```

Kebijakan sebaiknya dimulai dalam mode audit untuk melihat dampaknya, lalu diubah ke enforce setelah tim siap. Berikan pesan penolakan yang menjelaskan perbaikan, bukan hanya kode error. Sediakan jalur pengecualian dengan masa berlaku dan alasan, karena kebijakan yang kaku tanpa pengecualian akan dilewati dengan cara lain.

## Ringkasan

CRD dan operator membungkus kompleksitas menjadi API yang dapat direkonsiliasi; Crossplane membawa pola yang sama ke resource di luar cluster. Multi-tenancy menggabungkan Namespace, RBAC, kuota, NetworkPolicy, dan aturan admission. Guardrail terbaik terasa sebagai bantuan: pengguna mendapatkan self-service yang cepat, sementara batas keamanan dan biaya ditegakkan secara konsisten.

Latihan singkat:

- Rancang satu CRD sederhana untuk kebutuhan tim dan tentukan field mana yang wajib serta status apa yang dilaporkan.
- Terapkan `ResourceQuota` di Namespace uji dan amati pesan penolakan saat Pod melebihi kuota.
- Buat `NetworkPolicy` default deny lalu izinkan hanya satu alur trafik antar layanan.
- Jalankan kebijakan Kyverno atau Gatekeeper dalam mode audit terhadap workload yang ada dan daftar pelanggaran yang perlu ditangani.
