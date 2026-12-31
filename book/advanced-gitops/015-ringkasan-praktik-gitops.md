# Ringkasan Manajemen Aplikasi dengan GitOps

## Poin yang perlu diingat

1. Alur kerja GitOps memisahkan proses CI aplikasi dari proses deploy. Keduanya bertemu di repositori konfigurasi.
2. Deploy menjadi tindakan deklaratif: agen di dalam klaster menyelaraskan keadaan klaster berdasarkan perubahan yang digabung ke `config-repo`.
3. Merge pull request pada konfigurasi deklaratif berfungsi sebagai "airlock" dan pemicu deploy yang dapat diaudit.
4. Pola *Environment-per-Branch* memetakan lingkungan seperti staging dan produksi ke branch berbeda di repositori konfigurasi.
5. GitOps memberi kerangka praktis dan dapat ditelusuri untuk mengelola siklus hidup aplikasi, dari perubahan kode sampai rilis produksi.

## Penutup materi

Anda telah menelusuri motivasi GitOps, fondasi Git, perbandingannya dengan CI/CD tradisional dan IaC, serta alur kerja praktisnya. Gunakan kuis akhir untuk memeriksa pemahaman keseluruhan sebelum beralih ke bahasan lanjutan seperti Argo CD atau Flux.

## Checklist

- [ ] Saya dapat menggambar alur `app-repo` ke `config-repo` ke klaster.
- [ ] Saya memahami peran pull request sebagai pemicu dan jejak persetujuan.
- [ ] Saya siap mengerjakan kuis penilaian akhir.

Pelajaran terkait: [Kuis: Penilaian Akhir GitOps Fundamentals](/advanced-gitops/017-penilaian-akhir), [Referensi](/advanced-gitops/016-referensi).
