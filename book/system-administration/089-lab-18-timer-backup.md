# Lab 18: Timer Pembersihan Otomatis

Lab ini menggabungkan unit systemd dan skrip yang sudah pernah Anda tulis untuk membuat pembersihan file sementara di direktori uji. Anda bebas menentukan isi skrip, tetapi unit harus benar, idempoten, tercatat di journald, dan bisa dimatikan kembali tanpa sisa.

## Tujuan dan skenario

Server laboratorium menyimpan file uji sementara di `/srv/uji-timer/`. Setiap file yang lebih tua dari tujuh hari harus dihapus otomatis lewat systemd timer. Timer harus berjalan harian, tahan terhadap sistem yang sempat mati, dan setiap eksekusi meninggalkan jejak di journald yang menyebut jumlah file yang dihapus.

## Prasyarat dan ketentuan

- VM RHEL 9 dengan `sudo` dan akses ke `journalctl`.
- Buat snapshot VM bernama `sebelum-lab-18` sebelum membuat unit dan skrip.
- Direktori `/srv/uji-timer/` dan direktori status `/var/lib/uji-timer/` boleh dibuat untuk lab ini.
- Gunakan nama unit `uji-cleanup.service` dan `uji-cleanup.timer`.
- Skrip berada di `/usr/local/bin/uji-cleanup.sh`, dimiliki root, executable, dan tidak dapat ditulis user lain.
- Skrip harus menerima opsi `-d DIR` dan `-m HARI` (default 7), menolak direktori di luar `/srv/uji-timer` sebagai pengaman, serta menyediakan mode dry-run `-n`.
- Skrip harus mencetak jumlah kandidat dan jumlah file yang dihapus. Jangan menggunakan `rm -rf`; hanya file biasa di level teratas direktori yang dihapus.
- Service harus `Type=oneshot` dan timer memakai `OnCalendar=daily` atau ekspresi eksplisit yang valid, dengan `Persistent=true`.

## Tugas

1. Buat skrip pembersihan dengan `set -euo pipefail`, `getopts`, validasi direktori, penghitungan kandidat, dan logging. Pastikan `bash -n` bersih sebelum lanjut.
2. Buat file uji di `/srv/uji-timer/`: beberapa dengan waktu modifikasi lama (`touch -d '10 days ago'`) dan beberapa file baru. Jangan menaruh data penting di sana.
3. Tulis unit service dan timer di `/etc/systemd/system/`. Validasi jadwal dengan `systemd-analyze calendar` dan muat ulang systemd.
4. Aktifkan timer. Jalankan service sekali secara manual untuk memastikan skrip bekerja sebelum menunggu jadwal. Periksa hasil dan journal.
5. Jalankan service sekali lagi tanpa menambah file lama. Kedua eksekusi harus aman dan menghasilkan jumlah penghapusan nol.
6. Buktikan sifat idempoten dari sisi file: file lama hilang pada eksekusi pertama, file baru tetap ada, dan tidak ada pesan error di journal untuk kedua eksekusi.

## Kriteria verifikasi

- `systemctl cat uji-cleanup.service` dan `systemctl cat uji-cleanup.timer` menampilkan definisi yang diminta.
- `systemd-analyze verify /etc/systemd/system/uji-cleanup.service` tidak melaporkan error.
- `systemctl is-enabled uji-cleanup.timer` bernilai `enabled` dan `systemctl list-timers --all` menampilkan timer dengan jadwal berikutnya.
- `systemctl start uji-cleanup.service` menghasilkan exit 0 dan journald memuat jumlah kandidat serta jumlah yang dihapus.
- File berumur lebih dari tujuh hari terhapus; file baru tetap ada; file di luar `/srv/uji-timer` tidak tersentuh.
- Mode `-n` tidak menghapus apa pun dan mencetak kandidat.
- Eksekusi kedua aman dan melaporkan nol penghapusan.
- `OnFailure=` atau penanganan kegagalan diuji dengan memasukkan direktori salah melalui unit sementara, lalu dimulai ulang dengan konfigurasi benar.

> [!TIP]
> Validasi unit dengan `systemd-analyze verify` dan uji mode `-n` sebelum menjalankan service. Bandingkan timer ini dengan [Cron dan At](/system-administration/085-cron-dan-at), lalu pelajari pola lock dan notifikasi di [Memantau dan Mengamankan Tugas Terjadwal](/system-administration/087-monitoring-tugas-terjadwal).

> [!CAUTION]
> Skrip pembersihan menghapus file secara permanen. Batasi target ke `/srv/uji-timer`, tolak direktori lain, dan jangan pernah memakai `rm -rf`; uji dengan data tiruan lebih dulu.

## Cleanup

Matikan dan nonaktifkan timer, hapus kedua file unit, jalankan `systemctl daemon-reload`, lalu hapus skrip, direktori uji, dan direktori status bila tidak diperlukan. Verifikasi dengan `systemctl list-timers --all` bahwa timer sudah tidak ada dan `journalctl -u uji-cleanup.service` tidak menambah entri baru.

## Tugas tantangan

Tambahkan pemberitahuan kegagalan dengan `OnFailure=uji-notify.service` yang menulis baris bertanggal ke `/var/lib/uji-timer/gagal.log`. Uji dengan membuat unit service sementara yang menjalankan skrip dengan direktori di luar `/srv/uji-timer`, lalu pastikan unit notifikasi berjalan dan mencatat kegagalan tanpa menghentikan timer utama.

## Contoh output

Journal eksekusi service pembersihan:

Contoh output (nilai dapat berbeda):

```text
$ sudo journalctl -u uji-cleanup.service -n 4 --no-pager
Dec 20 04:00:01 lab01 systemd[1]: Starting uji-cleanup.service...
Dec 20 04:00:01 lab01 uji-cleanup.sh[2345]: kandidat=3 dihapus=3 direktori=/srv/uji-timer
Dec 20 04:00:01 lab01 systemd[1]: Finished uji-cleanup.service.
```

Pelajaran terkait: [Cron dan At](/system-administration/085-cron-dan-at), [Systemd Timer](/system-administration/086-systemd-timer), dan [Memantau dan Mengamankan Tugas Terjadwal](/system-administration/087-monitoring-tugas-terjadwal).
