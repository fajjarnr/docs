# Enkripsi Sisi Klien: Mozilla SOPS dan Sealed Secrets

Jika tim ingin rahasia tetap berada di repositori Git dalam bentuk terenkripsi, pendekatannya adalah **enkripsi sisi klien**. Ini sering menjadi pola awal karena infrastrukturnya paling sedikit.

## Mozilla SOPS

SOPS adalah editor berkas terenkripsi yang mendukung YAML, JSON, dan berkas Env.

- **Cara kerja:** CLI lokal mengenkripsi hanya nilai tertentu memakai kunci dari Cloud KMS (AWS, Azure, GCP) atau PGP. Kunci berkas tetap terlihat jelas.
- **Alur GitOps:** YAML terenkripsi di-commit ke Git. Controller di klaster, seperti Flux atau plugin Argo CD, mendekripsi saat deployment memakai kunci yang tersimpan di klaster.
- **Kelebihan:** ramah diff karena hanya nilai yang terenkripsi; tidak ada server terpusat yang dikelola.
- **Kekurangan:** mengelola kunci PGP atau peran Cloud IAM untuk setiap pengembang dapat menjadi hambatan.

## Bitnami Sealed Secrets

Sealed Secrets adalah pendekatan Kubernetes-native untuk enkripsi satu arah.

- **Cara kerja:** controller di klaster menghasilkan pasangan kunci publik/privat. Pengembang memakai `kubeseal` dan kunci publik untuk mengubah Secret menjadi custom resource `SealedSecret`.
- **Alur GitOps:** `SealedSecret` aman di-commit ke Git. Hanya controller di klaster yang memiliki kunci privat untuk mengembalikannya menjadi Kubernetes Secret biasa.
- **Kelebihan:** penyiapan sangat sederhana; *seal once, deploy anywhere* dalam klaster yang sama.
- **Kekurangan:** jika klaster atau kunci privat hilang, seluruh rahasia tidak dapat dibuka. Tidak memiliki rotasi dan *dynamic secrets* seperti Vault.

Keduanya menyelesaikan masalah "rahasia di Git" tanpa server rahasia terpusat, tetapi menuntut pengelolaan kunci enkripsi yang disiplin dan tidak menyediakan pembuatan rahasia dinamis.

## Checklist

- [ ] Saya membedakan alur enkripsi SOPS dan Sealed Secrets.
- [ ] Saya menyebutkan risiko kehilangan kunci privat Sealed Secrets.
- [ ] Saya mengerjakan kuis bab 24.

Pelajaran terkait: [External Secrets Operator](/advanced-gitops/076-external-secrets-operator), [Matriks Keputusan](/advanced-gitops/077-matriks-keputusan-rahasia).
