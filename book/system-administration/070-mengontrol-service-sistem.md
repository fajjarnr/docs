# Mengontrol Service Sistem

Setelah mengetahui layanan apa yang berjalan otomatis, administrator perlu bisa menyalakan, menghentikan, dan mengatur status boot sebuah service dengan aman. RHEL 9 menyediakan `systemctl` untuk semua operasi tersebut. Pelajaran ini membahas siklus hidup service, perbedaan status aktif dan status boot, serta cara mengubah perilaku unit tanpa menyentuh file paket.

## Start, stop, restart, dan reload

Aksi dasar `systemctl` jelas dan konsisten. `start` menjalankan unit, `stop` menghentikannya, dan `restart` melakukan stop lalu start. `reload` meminta proses memuat ulang konfigurasi tanpa memutus koneksi yang sedang terbuka, tetapi hanya berfungsi jika layanan mendukungnya. `status` menampilkan keadaan saat ini, PID utama, dan beberapa baris log terakhir.

```bash
sudo systemctl start httpd
sudo systemctl stop httpd
sudo systemctl restart httpd
sudo systemctl reload httpd
systemctl status httpd --no-pager
```

Contoh output (nilai dapat berbeda):

```text
httpd.service - The Apache HTTP Server
     Loaded: loaded (/usr/lib/systemd/system/httpd.service; disabled; preset: disabled)
     Active: active (running) since Mon 2026-12-21 08:01:02 UTC; 12s ago
   Main PID: 4211 (httpd)
```

> [!TIP]
> Gunakan `reload` bila layanan mendukungnya agar sesi aktif tidak terputus. Periksa definisi unit dengan `systemctl cat <unit>` atau halaman manual untuk mengetahui apakah reload tersedia dan aman.

## Status aktif dan status boot

Dua hal ini berbeda dan sering tertukar. Status aktif (`is-active`) menjawab apakah proses berjalan sekarang. Status boot (`is-enabled`) menjawab apakah layanan menyala saat boot. Layanan bisa `active` tetapi `disabled`, atau `enabled` tetapi `inactive`.

```bash
systemctl is-active chronyd
systemctl is-enabled chronyd
systemctl is-failed chronyd
```

`enable` mendaftarkan layanan agar menyala saat boot, sedangkan `disable` mencabut pendaftaran itu. Untuk menyalakan sekaligus mengaktifkan saat boot, gunakan `enable --now`. Sebaliknya, `disable --now` menghentikan layanan dan mencegahnya menyala saat boot.

```bash
sudo systemctl enable --now chronyd
sudo systemctl disable --now chronyd
```

## Mask dan unmask

`mask` lebih kuat daripada `disable`. Unit yang di-mask ditautkan ke `/dev/null` sehingga tidak bisa dijalankan sama sekali, bahkan jika layanan lain memintanya sebagai dependensi. `unmask` membuka kembali. Gunakan `mask` untuk layanan yang tidak boleh aktif karena alasan keamanan.

```bash
sudo systemctl mask telnet.socket
sudo systemctl unmask telnet.socket
```

> [!WARNING]
> `systemctl mask` memblokir unit sepenuhnya, termasuk saat diminta layanan lain. Periksa `systemctl list-dependencies --reverse <unit>` sebelum mem-mask, dan jangan memakai `mask` jika cukup `disable`.

## Mengubah unit dan drop-in

Konfigurasi administrator untuk unit berada di `/etc/systemd/system/`. Untuk mengubah beberapa direktif saja, gunakan `systemctl edit <unit>` yang membuat drop-in di `/etc/systemd/system/<unit>.d/override.conf`. Untuk unit kustom baru, tulis file unit lengkap di `/etc/systemd/system/<nama>.service` dengan bagian `[Unit]`, `[Service]`, dan `[Install]`.

```bash
sudo systemctl edit chronyd
sudo systemctl daemon-reload
sudo systemctl cat chronyd
```

Setelah file unit atau drop-in berubah, systemd harus membaca ulang konfigurasi dengan `systemctl daemon-reload`. Tanpa itu, `start` dan `restart` masih memakai definisi lama. Jika ingin menghapus semua override, jalankan `systemctl revert <unit>`.

```ini
[Service]
Environment="LAB_MODE=1"
```

> [!WARNING]
> Jangan mengedit file di `/usr/lib/systemd/system/` karena akan tertimpa pembaruan paket. Gunakan drop-in atau salin unit ke `/etc/systemd/system/`.

## Ringkasan operasi

- `start`, `stop`, `restart`, `reload` mengubah status saat ini; `enable` dan `disable` mengubah status boot.
- `enable --now` dan `disable --now` menggabungkan kedua operasi.
- `mask` melarang unit sepenuhnya; `unmask` membukanya.
- `daemon-reload` wajib setelah perubahan file unit atau drop-in.

## Checklist

- [ ] Anda dapat membedakan `is-active` dan `is-enabled`.
- [ ] Anda dapat menyalakan layanan sekaligus mengaktifkannya saat boot dengan `enable --now`.
- [ ] Anda tahu kapan `reload` lebih aman daripada `restart`.
- [ ] Anda dapat membuat drop-in dengan `systemctl edit` dan menjalankan `daemon-reload`.
- [ ] Anda dapat memverifikasi hasil dengan `systemctl status` dan `systemctl cat`.

Pelajaran terkait: [Guided Exercise: Mengontrol Service](/system-administration/071-guided-exercise-mengontrol-service), [Lab: Mengontrol Service dan Daemon](/system-administration/072-lab-mengontrol-service-dan-daemon), dan [Mengidentifikasi Proses yang Berjalan Otomatis](/system-administration/068-mengidentifikasi-proses-yang-berjalan-otomatis).
