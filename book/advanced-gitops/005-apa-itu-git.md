# Apa itu Git dan Mengapa Esensial

Git adalah **Distributed Version Control System (DVCS)**, sistem kontrol versi terdistribusi. Pada sistem terpusat, seluruh riwayat berada di satu server. Pada Git, setiap pengembang menyimpan salinan lengkap riwayat proyek di mesin lokalnya. Operasi seperti melihat riwayat, membuat commit, dan membandingkan perubahan berjalan cepat serta bisa dilakukan tanpa koneksi jaringan.

## Istilah inti

| Istilah | Makna |
| --- | --- |
| Repository (repo) | Basis data yang menyimpan seluruh file, riwayat, dan informasi versi sebuah proyek. |
| Commit | Snapshot repository pada satu titik waktu. Setiap commit memiliki ID unik dan pesan yang menjelaskan perubahan, sehingga membentuk linimasa proyek. |
| Branch | Jalur pengembangan yang mandiri. Branch dipakai untuk mengerjakan fitur atau perbaikan tanpa mengganggu cabang utama (`main` atau `master`). |
| Merge / Pull Request (PR) | Proses menggabungkan perubahan dari satu branch ke branch lain. PR adalah usulan resmi yang membuka ruang tinjauan dan diskusi sebelum perubahan digabung. |

## Mengapa ini penting bagi GitOps

Commit memberi titik pemulihan yang jelas. Branch memungkinkan perubahan konfigurasi disiapkan tanpa langsung mengubah produksi. Pull request memberi titik persetujuan yang bisa diaudit sebelum perubahan diterapkan. Ketiga mekanisme ini dipakai ulang oleh GitOps untuk mengelola infrastruktur, bukan hanya kode aplikasi.

## Checklist

- [ ] Saya dapat menjelaskan perbedaan DVCS dan sistem kontrol versi terpusat.
- [ ] Saya dapat membedakan repository, commit, branch, dan pull request.
- [ ] Saya memahami peran pull request sebagai titik tinjauan sebelum perubahan masuk.

Pelajaran terkait: [Manfaat Menggunakan Git](/advanced-gitops/006-manfaat-git), [Mengapa GitOps? Keuntungan yang Nyata](/advanced-gitops/002-mengapa-gitops).
