# Runbook, patching, dan insiden

Operasi server yang stabil bukan hanya soal konfigurasi yang benar, tetapi juga soal bagaimana tim menangani perubahan dan gangguan. Runbook menyimpan pengetahuan operasional, patching menjaga sistem tetap aman, dan proses insiden memastikan masalah ditangani dengan komunikasi yang jelas.

## Manajemen perubahan

Setiap perubahan pada sistem produksi sebaiknya diketahui, diuji, dan bisa dikembalikan. Perubahan kecil seperti memperbarui aturan firewall tetap bisa memutus akses. Dokumentasikan apa yang berubah, siapa yang menyetujui, bagaimana mengujinya, dan langkah rollback.

Untuk perubahan berisiko rendah, alur yang ringan sudah cukup: pull request, review, uji di staging, lalu deploy pada jam kerja. Untuk perubahan berisiko tinggi seperti migrasi database atau penggantian jaringan, siapkan rencana tertulis dan maintenance window.

```text
Perubahan: upgrade PostgreSQL 15 ke 16
Dampak: downtime 15 menit
Persetujuan: <nama>
Uji: restore backup ke staging, jalankan smoke test
Rollback: pulihkan snapshot dan arahkan aplikasi ke instance lama
```

## Jendela pemeliharaan

Maintenance window adalah rentang waktu yang disepakati untuk pekerjaan yang mungkin mengganggu layanan. Beri tahu pengguna lebih dulu, siapkan monitoring tambahan, dan pastikan ada orang yang bisa merespons jika sesuatu gagal. Jangan menjalankan perubahan besar tanpa rencana rollback hanya karena "sebentar saja".

Selama jendela berlangsung, catat waktu mulai, langkah yang dijalankan, dan hasilnya. Setelah selesai, verifikasi layanan dari sisi pengguna, bukan hanya status proses.

## Irama patching

Patch keamanan harus diterapkan rutin, tetapi tidak semua patch perlu segera. Bedakan patch kritis yang menutup kerentanan yang sedang dieksploitasi, patch keamanan biasa, dan pembaruan fitur. Tentukan target waktu, misalnya patch kritis dalam 24 jam, patch keamanan lain dalam 30 hari, dan pembaruan fitur mengikuti jadwal rilis.

```bash
# Contoh pemeriksaan pembaruan keamanan di Debian/Ubuntu
sudo apt update
apt list --upgradable
```

Setelah patching, restart layanan yang memakai library terbaru. Untuk kernel, reboot diperlukan. Uji di staging lebih dulu bila patch menyentuh komponen inti, lalu terapkan bergelombang ke produksi agar kegagalan tidak mengenai semua server sekaligus.

## Peran dalam insiden

Saat insiden terjadi, kejelasan peran lebih penting daripada siapa yang paling pintar. Biasanya ada incident commander yang mengoordinasikan keputusan, operator yang menangani teknis, dan komunikator yang memberi kabar ke pengguna serta manajemen. Pada tim kecil, satu orang bisa merangkap peran, tetapi tunjuk penanggung jawab secara eksplisit.

Komunikasi harus singkat dan berkala. Sebutkan dampak yang terlihat, langkah yang sedang dilakukan, dan perkiraan pembaruan berikutnya. Hindari spekulasi penyebab sebelum ada bukti. Jika insiden berlangsung lama, jadwalkan pembaruan berkala agar pemangku kepentingan tidak menebak-nebak.

## Eskalasi

Eskalasi bukan tanda kegagalan. Tetapkan kapan dan ke siapa masalah harus dinaikkan, misalnya jika dampak meluas ke pelanggan, jika penanganan melewati 30 menit tanpa kemajuan, atau jika dibutuhkan akses yang tidak dimiliki petugas jaga. Daftar kontak dan jalur eskalasi harus mudah ditemukan, termasuk di luar jam kerja.

## Postmortem

Setelah insiden selesai, lakukan postmortem yang berfokus pada sistem dan proses, bukan menyalahkan individu. Tulis ringkasan dampak, garis waktu kejadian, akar penyebab, cara masalah terdeteksi, dan tindakan perbaikan. Postmortem yang baik menghasilkan tindak lanjut konkret dengan pemilik dan tenggat, bukan hanya dokumen.

Pertanyaan yang berguna: mengapa masalah tidak terdeteksi lebih awal, mengapa alert tidak memicu respons, dan apakah runbook yang ada membantu atau justru membingungkan. Perbarui runbook berdasarkan temuan.

## Isi runbook yang berguna

Runbook ditulis untuk orang yang sedang panik dan mungkin belum familiar dengan layanan. Karena itu isinya harus konkret: gejala, pemeriksaan awal, perintah yang bisa disalin, kriteria eskalasi, dan kontak.

- Nama layanan dan pemiliknya.
- Gejala yang memicu runbook ini.
- Langkah diagnosis awal dan perintah pemeriksaan.
- Tindakan pemulihan yang aman, beserta peringatan untuk perintah berisiko.
- Cara verifikasi bahwa layanan sudah pulih.
- Jalur eskalasi dan riwayat perubahan terakhir.

Uji runbook secara berkala, misalnya saat latihan insiden atau saat perubahan arsitektur. Runbook yang tidak pernah diuji biasanya sudah usang saat benar-benar dibutuhkan.

## Latihan dan pembelajaran berkelanjutan

Tim dapat berlatih dengan skenario sederhana, misalnya disk penuh, sertifikat kedaluwarsa, atau database tidak dapat diakses. Latihan seperti ini mengungkap langkah yang hilang, akses yang belum dimiliki, dan kontak yang sudah tidak berlaku. Catat temuan dan perbaiki runbook segera setelah latihan.

Simpan catatan perubahan dan insiden di tempat yang mudah dicari. Saat anggota tim baru bergabung, riwayat insiden dan postmortem adalah bahan belajar yang lebih berguna daripada dokumen arsitektur yang tidak pernah diperbarui. Dengan begitu pengetahuan operasional tidak hanya tersimpan di kepala satu orang, tetapi menjadi bagian dari cara tim bekerja.
