# Change management dan release reliability

Sebagian besar insiden produksi dipicu oleh perubahan: deployment kode, konfigurasi, migrasi database, perubahan infrastruktur, atau pembaruan dependensi. Ini bukan alasan untuk berhenti berubah, melainkan alasan agar perubahan dirilis dengan cara yang membatasi dampak dan memungkinkan pemulihan cepat.

## Progressive delivery

Progressive delivery berarti merilis perubahan secara bertahap ke sebagian kecil pengguna lebih dulu, memantau sinyalnya, lalu memperluas cakupan jika aman. Pendekatan ini menggabungkan deployment bertahap dengan observability dan otomasi keputusan.

Manfaat utamanya adalah ledakan besar dihindari. Jika ada bug, hanya sebagian kecil traffic terdampak dan sistem punya kesempatan untuk rollback sebelum semua pengguna terkena.

## Canary dan blue-green

Dua pola umum:

### Canary

Versi baru menerima sebagian kecil traffic, misalnya 1 persen, lalu dinaikkan bertahap menjadi 5, 25, dan 100 persen. Selama setiap tahap, bandingkan metrik versi baru dengan versi lama: error rate, latency, dan metrik bisnis seperti tingkat konversi.

Contoh strategi canary pada Ingress NGINX:

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: checkout-canary
  annotations:
    nginx.ingress.kubernetes.io/canary: "true"
    nginx.ingress.kubernetes.io/canary-weight: "5"
spec:
  rules:
    - host: checkout.example.com
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: checkout-canary
                port:
                  number: 8080
```

Kunci canary yang baik adalah membandingkan dengan baseline pada periode yang sama, bukan dengan angka absolut. Lonjakan traffic pagi hari bisa disalahartikan sebagai masalah versi baru jika tidak dibandingkan dengan versi lama.

### Blue-green

Dua lingkungan identik, blue dan green, berjalan berdampingan. Traffic diarahkan ke satu lingkungan, sementara versi baru disiapkan di lingkungan lain. Setelah versi baru lolos pemeriksaan, traffic dipindahkan seluruhnya, dan lingkungan lama tetap tersedia untuk rollback cepat.

Blue-green cocok ketika perpindahan seluruh traffic harus atomik dan lingkungan mudah diduplikasi. Tantangannya adalah biaya dua lingkungan dan migrasi database yang harus kompatibel dengan kedua versi. Skema database harus diubah dengan pola backward-compatible: tambah kolom baru, isi, alihkan pembacaan, baru hapus kolom lama setelah versi lama tidak dipakai.

## Feature flags

Feature flag memisahkan deployment dari pelepasan fitur. Kode baru bisa sudah terpasang di produksi tetapi belum aktif untuk pengguna. Ini memungkinkan:

- Mengaktifkan fitur untuk tim internal atau persentase pengguna kecil.
- Mematikan fitur bermasalah tanpa deployment baru.
- Menjalankan eksperimen A/B.

Contoh flag sederhana dalam konfigurasi:

```yaml
flags:
  new_checkout_flow:
    enabled: true
    rollout_percent: 10
    allow_list:
      - "internal-tester"
```

Risiko feature flag adalah utang konfigurasi. Flag yang sudah 100 persen aktif dan tidak lagi dipakai sebaiknya dihapus beserta cabang kodenya. Tanpa pembersihan, jumlah kombinasi flag meledak dan sulit dites. Tetapkan tanggal kedaluwarsa untuk setiap flag saat dibuat.

## Automated rollback

Rollback yang cepat adalah jaring pengaman utama. Namun rollback tidak selalu instan. Hal yang perlu dipastikan:

- Deployment menyimpan versi sebelumnya dan bisa dikembalikan dalam satu perintah atau otomasi.
- Rollback terpicu otomatis jika metrik canary melampaui ambang dalam jendela waktu tertentu, misalnya error rate naik dua kali lipat dibanding baseline selama lima menit.
- Perubahan database kompatibel dengan versi sebelumnya. Rollback aplikasi tidak otomatis membatalkan migrasi data.
- Konfigurasi dan infrastruktur juga tercatat versinya, bukan hanya kode aplikasi.

Contoh otomasi progresif sederhana dalam pipeline:

```bash
# Ilustrasi: naikkan weight canary dan cek metrik di setiap tahap
for weight in 1 5 25 100; do
  kubectl annotate ingress checkout-canary \
    nginx.ingress.kubernetes.io/canary-weight="$weight" --overwrite
  sleep 300
  error_rate=$(query_error_rate_canary)
  if [ "$(echo "$error_rate > 0.02" | bc)" -eq 1 ]; then
    kubectl annotate ingress checkout-canary \
      nginx.ingress.kubernetes.io/canary-weight="0" --overwrite
    exit 1
  fi
done
```

Skrip di atas hanya ilustrasi alur; produksi membutuhkan query yang benar, penanganan timeout, dan pencatatan keputusan.

## Jebakan deployment freeze

Freeze sering dipakai menjelang musim ramai atau akhir kuartal dengan alasan mengurangi risiko. Jika dipakai bijak dan terbatas waktu, freeze bisa masuk akal. Namun ada jebakan:

- Perubahan yang tertunda menumpuk dan dirilis sekaligus setelah freeze, sehingga risikonya justru lebih besar.
- Perbaikan bug kritis dan perbaikan keamanan ikut tertahan.
- Freeze panjang mendorong tim melakukan perubahan diam-diam di luar prosedur.

Alternatif yang lebih baik adalah membatasi jenis perubahan berisiko tinggi, memperketat persetujuan, dan memastikan jalur cepat untuk perbaikan kritis tetap tersedia.

## Metrik perubahan

Untuk memahami apakah proses rilis sehat, ukur metrik perubahan:

- Change failure rate: persentase deployment yang menyebabkan insiden atau perlu rollback.
- Deployment frequency: seberapa sering rilis dilakukan.
- Lead time for changes: waktu dari commit sampai produksi.
- Mean time to restore (MTTR): waktu pemulihan setelah insiden.

Metrik ini membantu melihat apakah perubahan yang lebih sering justru menurunkan tingkat kegagalan, atau sebaliknya. Jangan pakai metrik ini untuk menghukum individu; gunakan untuk memperbaiki proses.

## Ringkasan praktik

1. Rilis bertahap dengan canary atau blue-green untuk membatasi dampak.
2. Bandingkan metrik versi baru terhadap baseline pada jendela waktu yang sama.
3. Pisahkan deployment dan pelepasan fitur dengan feature flag, dan bersihkan flag lama.
4. Siapkan rollback cepat dan otomatis, serta jaga kompatibilitas skema database.
5. Hindari freeze panjang; batasi perubahan berisiko dengan cara yang lebih terukur.
6. Lacak change failure rate dan metrik alur rilis untuk perbaikan berkelanjutan.
