# Dari Local Dev ke Dev Cluster

Perjalanan perubahan dimulai dari pengembang yang mengubah versi image kontainer atau batas sumber daya aplikasi. Dalam model berbasis direktori, branch `main` tetap menjadi satu-satunya sumber kebenaran untuk semua lingkungan.

## Langkah kerja

1. **Feature branch.** Pengembang membuat branch berumur pendek dari `main`, misalnya `feat/new-api`.
2. **Pembaruan manifest.** Perubahan dilakukan pada berkas di `/overlays/dev/kustomization.yaml`, bukan pada branch lingkungan terpisah.
3. **Pull request.** PR dibuka ke `main`. Pada titik ini CI menjalankan pengujian otomatis, termasuk `kube-linter` untuk memeriksa kesalahan konfigurasi keamanan dan `kustomize build` untuk memvalidasi YAML.
4. **Merge ke main.** Setelah disetujui, perubahan digabung ke `main`.
5. **Reconciliation.** Pengontrol GitOps mendeteksi bahwa jalur `/overlays/dev` di `main` berubah, lalu menarik keadaan baru ke klaster Dev.

Merge ke `main` memulai siklus, tetapi hanya memengaruhi lingkungan yang jalur direktorinya diubah. Jalur `/overlays/prod` tetap tidak tersentuh sampai ada perubahan tersendiri pada jalur itu.

## Checklist

- [ ] Saya menyebutkan lima langkah dari feature branch sampai klaster Dev.
- [ ] Saya memahami peran `kube-linter` dan `kustomize build` di tahap PR.
- [ ] Saya memahami bahwa pengontrol memantau jalur direktori, bukan branch lingkungan.

Pelajaran terkait: [Promosi ke Test dan Produksi](/advanced-gitops/026-promosi-ke-test-dan-produksi), [Peran Branch dalam Strategi Berbasis Directory](/advanced-gitops/027-peran-branch-dalam-strategi-directory).
