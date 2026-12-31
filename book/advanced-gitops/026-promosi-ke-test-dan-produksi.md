# Promosi ke Test dan Produksi

Dalam model berbasis direktori, promosi adalah **transfer metadata**. Yang dipindahkan bukan kode antar branch, melainkan nilai seperti tag image atau jumlah replika antar folder dalam satu branch `main`.

## Anatomi PR promosi

Ketika versi dinaikkan dari Dev ke Produksi, pull request baru dibuat dan biasanya hanya mengubah satu berkas seperti `kustomization.yaml` atau `values.yaml`. Diff yang diharapkan kecil dan jelas:

```diff
# overlays/prod/kustomization.yaml
 images:
 - name: my-app
-  newTag: v1.1.0
+  newTag: v1.2.0
```

PR sebaiknya menyertakan tautan ke hasil pengujian klaster Dev atau tiket proyek sebagai bukti bahwa versi tersebut sudah divalidasi di tahap sebelumnya.

## Tiga cara menjalankan perpindahan

| Metode | Proses | Cocok untuk |
| --- | --- | --- |
| Manual berbasis Git | Insinyur DevOps membuat branch, mengubah folder `/prod`, lalu membuka PR | Lingkungan kepatuhan tinggi yang mewajibkan persetujuan empat mata |
| CI-driven auto-commit | Pipeline CI selesai membangun dan memverifikasi Dev, lalu memakai akun teknis untuk meng-commit tag baru ke `/prod` | Tim berkecepatan tinggi dengan pengujian otomatis yang kuat |
| Controller-driven | Alat seperti Argo CD Image Updater memantau registry dan memperbarui Git saat tag produksi muncul | Tim yang ingin meminimalkan penyuntingan YAML manual |

## Perbedaan lingkungan tetap terjaga

Karena `/base` tetap identik dan tiap overlay menyimpan penyesuaiannya sendiri, promosi hanya menyentuh bidang seperti `imageTag`. Misalnya `debug: true` di overlay Dev dan `debug: false` dengan `replicas: 10` di overlay Prod tetap utuh saat tag image diperbarui.

## Rollback instan dengan git revert

Jika promosi ke produksi memicu insiden, buka riwayat Git lalu jalankan `git revert` pada commit promosi. Tindakan itu menciptakan commit baru yang mengembalikan keadaan sebelumnya. Pengontrol melihat *Desired State* yang lama dan memicu rollout ke versi terakhir yang dikenal baik dalam hitungan detik, bukan menunggu rebuild dan redeploy manual. `git revert` juga menjaga jejak audit karena riwayat tidak dihapus.

Promosi menyelaraskan keadaan yang diinginkan lingkungan yang lebih tinggi dengan keadaan yang sudah divalidasi di lingkungan sebelumnya. Karena keduanya berada di folder pada branch yang sama, seluruh riwayat infrastruktur membentuk satu linimasa kronologis.

## Checklist

- [ ] Saya memahami promosi sebagai perubahan nilai pada folder `/prod`, bukan merge branch.
- [ ] Saya menyebutkan tiga metode promosi dan kasus penggunaannya.
- [ ] Saya dapat menjelaskan mengapa `git revert` cocok untuk rollback produksi.

Pelajaran terkait: [Peran Branch dalam Strategi Berbasis Directory](/advanced-gitops/027-peran-branch-dalam-strategi-directory), [GitOps Fundamentals: Alur Kerja](/advanced-gitops/013-alur-kerja-gitops).
