# Konsep systemd dan Service

Di RHEL 9, systemd adalah proses pertama yang dijalankan kernel dan bertugas sebagai init sekaligus service manager. Ia menyalakan layanan saat boot, mengawasi proses yang berjalan, mencatat log, dan menyediakan antarmuka seragam lewat `systemctl`. Memahami systemd adalah syarat untuk mengelola server dengan benar.

## systemd dan unit

systemd mengelola objek yang disebut unit. Setiap unit dijelaskan oleh file unit dengan ekstensi yang menunjukkan jenisnya:

- `.service` untuk layanan, misalnya `sshd.service`.
- `.socket` untuk socket yang mengaktifkan layanan saat ada koneksi.
- `.target` untuk kumpulan unit, misalnya `multi-user.target`.
- `.mount` dan `.timer` untuk mount dan jadwal.

Daemon adalah program yang berjalan di latar belakang tanpa terminal, biasanya menunggu permintaan. Service adalah layanan yang dikelola systemd, yang prosesnya hampir selalu berupa daemon. Secara teknis daemon menggambarkan prosesnya, sedangkan service menggambarkan unit yang dikontrol systemd.

## Lokasi file unit

File unit berada di beberapa lokasi dengan urutan prioritas. `/usr/lib/systemd/system/` berisi unit bawaan paket. `/etc/systemd/system/` berisi konfigurasi administrator dan menimpa unit bawaan. `/run/systemd/system/` untuk konfigurasi sementara saat runtime. Jangan mengedit file di `/usr/lib` karena akan tertimpa pembaruan paket. Jika perlu mengubah unit bawaan, salin ke `/etc/systemd/system/` atau gunakan drop-in seperti dijelaskan di [Unit File dan Operasi systemd](/system-administration/046-unit-file-dan-operasi-lanjut).

```bash
systemctl list-units --type=service --state=running
systemctl list-unit-files --type=service | grep sshd
systemctl cat sshd
```

## Mengontrol layanan

Perintah utama adalah `systemctl` dengan aksi yang jelas. `start` dan `stop` mengubah status saat ini. `restart` menghentikan lalu menyalakan ulang proses. `reload` meminta proses memuat ulang konfigurasi tanpa memutus koneksi, tetapi hanya berfungsi jika layanan mendukungnya. `status` menampilkan status, PID utama, dan beberapa baris log terakhir.

```bash
systemctl start httpd
systemctl stop httpd
systemctl restart httpd
systemctl reload httpd
systemctl status httpd
systemctl is-active httpd
systemctl is-enabled httpd
```

Contoh output (nilai dapat berbeda):

```text
$ systemctl status sshd --no-pager
sshd.service - OpenSSH server daemon
     Loaded: loaded (/usr/lib/systemd/system/sshd.service; enabled; preset: enabled)
     Active: active (running) since Mon 2026-12-21 08:01:02 UTC; 2h 14min ago
       Docs: man:sshd(8)
   Main PID: 914 (sshd)
      Tasks: 1 (limit: 4821)
     Memory: 4.2M
```

> [!TIP]
> Gunakan `reload` bila layanan mendukungnya agar koneksi aktif tidak terputus. Jika ragu, periksa definisi unit dengan `systemctl cat <unit>` sebelum memakai `restart`.

Status `enabled` berarti layanan akan dinyalakan saat boot, terlepas dari apakah sedang berjalan sekarang. Layanan bisa `active` tetapi `disabled`, atau `enabled` tetapi `inactive`.

## enable, disable, dan enable --now

`enable` mendaftarkan layanan agar menyala saat boot, sedangkan `disable` mencabut pendaftaran itu. Untuk menyalakan sekaligus mengaktifkan saat boot, gunakan `enable --now`. Sebaliknya, `disable --now` menghentikan layanan dan mencegahnya menyala saat boot.

```bash
systemctl enable --now httpd
systemctl disable --now httpd
systemctl is-enabled httpd
```

Perintah `mask` lebih kuat dari `disable`: unit ditautkan ke `/dev/null` sehingga tidak bisa dijalankan bahkan jika ada layanan lain yang memintanya. Gunakan `mask` untuk layanan yang tidak boleh aktif sama sekali, lalu `unmask` untuk membukanya kembali.

```bash
systemctl mask firewalld
systemctl unmask firewalld
```

> [!WARNING]
> `systemctl mask` memblokir unit bahkan bila layanan lain memintanya. Pastikan dependensi unit sudah diperiksa sebelum mem-mask, dan gunakan `unmask` untuk membukanya kembali.

## Tabel cepat aksi dan status

| Perintah | Efek sekarang | Efek saat boot |
|---|---|---|
| `systemctl start <unit>` | Menjalankan unit | Tidak berubah |
| `systemctl stop <unit>` | Menghentikan unit | Tidak berubah |
| `systemctl restart <unit>` | Stop lalu start | Tidak berubah |
| `systemctl reload <unit>` | Memuat ulang konfigurasi | Tidak berubah |
| `systemctl enable <unit>` | Tidak berubah | Menyala saat boot |
| `systemctl disable <unit>` | Tidak berubah | Tidak menyala saat boot |
| `systemctl enable --now <unit>` | Menjalankan unit | Menyala saat boot |
| `systemctl disable --now <unit>` | Menghentikan unit | Tidak menyala saat boot |
| `systemctl mask <unit>` | Tidak bisa dijalankan | Tetap terblokir |

| Pemeriksaan | Hasil yang ditampilkan |
|---|---|
| `systemctl is-active <unit>` | `active`, `inactive`, atau `failed` |
| `systemctl is-enabled <unit>` | `enabled`, `disabled`, `masked`, atau `static` |
| `systemctl status <unit>` | Status, PID utama, dan log terakhir |

## Ringkasan

- systemd adalah PID 1 yang mengelola unit dan layanan di RHEL 9.
- Unit bawaan ada di `/usr/lib`, konfigurasi administrator di `/etc`.
- Gunakan `systemctl start`, `stop`, `restart`, `reload`, dan `status` untuk operasi harian.
- `enable --now` menyalakan layanan sekaligus mengaktifkannya saat boot; `mask` melarangnya sepenuhnya.

Pelajaran terkait: [Unit File dan Operasi systemd](/system-administration/046-unit-file-dan-operasi-lanjut) dan [Dependensi dan Troubleshooting Service](/system-administration/047-dependensi-dan-troubleshooting-service).
