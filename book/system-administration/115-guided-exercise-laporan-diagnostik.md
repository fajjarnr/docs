# Guided Exercise: Laporan Diagnostik

Latihan ini membuat satu laporan diagnostik dari baris perintah, memverifikasi arsipnya, meninjau daftar isi, dan mencatat metadata pengiriman. Sebagai perbandingan, Anda juga akan melihat jalur pembuatan lewat Web Console. Latihan tidak mengubah konfigurasi layanan.

## Tujuan dan persiapan

Setelah latihan ini Anda dapat membuat laporan non-interaktif, memverifikasi checksum, meninjau isi arsip, dan menjelaskan langkah pembuatan dari browser. Pelajari konsepnya di [Membuat Laporan Diagnostik](/system-administration/114-membuat-laporan-diagnostik). Siapkan VM RHEL 9 dengan akses `sudo`, ruang kosong di `/var/tmp`, dan Cockpit yang bisa diakses bila ingin mencoba jalur browser.

```bash
rpm -q sos || sudo dnf install -y sos
df -h /var/tmp
hostname
```

## Langkah 1: Buat sos report

Jalankan mode batch. Jika Anda memiliki nomor tiket latihan, tambahkan `--case-id=<nomor-tiket>` agar laporan langsung melekat pada kasus:

```bash
sudo sos report --batch
```

Mode interaktif tanpa `--batch` menampilkan permintaan Enter atau CTRL-C, lalu kolom case id. Tunggu hingga selesai dan catat baris `Your sos report has been generated and saved in:` beserta nilai sha256 yang ditampilkan.

Contoh keluaran (nama dan hash dapat berbeda):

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
sudo ls -l "$SOS.sha256" 2>/dev/null || true
```

Bandingkan hash dari `sha256sum` dengan hash yang tercetak saat pembuatan. Keduanya harus sama. File `.sha256` yang menyertai arsip berisi ringkasan yang sama dan biasanya berizin lebih longgar daripada arsip utama.

## Langkah 3: Tinjau daftar isi

```bash
sudo tar -tJf "$SOS" | head -20
sudo tar -tJf "$SOS" | grep -E 'etc/|var/log/' | head -20
```

Daftar isi menunjukkan direktori dan berkas yang dikumpulkan, seperti konfigurasi di `etc/` dan log di `var/log/`. Jangan mengekstrak arsip ke direktori yang dapat dibaca semua pengguna. Catat tiga contoh berkas yang relevan dengan diagnosis.

## Langkah 4: Catat metadata pengiriman

Tulis catatan singkat di direktori home, misalnya `~/catatan-sos.txt`, berisi nama host, path arsip, ukuran, sha256, nomor tiket bila ada, tingkat keparahan, dan kanal pengiriman. Jangan menyalin isi konfigurasi sensitif ke catatan tersebut. Jika organisasi meminta penyamaran, jalankan `sudo sos clean "$SOS"` dan simpan berkas pemetaannya terpisah dari arsip hasil.

## Langkah 5: Bandingkan dengan jalur Web Console

Jika Cockpit tersedia, lakukan langkah berikut tanpa mengirim apa pun:

1. Pastikan socket aktif dengan `sudo systemctl enable --now cockpit.socket` dan login ke `https://localhost:9090` memakai akun yang memiliki hak `sudo`.
2. Pada bilah judul, beralih dari Limited access ke Administrative access dengan memasukkan kata sandi.
3. Buka menu Diagnostic Reports, klik Run report, isi Report label, lalu jalankan kembali tombol Run report. Tunggu sampai status Done.
4. Klik tombol Download untuk mengunduh arsip, lalu logout. Bandingkan nama berkasnya dengan arsip dari Langkah 1.

Perintah `sos clean` dan opsi `--upload` hanya dijalankan setelah ada persetujuan keamanan dan kasus dukungan yang sah.

## Kriteria verifikasi

- `sudo ls -lh "$SOS"` menunjukkan arsip `.tar.xz` milik `root` dengan ukuran lebih dari nol.
- `sudo sha256sum "$SOS"` menghasilkan nilai yang sama dengan keluaran `sos report`.
- `sudo tar -tJf "$SOS"` menampilkan daftar isi tanpa error.
- `~/catatan-sos.txt` memuat path, ukuran, hash, tingkat keparahan, dan kanal pengiriman.
- Alur Web Console menghasilkan label laporan dan status Done sebelum berkas diunduh.

## Pembersihan dan pemulihan

Jika laporan hanya untuk latihan dan tidak akan dikirim, hapus arsip setelah verifikasi:

```bash
sudo rm "$SOS"
rm ~/catatan-sos.txt
```

Jangan menghapus arsip yang sedang dipakai kasus dukungan. Latihan ini tidak mengubah konfigurasi sistem. Jika paket `sos` dipasang hanya untuk latihan, paket itu boleh dipertahankan karena berguna untuk diagnosis berikutnya.

Pelajaran terkait: [Membuat Laporan Diagnostik](/system-administration/114-membuat-laporan-diagnostik), [Menganalisis dan Mengelola Server Jarak Jauh](/system-administration/112-menganalisis-dan-mengelola-server-jarak-jauh), dan [Mendeteksi dan Menyelesaikan Masalah dengan Red Hat Insights](/system-administration/116-mendeteksi-dan-menyelesaikan-masalah-dengan-red-hat-insights).
