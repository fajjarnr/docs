# Anatomi Helm Chart

**Chart** Helm adalah kumpulan berkas yang mendeskripsikan sekumpulan sumber daya terkait. Berbeda dari templat statis, Helm memakai logika Go Template untuk menghasilkan YAML.

## Tiga bagian utama

| Berkas | Peran |
| --- | --- |
| `Chart.yaml` | Metadata dan versi paket serta versi kode aplikasi. |
| `values.yaml` | Antarmuka bagi pengembang untuk menyesuaikan aplikasi; nilai bawaan dapat ditimpa per lingkungan, misalnya `values-prod.yaml`. |
| `templates/` | Manifest Kubernetes/OpenShift yang memuat direktif Go Template. |

Anggap Chart sebagai cetak biru dan `values.yaml` sebagai formulir pesanan.

## `Chart.yaml`

```yaml
apiVersion: v2
name: quarkus-person-service
description: A Helm chart for the Person CRUD service on OpenShift
type: application
version: 1.2.0      # Versi PAKET
appVersion: "2.5.1" # Versi KODE APLIKASI, misalnya tag image
```

## `values.yaml`

```yaml
replicaCount: 2
image:
  repository: quay.io/wpernath/person-service
  pullPolicy: IfNotPresent
service:
  type: ClusterIP
  port: 8080
route:
  enabled: true
  termination: edge
```

## `templates/deployment.yaml`

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ .Chart.Name }}
spec:
  replicas: {{ .Values.replicaCount }}
  template:
    spec:
      containers:
        - name: {{ .Chart.Name }}
          image: "{{ .Values.image.repository }}:{{ .Chart.AppVersion }}"
          ports:
            - containerPort: {{ .Values.service.port }}
```

Tanda `{{ ... }}` adalah tag Go Template yang diisi Helm saat merender. `.Chart.Name` mengambil nama dari `Chart.yaml` sehingga mengganti nama chart otomatis menyelaraskan Deployment, Service, dan Route. `.Values.replicaCount` membaca kunci dari `values.yaml`; nilai yang sama dapat diubah menjadi 1 untuk Dev dan 10 untuk Prod tanpa menyentuh templat.

## Checklist

- [ ] Saya membedakan `version` dan `appVersion` di `Chart.yaml`.
- [ ] Saya menjelaskan fungsi `.Chart.Name` dan `.Values.replicaCount`.
- [ ] Saya memahami cara `values-prod.yaml` menimpa nilai bawaan.

Pelajaran terkait: [Siklus Hidup Helm](/advanced-gitops/046-siklus-hidup-helm).
