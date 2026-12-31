# Mengapa GitOps? Keuntungan yang Nyata

Mengadopsi GitOps berarti mengubah alur kerja, bukan sekadar mengganti alat. Keuntungannya muncul dari cara perubahan diajukan, ditinjau, dicatat, dan diselaraskan ke lingkungan nyata.

## Produktivitas dan kecepatan

Model deklaratif di Git memungkinkan tim mengelola infrastruktur dan aplikasi lewat pull request yang sudah akrab. Tidak ada lagi rangkaian perintah manual yang berbeda antar lingkungan. Hambatan antar tim berkurang karena permintaan perubahan mengikuti satu jalur yang sama.

## Pengalaman pengembang

Pengembang memakai alur Git yang sudah mereka pakai sehari-hari. Mereka tidak perlu mempelajari seperangkat alat operasional terpisah atau mendapatkan akses command line langsung ke produksi. Sebuah `git push` memicu proses pengiriman, sementara tinjauan dan persetujuan tetap berada di pull request.

## Keandalan dan pemulihan

Karena Git menyimpan seluruh keadaan sistem dengan versi, kembali ke keadaan stabil sebelumnya cukup dengan `git revert`. Waktu pemulihan (Mean Time to Recovery atau MTTR) menjadi lebih singkat dibanding memperbaiki manual lingkungan yang sudah menyimpang.

## Keamanan dan jejak audit

Fitur keamanan Git seperti penandatanganan commit dan log audit ikut berlaku pada perubahan infrastruktur. Akses langsung ke klaster Kubernetes lewat `kubectl` dapat dibatasi. Setiap perubahan wajib melewati pull request yang ditinjau rekan tim, sehingga siapa mengubah apa dan kapan tercatat jelas untuk keperluan kepatuhan.

## Konsistensi dan standarisasi

Keadaan yang diinginkan dideklarasikan di Git. Agen otomatis terus menyelaraskan lingkungan nyata ke keadaan tersebut. Ini menghilangkan *configuration drift*, yaitu kondisi umum saat produksi perlahan berbeda dari konfigurasi resmi akibat perubahan manual yang tidak tercatat.

## Ringkasnya

GitOps memakai kekuatan Git untuk membuat pengelolaan aplikasi dan infrastruktur lebih cepat, lebih dapat dipulihkan, lebih aman, dan lebih konsisten.

## Checklist

- [ ] Saya dapat menjelaskan mengapa `git revert` mempermudah rollback.
- [ ] Saya memahami bagaimana pull request membatasi akses langsung ke produksi.
- [ ] Saya dapat menjelaskan penyebab dan pencegahan *configuration drift*.

Pelajaran terkait: [Ringkasan Pengantar GitOps](/advanced-gitops/003-ringkasan-pengantar-gitops), [GitOps vs. CI/CD Tradisional](/advanced-gitops/009-gitops-vs-cicd-tradisional).
