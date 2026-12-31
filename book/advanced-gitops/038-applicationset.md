# Menskalakan dengan ApplicationSet

Saat organisasi bertumbuh dari 5 klaster ke 50 atau 500, membuat manifest Application satu per satu menjadi hambatan operasional. **ApplicationSet controller**, yang juga bagian dari OpenShift GitOps, memakai pendekatan berbasis template.

ApplicationSet memakai satu atau lebih **Generator** sebagai mekanisme penemuan target deployment.

## Empat generator utama

| Generator | Cara kerja |
| --- | --- |
| List | Memakai daftar klaster atau lingkungan yang ditulis eksplisit. |
| Git | Memindai direktori atau berkas JSON/YAML di repositori Git. Menambah folder baru otomatis menciptakan Application baru. |
| Cluster | Menemukan klaster yang sudah terdaftar di pengaturan ArgoCD, misalnya untuk "deploy ke semua klaster produksi". |
| Matrix | Menggabungkan dua generator, misalnya daftar aplikasi dari Git dikalikan dengan daftar klaster dari Cluster Generator. |

## Contoh agen keamanan lintas klaster

Untuk memasang agen logging keamanan di seluruh klaster berlabel `environment: production`, satu ApplicationSet cukup menggantikan 20 berkas Application manual:

```yaml
apiVersion: argoproj.io/v1alpha1
kind: ApplicationSet
metadata:
  name: global-security-agent
spec:
  generators:
    - clusters:
        selector:
          matchLabels:
            environment: production
  template:
    metadata:
      name: '{{name}}-security-agent'
    spec:
      project: default
      source:
        repoURL: 'https://github.com/org/infra-repo.git'
        targetRevision: HEAD
        path: charts/security-agent
      destination:
        server: '{{server}}'
        namespace: security-system
```

Placeholder `{{name}}` dan `{{server}}` disuntikkan langsung oleh generator dari tiap klaster yang cocok.

## Mengendalikan blast radius

Otomatisasi membawa risiko: konfigurasi yang rusak pada satu ApplicationSet dapat memengaruhi seluruh armada klaster sekaligus. Versi terbaru OpenShift GitOps menyediakan strategi **Rolling Update** untuk ApplicationSet: perbarui klaster *canary* lebih dulu, tunggu health check lolos, lalu lanjutkan ke sisa klaster dalam batch, misalnya 10% per tahap.

ApplicationSet memindahkan upaya rekayasa dari "deploy manual" ke "definisi kebijakan", sehingga pengelolaan armada besar membutuhkan lebih sedikit tenaga operasional dan risiko yang lebih terukur.

## Checklist

- [ ] Saya membedakan List, Git, Cluster, dan Matrix Generator.
- [ ] Saya memahami cara `{{name}}` dan `{{server}}` disuntikkan dari klaster.
- [ ] Saya menyebutkan strategi *canary* dan batch untuk membatasi *blast radius*.
- [ ] Saya mengerjakan kuis bab 02.

Pelajaran terkait: [Resource Application](/advanced-gitops/037-resource-application), [TCO dan Strategi](/advanced-gitops/039-tco-dan-strategi).
