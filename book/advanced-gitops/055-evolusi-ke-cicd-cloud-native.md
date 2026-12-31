# Evolusi ke CI/CD Cloud-Native

Alat CI/CD tradisional seperti Jenkins dirancang untuk dunia mesin virtual yang persisten. Di lingkungan Kubernetes-native, pipeline diperlakukan sebagai sekumpulan sumber daya sementara (*ephemeral*).

## Dari controller tetap ke serverless

Pada pendekatan lama, controller pusat dan build agent statis terus berjalan dan mengonsumsi sumber daya meskipun tidak ada build. Tekton memakai model *serverless*:

- **Scale-to-zero:** sumber daya dibuat hanya saat build dipicu dan dihapus segera setelah selesai.
- **Efisiensi sumber daya:** *bin-packing* pada Kubernetes menjadwalkan Task ke celah kapasitas yang tersedia di node yang sudah ada.

## Keamanan yang melekat pada infrastruktur

- **Isolasi proses:** setiap Task berjalan di Pod tersendiri, sehingga skrip berbahaya atau beban berat dari satu build tidak mengakses build lain.
- **Granularitas kontainer:** tiap Step memakai image minimal yang diperkeras, misalnya hanya compiler Go, sehingga permukaan serangan lebih kecil.
- **Least privilege:** Pipeline memakai ServiceAccount Kubernetes dengan izin tepat sesuai namespace-nya.

Evolusi ini memindahkan pipeline dari layanan yang harus dipelihara menjadi sumber daya platform-native yang mewarisi penskalaan, keamanan, dan ketahanan Kubernetes.

## Checklist

- [ ] Saya membedakan model *always-on* dan *scale-to-zero*.
- [ ] Saya menyebutkan isolasi Pod, image minimal, dan ServiceAccount sebagai kontrol keamanan.

Pelajaran terkait: [Mengatasi Plugin Hell](/advanced-gitops/056-mengatasi-plugin-hell).
