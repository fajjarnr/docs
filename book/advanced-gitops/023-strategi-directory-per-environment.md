# Strategi Directory-per-Environment dan Kustomize

Branch dan repositori terpisah memang mengisolasi lingkungan, tetapi keduanya mudah memicu *configuration drift*. Strategi **Directory-per-Environment** memakai Kustomize atau Helm agar lingkungan Dev dan Prod tetap sedekat mungkin, hanya berbeda pada nilai yang memang wajib berbeda.

## Arsitektur base dan overlay

Alih-alih menduplikasi seluruh manifest Kubernetes untuk tiap lingkungan, struktur direktori dibuat bertingkat:

- `/base` menyimpan template bersama aplikasi, seperti Deployment, Service, dan Ingress yang berlaku untuk semua lingkungan.
- `/overlays/dev` dan `/overlays/prod` tidak berisi manifest penuh, melainkan patch atau nilai yang menimpa base. Misalnya overlay Dev menetapkan `replicas: 1`, sedangkan overlay Prod menetapkan `replicas: 5` dan menambahkan IP LoadBalancer produksi.

## Promosi lewat pelacakan jalur

Promosi bukan `git merge` antar branch, melainkan pembaruan nilai pada jalur tertentu:

1. Pengembang memperbarui tag image di `/overlays/dev/kustomization.yaml`.
2. Pengontrol GitOps mendeteksi perubahan pada jalur itu dan menyelaraskan klaster Dev.
3. Setelah terverifikasi, dibuat pull request untuk memperbarui tag image yang sama di `/overlays/prod/kustomization.yaml`.

## Menghindari merge hell

Pada strategi berbasis branch, perubahan di `main` yang tidak digabung kembali ke `dev` membuat kedua branch menyimpang. Pada strategi berbasis direktori hanya ada satu sumber kebenaran, yaitu branch `main`. Semua orang bekerja di branch yang sama sehingga konflik gabungan antar branch lingkungan tidak muncul.

Satu perintah `ls -R` juga memberi visibilitas menyeluruh atas konfigurasi setiap lingkungan. Pendekatan ini mendorong standardisasi lewat `/base`, sehingga konfigurasi *snowflake* lebih sulit menyusup ke produksi.

Directory-per-environment memperlakukan infrastruktur sebagai komposisi, bukan salinan. Strategi ini mendukung *Trunk-Based Development*, di mana `main` menjadi satu-satunya sumber kebenaran yang dipantau pengontrol untuk semua klaster.

## Checklist

- [ ] Saya membedakan isi `/base` dan `/overlays`.
- [ ] Saya memahami promosi sebagai pembaruan nilai pada jalur direktori, bukan merge branch.
- [ ] Saya dapat menjelaskan mengapa strategi ini mengurangi konflik gabungan.

Pelajaran terkait: [Dari Local Dev ke Dev Cluster](/advanced-gitops/025-dari-local-dev-ke-dev-cluster), [Referensi: Strategi Lingkungan](/advanced-gitops/024-referensi-strategi-lingkungan).
