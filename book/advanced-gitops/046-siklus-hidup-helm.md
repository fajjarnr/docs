# Siklus Hidup Helm: Install, Upgrade, Rollback, Uninstall

Helm disebut *package manager*, bukan sekadar perender templat, karena ia menyimpan **riwayat rilis (Release History)** untuk setiap deployment di sebuah namespace.

## Empat operasi utama

| Operasi | Perintah | Efek |
| --- | --- | --- |
| Install | `helm install my-quarkus-app ./my-chart -f values-dev.yaml` | Merender templat dengan nilai Dev dan menciptakan Release pertama di namespace. |
| Upgrade | `helm upgrade my-quarkus-app ./my-chart -f values-dev.yaml` | Membandingkan keadaan baru dengan lama, menerapkan perbedaan, dan membuat Revision baru. |
| Rollback | `helm rollback my-quarkus-app 1` | Kembali ke revisi tertentu yang sebelumnya berhasil. |
| Uninstall | `helm uninstall my-quarkus-app` | Menghapus semua sumber daya Release, termasuk Deployment, Service, Route, dan ConfigMap. |

Flag `--keep-history` pada `helm uninstall` menghapus sumber daya tetapi mempertahankan riwayat rilis.

## Mengapa uninstall lewat Helm penting

Menghapus satu berkas YAML secara manual kerap meninggalkan *ghost resources* seperti Service atau Route yang tidak terpakai. Helm mengetahui seluruh sumber daya yang dimiliki satu Release sehingga pembersihannya menyeluruh.

Dalam alur GitOps, operasi ini umumnya tidak dijalankan langsung dari laptop. Argo CD merender Chart yang sama dan menerapkan hasilnya sebagai satu unit, sementara perubahan nilai dan versi tetap tercatat di Git.

## Checklist

- [ ] Saya membedakan revisi Release Helm dan commit Git.
- [ ] Saya menyebutkan perintah install, upgrade, rollback, dan uninstall.
- [ ] Saya memahami risiko *ghost resources* saat menghapus YAML manual.

Pelajaran terkait: [Anatomi Helm Chart](/advanced-gitops/045-anatomi-helm-chart), [Helm Lanjutan](/advanced-gitops/047-helm-lanjutan-dependensi-crd-dan-hook).
