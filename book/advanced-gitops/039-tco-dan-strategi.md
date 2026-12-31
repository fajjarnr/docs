# Total Cost of Ownership (TCO) dan Strategi

Biaya sebuah alat bukan hanya harga lisensi. Untuk OpenShift GitOps lisensinya $0, tetapi yang menentukan adalah beban operasional yang diperlukan untuk memeliharanya.

## Managed versus unmanaged

| Alat | Beban operasional | Pelatihan pengembang | Biaya infrastruktur | Skala multi-klaster |
| --- | --- | --- | --- | --- |
| ArgoCD / OpenShift GitOps | Rendah, dikelola Operator | Rendah, Web UI intuitif | Termasuk OpenShift | Unggul lewat ApplicationSet |
| Flux CD | Sedang, pembaruan manual | Tinggi, berbasis CLI | Jejak minimal | Sedang |
| GitHub Actions / GitLab | Rendah, dikelola SaaS | Rendah, sintaks akrab | Bervariasi, biaya runner | Sulit divisualisasikan |

Red Hat menangani patch CVE, peningkatan versi, dan integrasi dengan OpenShift Console untuk OpenShift GitOps. Tim Anda fokus memakai alat, bukan memperbaikinya.

Flux CD memang lebih ringan secara teknis, tetapi sering memerlukan upaya *do-it-yourself* untuk dashboard dan multi-tenansi, yang menambah biaya tenaga kerja tersembunyi. GitHub Actions dan GitLab menawarkan TCO menarik jika organisasi ingin menyatukan seluruh tumpukan ke satu vendor, namun keduanya biasanya tidak memberi visibilitas klaster real-time yang menghemat waktu saat insiden produksi.

ArgoCD memberi rasio nilai terhadap tenaga kerja terbaik bagi pengguna OpenShift. Penghematan sumber daya infrastruktur Flux sering kalah oleh biaya melatih pengembang memakai alat CLI-only.

## Checklist

- [ ] Saya membedakan biaya lisensi dan biaya operasional dalam TCO.
- [ ] Saya menyebutkan alasan OpenShift GitOps menekan beban pemeliharaan.
- [ ] Saya menyebutkan trade-off Flux CD dan GitHub Actions dari sisi tenaga kerja.
- [ ] Saya mengerjakan kuis bab 03.

Pelajaran terkait: [OpenShift GitOps](/advanced-gitops/034-openshift-gitops), [Kepatuhan dan Keamanan](/advanced-gitops/040-kepatuhan-dan-keamanan).
