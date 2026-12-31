# Pipeline-as-Code (PaC)

Untuk mencapai kematangan GitOps, definisi pipeline harus mengikuti dinamika kode yang dibangunnya. Di OpenShift Pipelines, **Pipeline-as-Code (PaC)** memungkinkan klaster "mendengarkan" repositori Git lewat resource **Repository**.

## Peran Repository CR

- **Jembatan:** menentukan URL Git yang dipantau dan Secret untuk *webhook handshake*.
- **Filter:** menentukan event yang memicu pipeline, seperti `pull_request` atau `push`, serta branch yang diizinkan, misalnya `main` atau `feature/*`.

## Alur definisi dalam repositori

1. Definisi pipeline disimpan di direktori `.tekton/` pada branch yang bersangkutan.
2. Jika pengembang memperbarui definisi di feature branch, hanya branch itu yang memakai logika baru, sehingga perubahan CI/CD dapat diuji tanpa merusak pipeline produksi di `main`.
3. Saat Pull Request dibuat, PaC mencegat *payload* Git, mengambil YAML pipeline dari commit tersebut, lalu menjalankannya.
4. Status `Pending`, `Success`, atau `Failure` dilaporkan kembali ke antarmuka GitHub/GitLab, dan Git dapat dikonfigurasi menolak merge bila pipeline gagal.

PaC menjadi jembatan berversi dan berbasis event antara penyedia Git dan Kubernetes, sehingga setiap perubahan kode divalidasi oleh pipeline yang didefinisikan tepat pada titik waktu itu.

## Checklist

- [ ] Saya menjelaskan peran Repository CR dalam PaC.
- [ ] Saya memahami fungsi direktori `.tekton/` dan pelaporan status ke PR.
- [ ] Saya mengerjakan kuis bab 19.

Pelajaran terkait: [Konsol dan Visualisasi](/advanced-gitops/063-konsol-dan-visualisasi), [Reusabilitas Pipeline dan Task](/advanced-gitops/065-reusabilitas-pipeline-dan-task).
