# Pipeline CI/CD yang bisa diulang

Pipeline CI/CD adalah jalur otomatis dari commit hingga perubahan berjalan di lingkungan target. Tujuan utamanya bukan sekadar otomatisasi, tetapi konsistensi: hasil yang sama untuk input yang sama, bisa diulang, dan setiap langkah dapat diaudit. Pipeline yang tidak deterministik lebih berbahaya daripada deploy manual, karena kegagalannya sulit direproduksi.

## Tahapan pipeline

Sebagian besar pipeline bisa disusun dalam lima tahap yang berurutan. Setiap tahap memiliki input dan output yang jelas.

1. Build: mengompilasi kode atau membangun image container.
2. Test: menjalankan unit test, tes integrasi, dan lint.
3. Scan: memeriksa kerentanan dependensi dan image.
4. Package: memberi tag dan mendorong artifact atau image ke registry.
5. Deploy: menerapkan artifact ke environment target.

Tahap yang mahal sebaiknya berjalan paralel selama tidak saling bergantung. Misalnya, unit test dan scan bisa dijalankan bersamaan setelah build. Namun, deploy hanya boleh bergantung pada artifact yang sudah lulus semua gerbang. Prinsip pentingnya: build sekali, promosikan artifact yang sama ke semua environment. Jangan membangun ulang image untuk staging dan produksi, karena hasilnya bisa berbeda dan bug yang lolos di staging tidak bisa dipercaya.

## Artifact dan caching

Artifact adalah hasil tahap sebelumnya yang diteruskan ke tahap berikutnya, misalnya binary, laporan test, atau image container. Di platform CI, artifact disimpan dan diunduh antar job. Untuk image container, registry berfungsi sebagai penyimpanan artifact, dan pipeline cukup meneruskan digest image.

Caching berbeda dari artifact: cache mempercepat pekerjaan berulang, sedangkan artifact adalah hasil yang dikonsumsi tahap lain. Cache yang baik memakai kunci yang stabil, misalnya hash lockfile:

```yaml
- name: Restore cache
  uses: actions/cache@v4
  with:
    path: ~/.npm
    key: npm-${{ hashFiles('package-lock.json') }}
    restore-keys: npm-
```

Jika kunci berubah, cache lama tidak dipakai dan dependensi diunduh ulang. Hindari cache yang isinya bergantung pada waktu atau jaringan tanpa validasi, karena dapat menghasilkan build yang tampak benar tetapi memakai paket berbeda.

## Contoh alur di CI

Contoh berikut menunjukkan struktur yang umum, terlepas dari platform yang dipakai:

```yaml
stages:
  - test
  - scan
  - package
  - deploy

test:
  stage: test
  script:
    - npm ci
    - npm test

scan:
  stage: scan
  script:
    - trivy fs --exit-code 1 --severity HIGH,CRITICAL .
    - trivy image --exit-code 1 --severity HIGH,CRITICAL "$IMAGE:$TAG"

package:
  stage: package
  script:
    - docker build -t "$REGISTRY/$IMAGE:$TAG" .
    - docker push "$REGISTRY/$IMAGE:$TAG"

deploy-staging:
  stage: deploy
  environment: staging
  script:
    - ./scripts/deploy.sh staging "$TAG"
```

Pipeline nyata biasanya menambahkan aturan kapan job berjalan, misalnya hanya pada branch utama atau tag rilis, serta dependency antar job. Aturan tersebut harus eksplisit: branch mana yang menjalankan tes, branch mana yang boleh deploy, dan siapa yang bisa memicu deploy produksi.

## Environment dan approval

Environment adalah target deploy dengan konfigurasi dan perlindungannya sendiri. Staging dan produksi sebaiknya memakai definisi environment yang terpisah, dengan kredensial terpisah pula. Untuk produksi, pasang gerbang approval manual atau otomatis yang mensyaratkan review. Approval ini bukan formalitas: ia memberi kesempatan pada operator untuk melihat perubahan apa yang akan diterapkan dan memeriksa apakah jendela waktu deploy sesuai.

Yang perlu diperhatikan, approval tanpa informasi yang cukup tidak berguna. Tampilkan ringkasan perubahan, hasil test, dan link ke log pada tahap approval. Jika deploy otomatis penuh, pastikan ada mekanisme pembatalan dan rollback yang jelas.

## Rollback

Rencana rollback harus ada sebelum deploy pertama. Ada beberapa pendekatan umum:

- Rollback artifact: deploy kembali image atau versi sebelumnya yang sudah diketahui baik. Ini cara paling sederhana dan cocok untuk aplikasi stateless.
- Rollback konfigurasi: jika perubahan hanya pada environment atau flag, kembalikan konfigurasi sebelumnya.
- Rollback database: paling rumit. Migrasi yang tidak kompatibel mundur tidak bisa sekadar dibatalkan dengan men-deploy versi lama.

Karena itu, migrasi database sebaiknya dirancang kompatibel maju dan mundur: tambahkan kolom baru sebelum aplikasi memakainya, jangan hapus kolom lama sampai versi lama tidak lagi berjalan. Dengan begitu, rollback aplikasi tidak memerlukan rollback database. Pipeline juga perlu mencatat versi mana yang sedang berjalan di setiap environment, karena rollback yang cepat bergantung pada informasi itu.

## Rahasia di CI

Rahasia di pipeline mencakup token registry, kredensial cloud, dan kunci API. Beberapa aturan praktis:

- Simpan rahasia di secret store platform CI, bukan di file repository.
- Batasi cakupan rahasia: rahasia produksi hanya tersedia untuk job deploy produksi di branch yang dilindungi.
- Jangan mencetak rahasia ke log. Banyak platform melakukan masking, tetapi masking tidak sempurna untuk nilai yang diubah formatnya.
- Gunakan identitas federasi (OIDC) untuk cloud jika tersedia, sehingga pipeline tidak perlu menyimpan kredensial cloud jangka panjang.
- Rotasi rahasia secara berkala dan setelah ada perubahan personel.

Perlu diingat juga bahwa pull request dari fork bisa menjalankan kode yang tidak tepercaya. Jangan mengekspos rahasia ke job yang dipicu oleh pull request semacam itu; pisahkan job build/test yang aman dari job deploy yang membutuhkan rahasia.

## Ringkasan praktik

- Bangun sekali, promosikan artifact yang sama ke semua environment.
- Kunci cache pada hash dependensi agar build dapat diulang.
- Gunakan gerbang test dan scan sebelum package dan deploy.
- Sediakan environment terpisah dan approval untuk produksi.
- Siapkan rollback dan rancang migrasi database yang kompatibel mundur.
- Batasi rahasia berdasarkan environment dan jangan pernah mencetaknya ke log.
