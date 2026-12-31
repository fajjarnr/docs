# Tujuan Pembelajaran: Rahasia dalam GitOps

Bagian ini melanjutkan modul **Advanced GitOps** dengan materi **Advanced GitOps: HashiCorp Vault & Alternatives** dari Red Hat. Fokusnya adalah "Paradoks Rahasia" dalam infrastruktur deklaratif: Git harus merepresentasikan keadaan yang diinginkan secara transparan, sementara kredensial justru tidak boleh pernah berada di repositori.

## Yang akan Anda kuasai

Setelah menyelesaikan bagian ini, Anda akan mampu:

- Menjelaskan paradoks rahasia GitOps dan alasan memisahkan data sensitif dari manifest Git.
- Merancang deployment HashiCorp Vault berbasis Operator di OpenShift dengan Raft Integrated Storage untuk ketersediaan tinggi.
- Menerapkan autentikasi berbasis identitas memakai JWT ServiceAccount Kubernetes agar Pod mengambil rahasia tanpa kata sandi statis.
- Mengonfigurasi Vault Secrets Operator (VSO) untuk menyinkronkan rahasia eksternal ke objek Kubernetes Secret tanpa mengekspos nilai plaintext di Git.
- Mengevaluasi trade-off antara HashiCorp Vault, Mozilla SOPS, Bitnami Sealed Secrets, dan External Secrets Operator (ESO).

## Cara belajar

Setiap bab ditutup kuis dua pertanyaan dari *knowledge check* sumber kursus. Bab terakhir berisi matriks keputusan untuk memilih strategi manajemen rahasia sesuai kebutuhan kepatuhan.

> [!TIP]
> Bagian ini mengandalkan konsep ArgoCD dan ServiceAccount dari bab sebelumnya. Tinjau [Kepatuhan dan Keamanan](/advanced-gitops/040-kepatuhan-dan-keamanan) bila diperlukan.

## Checklist

- [ ] Saya memahami mengapa Base64 bukan enkripsi.
- [ ] Saya membedakan rahasia, penunjuk rahasia di Git, dan nilai aktual di Vault.
- [ ] Saya siap mengerjakan kuis di akhir tiap bab.

Pelajaran terkait: [Paradoks Rahasia GitOps](/advanced-gitops/070-paradoks-rahasia-gitops), [Matriks Keputusan Rahasia](/advanced-gitops/077-matriks-keputusan-rahasia).
