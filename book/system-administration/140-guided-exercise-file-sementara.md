# Guided Exercise: File Sementara

Latihan ini memandu Anda membuat aturan `systemd-tmpfiles` untuk direktori `/var/tmp/lab140`, membuat file berumur berbeda, menjalankan pembersihan, lalu membuktikan hanya file tua yang dihapus. Konsepnya dijelaskan di [Mengelola File Sementara](/system-administration/139-mengelola-file-sementara).

## Tujuan dan persiapan

Setelah latihan ini Anda dapat menulis konfigurasi tmpfiles, membuat direktori dengan mode dan kepemilikan yang benar, menjalankan `systemd-tmpfiles --create` serta `--clean`, dan memverifikasi hasil pembersihan. Anda memerlukan akses `sudo`.

```bash
ls -l /etc/tmpfiles.d/lab140.conf 2>/dev/null || echo "belum ada konfigurasi lab"
ls -ld /var/tmp/lab140 2>/dev/null || echo "direktori belum ada"
systemctl list-timers systemd-tmpfiles-clean.timer --no-pager
```

## Langkah 1: membuat konfigurasi tmpfiles

```bash
sudo tee /etc/tmpfiles.d/lab140.conf > /dev/null <<'EOF'
d /var/tmp/lab140 0750 root root -
q /var/tmp/lab140 0750 root root 10d
EOF
cat /etc/tmpfiles.d/lab140.conf
```

Checkpoint: file memuat baris `d` untuk membuat direktori dan baris `q` untuk membersihkan isi yang berumur lebih dari 10 hari.

## Langkah 2: menerapkan aturan pembuatan direktori

```bash
sudo systemd-tmpfiles --create /etc/tmpfiles.d/lab140.conf
ls -ld /var/tmp/lab140
```

Contoh output (nilai waktu dapat berbeda):

```text
$ ls -ld /var/tmp/lab140
drwxr-x---. 2 root root 6 Dec 21 10:25 /var/tmp/lab140
```

Checkpoint: direktori ada, dimiliki `root:root`, dan mode `750`. Jika direktori sudah ada dengan mode lain, jalankan `--create` sekali lagi dan pastikan mode disesuaikan.

## Langkah 3: membuat file uji dengan umur berbeda

```bash
sudo touch /var/tmp/lab140/baru.txt
sudo touch -d '5 days ago' /var/tmp/lab140/menengah.txt
sudo touch -d '20 days ago' /var/tmp/lab140/lama.txt
ls -l --time-style=long-iso /var/tmp/lab140
```

Checkpoint: terlihat tiga file dengan tanggal modifikasi berbeda. `touch -d` mengubah timestamp file uji agar tidak perlu menunggu berhari-hari.

## Langkah 4: menjalankan pembersihan

```bash
sudo systemd-tmpfiles --clean /etc/tmpfiles.d/lab140.conf
ls -l --time-style=long-iso /var/tmp/lab140
test ! -e /var/tmp/lab140/lama.txt && echo "OK lama dihapus"
test -e /var/tmp/lab140/menengah.txt && echo "OK menengah dipertahankan"
test -e /var/tmp/lab140/baru.txt && echo "OK baru dipertahankan"
```

Checkpoint: `lama.txt` sudah tidak ada, `menengah.txt` dan `baru.txt` masih ada, dan direktori `/var/tmp/lab140` tetap ada dengan mode `750`.

## Kriteria verifikasi

- `/etc/tmpfiles.d/lab140.conf` ada dan dapat dibaca root.
- `ls -ld /var/tmp/lab140` menunjukkan `drwxr-x---` milik `root root`.
- `--create` berhasil tanpa pesan error.
- Setelah `--clean`, hanya `lama.txt` yang terhapus sesuai umur 10 hari.
- `systemd-analyze cat-config tmpfiles.d | grep -A2 lab140` menampilkan aturan lab.

## Pembersihan dan pemulihan

Hapus konfigurasi dan direktori uji setelah selesai. Timer sistem tidak perlu diubah.

```bash
sudo rm -f /etc/tmpfiles.d/lab140.conf
sudo rm -rf /var/tmp/lab140
ls /etc/tmpfiles.d/lab140.conf 2>/dev/null || echo "konfigurasi lab sudah dihapus"
```

> [!CAUTION]
> Periksa bahwa path yang dihapus adalah `/etc/tmpfiles.d/lab140.conf` dan `/var/tmp/lab140`. Jangan menghapus seluruh isi `/etc/tmpfiles.d/` atau `/var/tmp/`.

Pelajaran terkait: [Mengelola File Sementara](/system-administration/139-mengelola-file-sementara), [Menjadwalkan Job Sistem Berulang](/system-administration/137-menjadwalkan-job-sistem-berulang), dan [Menjadwalkan Job User Berulang](/system-administration/135-menjadwalkan-job-user-berulang).
