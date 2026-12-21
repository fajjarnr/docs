# Dukungan Red Hat dan Bertanya Efektif

Tidak semua masalah selesai dengan membaca manual. Pada titik tertentu Anda perlu bertanya ke rekan kerja, komunitas, atau dukungan Red Hat. Pelajaran ini membahas jalur dukungan resmi, perkakas pengumpul data, cara menyusun pertanyaan yang baik, dan cara membaca pesan kesalahan.

## Portal pelanggan dan cakupan dukungan

Red Hat memelihara dokumentasi resmi RHEL 9, basis pengetahuan, dan artikel solusi di portal pelanggan. Untuk membuka kasus dukungan, Anda memerlukan langganan aktif yang mencakup layanan tersebut. Cakupan kasus dan waktu respons bergantung pada tingkat langganan, jadi periksa hak akun sebelum mengandalkan jalur ini.

Dokumentasi produk memuat panduan instalasi, administrasi sistem, keamanan, storage, dan networking. Saat menemukan pesan kesalahan, cari teks pesannya di basis pengetahuan resmi sebelum mencoba saran dari forum. Perbedaan versi RHEL dan versi paket bisa membuat saran lama tidak berlaku.

## Mengumpulkan data dengan sos report

Saat mengajukan kasus ke dukungan Red Hat, Anda biasanya diminta menjalankan `sos report`. Alat ini mengumpulkan konfigurasi sistem, log, dan informasi paket ke dalam satu arsip. Untuk alur triage lengkap sebelum membuka kasus, lihat [Triage dan Dukungan Red Hat](/system-administration/071-triage-dan-dukungan-red-hat).

```bash
sudo dnf install sos
sudo sos report
```

Contoh output (nilai dapat berbeda):

```text
$ sudo sos report
sos report (version 4.7.0)
...
Your sosreport has been generated and saved in:
  /var/tmp/sosreport-lab01-2026-12-21-abcdef0.tar.xz
```

Prosesnya bisa beberapa menit. Hasilnya adalah arsip di `/var/tmp` dengan nama seperti `sosreport-hostname-....tar.xz`. Periksa dulu isinya sebelum mengirim karena arsip dapat memuat konfigurasi jaringan, nama host, dan isi log yang sensitif. Untuk kebutuhan tertentu, opsi `--only` membatasi pengumpulan pada plugin tertentu, misalnya `sudo sos report --only network`. Jangan membagikan arsip di forum publik tanpa meninjau isinya.

> [!WARNING]
> Arsip `sos report` dapat memuat konfigurasi jaringan, nama host, dan isi log sensitif. Tinjau isinya sebelum mengirim ke dukungan atau forum publik.

> [!TIP]
> Gunakan `--batch` dan `--case-id` saat membuat arsip untuk tiket agar proses berjalan noninteraktif dan nama arsip mudah dicocokkan dengan kasus.

## Menyusun pertanyaan yang efektif

Pertanyaan yang jelas mempercepat jawaban, baik ke dukungan, rekan kerja, atau forum. Sertakan:

1. Perintah yang Anda jalankan dan output lengkapnya.
2. Hasil yang diharapkan dan hasil yang sebenarnya terjadi.
3. Versi sistem dan versi paket terkait.
4. Perubahan terakhir sebelum masalah muncul.
5. Langkah yang sudah Anda coba dan hasilnya.

Informasi versi yang relevan bisa dikumpulkan dengan:

```bash
cat /etc/redhat-release
uname -r
rpm -q httpd
rpm -qf /usr/sbin/httpd
```

`rpm -qf` menunjukkan paket pemilik sebuah file. Jika file ternyata tidak dimiliki paket mana pun, itu petunjuk penting bahwa ada perubahan manual atau paket pihak ketiga.

## Membaca pesan kesalahan dan exit code

Pesan kesalahan sering menyebut nama file, nomor baris, atau saran perbaikan. Bacalah seluruhnya sebelum mencari solusi. Contoh pesan umum:

- `command not found`: perintah tidak ada di `PATH` atau paket belum dipasang. Periksa dengan `rpm -q` dan `dnf provides`.
- `Permission denied`: izin file kurang atau SELinux menolak akses. Jangan langsung menjalankan `chmod 777`; cari penyebabnya.
- `No such file or directory`: path salah atau file belum dibuat.
- `Address already in use`: layanan lain memakai port yang sama. Periksa dengan `ss -tulpn`.

Exit code juga membantu. Di bash, `$?` menyimpan kode keluar perintah terakhir, dan nilai bukan nol menandakan kegagalan:

```bash
systemctl status sshd
echo $?
```

## Checklist

- [ ] Pastikan langganan mencakup dukungan sebelum membuka kasus.
- [ ] Tinjau isi `sos report` sebelum mengirimkannya keluar.
- [ ] Sertakan perintah, output, versi, waktu kejadian, dan perubahan terakhir.
- [ ] Baca pesan kesalahan dan exit code sebelum mengambil tindakan perbaikan.

Pelajaran terkait: [Menggunakan man dan Dokumentasi Lokal](/system-administration/020-man-dan-dokumentasi), [Membaca Pesan Error dan Mencari Solusi](/system-administration/022-membaca-error-dan-mencari-solusi), dan [Triage dan Dukungan Red Hat](/system-administration/071-triage-dan-dukungan-red-hat).
