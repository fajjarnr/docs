# Pipeline GitOps: Hook dan Trigger

*Reconciliation loop* memastikan klaster cocok dengan Git. Cara pengontrol mengetahui ada perubahan menentukan latensi dan kemampuan skala platform.

## Polling: model "bertanya"

Secara default, pengontrol seperti Argo CD atau Flux melakukan polling dengan interval tertentu, lazimnya setiap 180 detik. Pengontrol menjalankan `git ls-remote` atau `git fetch` pada tiap repositori untuk memeriksa SHA commit baru.

Pada skala enterprise dengan 2.000 layanan dan 2.000 repositori, polling tiap tiga menit memberi beban CPU besar pada server Git dan berisiko memicu batas laju API. Polling tetap berguna untuk klaster di balik firewall ketat yang tidak mengizinkan trafik masuk dari internet.

## Webhook: model "diberi tahu"

Webhook mengubah alur dari "bertanya" menjadi "diberi tahu". Penyedia Git mengirim permintaan HTTP POST ke endpoint `/api/webhook` pengontrol begitu event push terjadi. Latensi turun dari menit menjadi milidetik, dan pengontrol langsung memprioritaskan penyegaran aplikasi terkait tanpa menunggu antrean polling.

Filter event dapat membatasi pemicu hanya pada push ke `main` atau tag baru, sehingga branch eksperimen tidak memicu penyelarasan.

## Mengamankan webhook dengan HMAC

Endpoint yang terbuka ke internet berisiko diserang dengan event push palsu untuk memicu reconciliasi terus-menerus. Perlindungannya memakai *shared secret* dan HMAC:

1. Token rahasia ditetapkan di penyedia Git dan di pengontrol.
2. Penyedia Git menandatangani payload dengan token itu, misalnya pada header `X-Hub-Signature-256`.
3. Pengontrol menghitung ulang hash payload memakai secret lokal. Jika tidak cocok, permintaan dibuang.

## Refresh dan sync adalah dua tindakan berbeda

- **Refresh:** pengontrol mengunduh manifest baru dan menghitung diff.
- **Sync:** pengontrol benar-benar menerapkan perubahan ke Kubernetes.

Untuk Dev dan Test, *auto-sync* biasanya diterapkan. Untuk Produksi, tim sering mempertahankan *manual sync*, yaitu manusia menekan tombol Sync setelah webhook memicu refresh instan. Dengan pemisahan ini, tim mendapat visibilitas cepat sekaligus tetap mengendalikan momen rilis.

Webhook menjadi sistem saraf GitOps: memberi umpan balik cepat yang diharapkan pengembang sekaligus mengurangi beban infrastruktur Git.

## Checklist

- [ ] Saya membandingkan polling dan webhook dari sisi latensi, beban server, dan firewall.
- [ ] Saya memahami verifikasi HMAC pada payload webhook.
- [ ] Saya membedakan refresh dan sync serta kasus penggunaannya di Dev dan Produksi.

Pelajaran terkait: [Keamanan Git: Rantai Penjagaan](/advanced-gitops/029-keamanan-git-rantai-penjagaan), [Referensi: Keamanan dan Trigger](/advanced-gitops/031-referensi-keamanan-dan-trigger).
