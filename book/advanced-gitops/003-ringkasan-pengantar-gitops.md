# Ringkasan Pengantar GitOps

Bagian ini merangkum definisi, prinsip inti, dan manfaat GitOps sebelum masuk ke fondasi Git.

## Poin yang perlu diingat

1. GitOps adalah kerangka operasional yang memperluas praktik DevOps seperti version control, kolaborasi, dan CI/CD ke pengelolaan infrastruktur serta aplikasi.
2. Prinsip intinya adalah menetapkan repositori Git sebagai sumber kebenaran tunggal untuk keadaan sistem yang diinginkan.
3. Keandalan meningkat terutama karena rollback dapat dilakukan dengan mengembalikan commit sebelumnya.
4. Keamanan menguat karena setiap perubahan konfigurasi wajib melewati pull request yang dapat diaudit.
5. Agen penyelarasan otomatis menghilangkan *configuration drift* sehingga keadaan sistem nyata cocok dengan Git.

GitOps memberi cara deklaratif dan berversi untuk mengelola sistem, dengan dampak langsung pada kecepatan, keamanan, dan stabilitas.

## Kaitan ke bagian berikutnya

Semua manfaat itu bertumpu pada perilaku Git: riwayat yang tidak berubah, branch untuk pekerjaan paralel, dan pull request untuk tinjauan. Bagian berikutnya membahas mekanisme tersebut.

## Checklist

- [ ] Saya dapat mendefinisikan GitOps dalam satu kalimat.
- [ ] Saya menyebutkan sumber kebenaran tunggal dalam GitOps.
- [ ] Saya menyebutkan minimal tiga manfaat GitOps beserta mekanismenya.
- [ ] Saya mengerjakan kuis bagian pengantar.

Pelajaran terkait: [Apa itu Git dan Mengapa Esensial](/advanced-gitops/005-apa-itu-git), [Manfaat Menggunakan Git](/advanced-gitops/006-manfaat-git).
