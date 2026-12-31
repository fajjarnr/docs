# Manfaat Menggunakan Git

Mekanisme Git menghasilkan empat manfaat yang dipakai langsung oleh GitOps.

## Riwayat versi yang lengkap

Git menyimpan catatan setiap perubahan yang tidak bisa ditimpa diam-diam. Anda dapat melihat keadaan berkas pada titik waktu tertentu, sekaligus mengetahui siapa mengubah apa dan mengapa. Riwayat ini menjadi dasar audit perubahan sistem.

## Kolaborasi yang teratur

Branch memungkinkan beberapa pekerjaan berjalan bersamaan tanpa saling mengganggu. Pull request memberi mekanisme resmi untuk tinjauan rekan tim sebelum perubahan digabung, sehingga kualitas dan berbagi pengetahuan berjalan dalam satu alur.

## Penelusuran dan audit

Setiap perubahan terikat pada commit yang memiliki penulis dan waktu pembuatan. Jejak ini membentuk log yang dapat diaudit untuk keperluan keamanan dan kepatuhan, baik pada kode aplikasi maupun pada definisi infrastruktur.

## Pemulihan bencana

Karena setiap kolaborator memiliki salinan repository lengkap, hilangnya server pusat tidak berarti hilangnya proyek. Repository dapat dipulihkan dari salinan lokal mana pun yang masih tersedia. Redundansi ini juga menjadi salah satu alasan Git dipilih sebagai sumber kebenaran tunggal dalam praktik operasional modern.

Git menyediakan fondasi versi, kolaborasi, dan audit yang sama untuk kode aplikasi maupun konfigurasi infrastruktur.

## Checklist

- [ ] Saya menyebutkan empat manfaat Git yang dipakai GitOps.
- [ ] Saya memahami hubungan antara commit, penulis, dan jejak audit.
- [ ] Saya memahami mengapa salinan lokal yang lengkap membantu pemulihan bencana.

Pelajaran terkait: [Apa itu Git dan Mengapa Esensial](/advanced-gitops/005-apa-itu-git), [GitOps dan Infrastructure as Code](/advanced-gitops/010-gitops-dan-iac).
