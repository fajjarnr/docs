# Backup, Verifikasi, dan Uji Restore

Arsip yang berhasil dibuat belum tentu bisa dipulihkan. Backup baru bernilai setelah isinya diverifikasi dan proses restore pernah diuji. Pelajaran ini membahas jenis backup, aturan penempatan salinan, pemeriksaan integritas, dan latihan restore agar data tidak hilang saat benar-benar dibutuhkan.

## Jenis backup dan kapan dipakai

Backup penuh menyalin seluruh data. Backup inkremental hanya menyalin perubahan sejak backup terakhir, dan diferensial menyalin perubahan sejak backup penuh terakhir. Waktu dan ruang yang dibutuhkan berbeda:

- Penuh paling sederhana dipulihkan tetapi paling besar dan lambat.
- Inkremental paling hemat ruang, tetapi restore membutuhkan rantai semua arsip sejak penuh terakhir. Satu arsip hilang memutus rantai.
- Diferensial berada di tengah: restore butuh penuh terakhir ditambah diferensial terakhir.

Dengan `tar`, penuh mudah dibuat lewat arsip direktori. Inkremental bisa memakai opsi `--listed-incremental` atau, untuk kebutuhan sederhana, kombinasi snapshot dan rsync. Pilih jenis yang paling sederhana yang memenuhi target waktu pemulihan dan ruang yang tersedia. Jangan membuat rantai panjang tanpa pernah menguji restore-nya.

## Penempatan dan 3-2-1

Aturan 3-2-1 adalah pegangan praktis: minimal tiga salinan data, pada dua jenis media berbeda, dengan satu salinan di luar lokasi. Backup di disk yang sama dengan data asli tidak melindungi dari kegagalan disk atau penghapusan tidak sengaja. Salinan offsite tidak harus mahal; yang penting terpisah dan bisa dijangkau saat dibutuhkan. Untuk data sensitif, enkripsi arsip sebelum dikirim ke lokasi lain dan lindungi kuncinya.

## Kompresi dan checksum

Kompresi menghemat ruang tetapi tidak menggantikan checksum. Buat arsip, hitung SHA-256, dan simpan checksum di file terpisah bersama arsip:

```bash
tar -czf /backup/app-$(date +%F).tar.gz -C /srv app
sha256sum /backup/app-2026-12-20.tar.gz > /backup/app-2026-12-20.tar.gz.sha256
sha256sum -c /backup/app-2026-12-20.tar.gz.sha256
tar -tzf /backup/app-2026-12-20.tar.gz | head
```

`sha256sum -c` memastikan arsip tidak rusak saat disimpan atau dipindahkan. `tar -tzf` memastikan arsip bisa dibaca dan path di dalamnya sesuai harapan. Lakukan keduanya setelah membuat arsip dan lagi sebelum restore. Untuk mengecek seluruh arsip di direktori backup:

```bash
cd /backup && sha256sum -c *.sha256
```

## Uji restore

Restore yang belum pernah dicoba adalah asumsi. Jadwalkan uji berkala ke direktori terpisah, bukan menimpa data produksi:

```bash
mkdir -p /restore-test
tar -xzf /backup/app-2026-12-20.tar.gz -C /restore-test
diff -r /srv/app /restore-test/app
```

Jika arsip berisi layanan, jalankan uji minimal seperti memeriksa konfigurasi atau menyalakan layanan pada port alternatif. Catat berapa lama restore dan masalah yang muncul. Verifikasi juga bahwa pemilik dan izin file benar. Setelah yakin, baru pertimbangkan menghapus arsip lama sesuai retensi. Jangan menghapus sumber hanya karena arsip ada; hapus setelah checksum cocok, isi arsip terverifikasi, dan ada salinan lain.

> [!WARNING]
> Penghapusan arsip lama sesuai retensi tidak bisa dibatalkan. Pastikan arsip terbaru lolos checksum, uji restore sudah berhasil, dan masih ada salinan lain (minimal sesuai aturan 3-2-1) sebelum menjalankan `rm` pada direktori backup.

> [!TIP]
> Selalu uji restore ke direktori kosong terpisah dan bandingkan dengan `diff -r` atau checksum. Panduan membuat arsip ada di [Arsip tar dan Kompresi](/system-administration/095-tar-dan-kompresi) dan pengiriman salinan di [Transfer File Aman](/system-administration/096-transfer-file-aman).

## Contoh output

Verifikasi checksum, daftar isi, dan hasil restore:

Contoh output (nilai dapat berbeda):

```text
$ sha256sum -c /backup/app-2026-12-20.tar.gz.sha256
/backup/app-2026-12-20.tar.gz: OK
$ tar -tzf /backup/app-2026-12-20.tar.gz | head -n 3
app/
app/app.conf
app/data.csv
$ diff -r /srv/app /restore-test/app; echo $?
0
```

## Ringkasan

Pilih jenis backup sesuai kebutuhan pemulihan, terapkan 3-2-1, dan selalu buat checksum serta periksa daftar isi arsip. Uji restore ke direktori terpisah secara berkala dan catat waktunya. Verifikasi arsip sebelum menghapus data sumber, dan pastikan hanya menghapus arsip lama yang sudah tercakup retensi.

Pelajaran terkait: [Arsip tar dan Kompresi](/system-administration/095-tar-dan-kompresi), [Transfer File Aman](/system-administration/096-transfer-file-aman), dan [Lab 20: Backup dan Restore Teruji](/system-administration/099-lab-20-backup-teruji).
