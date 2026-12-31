# Trust Handshake: Cara Aplikasi GitOps Mengonsumsi Vault

Agar pipeline GitOps tetap aman, aplikasi harus membuktikan identitasnya ke Vault secara otomatis tanpa API key yang ditulis tetap. Di OpenShift, **Kubernetes Auth Method** menjadikan klaster sebagai penyedia identitas.

## Empat langkah handshake

1. **Request:** saat Pod yang dikelola Argo CD berjalan, Pod memiliki JWT berumur pendek di `/var/run/secrets/kubernetes.io/serviceaccount/token`. Aplikasi atau Operator mengirim token itu ke Vault.
2. **Verification:** Vault meneruskan token ke OpenShift TokenReview API untuk memeriksa keabsahannya.
3. **Confirmation:** OpenShift memastikan token itu milik ServiceAccount tertentu, misalnya `App-Alpha` di namespace `Production`, dan masih aktif.
4. **Token Grant:** Vault memeriksa policy internal. Jika `App-Alpha` diizinkan membaca `secret/data/db-password`, Vault menerbitkan Vault Token berizin terbatas untuk Pod itu.

## Lapisan abstraksi ke aplikasi

Aplikasi sebaiknya tidak perlu tahu Vault ada. Tiga pendekatan yang dipakai:

| Metode | Cara kerja di GitOps | Cocok untuk |
| --- | --- | --- |
| Vault Secrets Operator (VSO) | Anda mendefinisikan `VaultStaticSecret` CR di Git; Operator menyinkronkan nilai Vault ke Kubernetes Secret standar | Aplikasi lama yang mengharapkan variabel lingkungan atau objek Secret |
| Vault Agent Injector | Anotasi pada Deployment menyuntikkan sidecar yang merender rahasia ke volume bersama `/vault/secrets/` | Kebutuhan keamanan tinggi agar rahasia tidak masuk ke etcd |
| External Secrets Operator (ESO) | Mirip VSO tetapi netral terhadap penyedia, mengambil dari Vault atau layanan cloud lain | Tim multi-cloud yang memakai beberapa backend rahasia |

Contoh manifest yang disimpan di Git hanya berisi penunjuk:

```yaml
apiVersion: secrets.hashicorp.com/v1beta1
kind: VaultStaticSecret
metadata:
  name: my-db-secret
spec:
  mount: secret
  type: kv-v2
  path: production/database
  destination:
    name: k8s-db-secret-name
```

Repositori tidak pernah memuat nilai `password123`. Penunjuk di Git diubah menjadi nilai nyata hanya oleh Pod yang berhasil melewati handshake.

## Checklist

- [ ] Saya menyebutkan empat langkah handshake JWT dan TokenReview.
- [ ] Saya membedakan VSO, Vault Agent Injector, dan ESO.
- [ ] Saya memahami bahwa manifest di Git berisi penunjuk, bukan nilai rahasia.

Pelajaran terkait: [Deployment Vault](/advanced-gitops/072-deployment-dan-arsitektur-vault), [Alur Rahasia GitOps](/advanced-gitops/074-alur-rahasia-gitops).
