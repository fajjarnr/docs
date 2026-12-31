# Nilai Strategis Pengemasan

Di lingkungan enterprise, "asalkan bisa jalan" tidak cukup. Pengemasan menyelesaikan empat masalah operasional *Day 2*.

## Pencegahan drift

Perubahan manual lewat konsol OpenShift menciptakan *drift*. Dengan pengemasan, keadaan yang dirender dari Git memiliki versi yang jelas, sehingga pengontrol seperti Argo CD dapat terus membandingkannya dengan keadaan klaster dan mengembalikan penyimpangan.

## Multi-tenansi dan tata kelola

Tim platform dapat menyediakan **Golden Templates** yang menyertakan objek wajib secara bawaan, seperti `NetworkPolicy`, `SecurityContextConstraints` (SCC), dan `ResourceQuota`. Setiap tim pengembang mewarisi kontrol keamanan yang sama tanpa menuliskannya ulang.

## Rollback yang sederhana

Alat pengemasan menyimpan riwayat rilis. Jika deployment baru gagal, tim kembali ke versi paket lengkap sebelumnya yang dikenal baik, bukan mencari satu per satu berkas YAML yang memicu kerusakan.

## Abstraksi kompleksitas

Konfigurasi OpenShift yang rumit, seperti Route dengan TLS khusus atau sidecar Service Mesh, dapat disembunyikan di balik sakelar sederhana pada `values.yaml`. Pengembang yang bukan pakar Kubernetes tetap dapat men-deploy aplikasinya.

Pengemasan mengubah YAML statis menjadi aset dinamis yang menegakkan keamanan dan konsistensi di klaster multi-tenan.

## Checklist

- [ ] Saya menyebutkan peran Golden Templates untuk NetworkPolicy, SCC, dan Quota.
- [ ] Saya menjelaskan bagaimana hasil render berversi mendukung deteksi drift.
- [ ] Saya mengerjakan kuis bab 13.

Pelajaran terkait: [Anatomi Helm Chart](/advanced-gitops/045-anatomi-helm-chart), [Filosofi Kustomize](/advanced-gitops/048-filosofi-kustomize).
