# Strategi Repository-per-Environment

Strategi ini memakai repositori Git yang benar-benar terpisah untuk tiap tahap, misalnya `infra-dev` dan `infra-prod`. Manifest deployment disimpan di silo masing-masing.

## Cara kerja

Promosi perubahan dilakukan dengan menyalin manifest atau memperbarui tag versi dari repositori Dev ke repositori Prod. Karena repositorinya berbeda, tidak ada perbandingan `git diff` langsung antar lingkungan.

## Kelebihan: isolasi kuat

Setiap repositori dapat memakai peran IAM atau kunci SSH yang berbeda. Pengembang bisa menjadi admin di `infra-dev` tanpa memiliki akses lihat pun ke `infra-prod`. Pemisahan ini memenuhi persyaratan kepatuhan seperti SOC2 atau PCI dan menjadi pilihan yang kuat di industri teratur.

## Kekurangan: utang visibilitas

Tanpa alat atau dashboard tambahan, sulit melacak versi mana yang tepatnya berjalan di tiap lingkungan. Tidak ada cara sederhana untuk membedakan isi dua repositori, sehingga tim membutuhkan proses atau perkakas eksternal untuk menjaga gambaran menyeluruh.

Repositori terpisah memberi batas keamanan paling tegas, tetapi mengorbankan kemudahan melihat seluruh keadaan sistem dalam satu tempat.

## Checklist

- [ ] Saya memahami bagaimana IAM atau kunci SSH dipisahkan antar repositori.
- [ ] Saya menyebutkan kelemahan utama berupa sulitnya pelacakan versi lintas lingkungan.
- [ ] Saya dapat membandingkan strategi ini dengan branch-per-environment.

Pelajaran terkait: [Strategi Branch-per-Environment](/advanced-gitops/021-strategi-branch-per-environment), [Strategi Directory-per-Environment](/advanced-gitops/023-strategi-directory-per-environment).
