# Mendeteksi dan Menyelesaikan Masalah dengan Red Hat Insights

Red Hat Insights menganalisis data sistem yang terdaftar dan memberi rekomendasi sebelum masalah berdampak ke pengguna. Alih-alih menunggu tiket masuk, layanan ini membandingkan konfigurasi, paket, dan risiko keamanan dengan pengetahuan yang terus diperbarui. Pelajaran ini membahas cara menghubungkan server RHEL 9, membaca hasilnya, dan menindaklanjuti rekomendasi dengan aman.

## Apa yang dianalisis Insights

Insights adalah alat analitik prediktif untuk mengidentifikasi dan memperbaiki ancaman terhadap keamanan, kinerja, ketersediaan, dan stabilitas sistem. Ia disajikan sebagai Software-as-a-Service, sehingga tidak perlu membangun infrastruktur tambahan. Basis pengetahuannya diperbarui secara berkala dari risiko dukungan yang umum, kerentanan keamanan, konfigurasi yang diketahui buruk, dan masalah lain yang ditemukan Red Hat. Setiap tindakan perbaikan divalidasi lebih dulu.

Untuk setiap temuan, Insights memberi perkiraan risiko dan rekomendasi. Bentuknya bisa berupa Ansible Playbook atau langkah manual yang menjelaskan cara mitigasi maupun perbaikan. Rekomendasi disesuaikan dengan tiap sistem yang didaftarkan.

Agen di server mengumpulkan metadata konfigurasi runtime, yaitu bagian dari data yang biasanya dikirim lewat `sosreport` saat membuka tiket. Pengiriman dapat dibatasi atau disamarkan, tetapi perlu diingat bahwa pembatasan tertentu membuat sebagian aturan analitik tidak berjalan. Data dikirim dengan enkripsi TLS saat transit. Segera setelah pendaftaran, sistem mengirim metadata awal; setelah itu pengiriman berulang secara berkala. Hasil analisis tampil di `https://console.redhat.com/insights`.

Alur data dari sistem ke rekomendasi:

```mermaid
flowchart LR
  I["Infrastruktur RHEL"] --> A["Anonimisasi data server"]
  A --> M["Dampak jaringan minimal"]
  M --> C["Cloud Insights"]
  C --> H["Hasil disesuaikan per host"]
  H --> P["Langkah perbaikan"]
  H --> PL["Playbook Ansible"]
  P --> I
  PL --> I
```

Layanan ini mencakup Red Hat Enterprise Linux 6.4 ke atas, Red Hat Virtualization, Red Hat Satellite 6 ke atas, Red Hat OpenShift Container Platform, Red Hat OpenStack Platform 7 ke atas, dan Red Hat Ansible Automation Platform.

## Menghubungkan sistem

Cara tercepat adalah `rhc connect`, yang sekaligus mengaitkan sistem ke Red Hat Subscription Management, mengaktifkan Insights, dan menjalankan daemon connector:

```bash
sudo rhc connect -a <activation-key> -o <organization-id>
```

```text
● Connected to Red Hat Subscription Management
● Connected to Red Hat Insights
● Activated the Red Hat connector daemon
```

Pada RHEL 9, Insights sudah termasuk dalam langganan. Versi RHEL lebih lama memerlukan paket `insights-client`, yang menggantikan `redhat-access-insights` mulai RHEL 7.5. Untuk pendaftaran dan unggahan awal:

```bash
rpm -q insights-client || sudo dnf install -y insights-client
sudo insights-client --register
sudo insights-client --status
```

Keluaran `--register` antara lain menyebut Automatic scheduling for Insights has been enabled, berkas facts di `/etc/rhsm/facts/insights-client.facts`, dan alamat inventory sistem di console. Untuk menyegarkan metadata tanpa mengubah pendaftaran, jalankan `insights-client` tanpa opsi. Periksa di bagian Inventory console bahwa sistem terlihat; kolom Last seen menunjukkan waktu sinkronisasi terakhir.

```bash
sudo insights-client
sudo insights-client --status
systemctl list-timers --all | grep -i insights || echo "timer insights tidak ditemukan"
```

## Layanan di console Insights

Advisor menjadi pintu pertama untuk masalah konfigurasi. Buka Advisor lalu Recommendations. Tiap entri menjelaskan masalah, membantu menentukan prioritas, menawarkan mitigasi atau perbaikan, menyediakan Playbook otomatis, dan menghubungkan ke artikel Knowledgebase. Risiko dinilai dalam dua sudut: total risk dan risk of change.

