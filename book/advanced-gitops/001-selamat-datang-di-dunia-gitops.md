# Selamat datang di dunia GitOps

Proses deploy yang rumit dan rawan salah kerap muncul saat aplikasi dan infrastruktur dikelola secara terpisah. Perubahan kecil bisa memerlukan banyak langkah manual, akses langsung ke lingkungan produksi, dan pencatatan yang tercecer. GitOps menawarkan jalur yang lebih terukur dengan memakai mekanisme Git yang sudah dikenal tim pengembang.

## Inti pergeseran

Dalam GitOps, keadaan sistem yang diinginkan dideklarasikan di repositori Git. Setiap perubahan melewati commit dan pull request yang dapat ditinjau rekan tim. Agen otomatis di dalam lingkungan target terus membandingkan keadaan nyata dengan keadaan di Git lalu menyelaraskannya.

Dengan begitu, Git bukan hanya menyimpan kode aplikasi. Git menyimpan keadaan infrastruktur dan konfigurasi yang harus dijalankan. Riwayat commit menjadi riwayat perubahan sistem, dan revert-commit menjadi jalur kembali ke versi sebelumnya.

## Yang dibahas lebih dulu

Sebelum melihat langkah teknisnya, kita menjawab pertanyaan "mengapa" terlebih dahulu:

- Apa keuntungan nyata GitOps bagi tim pengembang dan operasi.
- Mengapa Git menjadi fondasi yang cocok untuk tugas ini.
- Di mana posisi GitOps dibanding CI/CD tradisional dan IaC.
- Bagaimana alur kerja dari commit kode sampai deploy ke klaster berjalan.

## Keuntungan yang akan dibahas

Model ini memakai alat yang sudah familiar untuk mempercepat pengiriman, mempermudah rollback, membatasi akses langsung ke produksi, dan menghilangkan penyimpangan konfigurasi yang muncul akibat perubahan manual yang tidak tercatat.

## Checklist

- [ ] Saya memahami masalah yang coba diselesaikan GitOps.
- [ ] Saya dapat menjelaskan peran repositori Git sebagai sumber kebenaran tunggal.
- [ ] Saya tahu bahwa agen otomatis menjaga keadaan sistem agar cocok dengan Git.

Pelajaran terkait: [Mengapa GitOps? Keuntungan yang Nyata](/advanced-gitops/002-mengapa-gitops), [GitOps vs. CI/CD Tradisional](/advanced-gitops/009-gitops-vs-cicd-tradisional).
