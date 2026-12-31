# Matriks Keputusan "Big Four"

Matriks berikut memetakan pilihan mesin pipeline ke kebutuhan organisasi, termasuk pertimbangan *vendor lock-in*, yaitu "gravitasi" logika platform dan sulitnya keluar dari satu vendor.

## Kapan memilih masing-masing

| Pilihan | Pilih bila | Kekurangan |
| --- | --- | --- |
| Jenkins | Banyak aplikasi legacy/VM dan butuh kustomisasi lewat Groovy | Risiko Plugin Hell dan beban operasional tinggi |
| GitHub Actions / GitLab CI | Prioritas utama adalah Developer Experience, satu tab untuk kode, review, scan, dan pipeline, serta pasar Actions yang luas | Lock-in ke penyedia Git; berpindah berarti menulis ulang pipeline |
| Argo Workflows | Kebutuhan utama adalah sains data, pelatihan ML, atau graf dependensi rumit | Butuh *glue code* agar berfungsi sebagai CI aplikasi standar |
| Tekton (OpenShift Pipelines) | Strategi GitOps cloud-native di OpenShift, penerapan Gold Standard lewat ClusterTask, dan batas keamanan Kubernetes sendiri | Memerlukan pemahaman K8s YAML dan RBAC |

## Tekton versus GitHub/GitLab Actions
| Aspek | GitHub / GitLab Actions | Tekton (OpenShift) |
| --- | --- | --- |
| Sintaks | Proprietary, khusus runner vendor | Standar Kubernetes CRD |
| Runner engine | SaaS atau agent khusus vendor | Pod Kubernetes standar |
| Upaya migrasi | Tinggi, biasanya menulis ulang seluruh logika | Rendah, YAML berjalan di klaster K8s mana pun |

Dengan menjadikan Kubernetes satu-satunya runtime, orkestrator diperlakukan seperti utilitas dasar. Organisasi memperoleh otonomi strategis karena perubahan harga atau penurunan fitur satu vendor SaaS tidak menentukan peta jalan teknisnya, sekaligus konsistensi RBAC, penyimpanan, dan kebijakan jaringan yang sama dengan aplikasi produksi.

## Checklist

- [ ] Saya memetakan kriteria pemilihan keempat alat.
- [ ] Saya menjelaskan perbedaan lock-in dan upaya migrasi antara Actions dan Tekton.
- [ ] Saya mengerjakan kuis bab 20.

Pelajaran terkait: [Perbandingan Side-by-Side](/advanced-gitops/066-perbandingan-side-by-side), [Referensi Tekton](/advanced-gitops/068-referensi-tekton).
