# Pola Hibrid: Kustomize Menambal Helm Chart

Di lingkungan OpenShift yang kompleks, tidak harus memilih salah satu. Pola *power user* yang umum adalah **memakai Kustomize untuk menambal hasil render Helm Chart**.

## Skenario

Tim memakai Chart pihak ketiga, misalnya Ingress Controller. Berkas `values.yaml` vendor memungkinkan perubahan image dan jumlah replika, tetapi tidak menyediakan kolom untuk menambahkan anotasi khusus OpenShift pada Service.

## Solusi

1. Jadikan Helm Chart sebagai Base.
2. Gunakan Kustomize untuk meng-*inflate* Chart tersebut menjadi manifest, lalu terapkan patch yang menambahkan anotasi yang dibutuhkan.

Argo CD mendukung pola ini secara native: Anda menentukan sumber Helm lalu membungkusnya dengan lapisan Kustomize untuk penyesuaian akhir yang tidak diantisipasi penulis Chart.

Pola hibrid menghindari keterbatasan daftar variabel Chart. Anda tetap mendapatkan kekuatan pengemasan Helm sekaligus ketajaman patch Kustomize.

## Checklist

- [ ] Saya menjelaskan kapan pola hibrid diperlukan.
- [ ] Saya memahami peran Kustomize sebagai pembungkus sumber Helm di Argo CD.
- [ ] Saya mengerjakan kuis bab 16.

Pelajaran terkait: [Helm vs. Kustomize](/advanced-gitops/051-helm-vs-kustomize), [Referensi Pengemasan](/advanced-gitops/053-referensi-pengemasan).
