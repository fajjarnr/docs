# OpenShift GitOps: Pilihan Tanpa Biaya Tambahan

Bagi pelanggan Red Hat OpenShift, ArgoCD dikemas sebagai **OpenShift GitOps**. Bagi pengambil keputusan teknis, pertanyaannya bukan lagi "haruskah membelinya", melainkan "mengapa memakainya dibanding versi komunitas".

## Tiga alasan memilih paket terintegrasi

### Biaya terintegrasi

OpenShift GitOps sudah termasuk tanpa biaya tambahan dalam langganan OpenShift. Biaya dukungan dan keamanan mesin GitOps dibayar dari pengeluaran platform yang sudah ada.

### Keamanan dan kepatuhan

Paket ini menyertakan **Dex** untuk SSO dan dikonfigurasi lebih dulu untuk OAuth internal OpenShift. Pengembang masuk ke ArgoCD memakai kredensial korporat atau OpenShift yang sama, tanpa sistem identitas terpisah.

### Siklus hidup lewat Operator

Pada Kubernetes standar, tim platform memperbarui ArgoCD secara manual. Di OpenShift, **Red Hat OpenShift GitOps Operator** mengelola versi dan patch, sehingga mesin GitOps tetap terlindungi dari CVE terbaru tanpa intervensi manual.

Memilih OpenShift GitOps berarti memilih jalur yang *hardened* dan terintegrasi, memindahkan beban pemeliharaan dari tim platform ke Red Hat.

## Checklist

- [ ] Saya memahami bahwa OpenShift GitOps termasuk dalam langganan OpenShift tanpa lisensi tambahan.
- [ ] Saya menyebutkan peran Dex dan OAuth internal OpenShift.
- [ ] Saya menyebutkan peran Operator dalam patch CVE dan pembaruan versi.

Pelajaran terkait: [Apa itu ArgoCD?](/advanced-gitops/033-apa-itu-argocd), [TCO dan Strategi](/advanced-gitops/039-tco-dan-strategi).
