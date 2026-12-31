# Lapisan Integrasi: External Secrets Operator

**External Secrets Operator (ESO)** bukan penyimpanan rahasia. Ia adalah jembatan yang menghubungkan Kubernetes dengan layanan rahasia eksternal, dan menjadi pilihan populer bagi tim yang menginginkan kemampuan Vault tanpa mengelola infrastruktur HashiCorp Vault sendiri.

## Cara kerja

ESO berjalan sebagai controller di OpenShift dan berkomunikasi dengan API eksternal seperti AWS Secrets Manager, Azure Key Vault, atau HashiCorp Vault. Anda mendefinisikan dua objek:

- **SecretStore:** menunjukkan *di mana* rahasia berada beserta kredensial aksesnya.
- **ExternalSecret:** menentukan *apa* yang diambil dan nama Kubernetes Secret yang akan dibuat.

ESO menarik nilai dari backend lalu membuat native Kubernetes Secret yang dikonsumsi aplikasi seperti biasa.

## Kapan memilih ESO

Banyak organisasi sudah membayar Azure Key Vault atau AWS Secrets Manager, sehingga tidak memerlukan rangkaian fitur lengkap HashiCorp Vault. ESO memungkinkan layanan cloud itu dipakai dengan cara yang ramah GitOps dan tidak mengikat aplikasi ke API vendor tertentu.

Untuk kesederhanaan dan pola *secrets-in-git*, pilih SOPS atau Sealed Secrets. Untuk memanfaatkan layanan KMS/cloud yang sudah ada tanpa menggandakan server rahasia, pilih ESO.

## Checklist

- [ ] Saya membedakan SecretStore dan ExternalSecret.
- [ ] Saya memahami ESO sebagai jembatan, bukan penyimpanan rahasia.
- [ ] Saya menjelaskan kapan ESO lebih tepat dibanding SOPS atau Sealed Secrets.

Pelajaran terkait: [SOPS dan Sealed Secrets](/advanced-gitops/075-sops-dan-sealed-secrets), [Matriks Keputusan](/advanced-gitops/077-matriks-keputusan-rahasia).
