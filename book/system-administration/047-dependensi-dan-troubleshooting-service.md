# Dependensi dan Troubleshooting Service

Layanan jarang berdiri sendiri. Sebuah service bisa membutuhkan jaringan, filesystem yang sudah di-mount, atau service lain sebelum ia bisa berjalan. Ketika service gagal, systemd menyimpan cukup banyak bukti untuk menemukan sebabnya asalkan Anda tahu urutan memeriksanya.

## Urutan start dan dependensi

Direktif `After` dan `Before` hanya mengatur urutan, bukan ketergantungan. `After=network-online.target` berarti unit mulai setelah target itu aktif, tetapi bukan berarti target wajib ada. Sebaliknya `Requires` membuat unit gagal bila unit yang diwajibkan gagal, dan `Wants` hanya berusaha menjalankannya tanpa membatalkan unit ini bila gagal. `BindsTo` lebih ketat lagi karena unit ikut berhenti bila pasangannya berhenti.

```bash
systemctl list-dependencies sshd
systemctl list-dependencies --reverse multi-user.target | head
systemctl show chronyd -p After -p Requires -p Wants -p WantedBy
```

Saat `enable`, systemd membuat symlink di direktori target sesuai `WantedBy`. Karena itu `WantedBy=multi-user.target` adalah alasan unit menyala saat boot, sementara `After` hanya menentukan posisi dalam antrean.

## Drop-in dan unit efektif

`systemctl cat` menampilkan seluruh file yang membentuk unit, termasuk drop-in, dengan path sumber di atas tiap fragmen. Untuk mengubah perilaku tanpa menyalin unit bawaan, buat drop-in memakai `systemctl edit <unit>`, yang menulis ke `/etc/systemd/system/<unit>.d/override.conf`. Opsi `--full` menyunting salinan utuh dan lebih mudah tertinggal dari versi paket, jadi pakai hanya bila memang perlu.

```bash
systemctl cat chronyd
systemctl edit chronyd
systemctl daemon-reload
systemctl revert chronyd
```

Setelah file unit atau drop-in berubah, `daemon-reload` wajib dijalankan. Unit yang di-mask muncul sebagai symlink ke `/dev/null`. Untuk melihat properti hasil gabungan semua fragmen, gunakan `systemctl show -p FragmentPath -p DropInPaths -p ExecStart -p User`.

> [!WARNING]
> Perubahan unit atau drop-in baru berlaku setelah `systemctl daemon-reload`. Jangan mengedit file di `/usr/lib/systemd/system/` karena akan tertimpa pembaruan paket; gunakan `systemctl edit`.

> [!WARNING]
> `systemctl mask` memblokir unit sepenuhnya, termasuk saat dependensi memintanya. Periksa dampaknya ke layanan lain sebelum mem-mask unit.

## Bukti dari status dan journal

Mulailah troubleshooting dari daftar unit gagal. `systemctl status -l` menampilkan exit code, sinyal, dan beberapa baris log terakhir. Selanjutnya ambil log lengkap dari journal untuk unit tersebut, dibatasi ke boot saat ini dan prioritas tertentu agar tidak tenggelam.

```bash
systemctl --failed
systemctl status app-saya --no-pager -l
journalctl -u app-saya -b -p warning --no-pager
journalctl -u app-saya --since "10 min ago" -n 50
systemctl show app-saya -p Result -p ExecMainStatus -p NRestarts
```

Contoh output (nilai dapat berbeda):

```text
$ systemctl status app-saya --no-pager -l
app-saya.service - Aplikasi internal
     Loaded: loaded (/etc/systemd/system/app-saya.service; enabled; preset: disabled)
     Active: failed (Result: exit-code) since Mon 2026-12-21 09:12:44 UTC; 12s ago
   Main PID: 4211 (code=exited, status=203/EXEC)
$ systemctl show app-saya -p Result -p ExecMainStatus -p NRestarts
Result=exit-code
ExecMainStatus=203
NRestarts=3
```

Unit yang gagal tetap tercatat di daftar failed sampai dijalankan ulang dengan sukses atau dibersihkan dengan `systemctl reset-failed`. Nilai `Result=exit-code` atau `Result=signal` memberi petunjuk apakah program keluar sendiri atau dibunuh. Konsep dasar unit dan drop-in dibahas di [Unit File dan Operasi systemd](/system-administration/046-unit-file-dan-operasi-lanjut).

## Penyebab umum

- **ExecStart salah.** Path harus absolut dan file harus executable. Uji perintah yang sama sebagai user layanan: `sudo -u appuser /opt/app/start.sh`. Bila berhasil di shell tetapi gagal di unit, periksa `WorkingDirectory` dan environment.
- **Izin file atau direktori.** User layanan mungkin tidak bisa membaca konfigurasi atau menulis log. Periksa kepemilikan direktori kerja dan file log.
- **Port bentrok.** Proses lain sudah memakai port yang sama. Jalankan `ss -tulpn | grep ':8080'` dan cari pemiliknya.
- **Konfigurasi aplikasi tidak valid.** Banyak daemon punya mode uji seperti `sshd -t` atau `nginx -t`. Pesan dari mode uji biasanya lebih jelas daripada log.
- **SELinux menolak akses.** Setelah file dipindah, label keamanannya bisa salah. Cari penolakan dengan `ausearch -m avc -ts recent`, lalu perbaiki label memakai `restorecon -Rv`. Jangan mematikan SELinux sebagai solusi. Lihat [Policy, Boolean, dan Troubleshooting SELinux](/system-administration/106-selinux-policy-dan-troubleshooting) untuk penanganan lebih lanjut.
- **Dependensi jaringan belum siap.** Layanan yang langsung menghubungi DNS saat start perlu `After=network-online.target` dan `Wants=network-online.target`.

```bash
sudo -u appuser /opt/app/start.sh
ss -tulpn | grep ':8080'
sudo ausearch -m avc -ts recent
sudo restorecon -Rv /opt/app
```

## Ringkasan

- `After` mengatur urutan, `Requires` dan `Wants` mengatur ketergantungan.
- `systemctl cat` menunjukkan unit efektif dan drop-in; `daemon-reload` diperlukan setelah setiap perubahan.
- `systemctl --failed`, `status`, dan `journalctl -u` adalah urutan pemeriksaan pertama.
- Periksa ExecStart, izin, port, validitas konfigurasi, SELinux, dan dependensi jaringan sebelum mengubah hal lain.

Pelajaran terkait: [Unit File dan Operasi systemd](/system-administration/046-unit-file-dan-operasi-lanjut) dan [Konsep systemd dan Service](/system-administration/045-systemd-dan-service).
