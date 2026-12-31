# Anatomi Proyek Kustomize

Setiap direktori yang dikelola Kustomize wajib memuat `kustomization.yaml`. Berkas ini menjadi "buku petunjuk" bagi lapisan tersebut. Pola yang paling direkomendasikan adalah **Base and Overlays**.

## Struktur direktori

```text
├── base/
│   ├── kustomization.yaml   # Daftar resource bersama
│   ├── deployment.yaml      # Manifest Deployment standar
│   └── service.yaml         # Manifest Service standar
└── overlays/
    ├── development/
    │   ├── kustomization.yaml # Merujuk base dan menerapkan patch dev
    │   └── replica-patch.yaml # Menetapkan replicas: 1
    └── production/
        ├── kustomization.yaml # Merujuk base dan menerapkan patch prod
        └── rollout-policy.yaml # Strategi rollout khusus produksi
```

## Kunci utama `kustomization.yaml`

| Kunci | Fungsi |
| --- | --- |
| `resources` | Di Base mendaftarkan berkas YAML lokal; di Overlay menunjuk jalur relatif folder Base. |
| `commonLabels` | Menyuntikkan label ke seluruh resource yang dirender direktori itu. |
| `images` | Menimpa nama atau tag image tanpa menulis patch YAML penuh. |
| `patches` | Menunjuk berkas patch yang hanya berisi baris yang ingin diubah dari Base. |

## Contoh overlay produksi

```yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - ../../base
commonLabels:
  env: production
  team: architecture-workshop
images:
  - name: quarkus-person-service
    newName: quay.io/wpernath/person-service
    newTag: "v2.0-stable"
patches:
  - path: replica-patch.yaml
```

Struktur bertingkat ini menghindari praktik *copy-paste* seluruh konfigurasi aplikasi hanya untuk mengubah satu nilai di Production.

## Checklist

- [ ] Saya memetakan isi `base/` dan `overlays/`.
- [ ] Saya menjelaskan peran `resources`, `commonLabels`, `images`, dan `patches`.
- [ ] Saya mengerjakan kuis bab 15.

Pelajaran terkait: [Filosofi Kustomize](/advanced-gitops/048-filosofi-kustomize), [Generator ConfigMap dan Secret](/advanced-gitops/050-generator-configmap-dan-secret).
