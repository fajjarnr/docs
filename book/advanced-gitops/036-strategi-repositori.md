# Strategi Repositori Enterprise

Struktur repositori adalah keputusan *Day 1* yang paling menentukan. Struktur yang buruk memicu risiko keamanan dan siklus CI/CD tak berujung (*infinite loops*). Dalam alur GitOps enterprise, **kode aplikasi dipisahkan secara ketat dari konfigurasi lingkungan**.

## Dua repositori, dua tanggung jawab

| Repositori | Isi | Tugas |
| --- | --- | --- |
| App Source Repo, misalnya `payment-service` | Kode sumber Java/Go, Dockerfile, pipeline CI (GitHub Actions/Tekton) | Membangun image kontainer |
| GitOps Config Repo, misalnya `cluster-config` | Manifest Kubernetes, chart Helm, atau overlay Kustomize | Mendeskripsikan keadaan lingkungan |

## Mengapa pemisahan ini penting

- **Keamanan:** 50 pengembang boleh mengakses repo kode, tetapi hanya 5 lead senior yang mengakses repo konfigurasi produksi.
- **Immutability:** setiap commit di repo konfigurasi adalah snapshot infrastruktur yang siap di-deploy dan dapat dikembalikan.

Untuk produksi, jangan pernah mencampur kode aplikasi dan manifest Kubernetes dalam satu repositori. Pemisahan memberi jejak audit yang lebih bersih dan kontrol akses yang lebih tajam. Resource Application ArgoCD pada dasarnya menunjuk ke **GitOps Config Repo**, bukan ke repo kode sumber.

## Checklist

- [ ] Saya memisahkan peran App Source Repo dan GitOps Config Repo.
- [ ] Saya menyebutkan alasan keamanan dan immutability untuk pemisahan itu.
- [ ] Saya mengetahui repositori yang menjadi target resource Application.

Pelajaran terkait: [Resource Application](/advanced-gitops/037-resource-application), [Aplikasi GitOps Fundamentals](/advanced-gitops/013-alur-kerja-gitops).
