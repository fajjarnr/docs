# Mengelola Lingkungan dengan Branch Git

Pola yang umum dipakai untuk mengelola beberapa lingkungan disebut **Environment-per-Branch**. Di `config-repo`, setiap branch berumur panjang mewakili satu lingkungan:

- Branch `staging` merepresentasikan keadaan yang diinginkan lingkungan staging.
- Branch `main` merepresentasikan keadaan yang diinginkan lingkungan produksi.

## Alur promosi dari staging ke produksi

1. **Deploy ke staging.** Pengembang membuat pull request untuk menggabungkan perubahan konfigurasi, misalnya versi aplikasi baru, ke branch `staging`.
2. **Verifikasi.** Setelah digabung, agen GitOps yang memantau klaster staging menerapkan perubahan. Tim menjalankan tes integrasi, tes performa, dan *user acceptance testing* (UAT) di lingkungan staging.
3. **Promosi ke produksi.** Setelah perubahan tervalidasi, dibuat pull request baru untuk menggabungkan branch `staging` ke branch `main`. PR ini membawa seluruh perubahan yang sudah diuji di staging.
4. **Deploy produksi.** Setelah PR ditinjau dan disetujui anggota senior atau lead tim, agen GitOps produksi mendeteksi pembaruan di branch `main` lalu merilis perubahan ke klaster produksi.

## Mengapa pola ini bekerja

Promosi antar lingkungan memakai mekanisme Git yang sama dengan pengembangan kode: branch, pull request, tinjauan, dan riwayat commit. Tidak ada perintah deploy manual ke produksi, dan setiap promosi meninggalkan jejak siapa menyetujui perubahan serta kapan perubahan itu masuk.

## Checklist

- [ ] Saya memahami pemetaan branch `staging` dan `main` ke lingkungan.
- [ ] Saya dapat menjelaskan langkah promosi lewat PR `staging` ke `main`.
- [ ] Saya memahami peran pengujian di staging sebelum promosi.

Pelajaran terkait: [Alur Kerja GitOps dalam Aksi](/advanced-gitops/013-alur-kerja-gitops), [Ringkasan Manajemen Aplikasi dengan GitOps](/advanced-gitops/015-ringkasan-praktik-gitops).
