# Helm, Kustomize, dan GitOps

Menerapkan manifest dengan `kubectl apply` manual cocok untuk belajar, tetapi tidak dapat dipertanggungjawabkan ketika ada banyak environment dan beberapa tim. Helm dan Kustomize membantu menyusun manifest yang dapat diulang, sedangkan GitOps memindahkan penerapan ke mekanisme yang diaudit dan terus-menerus merekonsiliasi.

## Helm untuk packaging

Helm mengemas sekumpulan template Kubernetes menjadi chart. Template ditulis dengan teks Go template, sedangkan nilai yang berubah antar environment disediakan lewat `values.yaml` atau `--set`. Setiap instalasi disebut release dan state-nya disimpan di cluster sebagai Secret. Chart yang baik memiliki `Chart.yaml`, default values yang aman, dan template yang dapat dirender tanpa klaster.

```bash
helm template web ./charts/web \
  -f values/production.yaml > /tmp/web.yaml
kubectl diff -f /tmp/web.yaml

helm upgrade --install web ./charts/web \
  -n apps -f values/production.yaml --atomic --timeout 5m
helm history web -n apps
helm rollback web 2 -n apps
```

`helm upgrade --install` bersifat idempoten: ia membuat release bila belum ada dan memperbarui bila sudah ada. `--atomic` membatalkan upgrade yang gagal dalam batas waktu, sedangkan `helm history` dan `helm rollback` memudahkan kembali ke revisi sebelumnya. State release berada di cluster, jadi tim yang berbeda perlu disiplin agar tidak saling menimpa.

Jebakan Helm yang sering muncul: perubahan values yang tidak memengaruhi manifest (misalnya anotasi checksum) tidak memicu rolling update; nilai rahasia tersimpan di values dan ikut ke Git bila ceroboh; serta template yang terlalu penuh percabangan sulit dibaca. Simpan default yang wajar, timpa seperlunya, dan batasi logika di template.

## Kustomize untuk overlay

Kustomize bukan templating. Ia merakit manifest biasa dan menambal bagian tertentu per environment. Direktori dasar berisi resource bersama; direktori overlay menambahkan label, jumlah replika, tag image, atau patch tanpa menduplikasi seluruh YAML. Kustomize sudah tersedia lewat `kubectl`.

```yaml
# overlays/production/kustomization.yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - ../../base
images:
  - name: registry.example.com/web
    newTag: 1.4.2
replicas:
  - name: web
    count: 4
```

Terapkan dengan `kubectl apply -k overlays/production`. Untuk pratinjau hasil akhir, jalankan `kubectl kustomize overlays/production`. Patch strategis cocok untuk perubahan field, sedangkan patch JSON lebih tepat untuk menghapus atau mengganti daftar. Hindari overlay yang saling menimpa terlalu dalam; jika base sudah bercabang banyak, lebih baik pecah menjadi komponen.

Helm dan Kustomize dapat digabung: render chart dengan `helm template` lalu jadikan output sebagai input Kustomize. Namun, pilih satu mekanisme utama agar tim tidak perlu memahami dua sumber kebenaran untuk hal yang sama.

## GitOps sebagai pola operasi

GitOps menyimpan manifest yang diinginkan di Git dan menjalankan agen di cluster yang terus-menerus menyelaraskan state aktual dengan state di repositori. Argo CD dan Flux adalah contoh umum. Karena agen menarik perubahan dari Git, bukan pipeline yang mendorong ke cluster, penerapan tidak bergantung pada akses klaster dari CI.

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: web
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://git.example.com/platform/manifests.git
    targetRevision: main
    path: overlays/production
  destination:
    server: https://kubernetes.default.svc
    namespace: apps
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
```

Dengan `automated`, agen menerapkan perubahan yang terdeteksi. `prune` menghapus objek yang sudah tidak ada di Git, `selfHeal` mengembalikan perubahan manual di cluster. Keduanya kuat sekaligus berisiko: objek yang dihapus dari Git ikut hilang, dan perubahan darurat lewat `kubectl edit` akan tertimpa. Putuskan dengan sadar, dan siapkan alur `kubectl` darurat yang selalu diikuti commit ke Git.

## Drift dan rekonsiliasi

Drift adalah perbedaan antara state yang diinginkan di Git dan state aktual di cluster. GitOps menampilkannya sebagai status `OutOfSync` dan melakukan rekonsiliasi pada interval atau saat webhook memicu. Drift bisa berasal dari perubahan manual, operator yang mengubah field, atau defaulting API server. Pahami field mana yang dikelola siapa agar dua pengendali tidak saling menimpa.

Beberapa kebiasaan yang membuat alur ini andal:

- Pisahkan repositori atau path aplikasi dari repositori platform agar perubahan platform tidak memblokir rilis aplikasi.
- Lindungi branch utama dengan review; rollback adalah revert commit, bukan `kubectl` manual.
- Gunakan environment terpisah dengan overlay berbeda, bukan cabang Git berbeda untuk environment.
- Atur approval manual untuk produksi bila diperlukan, dan uji auto-sync di staging lebih dulu.
- Simpan manifest rahasia dalam bentuk terenkripsi atau referensi ke secret manager, bukan teks biasa.

Gambaran sederhananya: Git adalah sumber keputusan, agen adalah pelaksana yang terus memeriksa, dan cluster adalah realitas yang dikoreksi bila menyimpang.

## Ringkasan

Helm cocok untuk mendistribusikan komponen yang dapat dikonfigurasi, Kustomize cocok untuk variasi environment atas manifest yang sama, dan GitOps memastikan cluster mengikuti repositori secara berkelanjutan. Ketiganya bukan pengganti disiplin: manifest harus dapat direview, rahasia harus dilindungi, dan perubahan manual harus segera dikembalikan ke Git.

Latihan singkat:

- Render chart dengan `helm template` untuk dua values berbeda dan bandingkan hasilnya.
- Buat overlay production yang mengubah tag image dan jumlah replika, lalu cek hasil `kubectl kustomize`.
- Ubah jumlah replika langsung di cluster pada aplikasi yang di-sync otomatis dan amati `selfHeal`.
- Lakukan rollback lewat revert commit di Git dan catat waktu sampai cluster kembali sinkron.
