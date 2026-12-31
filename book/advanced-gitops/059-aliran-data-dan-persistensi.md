# Aliran Data dan Persistensi

Karena setiap Task berjalan di Pod terisolasi, Tekton menyediakan tiga mekanisme native untuk memindahkan kode, artefak, dan nilai antar langkah.

| Mekanisme | Fungsi |
| --- | --- |
| **Parameter (input)** | Seperti argumen fungsi: string atau array, misalnya URL Git atau namespace target, diteruskan dari Pipeline ke Task. |
| **Result (output)** | Metadata kecil yang dipancarkan Task, seperti digest image atau ID commit, lalu dipakai Task berikut sebagai Parameter. |
| **Workspace (storage)** | Sistem berkas bersama untuk data berukuran besar, seperti repositori yang di-clone atau biner hasil kompilasi. |

## Dari nama logis ke PVC fisik

Tekton tidak mengelola disk sendiri. Ia mengabstraksi penyimpanan lewat tiga lapisan:

1. **Placeholder di Task/Pipeline:** Task menyatakan membutuhkan Workspace bernama `shared-data`. Ini hanya nama logis.
2. **Mapping di PipelineRun:** saat pipeline dimulai, `shared-data` dipetakan ke Persistent Volume Claim (PVC) tertentu.
3. **Mount ke Pod:** Kubernetes menemukan PVC dan memasang volume fisik ke Pod Task pada jalur seperti `/workspace/shared-data`.

| Komponen | Tanggung jawab | Analogi |
| --- | --- | --- |
| Workspace | Nama logis di YAML pipeline | Nama folder dalam skrip |
| PVC | Permintaan kapasitas disk Kubernetes | Formulir pesanan hard drive |
| StorageClass | Penyedia volume fisik | Pabrik yang membuat drive |

Karena memakai PVC standar, penyimpanan CI/CD tunduk pada kebijakan Quota dan Limit yang sama dengan aplikasi. Jika build butuh ruang lebih, ukuran PVC cukup diperbarui di repositori GitOps dan Kubernetes menangani ekspansinya.

## Checklist

- [ ] Saya membedakan Parameter, Result, dan Workspace.
- [ ] Saya menjelaskan pemetaan Workspace logis ke PVC fisik.
- [ ] Saya mengerjakan kuis bab 18.

Pelajaran terkait: [Keamanan dan Integrasi Eksternal](/advanced-gitops/060-keamanan-dan-integrasi-eksternal).
