# Tujuan Pembelajaran: Manajemen Aplikasi dengan GitOps

Bagian ini memperlihatkan GitOps dalam alur kerja nyata, dari perubahan kode sampai promosi rilis ke produksi.

## Yang akan Anda kuasai

Setelah menyelesaikan bagian ini, Anda akan mampu:

- Mendeskripsikan urutan peristiwa dalam alur kerja GitOps, dari commit kode hingga deploy di klaster.
- Memberikan contoh bertahap pengelolaan siklus hidup aplikasi, dari deploy hingga pembaruan.
- Menjelaskan pola umum pengelolaan beberapa lingkungan, misalnya staging dan produksi, dengan branch Git.
- Merangkum langkah praktis alur kerja GitOps.
- Merangkum strategi branching untuk memisahkan lingkungan.

## Peta bagian

Alur kerja memisahkan repositori aplikasi dan repositori konfigurasi. Setelah itu, pola *Environment-per-Branch* menunjukkan cara mempromosikan perubahan dari staging ke produksi tanpa akses manual ke klaster.

## Checklist

- [ ] Saya memahami perbedaan repositori aplikasi dan repositori konfigurasi.
- [ ] Saya tahu bahwa merge pull request di repositori konfigurasi menjadi pemicu deploy.
- [ ] Saya siap mengikuti contoh promosi staging ke produksi.

Pelajaran terkait: [Alur Kerja GitOps dalam Aksi](/advanced-gitops/013-alur-kerja-gitops), [Mengelola Lingkungan dengan Branch Git](/advanced-gitops/014-mengelola-lingkungan-dengan-branch).
