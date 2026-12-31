# Deployment & Arsitektur Vault di OpenShift

Di OpenShift, HashiCorp Vault dipasang lewat **Operator Lifecycle Manager (OLM)**. Operator mengotomatisasi siklus hidup yang rumit: *unsealing*, peningkatan versi, dan backup.

## Raft Integrated Storage

Secara tradisional Vault bersifat *stateless* dan memerlukan database eksternal seperti HashiCorp Consul untuk menyimpan data terenkripsi. **Raft Integrated Storage** membangun lapisan penyimpanan langsung ke dalam biner Vault:

- **Protokol konsensus:** Raft memastikan semua node dalam klaster Vault menyepakati keadaan data yang sama.
- **Ketersediaan tinggi:** deployment produksi lazimnya memakai 3 atau 5 Pod Vault. Satu menjadi Leader dan sisanya Follower. Jika Leader gagal, Raft memilih Leader baru dari Follower dalam milidetik.
- **Tanpa dependensi eksternal:** lebih sedikit CRD, latensi lebih rendah, dan backup lebih sederhana lewat snapshot Vault langsung ke Persistent Volume.

## Empat komponen produksi

| Komponen | Fungsi | Implementasi OpenShift |
| --- | --- | --- |
| Core Engine | Enkripsi, penegakan policy, dan pembuatan rahasia | Pod Vault (StatefulSet) |
| Barrier / Storage | Tempat data terenkripsi | Raft di Persistent Volume |
| Auth Methods | Cara pengguna atau mesin membuktikan identitas | Kubernetes Auth Method lewat JWT |
| Secret Engines | Penyimpanan atau pembuatan rahasia (KV, AWS, DB) | Dikonfigurasi lewat API Vault/Terraform |

Operator juga mengelola **Security Context Constraints (SCC)**. Vault membutuhkan operasi memori sensitif agar rahasia tidak ditukar ke disk, sehingga Operator memastikan Pod memperoleh kapabilitas `ipc_lock` tanpa melonggarkan keamanan node OpenShift secara keseluruhan.

Instalasi produksi tidak hanya memasang biner, tetapi juga memerlukan strategi *auto-unseal* memakai Cloud KMS atau PKCS#11.

## Checklist

- [ ] Saya menjelaskan peran Raft, Leader/Follower, dan StatefulSet.
- [ ] Saya menyebutkan pengelolaan SCC dan kapabilitas `ipc_lock` oleh Operator.
- [ ] Saya mengetahui perlunya strategi *auto-unseal*.

Pelajaran terkait: [Trust Handshake](/advanced-gitops/073-trust-handshake), [Alur Rahasia GitOps](/advanced-gitops/074-alur-rahasia-gitops).
