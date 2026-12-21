# Unit File dan Operasi systemd

Setelah memahami konsep service, administrator perlu bisa mengubah perilaku unit, membuat layanan sendiri, dan menelusuri penyebab layanan gagal. Pelajaran ini membahas `mask` dan `daemon-reload`, inspeksi unit, drop-in, unit kustom, serta langkah troubleshooting systemd.

## mask dan daemon-reload

Setelah menambah atau mengubah file unit, systemd perlu membaca ulang konfigurasi dengan `systemctl daemon-reload`. Tanpa itu, perubahan pada file unit tidak dikenali dan `systemctl` bisa memakai definisi lama. `mask` mencegah unit dijalankan sama sekali dengan menautkannya ke `/dev/null`, lebih kuat daripada `disable` yang hanya mencegah start otomatis saat boot.

```bash
systemctl mask telnet.socket
systemctl unmask telnet.socket
systemctl daemon-reload
```

Gunakan `mask` untuk layanan yang tidak boleh aktif karena alasan keamanan, dan `daemon-reload` setiap kali selesai menyunting unit.

> [!WARNING]
> Perubahan file unit tidak berlaku sampai `systemctl daemon-reload` dijalankan. Tanpa itu, `systemctl start` atau `restart` masih memakai definisi lama dan perilakunya sulit diprediksi.

> [!WARNING]
> `systemctl mask` memblokir unit sepenuhnya, termasuk saat diminta layanan lain. Jangan mem-mask unit yang dibutuhkan dependensi; gunakan `disable` bila hanya ingin mencegah start otomatis saat boot.

## Inspeksi dan drop-in

Melihat isi unit yang efektif dilakukan dengan `systemctl cat <unit>`. Untuk menelusuri kenapa layanan gagal, `systemctl status` dan `journalctl -u <unit>` adalah dua alat pertama. `systemctl show` menampilkan properti terstruktur, dan `list-dependencies` menunjukkan unit lain yang menjadi syarat atau bergantung padanya.

```bash
systemctl cat httpd
journalctl -u sshd -n 50 --no-pager
journalctl -u sshd -f
systemctl show httpd -p MainPID -p ActiveState -p FragmentPath
systemctl list-dependencies httpd
systemctl --failed
```

Alih-alih menyalin seluruh file unit, systemd mendukung drop-in untuk menimpa beberapa direktif saja. Perintah `systemctl edit httpd` membuka editor untuk file di `/etc/systemd/system/httpd.service.d/override.conf`. Isi hanya bagian yang berubah, misalnya menambah variabel lingkungan.

> [!WARNING]
> Jangan mengedit file unit di `/usr/lib/systemd/system/`. File itu milik paket RPM dan akan tertimpa saat pembaruan; gunakan drop-in di `/etc/systemd/system/<unit>.d/` atau salin unit ke `/etc/systemd/system/`.

Konsep dasar unit dan status layanan dibahas di [Konsep systemd dan Service](/system-administration/045-systemd-dan-service).

```ini
[Service]
Environment="APP_ENV=production"
```

## Membuat unit kustom

Untuk layanan buatan sendiri, buat file unit di `/etc/systemd/system/`, misalnya `app-saya.service`. Bagian `[Unit]` menjelaskan urutan start, `[Service]` mendefinisikan cara menjalankan proses, dan `[Install]` menentukan target yang memicu unit saat `enable`.

```ini
[Unit]
Description=Aplikasi internal
After=network.target

[Service]
Type=simple
User=appuser
Group=appuser
WorkingDirectory=/opt/app
ExecStart=/opt/app/start.sh
Restart=on-failure
RestartSec=5

[Install]
WantedBy=multi-user.target
```

Setelah membuat atau mengubah file, jalankan `daemon-reload`, lalu `enable --now`. Pastikan `ExecStart` memakai path absolut dan proses tidak mencoba menulis ke lokasi yang tidak diizinkan user layanan. Hindari `Restart=always` pada program yang langsung keluar karena kesalahan konfigurasi, karena systemd akan mencoba berulang tanpa henti sampai batas percobaan tercapai.

```bash
systemctl daemon-reload
systemctl enable --now app-saya
systemctl status app-saya
```

## Troubleshooting layanan

Mulai dari `systemctl --failed` agar daftar masalah pendek, lalu periksa `status` dan log unit terkait. Periksa juga properti `ExecStart`, user yang dipakai, dan izin direktori kerja. Bila Anda mengubah unit, bandingkan hasil `systemctl cat` dengan file sumber untuk memastikan tidak ada drop-in yang menimpa.

```bash
systemctl status app-saya --no-pager -l
journalctl -u app-saya -n 100 --no-pager
systemctl show app-saya -p ExecStart -p User -p Restart
```

Contoh output (nilai dapat berbeda):

```text
$ systemctl --failed
  UNIT             LOAD   ACTIVE SUB    DESCRIPTION
  app-saya.service loaded failed failed Aplikasi internal

1 loaded units listed.
```

## Ringkasan

- Jalankan `daemon-reload` setiap kali unit berubah; gunakan `mask` untuk melarang unit sepenuhnya.
- Inspeksi unit dengan `cat`, `show`, `list-dependencies`, dan `journalctl -u`.
- Gunakan drop-in `systemctl edit` untuk perubahan kecil dan unit kustom di `/etc/systemd/system/`.
- Troubleshoot mulai dari `systemctl --failed`, status, lalu log sebelum mengubah konfigurasi.

Pelajaran terkait: [Konsep systemd dan Service](/system-administration/045-systemd-dan-service) dan [Dependensi dan Troubleshooting Service](/system-administration/047-dependensi-dan-troubleshooting-service).
