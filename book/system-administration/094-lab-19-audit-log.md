# Lab 19: Audit Akses dan Rotasi Log

Lab ini menggabungkan dua pekerjaan admin yang sering berdampingan: menelusuri jejak akses autentikasi dan memastikan log yang tumbuh dikelola dengan rotasi. Anda akan memicu kejadian autentikasi, menemukannya di `/var/log/secure`, lalu membuat konfigurasi `logrotate` untuk berkas log uji dan memverifikasinya tanpa menyentuh log sistem.

## Prasyarat dan peringatan

Gunakan lab VM RHEL 9 dengan snapshot sebelum mulai, akses sudo, dan jangan lakukan di server produksi. Perintah `logger`, `ssh`, dan perubahan pada `/var/log` hanya boleh dijalankan di VM lab. Jangan mengedit `/etc/logrotate.conf` langsung; gunakan berkas terpisah di `/etc/logrotate.d/` agar mudah dihapus. Pastikan Anda masih bisa login lewat konsol atau sesi SSH kedua sebelum menguji autentikasi.

## Bagian A: Memicu dan menemukan kejadian autentikasi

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

## Bagian B: Rotasi log uji

Buat berkas log uji dan konfigurasi rotasi khusus, jangan pakai log layanan asli:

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

Uji konfigurasi tanpa mengubah berkas:

```bash
sudo logrotate -d /etc/logrotate.d/lab19
```

Perhatikan apakah logrotate menyatakan log perlu diputar atau tidak. Lalu paksa satu rotasi pada berkas uji saja:

```bash
sudo logrotate -f /etc/logrotate.d/lab19
ls -l /var/log/lab19/
sudo logrotate -d /etc/logrotate.d/lab19
```

Kriteria: `app.log` baru terbentuk dengan ukuran lebih kecil, ada arsip `app.log.1`, dan `logrotate -d` tidak melaporkan error sintaks. Catat nomor rotasi yang tersimpan dan bagaimana `rotate 3` serta `compress` mempengaruhinya.

## Bagian C: Dokumentasi retensi

Tulis ringkasan satu halaman di kertas atau catatan Anda yang memuat: berkas log yang diaudit, lokasi konfigurasi rotasi, jumlah rotasi yang disimpan, perkiraan umur retensi, dan siapa yang harus dihubungi jika log hilang. Sertakan alasan mengapa `/var/log/secure` tidak boleh dihapus sembarangan.

## Pembersihan

Hapus hanya artefak lab: `sudo rm /etc/logrotate.d/lab19 && sudo rm -r /var/log/lab19`. Jangan menghapus berkas di `/var/log` lain. Jika Anda mengubah konfigurasi apa pun di luar cakupan ini, kembalikan dari snapshot.

## Verifikasi akhir

Tunjukkan keluaran `sudo logrotate -d /etc/logrotate.d/lab19` sebelum dihapus, isi direktori `/var/log/lab19` setelah rotasi, dan cuplikan `/var/log/secure` yang memuat kegagalan autentikasi serta penanda `lab19`. Pastikan tidak ada perubahan pada `/etc/logrotate.conf` atau unit layanan.
