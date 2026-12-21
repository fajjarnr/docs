# Capacity planning dan load testing

Kapasitas yang cukup bukan berarti server tidak pernah penuh. Kapasitas yang cukup berarti sistem tetap memenuhi SLO pada puncak traffic yang wajar, dengan ruang untuk gagal sebagian dan pulih kembali. Perencanaan kapasitas menggabungkan estimasi, pengukuran, dan buffer.

## Estimasi back-of-envelope

Sebelum membeli mesin atau menambah node, hitung perkiraan kebutuhan secara kasar. Tujuannya bukan angka presisi, melainkan urutan besaran dan asumsi yang perlu diverifikasi.

Langkah umum:

1. Perkirakan jumlah pengguna aktif bersamaan pada jam sibuk.
2. Perkirakan berapa request per pengguna per menit.
3. Kalikan untuk mendapat request per detik (RPS).
4. Kalikan dengan biaya rata-rata per request (CPU time, query database, ukuran payload) untuk mendapat kebutuhan resource.
5. Bandingkan dengan kapasitas terukur satu instance, lalu tambahkan headroom.

Contoh: 50.000 pengguna aktif, masing-masing 12 request per menit pada puncak. RPS puncak sekitar 50.000 x 12 / 60 = 10.000 RPS. Jika satu instance terukur melayani 800 RPS pada latency target, dibutuhkan sekitar 13 instance untuk beban saja. Dengan headroom 50 persen untuk puncak tak terduga dan kegagalan satu zona, target lebih dekat ke 20 instance.

Tuliskan semua asumsi. Saat traffic nyata berbeda, Anda tahu asumsi mana yang salah.

## Jenis load test

Load testing bukan satu aktivitas tunggal. Beberapa jenis yang perlu dibedakan:

- Smoke test: beban kecil untuk memastikan skrip dan sistem berjalan.
- Load test: beban pada level yang diharapkan, misalnya puncak harian, untuk memverifikasi SLO.
- Stress test: beban dinaikkan melewati kapasitas untuk mengetahui titik jenuh dan cara sistem gagal.
- Soak test: beban normal dalam waktu lama untuk menemukan kebocoran memori, disk penuh, atau degradasi bertahap.
- Spike test: lonjakan tiba-tiba untuk menguji autoscaling dan queue.

Desain skenario harus meniru pola nyata: campuran endpoint, rasio baca dan tulis, ukuran payload, dan distribusi pengguna. Skrip yang hanya menguji satu endpoint ringan akan memberi angka kapasitas yang terlalu optimis.

Contoh skrip k6 sederhana:

```javascript
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '2m', target: 200 },
    { duration: '5m', target: 200 },
    { duration: '2m', target: 0 },
  ],
};

export default function () {
  const res = http.get('https://staging.example.com/api/products');
  check(res, { 'status 200': (r) => r.status === 200 });
  sleep(1);
}
```

Jalankan load test terhadap lingkungan staging yang menyerupai produksi, dengan volume data yang representatif. Database kosong membuat query jauh lebih cepat daripada kenyataan. Pantau juga dependensi eksternal agar tidak mengganggu layanan pihak ketiga.

## Menemukan bottleneck

Saat beban naik, sistem akan mencapai batas pada komponen tertentu. Bottleneck bisa berpindah setelah satu komponen diperbaiki. Cara menemukannya adalah mengamati resource dan antrean di sepanjang jalur request:

- CPU aplikasi atau worker.
- Koneksi database, lock, atau query lambat.
- Connection pool ke layanan lain.
- Bandwidth atau paket jaringan.
- Ukuran queue dan latency antrean.
- Batas rate limit atau kuota di layanan eksternal.

Gunakan USE untuk resource. Jika CPU tidak penuh tetapi latency naik, curigai antrean, lock, atau dependensi. Jika throughput mendatar sementara latency naik tajam, sistem sudah mendekati titik jenuh.

## Dasar queueing

Model antrean sederhana membantu memahami mengapa latency meledak mendekati kapasitas. Jika utilisasi sebuah server mendekati 100 persen, waktu tunggu naik sangat cepat, bukan linear. Pada sistem dengan variasi kedatangan dan waktu layanan, utilisasi 70 sampai 80 persen sering sudah mulai menimbulkan antrean yang terlihat.

Konsekuensinya:

- Menargetkan utilisasi 100 persen pada komponen kritis berarti antrean panjang dan latency tidak stabil.
- Headroom adalah kebutuhan, bukan pemborosan. Headroom juga memberi ruang untuk lonjakan, deployment bergulir, dan kegagalan satu zona atau node.
- Antrean dengan batas dan penolakan cepat (load shedding) lebih baik daripada antrean tak terbatas yang menambah latency sampai timeout.

## Autoscaling

Autoscaling membantu mengikuti perubahan beban, tetapi bukan pengganti kapasitas minimum. Hal yang perlu diperhatikan:

- Metrik pemicu sebaiknya berkorelasi dengan beban request, misalnya RPS per pod atau panjang antrean, bukan hanya CPU yang bisa lambat merespons.
- Scaling cepat untuk naik, tetapi penurunan kapasitas harus hati-hati agar tidak memicu osilasi.
- Waktu startup aplikasi menentukan seberapa cepat scale-out benar-benar menambah kapasitas.
- Kapasitas maksimum tetap dibatasi, jadi lonjakan ekstrem tetap perlu perlindungan seperti rate limit dan antrean.
- Uji autoscaling dengan spike test, bukan diasumsikan berfungsi.

Contoh HorizontalPodAutoscaler:

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: checkout
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: checkout
  minReplicas: 6
  maxReplicas: 40
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 60
```

Atur nilai minimum berdasarkan kebutuhan baseline dan redundansi, bukan nol jika layanan harus selalu tersedia.

## Ringkasan praktik

1. Buat estimasi back-of-envelope dan catat asumsinya.
2. Verifikasi dengan load test yang menyerupai pola traffic dan data nyata.
3. Bedakan load, stress, soak, dan spike test sesuai tujuan.
4. Cari bottleneck di sepanjang jalur request, bukan hanya di CPU.
5. Sisakan headroom karena antrean dan latency naik tajam mendekati utilisasi penuh.
6. Uji autoscaling dan tetapkan kapasitas minimum yang menjamin ketersediaan.
