# Helm Lanjutan: Dependensi, CRD, dan Install Flow

Aplikasi nyata sering bergantung pada layanan lain, memerlukan tipe objek baru, atau butuh langkah persiapan sebelum dan sesudah rilis. Helm menyediakan tiga mekanisme untuk kasus ini.

## Dependensi sub-chart

Aplikasi Quarkus mungkin memerlukan database PostgreSQL. Dependensi dideklarasikan di `Chart.yaml`, lalu `helm dependency update` mengunduhnya ke folder `charts/`. Aplikasi dan database dikelola sebagai satu unit dengan versi yang tersinkron.

## CRD di folder `crds/`

Custom Resource Definitions memperluas API OpenShift. Helm memasang CRD dari folder `crds/` lebih dulu, tetapi **sengaja tidak memperbarui atau menghapusnya** saat upgrade atau uninstall. Penghapusan CRD akan menghapus seluruh instance resource itu di klaster, sehingga risikonya besar. Jika CRD sering berubah, kelola siklus hidupnya secara terpisah dari Chart aplikasi.

## Lifecycle hook

Hook berupa Kubernetes Job di folder `templates/` dengan anotasi `helm.sh/hook`. Hook memungkinkan tindakan seperti backup database sebelum migrasi, *smoke test* setelah rilis, atau pemberitahuan eksternal.

| Hook | Waktu berjalan | Kasus penggunaan |
| --- | --- | --- |
| `pre-install` | Setelah templat dirender, sebelum sumber daya dibuat | Membuat namespace atau memuat secret dari vault eksternal |
| `post-install` | Setelah semua sumber daya berhasil dimuat | Menjalankan Pod *smoke test* |
| `pre-upgrade` | Sebelum sumber daya diperbarui | Backup database atau mengaktifkan mode perawatan |
| `post-upgrade` | Setelah semua sumber daya diperbarui | Membersihkan cache Redis atau mengirim notifikasi |
| `pre-delete` | Sebelum sumber daya dihapus | Menguras antrean atau mengekspor log |
| `post-delete` | Setelah sumber daya dihapus | Menghapus entri DNS atau catatan LoadBalancer eksternal |

Contoh Job backup sebelum upgrade:

```yaml
apiVersion: batch/v1
kind: Job
metadata:
  name: {{ .Release.Name }}-backup
  annotations:
    "helm.sh/hook": pre-upgrade
    "helm.sh/hook-delete-policy": hook-succeeded
spec:
  template:
    spec:
      containers:
        - name: db-backup
          image: postgres:13
          command: ["/bin/sh", "-c", "pg_dump -h db-host my_db > /mnt/backup/pre-upgrade.sql"]
      restartPolicy: Never
```

Jika Job `pre-upgrade` gagal, Helm menghentikan upgrade, Pod aplikasi tidak diperbarui, dan rilis ditandai `FAILED`.

## Urutan pemasangan

1. CRD dari `crds/`.
2. Hook `pre-install` untuk menyiapkan lingkungan.
3. Secret, ConfigMap, dan Storage sebelum Deployment.
4. Hook `post-install` setelah aplikasi berjalan.

Hook mengubah deployment menjadi alur kerja yang mencakup langkah persiapan dan pembersihan yang sebelumnya dikerjakan manual.

## Checklist

- [ ] Saya menjelaskan mengapa Helm tidak menghapus CRD saat uninstall.
- [ ] Saya menyebutkan dampak kegagalan hook `pre-upgrade`.
- [ ] Saya menyebutkan urutan CRD, pre-install, resource utama, dan post-install.
- [ ] Saya mengerjakan kuis bab 14.

Pelajaran terkait: [Siklus Hidup Helm](/advanced-gitops/046-siklus-hidup-helm), [Filosofi Kustomize](/advanced-gitops/048-filosofi-kustomize).
