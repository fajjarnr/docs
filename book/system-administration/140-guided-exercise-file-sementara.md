# Guided Exercise: File Sementara

Latihan ini melatih tiga kebiasaan `systemd-tmpfiles`: menimpa aturan `/tmp` bawaan tanpa mengubah berkas paket, membuat direktori dengan aturan umur pendek di `/run`, dan membersihkan berkas uji berdasarkan umur. Semua aturan diuji satu berkas konfigurasi setiap kali. Konsepnya dijelaskan di [Mengelola File Sementara](/system-administration/139-mengelola-file-sementara).

## Tujuan dan persiapan

Setelah latihan ini Anda dapat menyalin aturan bawaan ke `/etc/tmpfiles.d/`, menyesuaikan umur, membuat direktori dengan `--create`, menjalankan `--clean`, dan memverifikasi hasilnya. Anda memerlukan akses `sudo`.

```bash
ls -l /etc/tmpfiles.d/lab140.conf 2>/dev/null || echo "belum ada konfigurasi lab"
ls -ld /var/tmp/lab140 2>/dev/null || echo "direktori belum ada"
systemctl list-timers systemd-tmpfiles-clean.timer --no-pager
```

## Langkah 1: menimpa aturan /tmp bawaan

Berkas bawaan paket ada di `/usr/lib/tmpfiles.d/`. Salin ke `/etc/tmpfiles.d/` sebelum menyunting, supaya pembaruan paket tidak menimpa perubahan Anda:

```bash
sudo cp /usr/lib/tmpfiles.d/tmp.conf /etc/tmpfiles.d/tmp.conf
sudo vim /etc/tmpfiles.d/tmp.conf
```

Cari baris yang mengatur `/tmp`, ubah umurnya menjadi `5d`, dan buang baris lain termasuk komentar sehingga berkas hanya berisi:

```text
q /tmp 1777 root root 5d
```

Tipe `q` tetap memastikan `/tmp` dibuat dengan izin oktal `1777` dan pemilik `root:root` bila belum ada. Uji konfigurasinya dan periksa exit code:

```bash
sudo systemd-tmpfiles --clean /etc/tmpfiles.d/tmp.conf
echo "exit=$?"
```

Checkpoint: exit code bernilai `0`, yang berarti aturan dapat dibaca dan diterapkan.

## Langkah 2: direktori berumur pendek di /run

Buat aturan untuk `/run/momentary` yang dibuat dengan izin `0700`, dimiliki `root:root`, dan membersihkan berkas yang sudah 30 detik tidak dipakai:

```bash
sudo tee /etc/tmpfiles.d/momentary.conf > /dev/null <<'EOF'
d /run/momentary 0700 root root 30s
EOF
sudo systemd-tmpfiles --create /etc/tmpfiles.d/momentary.conf
ls -ld /run/momentary
```

Contoh keluaran (nilai dapat berbeda):

```text
drwx------. 2 root root 40 Apr  4 06:35 /run/momentary
```

Buat berkas uji, tunggu 30 detik, lalu bersihkan:

```bash
sudo touch /run/momentary/uji
sleep 30
sudo systemd-tmpfiles --clean /etc/tmpfiles.d/momentary.conf
ls -l /run/momentary/uji
```

Checkpoint: perintah `ls` terakhir melaporkan bahwa berkas tidak ada. Kolom umur `30s` dihitung dari waktu akses, perubahan, atau modifikasi berkas.

## Langkah 3: konfigurasi lab140 dan pembuatan direktori

```bash
sudo tee /etc/tmpfiles.d/lab140.conf > /dev/null <<'EOF'
d /var/tmp/lab140 0750 root root -
q /var/tmp/lab140 0750 root root 10d
EOF
cat /etc/tmpfiles.d/lab140.conf
sudo systemd-tmpfiles --create /etc/tmpfiles.d/lab140.conf
ls -ld /var/tmp/lab140
```

Contoh keluaran (nilai waktu dapat berbeda):

```text
$ ls -ld /var/tmp/lab140
drwxr-x---. 2 root root 6 Dec 21 10:25 /var/tmp/lab140
```

Checkpoint: direktori ada, dimiliki `root:root`, dan mode `750`. Baris `d` harus mendahului baris `q` dalam berkas yang sama.

## Langkah 4: membuat file uji dengan umur berbeda

```bash
sudo touch /var/tmp/lab140/baru.txt
sudo touch -d '5 days ago' /var/tmp/lab140/menengah.txt
sudo touch -d '20 days ago' /var/tmp/lab140/lama.txt
ls -l --time-style=long-iso /var/tmp/lab140
```

Checkpoint: terlihat tiga file dengan tanggal modifikasi berbeda. `touch -d` mengubah cap waktu berkas uji agar tidak perlu menunggu berhari-hari.

## Langkah 5: menjalankan pembersihan

```bash
sudo systemd-tmpfiles --clean /etc/tmpfiles.d/lab140.conf
ls -l --time-style=long-iso /var/tmp/lab140
test ! -e /var/tmp/lab140/lama.txt && echo "OK lama dihapus"
test -e /var/tmp/lab140/menengah.txt && echo "OK menengah dipertahankan"
test -e /var/tmp/lab140/baru.txt && echo "OK baru dipertahankan"
```

Checkpoint: `lama.txt` sudah tidak ada, `menengah.txt` dan `baru.txt` masih ada, dan direktori `/var/tmp/lab140` tetap ada dengan mode `750`.

## Kriteria verifikasi

- `/etc/tmpfiles.d/tmp.conf` hanya memuat `q /tmp 1777 root root 5d` dan `--clean` mengembalikan exit code `0`.
- `ls -ld /run/momentary` menunjukkan `drwx------` milik `root root`, dan berkas uji hilang setelah umur 30 detik terlampaui.
- `/etc/tmpfiles.d/lab140.conf` ada dan `ls -ld /var/tmp/lab140` menunjukkan `drwxr-x---` milik `root root`.
- Setelah `--clean`, hanya `lama.txt` yang terhapus sesuai umur 10 hari.
- `systemd-analyze cat-config tmpfiles.d | grep -A2 lab140` menampilkan aturan lab.

## Pembersihan dan pemulihan

Hapus konfigurasi dan direktori uji setelah selesai, lalu kembalikan aturan `/tmp` ke berkas bawaan paket:

```bash
sudo rm -f /etc/tmpfiles.d/lab140.conf
sudo rm -f /etc/tmpfiles.d/momentary.conf
sudo rm -rf /var/tmp/lab140 /run/momentary
sudo cp /usr/lib/tmpfiles.d/tmp.conf /etc/tmpfiles.d/tmp.conf
ls /etc/tmpfiles.d/lab140.conf 2>/dev/null || echo "konfigurasi lab sudah dihapus"
```

> [!CAUTION]
> Periksa bahwa path yang dihapus adalah berkas dan direktori lab. Jangan menghapus seluruh isi `/etc/tmpfiles.d/`, `/var/tmp/`, apalagi `/tmp/`.

Pelajaran terkait: [Mengelola File Sementara](/system-administration/139-mengelola-file-sementara), [Menjadwalkan Job Sistem Berulang](/system-administration/137-menjadwalkan-job-sistem-berulang), dan [Menjadwalkan Job User Berulang](/system-administration/135-menjadwalkan-job-user-berulang).