Vulnerability melaporkan CVE yang memengaruhi sistem. Menu yang dipakai adalah Vulnerability lalu CVEs. Tiap CVE memuat penjelasan dan daftar sistem yang terdampak; tombol Remediate membuat Ansible Playbook untuk perbaikannya.

Compliance mengukur kepatuhan terhadap kebijakan OpenSCAP. Proyek OpenSCAP menyediakan aturan pemeriksaan, sedangkan Insights menyediakan aturan untuk kebijakan seperti Payment Card Industry Data Security Standard (PCI DSS).

Patch mencantumkan Red Hat Product Advisories yang berlaku bagi sistem. Melalui Patch lalu Systems, tombol Apply all applicable advisories menghasilkan Playbook untuk memperbarui RPM yang relevan.

Drift dipakai untuk membandingkan dua sistem atau dua kondisi sistem yang sama pada waktu berbeda. Lewat Drift lalu Comparison, Anda dapat melihat perubahan konfigurasi yang menjadi penyebab masalah. Policies memungkinkan administrator membuat aturan sendiri; aturan dievaluasi setiap kali metadata disinkronkan dan dapat memicu peringatan bila tidak terpenuhi.

Halaman Inventory memuat daftar sistem terdaftar dan tautan langsung ke layanan Advisor, Vulnerability, Compliance, serta Patch untuk sistem yang dipilih. Halaman Remediations menyimpan semua Playbook yang dibuat dan menyediakan unduhannya. Halaman Subscription membantu memantau pemakaian langganan Red Hat.

## Menindaklanjuti temuan dengan aman

Jangan menerapkan rekomendasi secara membabi buta. Baca alasan, dampak, dan prasyaratnya, uji di VM atau staging, ambil snapshot, lalu terapkan lewat perubahan yang tercatat. Untuk pembaruan keamanan, gabungkan temuan Insights dengan `dnf check-update` dan jadwal patch organisasi. Jika rekomendasi menyediakan Playbook, tinjau tugas Ansible di dalamnya sebelum menjalankannya dan simpan hasil unduhan di halaman Remediations untuk keperluan audit.

> [!WARNING]
> Aktivasi Insights mengunggah data sistem ke layanan cloud Red Hat. Pastikan persetujuan keamanan dan regulasi organisasi sudah diperoleh, terutama untuk server dengan data sensitif atau lingkungan terisolasi.

Beberapa pertimbangan lain:

- Daftarkan hanya sistem yang diizinkan kebijakan organisasi; jangan menghubungkan server yang dilarang mengontak layanan eksternal.
- Tinjau dokumentasi privasi Red Hat dan kebijakan internal sebelum aktivasi, terutama bila data akan disamarkan atau dibatasi.
- Batasi jumlah admin yang dapat membaca hasil di console, dan catat perubahan yang berasal dari rekomendasi.
- Lepaskan sistem dengan `sudo insights-client --unregister` bila ia tidak lagi dipantau.

Jika pendaftaran atau unggahan gagal, periksa konektivitas jaringan dan status langganan terlebih dahulu, lalu lihat bantuan klien:

```bash
sudo subscription-manager status
insights-client --help
```

Rujukan lanjutan: halaman manual `insights-client(8)` dan `insights-client.conf(5)`, dokumentasi Product Documentation for Red Hat Insights di `https://access.redhat.com/documentation/en-us/red_hat_insights`, serta panduan Client Configuration Guide for Red Hat Insights untuk pengecualian dan penyamaran data.

## Checklist

- [ ] Sistem terdaftar dengan `rhc connect` atau `insights-client --register` dan status terverifikasi.
- [ ] Persetujuan data dan kepatuhan sudah diperiksa sebelum aktivasi.
- [ ] Urutan alur dipahami: klien mengumpulkan metadata, mengunggah, platform menganalisis, administrator membaca rekomendasi.
- [ ] Temuan Advisor, Vulnerability, Patch, Compliance, dan Drift ditinjau sesuai kebutuhan.
- [ ] Rekomendasi diuji di staging dan diterapkan lewat perubahan tercatat.
- [ ] Klien dilepas dengan `--unregister` saat sistem tidak lagi dipantau.

Pelajaran terkait: [Menganalisis dan Mengelola Server Jarak Jauh](/system-administration/112-menganalisis-dan-mengelola-server-jarak-jauh), [Membuat Laporan Diagnostik](/system-administration/114-membuat-laporan-diagnostik), dan [Kuis: Red Hat Insights](/system-administration/117-kuis-red-hat-insights).
