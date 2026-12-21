# Incident response dan on-call

Insiden adalah gangguan yang memengaruhi pengguna atau melanggar SLO. Yang membedakan tim yang tangguh bukan ketiadaan insiden, melainkan kemampuan merespons dengan cepat, terkoordinasi, dan belajar darinya. Bab ini membahas struktur respons insiden, peran, komunikasi, rotasi on-call, dan postmortem tanpa saling menyalahkan.

## Severity

Tidak semua insiden sama. Severity membantu tim memilih kecepatan respons dan siapa yang perlu dilibatkan. Definisi severity harus konkret dan disepakati sebelum insiden terjadi, misalnya:

- SEV1: layanan utama tidak tersedia untuk mayoritas pengguna, atau kehilangan data.
- SEV2: fungsi penting terganggu untuk sebagian pengguna, atau degradasi performa signifikan.
- SEV3: gangguan terbatas dengan workaround yang tersedia.
- SEV4: masalah internal tanpa dampak langsung ke pengguna.

Severity bisa berubah selama insiden. Naikkan jika dampak memburuk, turunkan jika mitigasi berhasil. Yang penting, kriteria ditulis berdasarkan dampak pengguna, bukan berdasarkan penyebab teknis.

## Peran dalam insiden

Untuk insiden kecil, satu orang bisa memegang banyak peran. Untuk insiden besar, pemisahan peran mencegah kekacauan.

### Incident Commander

Incident Commander (IC) mengoordinasikan respons, mengambil keputusan, dan menjaga fokus tim. IC tidak harus orang paling senior secara teknis dan tidak harus memperbaiki sistem sendiri. Tugas utamanya:

- Menetapkan severity awal dan memperbarui sesuai perkembangan.
- Membagi tugas ke responder.
- Memutuskan kapan eskalasi atau memanggil tim tambahan.
- Menjaga agar diskusi tetap pada mitigasi, bukan analisis akar masalah yang panjang.
- Menutup insiden setelah kondisi stabil.

### Responder teknis

Responder teknis menyelidiki dan menerapkan mitigasi. Mereka melaporkan temuan secara singkat ke IC dan mencatat hipotesis serta tindakan.

### Communication Lead

Communication Lead menulis pembaruan status untuk pemangku kepentingan, pelanggan, atau channel internal. Orang ini menjaga agar IC dan responder tidak terganggu oleh pertanyaan status.

### Scribe

Scribe mencatat kronologi: waktu kejadian, hipotesis, tindakan, dan keputusan. Catatan ini sangat berharga untuk postmortem.

## Mitigasi lebih dulu

Prinsip utama respons insiden adalah memulihkan layanan lebih dulu, memahami akar masalah kemudian. Jangan menahan mitigasi hanya karena belum tahu penyebab pasti. Contoh mitigasi cepat:

- Rollback deployment terakhir.
- Mengalihkan traffic ke region atau cluster lain.
- Menonaktifkan feature flag yang bermasalah.
- Menaikkan kapasitas atau memperluas rate limit sementara.
- Mengaktifkan mode degradasi yang menampilkan fungsi inti saja.

Setelah layanan stabil, barulah investigasi mendalam dilakukan. Ini bukan berarti mengabaikan akar masalah, tetapi urutan prioritasnya jelas: pengguna dulu.

## Komunikasi

Pembaruan status yang baik singkat dan konsisten formatnya. Contoh:

```
Status: Investigating
Dampak: Checkout gagal untuk sekitar 30 persen pengguna di region Jakarta.
Tindakan: Rollback deployment checkout v2.14 sedang berjalan.
Pembaruan berikutnya: 10 menit lagi.
```

Aturan komunikasi:

- Tetapkan interval pembaruan, misalnya setiap 15 menit untuk SEV1, dan tepati.
- Hindari spekulasi penyebab sebelum terkonfirmasi.
- Bedakan antara dampak yang diketahui dan yang masih diperiksa.
- Gunakan satu channel utama agar informasi tidak tersebar.

## Rotasi on-call

On-call berarti seseorang siap merespons alert di luar jam kerja. Rotasi yang sehat memperhatikan beberapa hal:

- Beban alert. Jika on-call terbangun lebih dari beberapa kali per minggu untuk alert yang tidak membutuhkan tindakan, perbaiki alert itu.
- Rotasi primer dan sekunder. Sekunder membantu ketika primer tidak merespons atau butuh bantuan.
- Kompensasi dan jam kerja yang manusiawi. On-call berkelanjutan tanpa istirahat menyebabkan kelelahan dan keputusan buruk.
- Handover tertulis saat pergantian shift, berisi insiden terbuka, perubahan terbaru, dan hal yang perlu dipantau.
- Eskalasi yang jelas jika primer tidak menjawab dalam waktu tertentu.

Tim juga perlu memastikan on-call punya akses yang diperlukan saat insiden: dashboard, log, runbook, dan izin untuk rollback atau mengubah konfigurasi.

## Postmortem tanpa saling menyalahkan

Postmortem adalah tinjauan terstruktur setelah insiden. Tujuannya belajar dan memperbaiki sistem, bukan mencari siapa yang bersalah. Budaya blameless bukan berarti mengabaikan akuntabilitas. Fokusnya adalah pada kondisi sistem dan proses yang memungkinkan kesalahan terjadi, misalnya langkah manual yang membingungkan, konfigurasi yang tidak tervalidasi, atau alert yang tidak ada.

Struktur postmortem yang lazim:

- Ringkasan insiden dan dampak ke pengguna.
- Kronologi kejadian dengan timestamp.
- Akar masalah dan faktor yang berkontribusi.
- Apa yang berjalan baik dan apa yang tidak.
- Tindak lanjut dengan pemilik dan tenggat.

Contoh tindak lanjut yang baik harus spesifik dan bisa diverifikasi, misalnya "menambahkan validasi konfigurasi pada pipeline deployment dengan test yang menolak nilai kosong" bukan "lebih berhati-hati saat deploy". Setiap tindak lanjut punya pemilik dan status yang ditinjau berkala.

## Ringkasan praktik

1. Definisikan severity berdasarkan dampak pengguna dan tinjau secara berkala.
2. Tetapkan peran IC, responder, komunikasi, dan scribe untuk insiden besar.
3. Utamakan mitigasi sebelum analisis mendalam.
4. Gunakan format pembaruan status yang konsisten dan tepati jadwalnya.
5. Jaga rotasi on-call tetap sehat dengan perbaikan alert dan handover tertulis.
6. Jalankan postmortem blameless dengan tindak lanjut yang jelas pemiliknya.
