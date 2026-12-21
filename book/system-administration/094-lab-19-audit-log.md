# Lab 19: Audit Akses dan Rotasi Log

Lab ini menggabungkan dua pekerjaan admin yang sering berdampingan: menelusuri jejak akses autentikasi dan memastikan log yang tumbuh dikelola dengan rotasi. Anda akan memicu kejadian autentikasi, menemukannya di `/var/log/secure`, lalu membuat konfigurasi `logrotate` untuk file log uji dan memverifikasinya tanpa menyentuh log sistem.

## Prasyarat dan peringatan

Gunakan lab VM RHEL 9 dengan snapshot sebelum mulai, akses sudo, dan jangan lakukan di server produksi. Perintah `logger`, `ssh`, dan perubahan pada `/var/log` hanya boleh dijalankan di VM lab. Jangan mengedit `/etc/logrotate.conf` langsung; gunakan file terpisah di `/etc/logrotate.d/` agar mudah dihapus. Pastikan Anda masih bisa login lewat konsol atau sesi SSH kedua sebelum menguji autentikasi.

## Bagian A: memicu dan menemukan kejadian autentikasi

1. Catat waktu mulai dan pastikan `rsyslog` serta `sshd` aktif.
2. Dari sesi lain, lakukan dua percobaan SSH gagal ke localhost dengan pengguna yang tidak ada, misalnya:

```bash
ssh -o BatchMode=yes -o ConnectTimeout=5 nobody@localhost true || true
ssh -o BatchMode=yes -o ConnectTimeout=5 nobody@localhost true || true
sudo logger -p authpriv.notice -t lab19 "penanda audit akses buatan admin"
```

3. Temukan catatan tersebut di `/var/log/secure` dan bandingkan dengan journal:

```bash
sudo grep -E "Invalid user|Failed|lab19" /var/log/secure | tail -n 15
journalctl -t lab19 --since "10 minutes ago" --no-pager
journalctl _COMM=sshd --since "10 minutes ago" --no-pager | tail -n 15
```

4. Catat: berapa percobaan gagal, dari alamat mana, pengguna apa yang dicoba, dan apakah penanda `lab19` muncul di kedua saluran.

Kriteria: Anda bisa menunjukkan minimal dua baris gagal autentikasi dan satu baris `lab19` di `/var/log/secure`, serta menjelaskan PID dan waktunya.

## Bagian B: rotasi log uji

Buat file log uji dan konfigurasi rotasi khusus, jangan pakai log layanan asli:

```bash
sudo mkdir -p /var/log/lab19
sudo bash -c 'for i in $(seq 1 200); do echo "baris uji $i $(date -Is)" >> /var/log/lab19/app.log; done'
sudo tee /etc/logrotate.d/lab19 >/dev/null <<'EOF'
/var/log/lab19/app.log {
    daily
    rotate 3
    compress
    delaycompress
    missingok
    notifempty
    create 0640 root root
}
EOF
```

Uji konfigurasi tanpa mengubah file:

```bash
sudo logrotate -d /etc/logrotate.d/lab19
```

Perhatikan apakah logrotate menyatakan log perlu diputar atau tidak. Lalu paksa satu rotasi pada file uji saja:

```bash
sudo logrotate -f /etc/logrotate.d/lab19
ls -l /var/log/lab19/
sudo logrotate -d /etc/logrotate.d/lab19
```

Kriteria: `app.log` baru terbentuk dengan ukuran lebih kecil, ada arsip `app.log.1`, dan `logrotate -d` tidak melaporkan error sintaks. Catat nomor rotasi yang tersimpan dan bagaimana `rotate 3` serta `compress` mempengaruhinya.

## Bagian C: dokumentasi retensi

Tulis ringkasan satu halaman di kertas atau catatan Anda yang memuat: file log yang diaudit, lokasi konfigurasi rotasi, jumlah rotasi yang disimpan, perkiraan umur retensi, dan siapa yang harus dihubungi jika log hilang. Sertakan alasan mengapa `/var/log/secure` tidak boleh dihapus sembarangan.

## Pembersihan

Hapus hanya artefak lab: `sudo rm /etc/logrotate.d/lab19 && sudo rm -r /var/log/lab19`. Jangan menghapus file di `/var/log` lain. Jika Anda mengubah konfigurasi apa pun di luar cakupan ini, kembalikan dari snapshot.

> [!CAUTION]
> `sudo rm -r /var/log/lab19` menghapus direktori beserta isinya secara permanen. Periksa path sebelum menjalankan, dan jangan pernah memakai perintah yang sama pada `/var/log` atau `/var/log/secure`.

> [!TIP]
> Selalu jalankan `sudo logrotate -d /etc/logrotate.d/lab19` sebelum rotasi paksa. Lihat kebijakan rotasi umum di [Rsyslog dan Rotasi Log](/system-administration/091-rsyslog-dan-logrotate).

## Verifikasi akhir

Tunjukkan keluaran `sudo logrotate -d /etc/logrotate.d/lab19` sebelum dihapus, isi direktori `/var/log/lab19` setelah rotasi, dan cuplikan `/var/log/secure` yang memuat kegagalan autentikasi serta penanda `lab19`. Pastikan tidak ada perubahan pada `/etc/logrotate.conf` atau unit layanan.

## Contoh output

Isi direktori log uji setelah rotasi paksa:

Contoh output (nilai dapat berbeda):

```text
$ sudo logrotate -f /etc/logrotate.d/lab19
$ sudo ls -l /var/log/lab19/
-rw-r----- 1 root root    0 Dec 20 10:20 app.log
-rw-r----- 1 root root 8420 Dec 20 10:20 app.log.1
```

Pelajaran terkait: [Rsyslog dan Rotasi Log](/system-administration/091-rsyslog-dan-logrotate), [Korelasi dan Analisis Log Gangguan](/system-administration/092-korelasi-dan-analisis-log), dan [Guided Exercise 19: Menelusuri Log Layanan](/system-administration/093-guided-exercise-19-log).
