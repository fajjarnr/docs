# Lanskap Kompetitif

ArgoCD unggul dalam visibilitas pada ekosistem OpenShift, tetapi keputusan arsitektur perlu membandingkan alternatif yang tersedia.

## Tiga alternatif utama

### Flux CD

Flux CD adalah *GitOps Toolkit* modular kumpulan controller. Sifatnya sangat ringan, mengutamakan CLI, dan tidak memiliki UI bawaan, sehingga permukaan serangannya lebih kecil. Cocok untuk tim platform minimalis yang menginginkan operasi otomatis dengan overhead rendah.

### GitLab Agent for Kubernetes

Agen *pull-based* yang terintegrasi langsung ke GitLab. Keunggulannya adalah keterkaitan paling erat antara *Merge Request* untuk tinjauan kode dan status deployment di klaster. Cocok untuk organisasi yang sudah sepenuhnya memakai GitLab dan menginginkan pengalaman satu vendor.

### GitHub Actions untuk CD tradisional

GitHub Actions adalah runner CI/CD berbasis *push*. Fleksibel, memiliki pasar *actions* yang luas, dan sudah akrab bagi pengembang. Namun ia **bukan alat GitOps** dengan sendirinya: setelah job selesai, ia tidak mendeteksi pergeseran konfigurasi (*drift*). Peran terbaiknya adalah membangun image kontainer lalu menyerahkan manifest YAML ke ArgoCD.

## Matriks perbandingan

| Kriteria | ArgoCD (OpenShift GitOps) | Flux CD | GitHub Actions |
| --- | --- | --- | --- |
| Model | *Pull-based* (GitOps) | *Pull-based* (GitOps) | *Push-based* (tradisional) |
| Visibilitas | Tinggi, dashboard Web UI | Rendah, berbasis CLI | Sedang, dari log file |
| Deteksi drift | Kontinu dan otomatis | Kontinu dan otomatis | Tidak ada, manual |
| Native OpenShift | Ya, dukungan penuh | Tidak, komunitas | Tidak, eksternal |

ArgoCD/OpenShift GitOps menang pada visibilitas dan penegakan keadaan. GitHub Actions tetap sangat baik untuk membangun kode, tetapi tidak memberi *health check* kontinu yang dibutuhkan produksi.

## Checklist

- [ ] Saya membedakan ArgoCD dan Flux CD dari segi UI dan tingkat modularitas.
- [ ] Saya memahami mengapa GitHub Actions saja tidak memenuhi definisi GitOps.
- [ ] Saya mengerjakan kuis bab 01.

Pelajaran terkait: [Strategi Repositori](/advanced-gitops/036-strategi-repositori), [TCO dan Strategi](/advanced-gitops/039-tco-dan-strategi).
