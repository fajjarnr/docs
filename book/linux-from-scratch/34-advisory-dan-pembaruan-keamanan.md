# Advisory keamanan dan pembaruan

Sistem LFS dibangun dari kode sumber, jadi pembaruan keamanan bukan tugas otomatis. Anda harus memantau advisory, menilai dampak, dan memperbarui komponen dengan hati-hati. Bab ini membahas sumber informasi dan alur respons yang praktis.

## Sumber advisory

Gunakan beberapa sumber yang saling melengkapi:

- **LFS Security Advisories.** Halaman resmi LFS mencatat kerentanan yang ditemukan pada buku LFS setelah terbit. Periksa sebelum mengunduh paket dan secara berkala setelah sistem berjalan.
- **Situs rilis proyek.** Kernel.org, GNU, OpenSSL, dan proyek lain mengumumkan rilis perbaikan keamanan.
- **`oss-security`.** Mailing list terbuka untuk diskusi kerentanan open source.
- **Basis data CVE.** NVD atau basis data lain untuk detail CVE, versi terdampak, dan referensi.
- **Advisory distribusi lain.** Catatan keamanan Debian, Fedora, Ubuntu, atau Alpine bisa menjadi referensi silang untuk versi terdampak dan patch, meski Anda tidak memakai paket mereka.

Buat kebiasaan memeriksa komponen inti: kernel, Glibc, OpenSSL, Bash, utilitas jaringan, dan layanan yang terbuka ke jaringan. Simpan inventaris versi paket agar laporan CVE bisa dicocokkan dengan cepat.

## Menilai dampak

Tidak setiap advisory membutuhkan respons darurat. Pertimbangkan:

- Apakah komponen yang terdampak terpasang di sistem?
- Apakah versi Anda berada dalam rentang terdampak?
- Apakah layanan yang memakai komponen terbuka ke jaringan atau hanya lokal?
- Apakah ada mitigasi sementara sebelum patch tersedia?
- Seberapa besar risiko jika pembaruan menunggu jendela pemeliharaan?

Dokumentasikan keputusan dan mitigasi. Jika menunggu, catat alasannya dan tanggal tinjau ulang.

## Memverifikasi patch

Jangan menyalin patch dari sumber tidak jelas. Untuk patch resmi:

1. Unduh dari situs resmi proyek atau halaman LFS.
2. Verifikasi checksum atau tanda tangan GPG bila tersedia.
3. Baca deskripsi patch dan file yang diubah.
4. Uji build di VM atau direktori terpisah.
5. Simpan patch dan checksum di arsip agar bisa diaudit.

Jika patch belum tersedia, mitigasi sementara harus dipahami risikonya. Menonaktifkan fitur atau menutup layanan bisa lebih aman daripada memakai patch yang belum diuji.

## Melakukan pembaruan keamanan

Alur umum:

```bash
cd /usr/src
# unduh arsip versi baru dan verifikasi checksum
sha256sum <arsip-baru>
tar -xf <arsip-baru>
cd <direktori-baru>
# baca catatan rilis dan instruksi upgrade
./configure ...
make
make check
make install
ldconfig
```

Setelah instalasi:

- Restart layanan yang memakai library atau biner yang diperbarui.
- Periksa apakah ada proses yang masih memakai library terhapus:

```bash
grep -l '<nama-library>.*deleted' /proc/*/maps | tr -cd 0-9\\n | xargs -r ps u
```

- Periksa port terbuka dengan `ss -tulpn`.
- Periksa log sistem untuk error.
- Perbarui catatan versi paket.

Jika SSH yang terdampak, restart daemon SSH, logout, login kembali, lalu jalankan pemeriksaan proses sekali lagi untuk memastikan tidak ada sesi lama yang memakai library lama.

## Respons insiden darurat

Jika sistem diduga dikompromikan:

1. Pisahkan dari jaringan jika memungkinkan, tetapi siapkan akses konsol.
2. Simpan bukti log sebelum membersihkan sistem.
3. Identifikasi vektor masuk dan komponen terdampak.
4. Pulihkan dari backup bersih atau bangun ulang jika perlu.
5. Terapkan patch dan ubah kredensial yang terpapar.
6. Dokumentasikan kejadian dan langkah pencegahan.

LFS tidak memiliki repositori paket resmi yang bisa diandalkan untuk pemulihan otomatis. Kemampuan membangun ulang sistem dari buku dan catatan Anda adalah aset pemulihan utama.

## Ringkasan

Keamanan LFS berkelanjutan bergantung pada pemantauan advisory, penilaian dampak, verifikasi patch, dan pembaruan yang teruji. Catat versi dan keputusan, siapkan backup, dan restart layanan yang terdampak. Jangan menyalin patch tanpa verifikasi.

Daftar periksa singkat:

- [ ] Saya memantau LFS Security Advisories, rilis proyek, dan `oss-security`.
- [ ] Saya punya inventaris versi paket untuk mencocokkan advisory.
- [ ] Saya memverifikasi checksum atau tanda tangan sebelum memakai patch.
- [ ] Setelah update, saya me-restart layanan dan memeriksa proses serta port.
- [ ] Saya punya rencana respons insiden dan backup bersih.
