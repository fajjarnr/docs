# Memanfaatkan Ekosistem Kubernetes

Tekton (OpenShift Pipelines) menjadikan Kubernetes bukan sekadar tempat menjalankan pipeline, melainkan mesin utamanya. Dengan memakai API native, ia memperoleh kemampuan penyimpanan dan keamanan yang sulit ditiru alat tradisional.

## Tiga keuntungan native

### Integrasi dan keamanan konsisten

Alat tradisional kerap berada di luar batas keamanan Kubernetes dan memerlukan kredensial admin terpisah. Tekton dibangun di atas API native Kubernetes serta memakai RBAC standar, sehingga kebijakan pipeline dan beban kerja produksi mengikuti model yang sama. Sebuah pipeline dapat diberi izin yang persis sama dengan pengembang atau ServiceAccount aplikasi tertentu.

### Persistensi yang dikelola platform

Administrator tidak lagi menyiapkan dan membersihkan disk build agent secara manual. Tekton memakai **Workspace** yang umumnya didukung Persistent Volume Claim (PVC), sementara Kubernetes otomatis memasang dan melepas volume saat Pod pipeline berskala sesuai permintaan.

### Segalanya adalah resource

Setiap Pipeline, Task, dan Run adalah Custom Resource Definition (CRD) Kubernetes. Konfigurasi memakai ConfigMap dan Secret standar, sehingga mudah dipindahkan dan diaudit seperti aplikasi yang dibangunnya.

| Aspek | CI/CD tradisional (Jenkins) | CI/CD cloud-native (Tekton) |
| --- | --- | --- |
| Keamanan | Model kustom/eksternal | Native Kubernetes RBAC |
| Penyimpanan | Persistensi dikelola admin | Persistensi dikelola platform |
| Konfigurasi | Dipanggang ke container/engine | ConfigMap dan Secret Kubernetes |

Dengan menghilangkan beban operasional terpisah untuk mesin CI, Tekton memakai penyimpanan dan keamanan klaster yang sudah ada.

## Checklist

- [ ] Saya menyebutkan peran RBAC, Workspace/PVC, dan CRD dalam Tekton.
- [ ] Saya menjelaskan mengapa keadaan deklaratif penting bagi rekonsiliasi GitOps.
- [ ] Saya mengerjakan kuis bab 17.

Pelajaran terkait: [Hierarki Objek Tekton](/advanced-gitops/058-hierarki-objek-tekton).
