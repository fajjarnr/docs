# Membuat Laporan Diagnostik

Saat masalah perlu dieskalasi ke Red Hat Support, engineer yang menerima tiket membutuhkan gambaran konfigurasi, log, paket, dan kondisi sistem yang konsisten. Portal Pelanggan Red Hat menyediakan tempat membuka kasus dan mencari pengetahuan, sedangkan utilitas `sos` menyusun bukti dari server menjadi satu arsip. Pelajaran ini menghubungkan keduanya.

## Portal Pelanggan Red Hat

Alamatnya adalah `https://access.redhat.com`. Di sana pelanggan menemukan dokumentasi, unduhan, alat, dan keahlian teknis. Knowledgebase memuat solusi, FAQ, dan artikel. Sebagian halaman terbuka untuk umum, tetapi area lain mensyaratkan langganan aktif. Bantuan akses ada di `https://access.redhat.com/help/`.

Fungsi yang biasa dipakai administrator antara lain:

- Membaca dokumentasi produk resmi, solusi, dan FAQ.
- Mengirim serta mengelola kasus dukungan.
- Mengelola langganan dan entitlement perangkat lunak.
- Mengunduh perangkat lunak, pembaruan, dan image evaluasi.
- Membuka katalog advisory keamanan produk Red Hat.
- Memakai pencarian terpadu untuk sumber daya Red Hat.
- Membaca white paper, lembar informasi, dan materi multimedia.
- Mengikuti diskusi komunitas.

Tombol Ask Red Hat mengarah ke kumpulan sumber dukungan yang tersedia.

Bilah navigasi atas memuat empat pintu. Subscriptions membuka halaman pengelolaan sistem terdaftar, langganan, entitlement, dan informasi errata; di sini pula activation keys dapat dibuat untuk pendaftaran otomatis, meskipun Organization Administrator dapat membatasi akses. Downloads menyediakan unduhan produk dan permintaan evaluasi untuk produk yang belum dimiliki. Red Hat Console membuka Hybrid Cloud Console, antarmuka terpusat untuk produk dan lingkungan Red Hat baik on premise, private cloud, maupun beberapa public cloud. Get Support membuka sistem manajemen kasus untuk membuat, melacak, dan mengelola tiket bila organisasi mengizinkan.

Di bawah bilah itu ada kategori Products, Knowledge, Security, dan Support. Products mengarah ke halaman produk beserta evaluasi dan panduan memulai. Knowledge memuat artikel dukungan, errata, dokumentasi, serta informasi pelatihan dan sertifikasi. Security membuka Product Security Center dengan advisory, basis data CVE, manajemen kerentanan, dan panduan keamanan produk; temuan disampaikan dalam format yang dikenal industri. Support menyediakan alat pemecahan masalah, kasus, serta Red Hat Community Support tempat pakar, pelanggan, dan mitra berdiskusi.

## Menyiapkan kasus dukungan

Sebelum membuka tiket, siapkan tiga hal. Rumuskan masalah beserta gejalanya secara spesifik dan sertakan langkah reproduksi. Kumpulkan latar belakang: produk dan versi yang terpengaruh, keluaran `sos report`, atau untuk masalah kernel hanya crash dump `kdump` maupun foto backtrace yang tampil di layar. Tentukan pula tingkat keparahan.

| Tingkat | Penggambaran |
| --- | --- |
| Urgent (Severity 1) | Masalah menghentikan pemakaian perangkat lunak di produksi, misalnya hilangnya data produksi atau sistem yang tidak berfungsi. Tidak ada workaround prosedural dan operasi bisnis terhenti. |
| High (Severity 2) | Perangkat lunak masih berjalan, tetapi pemakaian di produksi sangat terganggu dan bisnis terkena dampak besar. Tidak ada workaround prosedural. |
| Medium (Severity 3) | Hilangnya sebagian fungsi yang tidak kritis di produksi atau lingkungan pengembangan. Dampaknya sedang sampai rendah dan bisnis tetap berjalan lewat workaround. Untuk pengembangan, masalah menghalangi migrasi ke produksi. |
| Low (Severity 4) | Pertanyaan penggunaan umum, laporan kesalahan dokumentasi, atau usulan peningkatan produk. Dampaknya rendah sampai tidak ada, dan bisnis tetap berjalan. |

Kasus Urgent dan High harus diikuti panggilan telepon ke pusat dukungan setempat, seperti yang dijelaskan di `https://access.redhat.com/support/contact/technicalSupport`. Kebijakan proses dukungan ada di `https://access.redhat.com/support/policy/support_process`. Kontak dapat dilakukan lewat kasus, sesi chat, atau telepon.

## Apa yang dikumpulkan sos report

