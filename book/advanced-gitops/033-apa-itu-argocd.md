# Apa itu ArgoCD?

ArgoCD adalah alat *continuous delivery* (CD) untuk Kubernetes yang deklaratif dan berbasis GitOps. Prinsip utamanya sama seperti kursus sebelumnya: **Git adalah sumber kebenaran tunggal**.

Pada model *push* tradisional, alat CI seperti Jenkins memegang kredensial klaster lalu mendorong perubahan masuk. Pada model *pull* ArgoCD, pengontrol berada di dalam klaster dan menarik konfigurasi dari Git. ArgoCD bukan sekadar penjalankan skrip, melainkan sebuah **Kubernetes Controller** yang mengelola keadaan klaster secara berkelanjutan, dengan loop default 3 menit atau dipicu webhook Git.

## Loop rekonsiliasi empat langkah

| Langkah | Komponen | Tugas |
| --- | --- | --- |
| A: Fetching Intent | `argocd-repo-server` | Meng-clone repositori Git dan merender manifest, misalnya `helm template` atau `kustomize build`. |
| B: Analyzing Reality | `argocd-application-controller` | Meminta keadaan aktual dari Kubernetes API server (Pod, Service, dan sumber daya lain). |
| C: Diffing | `argocd-application-controller` | Membandingkan keadaan Git dengan keadaan klaster. Jika Git menetapkan 3 replika sementara klaster punya 2, status aplikasi menjadi `OutOfSync`. |
| D: Synchronizing | `argocd-application-controller` | Sesuai kebijakan, memberi peringatan atau menerapkan versi Git agar *Desired State* kembali tercapai. |

## Tiga komponen utama

- **API Server:** pintu depan Web UI dan CLI. Menegakkan RBAC, misalnya pengembang boleh melakukan sync aplikasinya sendiri tetapi tidak boleh menghapus namespace produksi.
- **Repository Server:** bagian paling berat sumber daya karena menyimpan cache Git dan merender YAML dari Helm atau Kustomize.
- **Application Controller:** otak yang memantau ribuan sumber daya sekaligus. Pada skala besar, fitur *sharding* membagi beban antar instans controller.

ArgoCD adalah mesin penegakan keadaan (*state enforcement*). Berapa pun perubahan manual yang terjadi di klaster, sumber kebenaran di Git pada akhirnya tetap menang.

## Checklist

- [ ] Saya membedakan model *push* dan model *pull* ArgoCD.
- [ ] Saya menyebutkan urutan Fetching Intent, Analyzing Reality, Diffing, dan Synchronizing.
- [ ] Saya membedakan peran API Server, Repository Server, dan Application Controller.
- [ ] Saya mengerjakan kuis bab 01.

Pelajaran terkait: [OpenShift GitOps](/advanced-gitops/034-openshift-gitops), [Lanskap Kompetitif](/advanced-gitops/035-lanskap-kompetitif).
