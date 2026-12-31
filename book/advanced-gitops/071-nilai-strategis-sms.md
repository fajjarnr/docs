# Nilai Strategis Secret Management System

Bagi pemimpin teknis, SMS bukan sekadar "kotak kata sandi", melainkan mesin mitigasi risiko yang menjadi kewajiban bagi GitOps produksi.

## Satu sumber kebenaran

Tanpa SMS terpusat, rahasia tersebar di variabel CI/CD, berkas `.env` lokal, dan berbagai konsol cloud. Saat kata sandi database berubah, pembaruan hanya perlu dilakukan di satu tempat agar seluruh armada mengikutinya.

## Rahasia dinamis dan pembatasan dampak

Kata sandi statis yang bertahan bertahun-tahun membawa risiko tinggi. SMS seperti HashiCorp Vault dapat menghasilkan **Dynamic Secrets** berupa kredensial sesuai permintaan yang kedaluwarsa otomatis, misalnya setelah satu jam. Jika sebuah Pod dikompromikan, penyerang hanya memperoleh kredensial berumur pendek, sehingga *blast radius* menyusut drastis.

## Rotasi otomatis untuk kepatuhan

Standar seperti SOC2, PCI-DSS, dan HIPAA mewajibkan rotasi kredensial berkala. Melakukannya secara manual di lingkungan GitOps rawan salah dan lambat. SMS mengotomatisasi rotasi tanpa campur tangan pengembang.

## Pemisahan tanggung jawab

- **Tim keamanan** mengelola SMS, kebijakan akses, dan kunci enkripsi.
- **Tim platform/DevOps** mengelola manifest GitOps dan penunjuk rahasia.
- **Pengembang** cukup mengonsumsi rahasia lewat kode aplikasi atau variabel lingkungan.

SMS mengubah keamanan dari hambatan manual menjadi layanan otomatis yang terpusat.

## Checklist

- [ ] Saya menjelaskan perbedaan rahasia statis dan rahasia dinamis.
- [ ] Saya menyebutkan peran rotasi otomatis untuk SOC2, PCI-DSS, dan HIPAA.
- [ ] Saya mengerjakan kuis bab 22.

Pelajaran terkait: [Deployment Vault di OpenShift](/advanced-gitops/072-deployment-dan-arsitektur-vault).
