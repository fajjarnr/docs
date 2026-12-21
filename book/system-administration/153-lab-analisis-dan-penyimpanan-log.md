# Lab: Analisis dan Penyimpanan Log

Dalam lab ini Anda berperan sebagai administrator `servera` yang harus menelusuri percobaan login gagal, memastikan log bertahan setelah reboot, mengatur rotasi untuk log aplikasi uji, dan memverifikasi sinkronisasi waktu. Semua pekerjaan dilakukan di VM lab.

## Tujuan

Setelah lab ini Anda dapat:

- Mengaktifkan penyimpanan journal persisten dengan batas ukuran dan retensi.
- Menemukan kejadian autentikasi di file syslog dan journal.
- Membuat serta menguji konfigurasi `logrotate` untuk log uji.
- Memeriksa zona waktu dan status sinkronisasi waktu.

## Persiapan

Ambil snapshot VM sebelum mulai. Pastikan Anda memiliki akses sudo, layanan `rsyslog`, `sshd`, dan `chronyd` aktif, serta ruang disk yang cukup:

```bash
sudo systemctl is-active rsyslog sshd chronyd
df -h /var
```

Jika `rsyslog` belum terpasang, jalankan `sudo dnf install -y rsyslog` lalu `sudo systemctl enable --now rsyslog`.

## Langkah 1: Aktifkan journal persisten

Buat drop-in, direktori journal, dan restart layanan:

```bash
sudo mkdir -p /etc/systemd/journald.conf.d
sudo tee /etc/systemd/journald.conf.d/10-persistent.conf >/dev/null <<'EOF'
[Journal]
Storage=persistent
SystemMaxUse=300M
MaxRetentionSec=7day
EOF
sudo mkdir -p /var/log/journal
sudo systemd-tmpfiles --create --prefix=/var/log/journal
sudo systemctl restart systemd-journald
sudo ls -ld /var/log/journal
sudo journalctl --disk-usage
```

## Langkah 2: Buat dan telusuri kejadian

Kirim penanda audit dan picu dua percobaan SSH gagal:

```bash
logger -p authpriv.notice -t lab19 "penanda audit $(date +%T)"
ssh -o BatchMode=yes -o StrictHostKeyChecking=accept-new -o ConnectTimeout=5 tidakada@localhost true || true
ssh -o BatchMode=yes -o StrictHostKeyChecking=accept-new -o ConnectTimeout=5 tidakada@localhost true || true
sudo grep -E "Invalid user|Failed|lab19" /var/log/secure | tail -n 10
sudo journalctl -t lab19 --since "10 minutes ago" --no-pager
sudo journalctl -u sshd --since "10 minutes ago" --grep "Invalid|Failed" --no-pager | tail -n 10
```

Catat jumlah percobaan gagal, pengguna yang dicoba, alamat sumber, dan apakah penanda `lab19` muncul di kedua saluran.

## Langkah 3: Rotasi log uji

Buat log uji dan aturan rotasi khusus di `/var/log/lab19`:

```bash
sudo mkdir -p /var/log/lab19
seq 1 200 | sed 's/^/baris uji /' | sudo tee /var/log/lab19/app.log >/dev/null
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
sudo logrotate -d /etc/logrotate.d/lab19
sudo logrotate -f /etc/logrotate.d/lab19
sudo ls -l /var/log/lab19/
```

Contoh output (nilai dapat berbeda):

```text
-rw-r----- 1 root root     0 Dec 21 09:50 app.log
-rw-r--r-- 1 root root  2980 Dec 21 09:50 app.log.1
```

`app.log` baru mengikuti direktif `create 0640 root root`, sedangkan `app.log.1` adalah hasil rotasi pertama.

## Langkah 4: Periksa waktu dan sinkronisasi

```bash
sudo timedatectl set-timezone Asia/Jakarta
timedatectl
sudo chronyc sources
sudo chronyc tracking | grep -E "Reference ID|Stratum|Leap status"
sudo systemctl is-active chronyd
```

Jika VM tidak terhubung ke sumber NTP, `chronyc sources` dapat menampilkan `^?`.

## Kriteria verifikasi

Lab dianggap selesai jika:

- `/etc/systemd/journald.conf.d/10-persistent.conf` berisi `Storage=persistent`, `SystemMaxUse=300M`, dan `MaxRetentionSec=7day`.
- Direktori `/var/log/journal` ada dan dimiliki `root:systemd-journal`.
- `/var/log/secure` memuat minimal dua baris `Invalid user` atau `Failed` serta baris tag `lab19`.
- `journalctl -t lab19` menemukan pesan penanda yang sama.
- `/var/log/lab19/app.log.1` terbentuk dan `logrotate -d` tidak melaporkan error sintaks.
- `timedatectl` menunjukkan `Asia/Jakarta`, `NTP service: active`, dan `chronyc tracking` menampilkan `Leap status: Normal` bila server NTP terjangkau.

## Pembersihan dan pemulihan

Hapus hanya artefak lab:

```bash
sudo rm /etc/logrotate.d/lab19
sudo rm -rf /var/log/lab19
sudo rm /etc/systemd/journald.conf.d/10-persistent.conf
sudo systemctl restart systemd-journald
```

> [!CAUTION]
> `sudo rm -rf /var/log/lab19` menghapus direktori beserta isinya secara permanen. Periksa path sebelum menjalankan dan jangan pernah memakai perintah serupa pada `/var/log` atau `/var/log/secure`.

Jika lab meminta journal kembali volatil, hapus `/var/log/journal` setelah memastikan log yang dibutuhkan sudah diekspor. Pilihan paling aman adalah memulihkan snapshot VM sehingga zona waktu, journal, dan layanan kembali ke keadaan awal.

Pelajaran terkait: [Menyimpan System Journal](/system-administration/149-menyimpan-system-journal), [Membaca File Syslog](/system-administration/145-membaca-file-syslog), dan [Menjaga Waktu Tetap Akurat](/system-administration/151-menjaga-waktu-tetap-akurat).
