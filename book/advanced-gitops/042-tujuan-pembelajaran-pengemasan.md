# Tujuan Pembelajaran: Pengemasan Aplikasi dengan Helm dan Kustomize

Bagian ini melanjutkan modul **Advanced GitOps** dengan materi **Advanced GitOps: Helm & Kustomize** dari Red Hat. Fokusnya adalah menjadikan pengemasan aplikasi sebagai sumber kebenaran yang dapat diparameterisasi, diberversi, dan diselaraskan ke klaster OpenShift tanpa duplikasi berkas YAML.

## Yang akan Anda kuasai

Setelah menyelesaikan bagian ini, Anda akan mampu:

- Membenarkan penggunaan pengemasan aplikasi dibanding YAML statis untuk mencegah drift, menyederhanakan rollback, dan menegakkan tata kelola multi-tenan.
- Menyusun Helm Chart memakai Go templating, dependensi sub-chart, CRD, dan lifecycle hook untuk mengotomatisasi rilis Kubernetes.
- Merancang struktur direktori Kustomize *base-and-overlay* untuk menambal konfigurasi lingkungan tanpa mengubah atau menduplikasi YAML sumber.
- Memakai `configMapGenerator` dan `secretGenerator` agar perubahan konfigurasi memicu *rolling update* otomatis.
- Memilih antara Helm, Kustomize, atau pola hibrid saat menangani chart pihak ketiga dan layanan internal.

## Cara belajar

Setiap bab ditutup kuis dua pertanyaan yang berasal dari *knowledge check* sumber kursus. Bagian terakhir membahas matriks perbandingan dan pola hibrid yang paling sering dipakai di OpenShift.

> [!TIP]
> Bagian ini mengandalkan konsep repositori konfigurasi dan ArgoCD dari bab sebelumnya. Jika perlu, tinjau [Alur Kerja GitOps dalam Aksi](/advanced-gitops/013-alur-kerja-gitops).

## Checklist

- [ ] Saya memahami peran pengemasan sebagai kontrak antara Git dan OpenShift.
- [ ] Saya membedakan pendekatan templating Helm dan patching Kustomize.
- [ ] Saya siap mengerjakan kuis di akhir tiap bab.

Pelajaran terkait: [Mengapa Pengemasan Penting](/advanced-gitops/043-mengapa-pengemasan-penting), [Helm vs. Kustomize](/advanced-gitops/051-helm-vs-kustomize).
