# Lab 18: Timer Pembersihan Otomatis

Lab ini menggabungkan unit systemd dan skrip yang sudah pernah Anda tulis untuk membuat pembersihan berkas sementara di direktori uji. Anda bebas menentukan isi skrip, tetapi unit harus benar, idempoten, tercatat di journald, dan bisa dimatikan kembali tanpa sisa.

## Tujuan dan skenario

Server laboratorium menyimpan berkas uji sementara di `/srv/uji-timer/`. Setiap berkas yang lebih tua dari tujuh hari harus dihapus otomatis lewat systemd timer. Timer harus berjalan harian, tahan terhadap sistem yang sempat mati, dan setiap eksekusi meninggalkan jejak di journald yang menyebut jumlah berkas yang dihapus.

## Prasyarat dan ketentuan

- VM RHEL 9 dengan `sudo` dan akses ke `journalctl`.
- Direktori `/srv/uji-timer/` dan direktori status `/var/lib/uji-timer/` boleh dibuat untuk lab ini.
- Gunakan nama unit `uji-cleanup.service` dan `uji-cleanup.timer`.
- Skrip berada di `/usr/local/bin/uji-cleanup.sh`, dimiliki root, executable, dan tidak dapat ditulis user lain.
- Skrip harus menerima opsi `-d DIR` dan `-m HARI` (default 7), menolak direktori di luar `/srv/uji-timer` sebagai pengaman, serta menyediakan mode dry-run `-n`.
- Skrip harus mencetak jumlah kandidat dan jumlah berkas yang dihapus. Jangan menggunakan `rm -rf`; hanya berkas biasa di level teratas direktori yang dihapus.
- Service harus `Type=oneshot` dan timer memakai `OnCalendar=daily` atau ekspresi eksplisit yang valid, dengan `Persistent=true`.

## Tugas

1. Buat skrip pembersihan dengan `set -euo pipefail`, `getopts`, validasi direktori, penghitungan kandidat, dan logging. Pastikan `bash -n` bersih sebelum lanjut.
2. Buat berkas uji di `/srv/uji-timer/`: beberapa dengan waktu modifikasi lama (`touch -d '10 days ago'`) dan beberapa berkas baru. Jangan menaruh data penting di sana.
3. Tulis unit service dan timer di `/etc/systemd/system/`. Validasi jadwal dengan `systemd-analyze calendar` dan muat ulang systemd.
4. Aktifkan timer. Jalankan service sekali secara manual untuk memastikan skrip bekerja sebelum menunggu jadwal. Periksa hasil dan journal.
5. Jalankan service sekali lagi tanpa menambah berkas lama. Kedua eksekusi harus aman dan menghasilkan jumlah penghapusan nol.
6. Buktikan sifat idempoten dari sisi berkas: berkas lama hilang pada eksekusi pertama, berkas baru tetap ada, dan tidak ada pesan error di journal untuk kedua eksekusi.

## Kriteria verifikasi

- `systemctl cat uji-cleanup.service` dan `systemctl cat uji-cleanup.timer` menampilkan definisi yang diminta.
- `systemd-analyze verify /etc/systemd/system/uji-cleanup.service` tidak melaporkan error.
- `systemctl is-enabled uji-cleanup.timer` bernilai `enabled` dan `systemctl list-timers --all` menampilkan timer dengan jadwal berikutnya.
- `systemctl start uji-cleanup.service` menghasilkan exit 0 dan journald memuat jumlah kandidat serta jumlah yang dihapus.
- Berkas berumur lebih dari tujuh hari terhapus; berkas baru tetap ada; berkas di luar `/srv/uji-timer` tidak tersentuh.
- Mode `-n` tidak menghapus apa pun dan mencetak kandidat.
- Eksekusi kedua aman dan melaporkan nol penghapusan.
- `OnFailure=` atau penanganan kegagalan diuji dengan memasukkan direktori salah melalui unit sementara, lalu dimulai ulang dengan konfigurasi benar.

## Cleanup

Matikan dan nonaktifkan timer, hapus kedua berkas unit, jalankan `systemctl daemon-reload`, lalu hapus skrip, direktori uji, dan direktori status bila tidak diperlukan. Verifikasi dengan `systemctl list-timers --all` bahwa timer sudah tidak ada dan `journalctl -u uji-cleanup.service` tidak menambah entri baru.

## Tugas tantangan

Tambahkan pemberitahuan kegagalan dengan `OnFailure=uji-notify.service` yang menulis baris bertanggal ke `/var/lib/uji-timer/gagal.log`. Uji dengan membuat unit service sementara yang menjalankan skrip dengan direktori di luar `/srv/uji-timer`, lalu pastikan unit notifikasi berjalan dan mencatat kegagalan tanpa menghentikan timer utama.
