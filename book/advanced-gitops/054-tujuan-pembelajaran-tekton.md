# Tujuan Pembelajaran: Tekton & Alternatives

Bagian ini melanjutkan modul **Advanced GitOps** dengan materi **Advanced GitOps: Tekton & Alternatives** dari Red Hat. Fokusnya adalah pergeseran dari CI/CD terpusat yang selalu menyala ke pipeline cloud-native berbasis Kubernetes, lalu perbandingan strategis dengan Jenkins, GitHub/GitLab Actions, dan Argo Workflows.

## Yang akan Anda kuasai

Setelah menyelesaikan bagian ini, Anda akan mampu:

- Membandingkan arsitektur CI/CD terpusat dengan model *serverless* Tekton dari sisi efisiensi sumber daya dan isolasi proses.
- Menyusun alur kerja modular dari Step, Task, dan Pipeline untuk menghilangkan utang teknis akibat dependensi plugin global.
- Mengatur aliran data dan persistensi antar kontainer lewat Parameter, Result, serta pemetaan Workspace ke Persistent Volume Claim (PVC).
- Menegakkan keamanan pipeline memakai RBAC Kubernetes, ServiceAccount, dan pencocokan kredensial berbasis domain.
- Memilih mesin pipeline yang tepat di antara Tekton, Jenkins, Argo Workflows, dan GitHub/GitLab Actions berdasarkan kebutuhan organisasi.

## Cara belajar

Setiap bab ditutup kuis yang berasal dari *knowledge check* sumber kursus. Bab terakhir memuat matriks keputusan "Big Four".

> [!TIP]
> Bagian ini melengkapi bab ArgoCD dan pengemasan aplikasi. Alur Git yang sudah dikenal dari bab sebelumnya dipakai lagi pada Pipeline-as-Code.

## Checklist

- [ ] Saya memahami perbedaan model *always-on* dan *scale-to-zero*.
- [ ] Saya membedakan Step, Task, Pipeline, dan objek Run.
- [ ] Saya siap mengerjakan kuis di akhir tiap bab.

Pelajaran terkait: [Evolusi ke CI/CD Cloud-Native](/advanced-gitops/055-evolusi-ke-cicd-cloud-native), [Hierarki Objek Tekton](/advanced-gitops/058-hierarki-objek-tekton).
