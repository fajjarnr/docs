# Keamanan Tekton dan Integrasi Eksternal

Pipeline sering perlu menarik kode privat atau mengunggah image ke registry. Tekton tidak menyimpan database kredensial sendiri; ia bertindak sebagai perantara antara Task dan Kubernetes Secret.

## Alur kredensial

1. **Secret:** Anda membuat Kubernetes Secret berisi token Git atau kata sandi registry.
2. **ServiceAccount:** Secret itu dilampirkan pada ServiceAccount tertentu.
3. **Run:** saat memulai `PipelineRun`, Anda menentukan ServiceAccount yang dipakai pipeline itu.

## Pencocokan kredensial berbasis domain

Tekton memakai anotasi pada metadata Secret untuk menentukan tujuan yang diizinkan. Sebuah Secret untuk `github.com` hanya diberikan ketika Task mengakses domain itu, sehingga token Git tidak secara tidak sengaja terkirim ke registry image.

Model ini memastikan pipeline hanya memperoleh akses ke alat pihak ketiga yang secara eksplisit diizinkan, memakai mekanisme RBAC dan Secret bawaan Kubernetes alih-alih sistem identitas terpisah.

## Checklist

- [ ] Saya menyebutkan alur Secret, ServiceAccount, dan PipelineRun.
- [ ] Saya memahami fungsi anotasi domain pada Secret.

Pelajaran terkait: [Integrasi Git Aman](/advanced-gitops/061-integrasi-git-aman-ssh-vs-pat).
