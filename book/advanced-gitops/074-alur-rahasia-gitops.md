# Alur Rahasia GitOps secara Konkret

Contoh berikut menelusuri kata sandi database untuk sebuah aplikasi web Python dari Vault hingga ke Pod, tanpa pernah menaruh nilainya di Git.

## 1. Sumber kebenaran di Vault

Administrator keamanan menulis rahasia langsung di KV engine Vault, di luar repositori GitOps:

```console
vault kv put secret/data/hello-world/db-config \
  username="admin-user" \
  password="super-secure-password"
```

## 2. Penunjuk di repositori Git

Pengembang membuat `VaultStaticSecret` yang memberi tahu Vault Secrets Operator di mana data berada:

```yaml
apiVersion: secrets.hashicorp.com/v1beta1
kind: VaultStaticSecret
metadata:
  name: hello-world-vault-link
  namespace: my-app-project
spec:
  vaultConnectionRef: default-vault-connection
  mount: secret
  path: hello-world/db-config
  type: kv-v2
  destination:
    name: hello-world-k8s-secret
    create: true
```

## 3. Konsumsi oleh aplikasi

Argo CD menyinkronkan `VaultStaticSecret` ke OpenShift. VSO mengautentikasi sebagai aplikasi lalu membuat Kubernetes Secret standar. Deployment cukup merujuk Secret itu seperti biasa:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: hello-world-app
spec:
  template:
    spec:
      containers:
        - name: python-app
          image: quay.io/example/hello-world:v1
          env:
            - name: DB_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: hello-world-k8s-secret
                  key: password
```

## Pembagian peran

| Aktor | Tindakan | Alat |
| --- | --- | --- |
| Security Admin | Menulis nilai rahasia | Vault CLI / UI |
| Developer | Menulis YAML penunjuk `hello-world/db-config` | Git / IDE |
| Argo CD | Mendeteksi YAML dan menerapkannya ke OpenShift | GitOps Controller |
| Vault Operator | Mengautentikasi sebagai aplikasi dan menyinkronkan nilai | VSO |
| Application Pod | Membaca kata sandi dari variabel lingkungan | Linux Env |

Pengembang tidak pernah melihat kata sandi. Jika nilai diputar di Vault, Operator memperbarui Kubernetes Secret dan secara opsional memicu *rollout* Pod.

## Checklist

- [ ] Saya memetakan alur Vault, Git, Argo CD, VSO, dan Pod.
- [ ] Saya memahami isi `VaultStaticSecret` sebagai penunjuk, bukan nilai.
- [ ] Saya mengerjakan kuis bab 23.

Pelajaran terkait: [Trust Handshake](/advanced-gitops/073-trust-handshake), [SOPS dan Sealed Secrets](/advanced-gitops/075-sops-dan-sealed-secrets).
