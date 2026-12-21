# Guided Exercise: Laporan Diagnostik

Latihan ini membuat satu sos report pada VM lab, memverifikasi arsipnya, memeriksa daftar isi, lalu mencatat informasi yang diperlukan saat mengirimkannya ke dukungan. Latihan tidak memodifikasi konfigurasi layanan.

## Tujuan dan persiapan

Setelah latihan ini Anda dapat membuat laporan diagnostik non-interaktif, memverifikasi checksum, dan meninjau isi arsip sebelum dikirim. Pelajari konsepnya di [Membuat Laporan Diagnostik](/system-administration/114-membuat-laporan-diagnostik). Siapkan VM RHEL 9 dengan akses `sudo` dan ruang kosong di `/var/tmp`.

```bash
rpm -q sos || sudo dnf install -y sos
df -h /var/tmp
hostname
```

## Langkah 1: Buat sos report

Jalankan mode batch. Jika Anda memiliki nomor tiket latihan, tambahkan `--case-id=<nomor-tiket>`:

```bash
sudo sos report --batch
```

Tunggu hingga selesai dan catat baris `Your sos report has been generated and saved in:` beserta nilai sha256 yang ditampilkan.

Contoh output (nama dan hash dapat berbeda):

```text
Your sos report has been generated and saved in:
/var/tmp/sosreport-servera-01234567-2026-12-21-qmtnqng.tar.xz
Size     16.51MiB
Owner    root
sha256   bf303917b689b13f0c059116d9ca55e341d5fadcd3f1473bef7299c4ad2a7f4f
```

## Langkah 2: Simpan path dan verifikasi arsip

```bash
SOS=$(sudo ls -t /var/tmp/sosreport-*.tar.xz | head -1)
echo "$SOS"
sudo ls -lh "$SOS"
sudo sha256sum "$SOS"
```

Bandingkan hash dari `sha256sum` dengan hash yang tercetak saat pembuatan. Keduanya harus sama. Pastikan ukuran file tidak nol dan kepemilikannya `root`.

## Langkah 3: Tinjau daftar isi

```bash
sudo tar -tJf "$SOS" | head -20
sudo tar -tJf "$SOS" | grep -E 'etc/|var/log/' | head -20
```

Daftar isi menunjukkan direktori dan file yang dikumpulkan, seperti konfigurasi di `etc/` dan log di `var/log/`. Jangan mengekstrak arsip ke direktori publik. Catat tiga contoh file yang relevan dengan diagnosis.

## Langkah 4: Catat metadata pengiriman

Tulis catatan singkat di direktori home, misalnya `~/catatan-sos.txt`, berisi nama host, path arsip, ukuran, sha256, nomor tiket bila ada, dan kanal pengiriman yang akan dipakai. Jangan menyalin isi konfigurasi sensitif ke catatan tersebut.

## Kriteria verifikasi

- `sudo ls -lh "$SOS"` menunjukkan arsip `.tar.xz` milik `root` dengan ukuran lebih dari nol.
- `sudo sha256sum "$SOS"` menghasilkan nilai yang sama dengan keluaran `sos report`.
- `sudo tar -tJf "$SOS"` menampilkan daftar isi tanpa error.
- `~/catatan-sos.txt` memuat path, ukuran, hash, dan kanal pengiriman.

## Pembersihan dan pemulihan

Jika laporan hanya untuk latihan dan tidak akan dikirim, hapus arsip setelah verifikasi:

```bash
sudo rm "$SOS"
rm ~/catatan-sos.txt
```

Jangan menghapus arsip yang sedang dipakai kasus dukungan. Latihan ini tidak mengubah konfigurasi sistem. Jika Anda memasang paket `sos` hanya untuk latihan, paket tersebut boleh dipertahankan karena berguna untuk diagnosis berikutnya.

Pelajaran terkait: [Membuat Laporan Diagnostik](/system-administration/114-membuat-laporan-diagnostik), [Menganalisis dan Mengelola Server Jarak Jauh](/system-administration/112-menganalisis-dan-mengelola-server-jarak-jauh), dan [Mendeteksi dan Menyelesaikan Masalah dengan Red Hat Insights](/system-administration/116-mendeteksi-dan-menyelesaikan-masalah-dengan-red-hat-insights).
