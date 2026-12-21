# Mendeteksi dan Menyelesaikan Masalah dengan Red Hat Insights

Red Hat Insights menganalisis data sistem yang terdaftar dan memberi rekomendasi sebelum masalah berdampak ke pengguna. Alih-alih menunggu tiket masuk, Insights memeriksa konfigurasi, paket, dan risiko keamanan terhadap basis pengetahuan Red Hat. Pelajaran ini membahas cara menghubungkan sistem RHEL 9, menjalankan pemeriksaan, dan menindaklanjuti temuan dengan aman.

## Peran Insights dalam operasi server

Insights melengkapi pemantauan lokal dan `sos report`. `sos report` mengumpulkan bukti saat insiden sudah terjadi, sedangkan Insights menilai kondisi sistem secara berkala dan menampilkan temuan seperti konfigurasi berisiko, paket rentan CVE, pembaruan yang tertunda, atau penyimpangan dari konfigurasi yang disarankan. Layanan ini berjalan di Red Hat Hybrid Cloud Console dan memerlukan langganan Red Hat yang aktif.

Klien `insights-client` berjalan di server, mengumpulkan metadata yang diizinkan, lalu mengunggahnya ke Red Hat untuk dianalisis. Sistem yang terdaftar dengan `subscription-manager` biasanya dapat dihubungkan langsung; administrator juga dapat mendaftarkan klien memakai kredensial yang disediakan organisasi.

## Menghubungkan dan memeriksa status klien

Pastikan paket klien tersedia, lalu daftarkan sistem:

```bash
rpm -q insights-client || sudo dnf install -y insights-client
sudo insights-client --register
sudo insights-client --status
```

Contoh output (nilai dapat berbeda):

```text
Client status: Registered
```

Jika `--register` meminta pilihan autentikasi, ikuti prosedur yang diberikan tim Red Hat organisasi Anda dan jangan menuliskan kredensial di argumen perintah yang terekam. Setelah terdaftar, jalankan pemeriksaan dan unggahan:

```bash
sudo insights-client
```

Perintah tanpa opsi menjalankan pengumpulan data lalu mengunggah hasilnya. Paket juga menyediakan timer systemd untuk pemeriksaan berkala; periksa dengan:

```bash
systemctl list-timers --all | grep -i insights || echo "timer insights tidak ditemukan"
```

## Meninjau dan menindaklanjuti temuan

Temuan tersedia di Red Hat Hybrid Cloud Console dan dapat diakses dari halaman Insights pada RHEL Web Console setelah sistem terhubung. Fokus utama:

- **Advisor**: rekomendasi perbaikan konfigurasi, sering disertai langkah manual atau playbook Ansible.
- **Vulnerability**: daftar CVE yang memengaruhi paket terpasang beserta versi perbaikannya.
- **Patch**: status pembaruan dan mitigasi untuk sistem terdaftar.
- **Drift**: perbandingan konfigurasi antar sistem dalam satu kelompok.

Jangan menerapkan rekomendasi secara membabi buta. Baca alasan, dampak, dan prasyaratnya, uji di VM atau staging, ambil snapshot, lalu terapkan lewat perubahan yang tercatat. Untuk pembaruan keamanan, gabungkan temuan Insights dengan `dnf check-update` dan jadwal patch organisasi. Jika rekomendasi menyediakan playbook, tinjau tugas Ansible di dalamnya sebelum menjalankannya.

## Pertimbangan data dan kepatuhan

> [!WARNING]
> Aktivasi Insights mengunggah data sistem ke layanan cloud Red Hat. Pastikan persetujuan keamanan dan regulasi organisasi sudah diperoleh, terutama untuk server dengan data sensitif atau lingkungan terisolasi.

Beberapa pertimbangan penting:

- Daftarkan hanya sistem yang diizinkan kebijakan organisasi; jangan mendaftarkan server yang tidak boleh menghubungi layanan eksternal.
- Data yang dikumpulkan mencakup informasi sistem dan konfigurasi tertentu. Tinjau dokumentasi privasi Red Hat dan kebijakan internal sebelum aktivasi.
- Batasi jumlah admin yang dapat mengakses hasil di console, dan catat perubahan yang berasal dari rekomendasi.
- Jika sistem akan dihapus atau harus berhenti mengirim data, lepaskan dengan `sudo insights-client --unregister`.

Periksa status klien secara berkala dan setelah perubahan registrasi:

```bash
sudo insights-client --status
sudo subscription-manager status
```

Jika klien gagal terdaftar atau mengunggah, periksa konektivitas jaringan dan status langganan terlebih dahulu. Untuk kebutuhan penuh, gunakan bantuan klien:

```bash
insights-client --help
```

## Checklist

- [ ] Sistem terdaftar dengan klien Insights dan status terverifikasi.
- [ ] Persetujuan data dan kepatuhan sudah diperiksa sebelum aktivasi.
- [ ] Temuan Advisor, Vulnerability, dan Patch ditinjau sebelum ditindaklanjuti.
- [ ] Rekomendasi diuji di staging dan diterapkan lewat perubahan tercatat.
- [ ] Klien dilepas dengan `--unregister` saat sistem tidak lagi dipantau.

Pelajaran terkait: [Menganalisis dan Mengelola Server Jarak Jauh](/system-administration/112-menganalisis-dan-mengelola-server-jarak-jauh), [Membuat Laporan Diagnostik](/system-administration/114-membuat-laporan-diagnostik), dan [Kuis: Red Hat Insights](/system-administration/117-kuis-red-hat-insights).
