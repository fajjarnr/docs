# Guided Exercise: Proses Otomatis

Dalam latihan ini Anda berperan sebagai administrator yang baru masuk ke server RHEL 9 dan ingin tahu layanan apa saja yang berjalan otomatis. Seluruh langkah bersifat membaca konfigurasi, tidak ada unit atau file yang diubah. Anda memerlukan VM RHEL 9 dengan akses `sudo` dan shell biasa.

## Tujuan dan persiapan

Tujuan latihan adalah membaca target boot, menemukan layanan yang aktif saat boot, lalu melacak file unit dan dependensi satu layanan. Siapkan dua shell jika memungkinkan: satu untuk perintah, satu untuk membaca halaman manual. Pastikan Anda dapat login dan menjalankan `sudo`.

Mulai dengan mencatat identitas host dan target boot:

```bash
hostnamectl --static
systemctl get-default
systemctl is-system-running
```

Contoh output (nilai dapat berbeda):

```text
servera.lab.example.com
multi-user.target
running
```

## Langkah 1: Daftar layanan yang menyala saat boot

Tampilkan semua unit service yang berstatus `enabled`, lalu bandingkan dengan unit yang sedang berjalan:

```bash
systemctl list-unit-files --type=service --state=enabled
systemctl list-units --type=service --state=running
```

Pilih satu layanan yang tidak kritis, misalnya `chronyd`, dan catat status aktif serta status boot-nya:

```bash
systemctl is-active chronyd
systemctl is-enabled chronyd
```

## Langkah 2: Temukan definisi dan fragmen unit

Lihat semua file yang membentuk unit dan properti pentingnya:

```bash
systemctl cat chronyd
systemctl show chronyd -p FragmentPath -p DropInPaths -p MainPID -p User
```

Perhatikan path asal unit. Unit bawaan berada di `/usr/lib/systemd/system/`. Jika ada `DropInPaths` yang menunjuk ke `/etc/systemd/system/`, berarti administrator pernah menambah override.

## Langkah 3: Baca status dan log singkat

```bash
systemctl status chronyd --no-pager
sudo journalctl -u chronyd -b -n 10 --no-pager
```

Temukan baris `Active:` dan `Main PID:`. Log boot saat ini menunjukkan kapan unit mulai dan apakah ada peringatan.

## Langkah 4: Periksa dependensi

```bash
systemctl list-dependencies chronyd
systemctl show chronyd -p After -p Wants -p WantedBy
```

Anda akan melihat unit yang harus aktif lebih dulu, misalnya `time-sync.target`, serta target yang memicu layanan saat boot.

## Kriteria verifikasi

- Target boot default tercatat, umumnya `multi-user.target`.
- Daftar service `enabled` memuat minimal `sshd` dan `NetworkManager`.
- Anda dapat menyebutkan `FragmentPath` milik `chronyd` dan satu dependensinya.
- `systemctl is-active` dan `is-enabled` untuk layanan yang dipilih tercatat apa adanya.
- Log journal menampilkan baris start unit pada boot saat ini.

## Pembersihan dan pemulihan

Latihan ini hanya membaca konfigurasi, jadi tidak ada perubahan yang perlu dibatalkan. Pastikan tidak ada perintah yang Anda jalankan memakai `sudo systemctl start`, `stop`, atau `disable` terhadap layanan sistem. Jika ingin mengulang latihan dari awal, cukup ulangi langkah dengan layanan lain seperti `rsyslog` atau `firewalld`.

> [!TIP]
> Simpan keluaran `systemctl cat` dan `systemctl show` untuk layanan yang sering Anda kelola. Saat layanan bermasalah, catatan awal ini mempercepat perbandingan dengan keadaan sekarang.

Pelajaran terkait: [Mengidentifikasi Proses yang Berjalan Otomatis](/system-administration/068-mengidentifikasi-proses-yang-berjalan-otomatis) dan [Mengontrol Service Sistem](/system-administration/070-mengontrol-service-sistem).