`sos report` adalah titik awal yang biasa dipakai dukungan teknis Red Hat. Utilitas ini mengumpulkan informasi dari satu atau lebih sistem dengan cara standar dan menyediakan opsi penghapusan data sensitif. Arsipnya dilampirkan ke kasus dukungan. `sos collect` menjalankan serta mengumpulkan laporan dari sekumpulan node yang ditentukan, sedangkan `sos clean` menyamarkan nama pengguna, hostname, alamat IP atau MAC, dan data lain yang ditentukan administrator.

Informasi yang lazim masuk laporan:

- Versi kernel yang sedang berjalan.
- Modul kernel yang dimuat.
- Berkas konfigurasi sistem dan layanan.
- Keluaran perintah diagnostik.
- Daftar paket yang terpasang.

Laporan dapat dibuat dari Web Console atau baris perintah. Lewat browser, login sebagai pengguna privileged, buka Diagnostic Reports, jalankan report dengan label, tunggu beberapa menit hingga status Done, lalu unduh berkasnya. Dari baris perintah, pasang paket `sos` jika belum ada dan jalankan perintah dengan hak root:

```bash
sudo dnf install sos
sudo sos report
```

Mode interaktif menanyakan konfirmasi dengan Enter atau CTRL-C, lalu menawarkan kolom case id. Jika nomor kasus diisi, laporan langsung melekat pada kasus tersebut. Opsi `--batch` melewati pertanyaan dan `--case-id=<nomor-tiket>` mengisi nomor tanpa interaksi. Opsi `--upload` mengirim arsip langsung ke dukungan teknis.

```bash
sudo sos report --batch --case-id=<nomor-tiket>
sudo ls -l /var/tmp/
```

Contoh keluaran (nama, ukuran, dan hash dapat berbeda):

```text
-rw-------. 1 root root 9605952 Mar 29 02:09 sosreport-host-2022-03-29-wixbhpz.tar.xz
-rw-r--r--. 1 root root      65 Mar 29 02:09 sosreport-host-2022-03-29-wixbhpz.tar.xz.sha256
```

Arsip utama berizin ketat milik root, sementara berkas `.sha256` berisi ringkasan untuk pencocokan. Periksa keduanya sebelum mengirim:

```bash
sha256sum /var/tmp/sosreport-host-2022-03-29-wixbhpz.tar.xz
tar -tJf /var/tmp/sosreport-host-2022-03-29-wixbhpz.tar.xz | head -20
```

Jika organisasi meminta penyamaran, jalankan `sos clean` pada arsip:

```text
The obfuscated archive is available at
  /var/tmp/sosreport-host0-2022-03-29-wixbhpz-obfuscated.tar.xz
Please send the obfuscated archive to your support representative and keep the mapping file private
```

Berkas pemetaan hasil penyamaran harus disimpan terpisah dan tidak ikut dikirim. Kirim arsip lewat opsi `--upload` atau lampirkan ke kasus di Portal Pelanggan. Jangan memakai kanal publik.

> [!WARNING]
> Laporan sos memuat konfigurasi, nama host, alamat IP, dan potensi data sensitif lain. Tinjau kebijakan privasi organisasi sebelum mengirim, dan hapus salinan lokal setelah kasus selesai.

## Program Pengembang Red Hat

Program Pengembang Red Hat tersedia di `https://developers.redhat.com`. Ia memberi entitlement Red Hat untuk keperluan pengembangan, dokumentasi, buku premium tentang microservices, serverless, Kubernetes, dan Linux, serta informasi acara dan pelatihan. Ini jalur yang sesuai untuk laboratorium pengembangan, bukan pengganti langganan produksi.

Rujukan lanjutan: halaman manual `sosreport(1)`, halaman Contacting Red Hat Technical Support, dan panduan Generating an SOS Report for Technical Support di dokumentasi RHEL 9.

## Checklist

- [ ] Kasus disiapkan dengan gejala, langkah reproduksi, produk, dan versi yang jelas.
- [ ] Tingkat keparahan dipilih dan kasus Urgent atau High diikuti panggilan telepon.
- [ ] Paket `sos` tersedia dan laporan dibuat dengan nomor tiket bila ada.
- [ ] Nama berkas, ukuran, dan sha256 arsip diverifikasi sebelum dikirim.
- [ ] `sos clean` dipakai bila kebijakan meminta penyamaran, dan berkas pemetaan disimpan terpisah.
- [ ] Arsip dikirim lewat kanal resmi dan dihapus setelah tidak diperlukan.

Pelajaran terkait: [Menganalisis dan Mengelola Server Jarak Jauh](/system-administration/112-menganalisis-dan-mengelola-server-jarak-jauh), [Guided Exercise: Laporan Diagnostik](/system-administration/115-guided-exercise-laporan-diagnostik), dan [Mendeteksi dan Menyelesaikan Masalah dengan Red Hat Insights](/system-administration/116-mendeteksi-dan-menyelesaikan-masalah-dengan-red-hat-insights).
