# Mendefinisikan Resource Application

Resource **Application** (Custom Resource / CR) adalah tempat kebijakan bertemu infrastruktur. Perbedaan antara sistem stabil dan deploy yang kacau sering terletak pada opsi sinkronisasi di spesifikasinya.

## Anatomi spesifikasi produksi

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: payment-gateway-prod
spec:
  project: finance-team
  source:
    repoURL: 'https://github.com/org/config-repo.git'
    targetRevision: 'v2.4.0' # Tag atau Commit SHA untuk produksi
    path: apps/payment-gateway/overlays/prod
  destination:
    server: 'https://kubernetes.default.svc'
    namespace: payments-prod
  syncPolicy:
    automated:
      prune: true   # Menghapus sumber daya yang tidak ada di Git
      selfHeal: true # Mengembalikan perubahan manual
    syncOptions:
      - CreateNamespace=true
      - SkipDryRunOnMissingResource=true
      - PrunePropagationPolicy=foreground
      - ServerSideApply=true
```

`project` mengikat aplikasi ke RBAC multi-tenansi ArgoCD. `targetRevision` untuk produksi sebaiknya memakai tag atau Commit SHA, bukan `HEAD` yang bergerak terus. `ServerSideApply=true` dibutuhkan untuk objek besar di atas 256 KB seperti ConfigMap kompleks, dan `SkipDryRunOnMissingResource=true` penting saat ada CRD baru.

## Sync Waves dan urutan operasi

Pod aplikasi tidak boleh berjalan sebelum skema database diperbarui atau ConfigMap siap. ArgoCD menyelesaikan urutan ini lewat anotasi bilangan bulat pada sumber daya, mulai dari nilai terendah ke tertinggi:

- **Wave -5:** membuat Namespace dan ResourceQuota.
- **Wave -2:** men-deploy database atau komponen infrastruktur.
- **Wave 0:** men-deploy aplikasi utama.
- **Wave 5:** menjalankan *smoke test* pasca-deploy lewat *PostSync hook*.

## Menangani drift dan hotfix manual

Aturan emasnya: **jika tidak ada di Git, maka tidak ada**. Saat insiden produksi dan engineer menaikkan replika ke 20 lewat `oc scale`, pengaturan `selfHeal: true` akan segera mengembalikannya ke nilai 3 yang tertulis di Git. Tim harus memutuskan apakah mengizinkan *manual override* saat insiden atau mewajibkan *Emergency Git Commit*. Tim dengan maturitas tinggi biasanya memilih jalur Git agar perbaikan insiden tetap terdokumentasi.

Resource Application bukan sekadar penunjuk repositori, melainkan mesin kebijakan yang memungkinkan pengelolaan aplikasi bertingkat dengan aman.

## Checklist

- [ ] Saya menyebutkan fungsi `prune`, `selfHeal`, dan `ServerSideApply`.
- [ ] Saya memahami penggunaan Sync Waves untuk mengatur urutan deployment.
- [ ] Saya memahami konflik antara hotfix manual dan `selfHeal: true`.
- [ ] Saya mengerjakan kuis bab 02.

Pelajaran terkait: [Strategi Repositori](/advanced-gitops/036-strategi-repositori), [ApplicationSet](/advanced-gitops/038-applicationset).
