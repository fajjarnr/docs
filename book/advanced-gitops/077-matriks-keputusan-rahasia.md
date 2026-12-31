# Matriks Keputusan Rahasia

Tidak ada alat manajemen rahasia yang sempurna. Pilihan terbaik bergantung pada kemampuan tim mengelola infrastruktur dan persyaratan kepatuhan organisasi.

| Fitur | HashiCorp Vault | Sealed Secrets | Mozilla SOPS | External Secrets (ESO) |
| --- | --- | --- | --- | --- |
| Beban operasional | Tinggi | Rendah | Sedang | Rendah/Sedang |
| Dynamic Secrets | Ya, standar emas | Tidak | Tidak | Bergantung backend |
| Netral cloud | Ya | Ya | Ya | Ya |
| Lokasi rahasia | Vault terpusat | Terenkripsi di Git | Terenkripsi di Git | Penyedia cloud |
| Audit logging | Ekstensif | Dasar, dari Git | Dasar, dari Git | Tinggi, lewat cloud |
| Paling cocok | Regulasi ketat / multi-cloud | Tim kecil / satu klaster | Pengembang yang nyaman dengan CLI/PGP | Strategi cloud-first / hibrid |

## Ringkasan pilihan
- **HashiCorp Vault** untuk organisasi dengan regulasi berat, kebutuhan rahasia dinamis, dan audit terpusat, dengan kesiapan mengelola Operator, Raft, dan auto-unseal.
- **Sealed Secrets** untuk tim kecil dan satu klaster yang menginginkan penyiapan paling sederhana, dengan risiko kehilangan kunci privat yang harus dimitigasi.
- **Mozilla SOPS** untuk tim yang mengutamakan alur Git-only dan diff yang tetap terbaca pada kunci YAML.
- **External Secrets Operator** untuk strategi multi-cloud atau cloud-first yang ingin memakai AWS Secrets Manager atau Azure Key Vault lewat satu lapisan deklaratif.

Matriks ini menutup rangkaian panjang modul **Advanced GitOps**: dari prinsip Git dan strategi lingkungan, ArgoCD, Helm dan Kustomize, Tekton, hingga pengelolaan rahasia produksi.

## Checklist

- [ ] Saya membandingkan keempat solusi dari sisi beban operasional, lokasi rahasia, dan audit.
- [ ] Saya memahami risiko kehilangan kunci privat Sealed Secrets.
- [ ] Saya menyebutkan alasan ESO cocok untuk multi-cloud.
- [ ] Saya mengerjakan kuis bab 24.

Pelajaran terkait: [Referensi Rahasia](/advanced-gitops/078-referensi-rahasia), [Penilaian Akhir Dasar GitOps](/advanced-gitops/017-penilaian-akhir).
