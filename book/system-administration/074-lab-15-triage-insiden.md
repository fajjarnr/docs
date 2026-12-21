# Lab 15: Triage dan Laporan Insiden

Lab ini mensimulasikan layanan yang gagal start di VM lab. Anda tidak diminta langsung memperbaikinya sebelum bukti lengkap. Tugas Anda mengumpulkan fakta, menyusun kronologi, menebak penyebab berdasarkan bukti, dan menyiapkan daftar isi file dukungan. Jangan mengirim laporan ke pihak mana pun.

## Tujuan, skenario, dan prasyarat

Alur triage dan bukti mengikuti [Triage dan Dukungan Red Hat](/system-administration/071-triage-dan-dukungan-red-hat), sedangkan format laporan dukungan dijelaskan di [Dukungan Red Hat dan Bertanya Efektif](/system-administration/021-support-dan-bertanya-efektif). Gunakan layanan uji, misalnya `httpd` yang dipasang di VM lab. Jika `httpd` tidak tersedia atau tidak ingin dipakai, buat unit systemd latihan yang menjalankan perintah lalu sengaja rusak konfigurasinya. Skenario yang disarankan: setelah layanan berjalan normal, tambahkan file konfigurasi rusak di `/etc/httpd/conf.d/lab-rusak.conf` berisi direktif tidak valid, lalu restart layanan. Jangan melakukan ini pada layanan produksi.

> [!WARNING]
> Latihan ini sengaja merusak konfigurasi layanan. Kerjakan hanya di VM lab dengan snapshot, dan jangan pernah menambahkan direktif rusak ke `httpd` atau layanan lain di server produksi.

Sasaran akhir:

- Kronologi kejadian dengan waktu dan bukti.
- Dugaan penyebab yang didukung keluaran perintah.
- Daftar langkah perbaikan atau pengujian berikutnya.
- Daftar isi file dukungan yang akan dikirim bila insiden nyata terjadi.

Siapkan VM RHEL 9 dengan `sudo`, akses konsol atau snapshot, dan jam sistem yang benar. Pasang `httpd` hanya di VM lab. Pastikan port 80 tidak dipakai layanan lain. Siapkan direktori kerja `/root/insiden-15`.

## Tugas

1. Catat kondisi normal sebelum gangguan: status layanan, port yang mendengarkan, dan versi paket. Simpan sebagai pembanding.

2. Buat gangguan terkendali dan catat waktu tepat saat Anda melakukannya. Restart layanan, lalu pastikan layanan gagal. Jangan menghapus bukti konfigurasi rusak sebelum selesai.

3. Kumpulkan bukti dalam urutan yang bisa dipertanggungjawabkan: status unit, log journal dengan rentang waktu, hasil uji konfigurasi, status port, dan perubahan file konfigurasi terakhir. Simpan keluaran mentah ke direktori kerja.

Contoh output (nilai dapat berbeda):

```text
$ sudo apachectl configtest
AH00526: Syntax error on line 2 of /etc/httpd/conf.d/lab-rusak.conf:
Invalid command 'RusakDirective', perhaps misspelled or defined by a module not included in the server configuration
$ systemctl is-active httpd
failed
```

4. Susun kronologi dalam format waktu dan kejadian. Setiap kesimpulan harus menunjuk baris log atau keluaran perintah yang mendukungnya. Pisahkan fakta dari dugaan.

5. Tentukan dugaan penyebab paling kuat dan minimal satu hipotesis alternatif yang sudah disingkirkan. Jangan mengubah konfigurasi untuk memperbaiki sebelum laporan bukti selesai.

6. Tulis rencana langkah berikutnya: perbaikan yang diusulkan, cara menguji, dan cara memverifikasi layanan kembali sehat. Setelah itu baru perbaiki di VM dan catat hasilnya.

7. Buat daftar isi file dukungan untuk kasus nyata: versi RHEL, kernel, waktu kejadian, gejala, pesan error, perubahan terakhir, status langganan, dan `sos report`. Sebutkan perintah yang akan dipakai untuk membuat `sos report`, tetapi jangan mengirim apa pun.

## Kriteria verifikasi dan deliverable

- Direktori kerja berisi keluaran mentah dan laporan insiden singkat.
- Kronologi memuat waktu, perintah, hasil, dan kesimpulan yang merujuk bukti.
- Dugaan penyebab konsisten dengan log, bukan sekadar tebakan.
- Ada langkah berikutnya dan daftar isi dukungan yang lengkap.
- Layanan uji kembali normal setelah perbaikan, dan hasil verifikasinya tercatat.

## Cleanup

Hapus file konfigurasi rusak dan file uji yang Anda buat, verifikasi layanan kembali sehat, lalu hapus direktori kerja jika tidak diperlukan lagi. Jika memakai layanan yang sebelumnya tidak terpasang, putuskan apakah paketnya dibiarkan atau dihapus dengan `dnf remove` dan catat keputusan itu.

## Tugas lanjutan

Buat ulang gangguan serupa pada unit systemd latihan dengan kesalahan dependensi, misalnya `After=` menunjuk unit yang tidak ada. Bandingkan jenis bukti yang muncul di journal dengan skenario konfigurasi rusak tadi, lalu tulis perbedaan cara mendiagnosisnya.

Pelajaran terkait: [Dukungan Red Hat dan Bertanya Efektif](/system-administration/021-support-dan-bertanya-efektif), [Triage dan Dukungan Red Hat](/system-administration/071-triage-dan-dukungan-red-hat), dan [Baseline Kesehatan dan Laporan Berkala](/system-administration/072-baseline-kesehatan-berkala).
