# Guided Exercise: Mengontrol Service

Latihan ini membandingkan dampak `restart` dan `reload` terhadap PID, lalu membuktikan perbedaan antara layanan yang `enabled` dan `disabled` dengan dua kali reboot. Anda memakai `sshd` untuk perbandingan PID dan `chronyd` untuk siklus boot, sehingga layanan jaringan lain tidak perlu dimatikan.

## Tujuan dan persiapan

Setelah latihan, Anda dapat memverifikasi status dengan `systemctl status`, menjelaskan mengapa PID berubah setelah restart tetapi tidak setelah reload, serta memprediksi keadaan layanan setelah reboot. Siapkan akses konsol ke `servera` karena reboot akan memutus koneksi SSH.

```bash
lab start services-control
ssh student@servera
sudo -i
```

Catat keadaan awal `chronyd` yang harus dipulihkan:

```bash
systemctl is-active chronyd
systemctl is-enabled chronyd
systemctl show chronyd -p ActiveState -p UnitFileState -p MainPID
```

```text
active
enabled
ActiveState=active
UnitFileState=enabled
MainPID=1082
```

> [!TIP]
> Catat hasil `is-active` dan `is-enabled` sebelum mengubah apa pun. Keadaan itulah yang dipakai sebagai patokan pemulihan di akhir latihan.

## Langkah 1: Restart dan reload sshd

Periksa PID `sshd`, lalu restart dan bandingkan:

```bash
systemctl status sshd
systemctl restart sshd
systemctl status sshd
```

```text
Main PID: 784 (sshd)
```

```text
Main PID: 1193 (sshd)
```

PID berubah karena restart membuat proses baru. Tekan `q` untuk keluar dari penampil status. Sekarang reload dan periksa lagi:

```bash
systemctl reload sshd
systemctl status sshd
```

```text
 Process: 1201 ExecReload=/bin/kill -HUP $MAINPID (code=exited, status=0/SUCCESS)
 Main PID: 1193 (sshd)
```

PID tetap 1193. Reload mengirim `SIGHUP` lewat `ExecReload` agar daemon membaca konfigurasi baru tanpa mengganti proses. Bila perlu, `reload-or-restart` bisa dipakai sebagai pengganti saat Anda tidak yakin dukungan reload suatu layanan.

> [!WARNING]
> Latihan ini me-restart `sshd`, bukan menghentikannya. Tetap sediakan konsol lab bila koneksi SSH terputus saat restart.

## Langkah 2: Stop dan start chronyd

```bash
systemctl status chronyd
systemctl stop chronyd
systemctl status chronyd
systemctl start chronyd
systemctl is-active chronyd
```

Status berubah dari `active (running)` menjadi `inactive (dead)`, lalu kembali `active`. Di log unit akan muncul baris `Stopping NTP client/server...`, `Deactivated successfully`, dan `Started NTP client/server`.

```bash
journalctl -u chronyd -n 20 --no-pager
journalctl -u chronyd -b --since "10 min ago" --no-pager
```

## Langkah 3: Keadaan enable sebelum reboot pertama

Periksa status boot, lalu reboot:

```bash
systemctl is-enabled chronyd
systemctl reboot
```

Koneksi ke `servera` terputus. Masuk lagi sebagai `student`, beralih ke root, lalu periksa `chronyd`:

```bash
ssh student@servera
sudo -i
systemctl status chronyd
```

Layanan kembali `active (running)` karena symlink di direktori `multi-user.target.wants/` masih ada. Ingat bahwa perintah `enable` saja tidak menyalakan layanan pada sesi berjalan, demikian pula `disable` saja tidak menghentikannya.

## Langkah 4: Disable dan reboot kedua

```bash
systemctl disable chronyd
systemctl status chronyd
```

```text
Removed /etc/systemd/system/multi-user.target.wants/chronyd.service.
```

Perhatikan bahwa status masih `active (running)` meski `Loaded` kini menunjukkan `disabled`. Ini contoh nyata bahwa status saat ini dan status boot berbeda. Lakukan reboot kedua:

```bash
systemctl reboot
```

Setelah masuk lagi, periksa tanpa perlu beralih ke root:

```bash
ssh student@servera
systemctl status chronyd
```

```text
○ chronyd.service - NTP client/server
     Loaded: loaded (/usr/lib/systemd/system/chronyd.service; disabled; vendor preset: enabled)
     Active: inactive (dead)
```

`chronyd` tidak menyala karena tidak lagi diaktifkan saat boot. Kembalikan keadaan awal dengan `sudo systemctl enable --now chronyd`.

## Kriteria verifikasi

- PID `sshd` berubah setelah restart dan tetap setelah reload.
- Log journal memuat aktivitas stop dan start `chronyd`.
- Setelah reboot pertama, `chronyd` aktif karena `enabled`.
- Setelah reboot kedua, `chronyd` tidak aktif karena `disabled`.
- Status akhir `is-active` dan `is-enabled` sama dengan catatan awal.
- `systemctl --failed` tidak menambah unit gagal baru.

## Pembersihan dan pemulihan

Kembalikan `chronyd` ke keadaan `active` dan `enabled`. Bila muncul unit gagal baru, periksa dengan `systemctl status <unit> --no-pager -l` dan `journalctl -u <unit> -n 50 --no-pager`. Latihan ini tidak mengubah berkas unit atau drop-in.

Keluar dari `servera`, lalu di `workstation` jalankan:

```bash
exit
lab finish services-control
```

`lab finish` membersihkan sumber daya agar latihan berikutnya tidak terpengaruh.

Pelajaran terkait: [Mengontrol Service Sistem](/system-administration/070-mengontrol-service-sistem), [Lab: Mengontrol Service dan Daemon](/system-administration/072-lab-mengontrol-service-dan-daemon), dan [Mengidentifikasi Proses yang Berjalan Otomatis](/system-administration/068-mengidentifikasi-proses-yang-berjalan-otomatis).
