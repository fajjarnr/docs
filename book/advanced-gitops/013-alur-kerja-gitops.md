# Alur Kerja GitOps dalam Aksi

Contoh ini memakai dua repositori agar tanggung jawabnya terpisah:

1. **Application repository (`app-repo`)** berisi kode sumber aplikasi.
2. **Configuration repository (`config-repo`)** berisi manifest Kubernetes deklaratif (berkas YAML) yang menggambarkan keadaan aplikasi yang diinginkan.

## Urutan langkah

1. **Pengembang melakukan commit kode.** Perubahan dikirim ke feature branch di `app-repo`, lalu dibuat pull request.
2. **Pipeline CI berjalan.** Pull request memicu pipeline seperti GitHub Actions untuk menjalankan tes otomatis, linting, dan pemindaian keamanan.
3. **Artefak dibangun dan diunggah.** Setelah tes lulus dan PR digabung, pipeline membangun image kontainer baru, misalnya `my-app:v1.1.0`, lalu mengunggahnya ke registry seperti quay.io, GCR, atau Docker Hub.
4. **Konfigurasi diperbarui.** Pengembang atau bot membuat pull request di `config-repo` yang mengubah satu baris tag image pada manifest:

   ```yaml
   image: my-app:v1.0.0
   ```

   menjadi:

   ```yaml
   image: my-app:v1.1.0
   ```

5. **Perubahan konfigurasi ditinjau dan digabung.** Tim meninjau PR ini. Persetujuan dan merge menjadi "airlock" untuk produksi, yaitu persetujuan eksplisit untuk merilis versi baru.
6. **Agen GitOps menyelaraskan klaster.** Agen seperti Argo CD yang berjalan di dalam klaster memantau branch `main` di `config-repo`. Ia mendeteksi bahwa manifest yang menginginkan `v1.1.0` berbeda dengan keadaan klaster yang masih menjalankan `v1.0.0`.
7. **Agen menarik dan menerapkan perubahan.** Agen mengambil manifest terbaru dari `config-repo` dan menerapkannya ke klaster. Kubernetes menjalankan *rolling update* untuk mengganti versi aplikasi secara bertahap.

## Pemisahan tanggung jawab

CI mengurus kode dan artefak. Agen GitOps mengurus keadaan klaster berdasarkan manifest di Git. Keduanya terhubung hanya lewat satu baris perubahan konfigurasi yang ditinjau, bukan lewat kredensial administratif yang dibagikan ke pipeline.

## Checklist

- [ ] Saya membedakan peran `app-repo` dan `config-repo`.
- [ ] Saya dapat menyebutkan urutan dari commit kode sampai *rolling update*.
- [ ] Saya memahami mengapa merge PR di `config-repo` menjadi pemicu deploy.

Pelajaran terkait: [Mengelola Lingkungan dengan Branch Git](/advanced-gitops/014-mengelola-lingkungan-dengan-branch), [GitOps vs. CI/CD Tradisional](/advanced-gitops/009-gitops-vs-cicd-tradisional).
