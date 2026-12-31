# RBAC dan Scoping

Di klaster multi-tenan seperti OpenShift, setiap `PipelineRun` berjalan di bawah identitas sebuah ServiceAccount. Kubernetes menentukan izinnya lewat tiga resource standar:

| Resource | Peran | Analogi |
| --- | --- | --- |
| ServiceAccount | Identitas eksekusi pipeline | Kartu ID khusus |
| Role / ClusterRole | Daftar izin, misalnya boleh membuat Pod | Daftar ruangan yang boleh dimasuki |
| RoleBinding | Mengaitkan Role ke ServiceAccount | Menyerahkan kartu ID kepada orang |

## Namespace sebagai batas dampak

Namespace membatasi *blast radius*: pipeline di namespace `dev` tidak dapat melihat namespace `prod`. ResourceQuota membatasi CPU dan RAM yang dapat dikonsumsi tiap tim, sementara tindakan otomatis tercatat atas nama ServiceAccount untuk keperluan audit.

## Trade-off

| Aspek | Manfaat | Konsekuensi |
| --- | --- | --- |
| RBAC scoping | Keamanan granular dan isolasi tenan | Banyak Role, RoleBinding, dan ServiceAccount perlu dikelola |
| ServiceAccount | Jejak audit yang jelas | Pemetaan identitas ke tugas menambah kompleksitas |
| Namespace Quota | Pembagian sumber daya adil | Batas terlalu ketat dapat memblokir build |

RBAC native memastikan pipeline mengikuti *Principle of Least Privilege*, dengan biaya konfigurasi awal yang lebih tinggi dibanding mesin CI terpusat.

## Checklist

- [ ] Saya menjelaskan hubungan ServiceAccount, Role, dan RoleBinding.
- [ ] Saya menyebutkan manfaat dan biaya isolasi namespace.
- [ ] Saya mengerjakan kuis bab 18.

Pelajaran terkait: [Hierarki Objek Tekton](/advanced-gitops/058-hierarki-objek-tekton), [Aliran Data](/advanced-gitops/059-aliran-data-dan-persistensi).
