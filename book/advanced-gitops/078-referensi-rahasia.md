# Referensi: Manajemen Rahasia

Tautan resmi dan bacaan lanjutan dari bagian Additional Resources kursus **Advanced GitOps: HashiCorp Vault & Alternatives**.

## Standar dan panduan keamanan

- [NIST SP 800-204D](https://csrc.nist.gov/pubs/sp/800/204/d/final): strategi keamanan rantai pasok perangkat lunak pada pipeline CI/CD.
- [OWASP Secrets Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html): praktik pengelolaan rahasia untuk pengembang aplikasi.
- [OpenGitOps Principles](https://opengitops.dev/): prinsip inti operasi deklaratif GitOps.

## HashiCorp Vault di OpenShift

- [Vault Secrets Operator on OpenShift](https://developer.hashicorp.com/vault/docs/deploy/kubernetes/vso/openshift): dokumentasi teknis Operator bersertifikat.
- [Vault Integrated Storage](https://developer.hashicorp.com/vault/docs/concepts/integrated-storage): mekanisme konsensus Raft.
- [Vault Agent Injector Annotations](https://developer.hashicorp.com/vault/docs/platform/k8s/injector/annotations): referensi anotasi untuk injeksi sidecar.
- [Red Hat: HashiCorp Vault and OpenShift](https://www.redhat.com/en/blog/how-hashicorp-vault-red-hat-openshift-can-work-together): gambaran integrasi dan solusi bersertifikat.

## Alternatif dan Argo CD

- [External Secrets Operator](https://external-secrets.io/): dokumentasi resmi lapisan integrasi multi-backend.
- [Bitnami Sealed Secrets](https://github.com/bitnami-labs/sealed-secrets): alur `kubeseal` dan implementation detail.
- [Mozilla SOPS](https://github.com/getsops/sops): repositori resmi enkripsi multi-provider.
- [Argo CD: Secret Management](https://argo-cd.readthedocs.io/en/stable/operator-manual/secret-management/): daftar strategi rahasia yang didukung Argo CD.

## Checklist

- [ ] Saya membuka OWASP Cheat Sheet dan dokumentasi VSO sebelum merancang alur rahasia produksi.

Pelajaran terkait: [Tujuan Pembelajaran Rahasia](/advanced-gitops/069-tujuan-pembelajaran-rahasia).
