# Perbandingan Side-by-Side: Empat Mesin Pipeline

Keputusan memilih mesin CI/CD tidak bersifat absolut. Setiap alat menguat di dimensi yang berbeda.

| Fitur | Jenkins | GitHub / GitLab | Argo Workflows | Tekton (OpenShift) |
| --- | --- | --- | --- | --- |
| Model hosting | Self-hosted (VM/K8s) | SaaS atau self-hosted | Self-hosted (K8s) | Native di dalam K8s |
| Ekosistem | 1.800+ plugin | Marketplace Actions | Ekstensi khusus | Task dapat dipakai ulang / Hub |
| Kurva belajar | Curam (Groovy) | Rendah (YAML) | Sedang (YAML) | Sedang (K8s YAML) |
| Cocok untuk | Legacy dan kustomisasi ekstrem | Kecepatan pengembang | Pipeline data dan ML | Keamanan K8s enterprise |

## Karakter masing-masing

- **Jenkins:** dipertahankan bila organisasi sudah memiliki ratusan Jenkinsfile dan keahlian Groovy yang dalam; biaya migrasi sering menjadi hambatan utama.
- **GitHub/GitLab Actions:** "tombol mudah" karena pipeline berada di tempat kode disimpan dan hampir tanpa penyiapan infrastruktur; pilihan utama bila kecepatan pengembang menjadi prioritas.
- **Argo Workflows:** unggul untuk machine learning, sains data, dan graf dependensi kompleks (DAG) pada beban kerja non-tradisional.
- **Tekton:** pilihan organisasi dengan kebutuhan kepatuhan ketat. Seluruh pipeline adalah resource Kubernetes sehingga tim keamanan dapat mengauditnya dengan alat yang sama seperti aplikasi produksi.

Tekton adalah opsi paling "Kubernetes-pure": ia tidak sekadar berbicara dengan Kubernetes, melainkan terdiri dari CRD yang mewarisi model keamanan dan penyimpanan klaster secara native.

## Checklist

- [ ] Saya membandingkan keempat alat dari sisi hosting, ekosistem, dan kasus penggunaan.
- [ ] Saya menjelaskan mengapa Tekton disebut paling Kubernetes-native.

Pelajaran terkait: [Matriks Keputusan Big Four](/advanced-gitops/067-matriks-keputusan-big-four).
