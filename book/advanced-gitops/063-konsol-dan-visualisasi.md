# Integrasi Konsol dan Visualisasi

OpenShift Pipelines mengubah YAML Tekton menjadi pengalaman visual di konsol OpenShift, sehingga pengembang tidak perlu membaca berkas untuk memahami ketergantungan Task.

- **Graf visual:** status tiap Task berubah warna secara real-time, misalnya hijau untuk sukses dan merah untuk gagal.
- **Akses log:** mengklik sebuah node membuka aliran log kontainer langsung untuk pemecahan masalah cepat tanpa CLI.
- **Tautan ke aplikasi:** pada Developer Perspective, hasil `PipelineRun` terakhir tampil bersebelahan dengan Pod yang berjalan, menghubungkan fase Build dengan keadaan aplikasi.
- **Pipeline Builder:** antarmuka *drag-and-drop* untuk memilih Task bersertifikat seperti `git-clone` atau `buildah`, lalu memetakan Workspace dan Parameter secara visual guna mengurangi kesalahan konfigurasi.

Konsol bertindak sebagai orkestrator visual yang membuat blok modular Tekton dapat diakses pengembang melalui graf real-time dan builder low-code.

## Checklist
- [ ] Saya menyebutkan graf visual, log langsung, dan Pipeline Builder.
- [ ] Saya memahami hubungan tampilan Build dan Pod di Developer Perspective.

Pelajaran terkait: [Pipeline-as-Code](/advanced-gitops/064-pipeline-as-code).
