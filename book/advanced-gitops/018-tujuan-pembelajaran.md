# Tujuan Pembelajaran: Role of Git in GitOps

Materi ini merangkum kursus lanjutan **Role of Git in GitOps** dari Red Hat. Fokusnya adalah peran Git sebagai mesin deklaratif untuk deployment Kubernetes, pilihan strategi isolasi lingkungan, siklus promosi berbasis direktori, serta pengamanan rantai perubahan lewat tanda tangan commit dan webhook.

## Yang akan Anda kuasai

Setelah menyelesaikan kursus ini, Anda akan mampu:

- Menjelaskan bagaimana Git bertindak sebagai mesin deklaratif, tidak dapat diubah diam-diam, dan dapat diaudit dalam arsitektur GitOps.
- Mengevaluasi trade-off strategi isolasi lingkungan berbasis branch, repository, dan directory terhadap kebutuhan keamanan serta kepatuhan.
- Memetakan perjalanan perubahan konfigurasi dari pengembangan lokal sampai klaster Kubernetes dalam alur berbasis direktori.
- Melakukan promosi lingkungan dan rollback cepat lewat transfer metadata, Kustomize base-and-overlay, dan trunk-based development.
- Merancang rantai penjagaan yang aman dengan penandatanganan commit GPG/SSH, proteksi branch, dan pemicu reconciliasi berbasis webhook.

## Cara belajar

Setiap bab ditutup kuis singkat dua pertanyaan yang diambil dari *knowledge check* sumber kursus. Bab 2 dan 3 saling terkait: pahami perbandingan strategi lingkungan sebelum masuk ke alur promosi berbasis direktori.

> [!TIP]
> Materi ini melanjutkan [GitOps Fundamentals](/advanced-gitops/000-tujuan-pembelajaran). Jika istilah `config-repo` atau agen GitOps masih asing, baca kursus itu lebih dulu.

## Checklist

- [ ] Saya memahami bahwa Git adalah control plane dalam GitOps.
- [ ] Saya membandingkan tiga strategi isolasi lingkungan sebelum memilihnya.
- [ ] Saya siap mengerjakan kuis di akhir tiap bab.

Pelajaran terkait: [Git sebagai Mesin GitOps](/advanced-gitops/019-git-sebagai-mesin-gitops), [Strategi Directory-per-Environment](/advanced-gitops/023-strategi-directory-per-environment).
