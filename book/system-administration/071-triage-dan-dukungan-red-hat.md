# Triage dan Dukungan Red Hat

Tugas administrator tidak berhenti pada menemukan gejala. Ia perlu mengumpulkan bukti, memisahkan gejala dari penyebab, lalu membuka tiket dukungan dengan informasi yang memadai. Lesson ini membahas triage terstruktur, pemeriksaan layanan, `sos report`, dan alur dukungan Red Hat.

## Triage terstruktur dan catatan

Biasakan menulis catatan singkat selama investigasi: waktu, gejala, perintah yang dijalankan, hasil, dan kesimpulan sementara. Formatnya tidak perlu rumit. Contoh:

```
10:15 - User melaporkan aplikasi tidak bisa diakses.
10:17 - ss -tulpn: port 8080 tidak listening.
10:18 - systemctl status app: failed, exit code 1.
10:20 - journalctl -u app: error membaca /etc/app/config.yml.
10:25 - Perbaiki izin berkas, restart service, port listening.
```

Jangan menebak penyebab sebelum memeriksa bukti. Setiap kesimpulan harus merujuk pada keluaran perintah atau log. Jika bukti belum cukup, tulis apa yang belum diketahui dan langkah berikutnya. Catatan yang rapi mempercepat serah terima ke tim lain dan mengurangi pertanyaan berulang.

## Memeriksa satu layanan

Untuk layanan tertentu, gabungkan status, log, dan uji konfigurasi:

```bash
systemctl status nginx --no-pager
journalctl -u nginx -n 50 --no-pager
nginx -t
```

`systemctl status` menunjukkan exit code terakhir dan beberapa baris log. `nginx -t` menguji konfigurasi tanpa menerapkan. Pola ini berlaku untuk banyak layanan: cek status, cek log, uji konfigurasi. Catat waktu kejadian; jika masalah mulai pukul 14:00, batasi query `journalctl --since` dan `--until` ke rentang tersebut.

## Mengumpulkan bukti dengan sos report

`sos report` mengumpulkan konfigurasi sistem, log, dan informasi paket dalam satu arsip. Ini alat standar untuk dukungan Red Hat dan tersedia di repositori RHEL 9.

```bash
sudo dnf install sos
sudo sos report --batch --case-id=12345678
```

Tanpa `--case-id`, sos report tetap berjalan dan menanyakan beberapa hal secara interaktif. Mode `--batch` menerima default. Hasilnya berupa arsip di `/var/tmp/sosreport-*.tar.xz`. Sebelum mengirim arsip, periksa apakah ada data sensitif. `sos report` melakukan obfuscation pada beberapa nilai, tetapi kebijakan organisasi menentukan apa yang boleh keluar dari jaringan. Anda bisa membatasi plugin dengan `--enable` atau `--skip-plugin` jika diperlukan.

## Membuka kasus dukungan Red Hat

Dukungan Red Hat memerlukan langganan aktif. Periksa dengan `subscription-manager status` dan `subscription-manager identity`. Jika status tidak valid, perbaiki langganan atau daftarkan ulang sebelum membuka kasus.

```bash
subscription-manager status
subscription-manager identity
dnf repolist
```

Saat membuka kasus, siapkan informasi berikut:

- Versi RHEL yang tepat, dari `cat /etc/redhat-release` atau `hostnamectl`.
- Kernel aktif, dari `uname -r`. Jika masalah muncul setelah update, sebutkan versi sebelumnya.
- Waktu kejadian, zona waktu, dan apakah masalah bisa direproduksi.
- Gejala yang terlihat dan pesan error persis, disalin dari log.
- Perubahan terakhir: pembaruan paket, perubahan konfigurasi, atau perubahan jaringan.
- Sos report yang sudah dibuat.

Gunakan severity yang sesuai. Jika layanan produksi mati total, severity tinggi wajar. Jika hanya pertanyaan konfigurasi, gunakan severity rendah agar tidak menyalahgunakan jalur darurat. Setelah kasus dibuat, terus perbarui tiket dengan temuan baru dan hasil uji, bukan hanya menunggu balasan. Eskalasi ke jalur manajemen dukungan sebaiknya disertai ringkasan bukti, dampak bisnis, dan langkah yang sudah dicoba.

## Checklist

- Catatan investigasi memuat waktu, perintah, hasil, dan kesimpulan berbasis bukti.
- Status, log, dan uji konfigurasi layanan diperiksa sebelum menyimpulkan.
- `sos report` dibuat setelah kejadian dan data sensitif ditinjau.
- Tiket memuat versi, kernel, waktu, gejala, perubahan terakhir, dan severity yang wajar.
