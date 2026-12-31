# Strategi Branch-per-Environment

Satu repositori Git menyimpan beberapa branch berumur panjang yang masing-masing mewakili satu lingkungan, misalnya `dev`, `staging`, dan `main` atau `prod`. Pengontrol GitOps memantau branch tertentu dan menyelaraskan klaster yang sesuai.

## Cara kerja

Pengembang menggabungkan pull request ke branch `dev`, sehingga pengontrol memperbarui klaster Dev. Untuk mempromosikan perubahan ke produksi, dibuka pull request dari `dev` ke `main`. Perbedaan antar lingkungan dapat dilihat dengan `git diff dev..main`.

## Kelebihan

Pola ini mudah dipahami tim yang sudah terbiasa dengan GitFlow. Model mentalnya sederhana dan cocok untuk tim kecil atau prototipe cepat.

## Risiko kebocoran izin

Pada banyak penyedia Git, sulit memberi pengembang akses tulis ke branch `dev` sekaligus melarang akses ke branch `main` dalam satu repositori yang sama. Pipeline CI/CD sering berbagi secret dan token untuk seluruh repositori, sehingga radius dampaknya lebih besar. Audit keamanan enterprise biasanya menuntut pemisahan yang lebih tegas.

Branch-per-environment memang intuitif, tetapi sering kesulitan memenuhi pemisahan tanggung jawab yang ketat saat skala dan persyaratan kepatuhan bertambah.

## Checklist

- [ ] Saya memahami pemetaan branch ke klaster pada strategi ini.
- [ ] Saya menyebutkan risiko berbagi izin dan token dalam satu repositori.
- [ ] Saya tahu kapan strategi ini masih masuk akal dan kapan tidak.

Pelajaran terkait: [Strategi Repository-per-Environment](/advanced-gitops/022-strategi-repository-per-environment), [Strategi Directory-per-Environment](/advanced-gitops/023-strategi-directory-per-environment).
