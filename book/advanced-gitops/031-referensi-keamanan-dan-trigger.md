# Referensi: Keamanan dan Trigger

Sumber resmi untuk pendalaman tanda tangan commit, proteksi alur, dan konfigurasi webhook.

- [NIST SP 800-204D: Strategies for GitOps Security](https://csrc.nist.gov/publications/detail/sp/800-204d/final): panduan standar federal untuk mengamankan microservice di lingkungan GitOps.
- [Sigstore](https://www.sigstore.dev/): standar modern untuk penandatanganan dan verifikasi artefak perangkat lunak serta commit.
- [ArgoCD Operator Manual: Webhooks](https://argo-cd.readthedocs.io/en/stable/operator-manual/webhook/): konfigurasi pemicu instan dari GitHub dan GitLab.
- [GitHub Best Practices for Webhooks](https://docs.github.com/en/webhooks/using-webhooks/best-practices-for-using-webhooks): pengamanan payload dengan tanda tangan HMAC.
- [FluxCD Notification Controller: Receiver](https://fluxcd.io/flux/components/notification/receiver/): penanganan event webhook masuk pada Flux.

## Checklist

- [ ] Saya membuka dokumentasi webhook Argo CD atau Flux sebelum mengonfigurasi pemicu.
- [ ] Saya memahami di mana penandatanganan commit dan verifikasi HMAC diterapkan.

Pelajaran terkait: [Keamanan Git: Rantai Penjagaan](/advanced-gitops/029-keamanan-git-rantai-penjagaan), [Pipeline GitOps: Hook dan Trigger](/advanced-gitops/030-hook-dan-trigger-pipeline).
