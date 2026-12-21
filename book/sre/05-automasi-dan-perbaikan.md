# Toil, automasi, dan perbaikan berkelanjutan

Operasi yang sehat bukan hanya reaktif terhadap insiden. Ada pekerjaan berulang yang menyita waktu engineer, ada otomasi yang bisa mengurangi beban itu, dan ada siklus perbaikan yang membuat sistem serta prosesnya makin baik dari waktu ke waktu. Bab ini membahas toil, otomasi, game day, dan tinjauan SLO.

## Mengukur toil

Toil adalah pekerjaan operasional yang manual, berulang, bisa diotomasi, dan tidak memberi nilai baru yang permanen. Contohnya:

- Mereset akun atau menjalankan skrip pemulihan yang sama setiap minggu.
- Menyalin data manual antar sistem.
- Menanggapi alert yang sama dengan langkah yang sudah baku.
- Membuat lingkungan staging secara manual untuk setiap rilis.
- Menjalankan checklist deployment langkah demi langkah.

Tidak semua pekerjaan manual adalah toil. Pekerjaan yang membutuhkan penilaian atau kreativitas, seperti investigasi insiden baru atau desain arsitektur, bukan toil.

Cara mengukurnya sederhana: catat waktu yang dihabiskan untuk tugas operasional selama satu atau dua minggu, klasifikasikan mana yang memenuhi kriteria toil, lalu jumlahkan. Banyak tim menemukan porsi toil yang cukup besar tanpa menyadarinya. Ukur per jenis tugas, bukan hanya total, agar prioritas otomasi jelas.

## Memilih apa yang diotomasi

Tidak semua toil layak diotomasi. Nilai otomasi bisa dinilai dari kira-kira:

```
nilai = frekuensi x waktu_per_kejadian x risiko_kesalahan_manual
biaya = waktu_membangun + waktu_merawat
```

Prioritaskan tugas dengan frekuensi tinggi, langkah baku, dan risiko kesalahan manual besar. Hindari mengotomasi proses yang belum stabil atau masih sering berubah; otomasi akan cepat usang dan justru menambah beban perawatan.

Beberapa opsi automasi dari yang paling sederhana:

- Skrip yang terdokumentasi dan diuji untuk tugas rutin.
- Runbook yang diperkaya otomasi, misalnya satu perintah untuk mengumpulkan diagnostik atau melakukan rollback.
- Operator atau controller yang bereaksi terhadap kondisi sistem.
- Pipeline yang menjalankan langkah pemeriksaan dan remediasi standar.

Mulai dari langkah kecil yang aman. Otomasi yang mengubah produksi sebaiknya punya pemeriksaan, batas cakupan, dan cara untuk dibatalkan.

## Runbook automation

Runbook adalah panduan langkah demi langkah untuk menangani situasi tertentu. Runbook yang hanya berupa dokumen panjang sering tidak dibaca saat insiden. Runbook automation mengubah sebagian langkah menjadi perintah atau alur yang bisa dijalankan dengan aman.

Contoh runbook singkat untuk disk penuh pada node:

```markdown
## Disk penuh pada node worker

Gejala: alert DiskSpaceLow pada node <server>.

1. Periksa pemakaian: `df -h` dan `du -xh --max-depth=1 /var | sort -h`
2. Identifikasi direktori terbesar dan apakah log atau data sementara.
3. Rotasi log bila perlu: `logrotate -f /etc/logrotate.d/app` (pastikan konfigurasi sudah benar).
4. Jangan menghapus data aplikasi tanpa konfirmasi pemilik layanan.
5. Jika pembersihan sementara tidak cukup, drain node lalu tambah kapasitas.
```

Perhatikan bahwa runbook tetap menyebut langkah berisiko dan batasannya. Otomasi untuk langkah 1 dan 3 bisa dibuat, sedangkan langkah 4 tetap membutuhkan keputusan manusia. Tujuan runbook automation bukan menghilangkan penilaian, melainkan mengurangi langkah mekanis yang memakan waktu.

## Game day

Game day adalah latihan terencana yang sengaja menimbulkan gangguan di lingkungan yang aman untuk menguji kesiapan tim dan sistem. Manfaatnya:

- Memverifikasi bahwa alert benar-benar terdeteksi dan sampai ke orang yang tepat.
- Menguji runbook dan otomasi sebelum dipakai saat insiden nyata.
- Melatih koordinasi peran seperti incident commander dan komunikasi.
- Menemukan asumsi tersembunyi, misalnya failover yang ternyata belum pernah dicoba.

Contoh skenario game day: matikan satu zona di staging, perlambat respons database dengan delay buatan, atau buat satu dependensi mengembalikan error. Tetapkan ruang lingkup dan batas waktu, beri tahu pemangku kepentingan, siapkan rencana penghentian, dan catat temuan sebagai tindak lanjut.

Game day pertama sebaiknya kecil dan di lingkungan non-produksi. Setelah pengalaman bertambah, skenario bisa lebih dekat ke kondisi produksi dengan pengawasan ketat.

## Tinjauan SLO dan perbaikan berkelanjutan

SLO perlu ditinjau secara berkala, misalnya setiap kuartal. Pertanyaan yang membantu:

- Apakah SLO masih mencerminkan pengalaman pengguna? Journey baru mungkin belum tercakup.
- Apakah target terlalu ketat sehingga menghambat perubahan, atau terlalu longgar sehingga tidak bermakna?
- Bagaimana konsumsi error budget beberapa periode terakhir? Apakah ada pola penyebab yang berulang?
- Apakah alert yang ada bisa ditindaklanjuti, atau justru berisik?
- Apakah tindak lanjut postmortem dan game day selesai dan efektif?

Perbaikan berkelanjutan berarti menutup lingkaran: temuan dari insiden, postmortem, game day, dan tinjauan SLO diubah menjadi tindakan yang punya pemilik dan tenggat. Tinjau daftar tindakan itu secara rutin. Tindakan yang tak kunjung selesai mungkin terlalu besar dan perlu dipecah, atau sebenarnya tidak penting dan perlu dihapus.

## Ringkasan praktik

1. Ukur toil secara berkala dengan mencatat waktu dan jenis pekerjaan.
2. Prioritaskan otomasi berdasarkan frekuensi, waktu, dan risiko kesalahan.
3. Mulai dari skrip dan runbook automation yang aman, dengan batas dan cara pembatalan.
4. Jalankan game day kecil secara rutin untuk menguji deteksi, runbook, dan koordinasi.
5. Tinjau SLO dan alert setiap kuartal, sesuaikan dengan pengalaman pengguna.
6. Tutup lingkaran dengan tindak lanjut yang jelas pemilik dan tenggatnya.
