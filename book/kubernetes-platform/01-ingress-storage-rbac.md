# Ingress, storage, dan RBAC

Setelah workload berjalan, tiga hal yang hampir selalu dibutuhkan adalah membuka akses HTTP dari luar, menyimpan data yang bertahan, dan mengatur siapa boleh melakukan apa. Ingress, StorageClass, dan RBAC masing-masing menjawab ketiganya.

## Ingress dan Gateway

Ingress adalah aturan routing HTTP: host dan path diteruskan ke Service. Ingress tidak melakukan apa pun tanpa ingress controller yang berjalan di cluster, misalnya controller berbasis NGINX, Envoy, atau Traefik. Controller membaca objek Ingress dan mengonfigurasi dirinya sendiri. Role utama controller adalah menerima koneksi, mengakhiri TLS, lalu meneruskan ke Service tujuan.

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: web
  annotations:
    cert-manager.io/cluster-issuer: letsencrypt-prod
spec:
  ingressClassName: nginx
  tls:
    - hosts:
        - app.example.com
      secretName: web-tls
  rules:
    - host: app.example.com
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: web
                port:
                  number: 80
```

TLS membutuhkan Secret berisi sertifikat dan kunci. `cert-manager` dapat menerbitkan dan memperbarui sertifikat dari ACME. `pathType: Prefix` mencocokkan awalan path, sedangkan `Exact` hanya path yang persis sama. Kesalahan `pathType` sering membuat trafik salah rute.

Ingress API memiliki keterbatasan untuk kebutuhan modern seperti routing antar Namespace yang eksplisit atau pemisahan peran. Gateway API memisahkan `GatewayClass`, `Gateway`, dan `HTTPRoute`: operator infrastruktur mengelola Gateway, sedangkan tim aplikasi mengelola rute. Jika cluster sudah mendukung Gateway API dan controller-nya, pola ini lebih jelas pemilikannya. Tanpa Ingress atau Gateway yang benar, tidak ada alasan Service dapat dijangkau dari internet.

## Persistent volume dan claim

Container bersifat sementara, jadi data yang harus bertahan perlu volume. Kubernetes memisahkan penyediaan storage dari pemakaiannya melalui PersistentVolume (PV) dan PersistentVolumeClaim (PVC). PV adalah resource cluster yang mewakili volume nyata, sedangkan PVC adalah permintaan penyimpanan dari Namespace aplikasi. Pengguna menulis PVC; controller mencocokkan atau membuat PV.

Dengan dynamic provisioning, StorageClass menentukan provisioner, parameter, dan kebijakan reclaim. PVC cukup menyebut `storageClassName` dan ukuran.

```yaml
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: data
spec:
  accessModes:
    - ReadWriteOnce
  storageClassName: standard
  resources:
    requests:
      storage: 20Gi
```

Mode akses penting dipahami. `ReadWriteOnce` berarti volume di-mount baca-tulis oleh satu node, bukan satu Pod. `ReadOnlyMany` dan `ReadWriteMany` bergantung pada penyedia storage. Untuk database, gunakan `StatefulSet` dengan `volumeClaimTemplates` agar setiap replika memiliki PVC sendiri.

Kebijakan reclaim `Delete` menghapus volume backend saat PVC dihapus, sedangkan `Retain` membiarkan data tetap ada. Periksa StorageClass sebelum menghapus PVC di produksi; kesalahan kebijakan bisa berarti kehilangan data. Sebagian penyedia membutuhkan `volumeBindingMode: WaitForFirstConsumer` agar volume dibuat di zona yang sama dengan node Pod.

## ServiceAccount, Role, dan RoleBinding

Setiap Pod berjalan sebagai ServiceAccount. Tanpa ServiceAccount khusus, Pod memakai `default` di Namespace-nya. Token ServiceAccount dapat dipasang otomatis ke container, sehingga aplikasi yang tidak perlu memanggil API server sebaiknya mematikan mount token.

```yaml
apiVersion: v1
kind: ServiceAccount
metadata:
  name: config-sync
  namespace: apps
automountServiceAccountToken: false
```

RBAC memberi izin melalui tiga komponen: identitas, aturan, dan ikatan. `Role` berisi aturan untuk sumber daya dalam satu Namespace. `ClusterRole` berisi aturan yang dapat berlaku seluruh cluster. `RoleBinding` memberi Role atau ClusterRole kepada subjek di Namespace tertentu, sedangkan `ClusterRoleBinding` berlaku di seluruh cluster.

```yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  namespace: apps
  name: config-reader
rules:
  - apiGroups: [""]
    resources: ["configmaps"]
    verbs: ["get", "list"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  namespace: apps
  name: config-reader
subjects:
  - kind: ServiceAccount
    name: config-sync
    namespace: apps
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: config-reader
```

Hindari wildcard pada `verbs`, `resources`, dan `apiGroups` kecuali benar-benar diperlukan. Uji izin sebelum mengandalkannya:

```bash
kubectl auth can-i get configmaps \
  --as=system:serviceaccount:apps:config-sync -n apps
kubectl auth can-i delete pods \
  --as=system:serviceaccount:apps:config-sync -n apps
```

Jawaban `yes` dan `no` itu berasal dari aturan yang sama yang dievaluasi API server, jadi cocok untuk pemeriksaan cepat. Ingat bahwa akses ke Secrets hampir setara dengan akses ke seluruh kredensial aplikasi di Namespace tersebut.

## Ringkasan

Ingress atau Gateway menghubungkan trafik HTTP eksternal ke Service dan mengelola TLS. PVC meminta storage yang disediakan StorageClass, dengan mode akses dan kebijakan reclaim yang harus disesuaikan. RBAC mengikat ServiceAccount ke aturan berbasis Role dan RoleBinding; makin sempit izinnya, makin kecil dampak kebocoran token.

Latihan singkat:

- Buat Ingress dengan path salah, amati respons 404 dari controller, lalu perbaiki `pathType`.
- Ubah StorageClass reclaim policy di lingkungan uji dan amati nasib PVC setelah dihapus.
- Beri ServiceAccount izin `list` Deployment lalu verifikasi dengan `kubectl auth can-i`.
- Matikan automount token pada workload yang tidak perlu dan pastikan aplikasi tetap berjalan.
