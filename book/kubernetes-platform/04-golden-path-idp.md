# Golden path, service catalog, dan IDP

Platform Kubernetes bukan hanya kumpulan komponen. Ia produk internal yang dipakai engineer lain untuk mengirim perubahan dengan aman dan cepat. Tiga gagasan yang membuat platform terasa seperti produk adalah golden path, service catalog, dan internal developer portal.

## Platform sebagai produk

Anggap developer sebagai pengguna. Mereka perlu memahami cara menerapkan layanan, mengakses log, mendapatkan rahasia, dan membuka trafik tanpa menghafal seluruh detail cluster. Jika platform hanya berupa kumpulan YAML dan kebijakan yang harus dirakit setiap tim, beban kognitifnya berpindah ke pengguna dan adopsi akan rendah.

Platform team bertindak sebagai product owner: mewawancarai pengguna, memilih fitur berdasarkan friksi nyata, mendokumentasikan cara pakai, dan mengukur keberhasilan dari seberapa cepat tim dapat mengirim perubahan pertama serta seberapa banyak yang memakai jalur resmi. Ukuran seperti jumlah objek Kubernetes yang dikelola tidak banyak membantu bila tim tetap kesulitan rilis.

## Golden path

Golden path adalah jalur yang didukung penuh: template proyek, pipeline CI, manifest deployment, konfigurasi observability, manajemen rahasia, dan baseline keamanan yang sudah sesuai standar platform. Pengguna cukup mengisi beberapa parameter dan mengikuti langkah yang terdokumentasi. Jalur ini sengaja opiniated: pilih satu cara yang baik daripada menyediakan semua kemungkinan.

Golden path tidak boleh menjadi kandang. Sediakan escape hatch berupa proses pengecualian dan kepemilikan yang jelas untuk tim yang butuh pola berbeda. Jika terlalu banyak tim keluar dari jalur, itu sinyal bahwa jalur resmi tidak cocok dengan kebutuhan, bukan sekadar pelanggaran disiplin. Perbarui template dan dokumentasi sebagai bagian dari produk, bukan proyek sekali jadi.

## Template dan scaffolding

Scaffolding membuat layanan baru dari template yang konsisten. Hasilnya berupa repositori dengan struktur standar, Dockerfile, pipeline, manifest Kubernetes, katalog metadata, dan README. Pembuatan sebaiknya dilakukan lewat pull request ke repositori pengguna sehingga dapat direview dan diaudit, bukan menulis langsung ke cluster.

Contoh generik dengan Backstage software template:

```yaml
apiVersion: scaffolder.backstage.io/v1beta3
kind: Template
metadata:
  name: go-service
  title: Go Service
spec:
  owner: platform
  type: service
  parameters:
    - title: Detail layanan
      required:
        - name
        - owner
      properties:
        name:
          type: string
        owner:
          type: string
  steps:
    - id: fetch
      name: Ambil skeleton
      action: fetch:template
      input:
        url: ./skeleton
        values:
          name: ${{ parameters.name }}
          owner: ${{ parameters.owner }}
    - id: publish
      name: Buka pull request
      action: publish:github:pull-request
      input:
        repoUrl: github.com?owner=acme&repo=${{ parameters.name }}
        branchName: initial-scaffold
        title: "Scaffold ${{ parameters.name }}"
```

Template yang baik menghasilkan repo yang langsung bisa dibangun dan dijalankan di lingkungan pengembangan. Uji template secara berkala; template yang rusak lebih buruk daripada tidak ada template karena membuat tim kehilangan kepercayaan.

## Service catalog

Service catalog adalah inventaris layanan dan kepemilikannya. Entri minimal memuat nama, deskripsi, tipe, pemilik, lifecycle, dependensi, dan tautan ke repositori serta dashboard. Sumber kebenarannya sebaiknya file di repositori layanan, bukan database manual terpisah yang cepat basi.

```yaml
apiVersion: backstage.io/v1alpha1
kind: Component
metadata:
  name: checkout-api
  annotations:
    github.com/project-slug: acme/checkout-api
spec:
  type: service
  lifecycle: production
  owner: team-checkout
  system: checkout
  dependsOn:
    - resource:default/checkout-db
```

Katalog memudahkan pertanyaan seperti siapa pemilik layanan ini, layanan apa yang terdampak jika database berubah, dan di mana dashboardnya. Ia juga menjadi tempat menempelkan skor kepatuhan: apakah layanan punya SLO, alert, pemilik on-call, dan pipeline keamanan. Jangan memakai katalog sebagai hukuman; gunakan untuk memberi visibilitas dan prioritas perbaikan.

## Internal developer portal

Internal developer portal (IDP) adalah antarmuka ke platform. Backstage dan Port adalah contoh yang populer. Portal yang berguna menyatukan dokumentasi, katalog, template scaffolding, dan aksi self-service seperti membuat database atau meminta Namespace. Portal yang hanya berisi daftar tautan tidak mengurangi beban kerja pengguna.

Mulailah dari irisan terkecil yang berguna: katalog layanan dengan pemilik yang akurat, satu template layanan, dan satu aksi self-service yang sering diminta. Ukur waktu penyelesaian dan keluhan yang hilang, lalu perluas. Pilihan build versus buy bergantung pada kapasitas tim: Backstage fleksibel tetapi menuntut pemeliharaan plugin, sedangkan port komersial mempercepat adopsi dengan biaya lisensi.

## Ringkasan

Platform sebagai produk berarti mengurangi beban kognitif developer tanpa mencabut otonomi mereka. Golden path menyediakan jalur aman yang didukung, template menjadikannya konkret, katalog memberi visibilitas kepemilikan dan dependensi, dan portal menjadi antarmuka untuk menemukan serta menjalankan semuanya.

Latihan singkat:

- Tulis entri katalog untuk satu layanan nyata beserta pemilik dan dependensinya.
- Rancang template layanan minimal yang menghasilkan repo terbuild dan terdeploy.
- Daftar tiga tugas manual yang paling sering diminta ke tim platform dan pilih satu untuk dijadikan aksi self-service.
- Tetapkan satu ukuran keberhasilan adopsi, misalnya waktu dari repo dibuat sampai deploy pertama di staging.
