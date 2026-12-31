# Generator ConfigMap dan Secret

Pada alur manual, memperbarui isi ConfigMap belum tentu memicu restart Pod. Kustomize menyelesaikan masalah ini lewat **Generator**, termasuk `configMapGenerator` dan `secretGenerator`.

## Cara kerja

1. Anda mendefinisikan `configMapGenerator` di `kustomization.yaml`.
2. Setiap kali isi berkas konfigurasi berubah, Kustomize menambahkan hash unik ke nama resource, misalnya `app-settings-f98h2z`.
3. Referensi nama ConfigMap pada Deployment ikut berubah, sehingga OpenShift mendeteksi perbedaan dan menjalankan *rolling update* otomatis.

```yaml
configMapGenerator:
  - name: app-settings
    files:
      - application.properties
```

Mekanisme ini sering disebut *ConfigMap bounce*: aplikasi menjemput konfigurasi terbaru segera setelah deployment, tanpa perintah restart manual dan tanpa risiko Pod tetap memakai nilai lama. `secretGenerator` mengikuti prinsip hash yang sama untuk data rahasia yang dikelola sebagai berkas.

## Checklist

- [ ] Saya menjelaskan hubungan hash nama ConfigMap dan *rolling update*.
- [ ] Saya menyebutkan peran `resources` di overlayproduksi sebagai penunjuk folder Base.
- [ ] Saya mengerjakan kuis bab 15.

Pelajaran terkait: [Anatomi Proyek Kustomize](/advanced-gitops/049-anatomi-proyek-kustomize), [Helm vs. Kustomize](/advanced-gitops/051-helm-vs-kustomize).
