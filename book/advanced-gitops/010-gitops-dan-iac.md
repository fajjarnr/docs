# GitOps dan Infrastructure as Code

**Infrastructure as Code (IaC)** adalah praktik mengelola dan menyediakan infrastruktur lewat berkas definisi yang dapat dibaca mesin, seperti Terraform, Ansible, atau manifest Kubernetes YAML, alih-alih konfigurasi manual pada perangkat keras atau antarmuka interaktif.

Apakah GitOps sekadar nama lain untuk IaC? Bukan. GitOps adalah penerapan IaC dengan aturan yang lebih spesifik.

## "Apa" dan "bagaimana"

- IaC menentukan **apa**: infrastruktur didefinisikan sebagai kode.
- GitOps menentukan **bagaimana**: ada cara tertentu untuk menyimpan, meninjau, dan menerapkan kode tersebut.

## Dua tambahan GitOps di atas IaC

### Git sebagai sumber kebenaran tunggal

IaC dapat dijalankan tanpa Git, tetapi GitOps mewajibkan repositori Git sebagai satu-satunya sumber kebenaran. Tidak ada `terraform apply` atau `kubectl apply` yang dijalankan langsung dari laptop pengembang. Setiap perubahan harus melewati commit dan pull request.

### Penyelarasan berkelanjutan

GitOps memerlukan agen otomatis yang terus membandingkan keadaan yang dideklarasikan di Git dengan keadaan sistem nyata, lalu memperbaiki selisihnya. Loop kontrol ini menjadi bagian inti GitOps, meski bukan persyaratan ketat dari IaC itu sendiri.

GitOps tidak menggantikan IaC. Ia memakai prinsip IaC dan menambahkan alur kerja berbasis Git serta loop penyelarasan berkelanjutan.

## Checklist

- [ ] Saya dapat mendefinisikan IaC dan menyebutkan contoh alatnya.
- [ ] Saya memahami hubungan "IaC adalah apa, GitOps adalah bagaimana".
- [ ] Saya menyebutkan dua komponen yang ditambahkan GitOps di atas IaC.

Pelajaran terkait: [GitOps vs. CI/CD Tradisional](/advanced-gitops/009-gitops-vs-cicd-tradisional), [Ringkasan GitOps dalam Lanskap Ops](/advanced-gitops/011-ringkasan-gitops-ops).
