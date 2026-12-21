# Lab: Mengontrol Service dan Daemon

Lab ini punya dua bagian. Bagian pertama mengikuti spesifikasi tertentu: menyalakan dan mengaktifkan `psacct`, menghentikan dan menonaktifkan `rsyslog`, lalu reboot untuk membuktikan keadaan boot. Bagian kedua membangun layanan sendiri dari nol: skrip yang berjalan terus, dikelola systemd, memakai user khusus, dan menulis bukti aktivitas ke log.

## Tujuan

- Mengaktifkan, menonaktifkan, menyalakan, dan menghentikan layanan sesuai spesifikasi.
- Membuktikan hasilnya dengan `is-active`, `is-enabled`, dan reboot.
- Membuat user sistem, skrip, dan berkas unit kustom di `/etc/systemd/system/`.
- Membersihkan seluruh artefak lab.

## Persiapan

Siapkan VM RHEL 9 dengan akses `sudo` dan snapshot bernama `sebelum-lab-10`. Koneksi SSH aman karena layanan yang dibuat tidak memakai port jaringan.

```bash
ssh student@serverb
sudo -i
```

## Bagian A: Mengikuti spesifikasi

### Langkah 1: Menyalakan psacct

Periksa keadaan awal `psacct`, lalu nyalakan:

```bash
systemctl status psacct
systemctl start psacct
systemctl is-active psacct
```

```text
○ psacct.service - Kernel process accounting
     Loaded: loaded (/usr/lib/systemd/system/psacct.service; disabled; vendor preset: disabled)
     Active: inactive (dead)
```

Keadaan `psacct` semula `inactive` sekaligus `disabled`; status `disabled` inilah yang menandakan layanan tidak ikut berjalan ketika mesin menyala. Begitu dijalankan dengan `start`, perintah `is-active` mengembalikan `active`.

### Langkah 2: Mengaktifkan psacct saat boot

```bash
systemctl enable psacct
systemctl is-enabled psacct
```

```text
Created symlink /etc/systemd/system/multi-user.target.wants/psacct.service → /usr/lib/systemd/system/psacct.service.
enabled
```

Symlink itulah yang membuat layanan menyala pada boot berikutnya.

### Langkah 3: Menghentikan rsyslog

Periksa keadaan awalnya, lalu hentikan:

```bash
systemctl status rsyslog
systemctl stop rsyslog
systemctl is-active rsyslog
```

```text
● rsyslog.service - System Logging Service
     Loaded: loaded (/usr/lib/systemd/system/rsyslog.service; enabled; vendor preset: enabled)
     Active: active (running)
```

Jawaban `is-active` setelah dihentikan adalah `inactive`.

### Langkah 4: Menonaktifkan rsyslog saat boot

```bash
systemctl disable rsyslog
systemctl is-enabled rsyslog
```

```text
Removed /etc/systemd/system/multi-user.target.wants/rsyslog.service.
disabled
```

### Langkah 5: Reboot untuk membuktikan keadaan

```bash
systemctl reboot
```

Koneksi ke `serverb` terputus. Setelah mesin kembali, periksa bahwa `psacct` aktif dan `rsyslog` tidak aktif. Kedua hasil itu membuktikan perubahan menyentuh status boot, bukan hanya status sesi berjalan.

## Bagian B: Membuat layanan sendiri

Layanan `lab-heartbeat` menulis satu baris berisi timestamp ke `/var/log/lab-heartbeat.log` setiap lima detik, berjalan sebagai user sistem `labsvc` tanpa shell login dan tanpa home directory.

### Langkah 6: User, skrip, dan log

```bash
useradd --system --no-create-home --shell /sbin/nologin labsvc
tee /usr/local/bin/lab-heartbeat.sh > /dev/null <<'EOF'
#!/bin/bash
while true; do
  printf '%s heartbeat\n' "$(date --iso-8601=seconds)" >> /var/log/lab-heartbeat.log
  sleep 5
done
EOF
chmod 755 /usr/local/bin/lab-heartbeat.sh
touch /var/log/lab-heartbeat.log
chown labsvc:labsvc /var/log/lab-heartbeat.log
chmod 640 /var/log/lab-heartbeat.log
```

### Langkah 7: Berkas unit

```bash
tee /etc/systemd/system/lab-heartbeat.service > /dev/null <<'EOF'
[Unit]
Description=Lab heartbeat
After=network.target

[Service]
Type=simple
User=labsvc
Group=labsvc
ExecStart=/usr/local/bin/lab-heartbeat.sh
Restart=on-failure
RestartSec=5

[Install]
WantedBy=multi-user.target
EOF
systemd-analyze verify /etc/systemd/system/lab-heartbeat.service
systemctl daemon-reload
systemctl cat lab-heartbeat
```

> [!TIP]
> Jalankan `systemd-analyze verify` dan `systemctl cat` sebelum start agar unit terbaca benar. Ingat `daemon-reload` setelah setiap perubahan unit.

### Langkah 8: Aktifkan dan verifikasi

```bash
systemctl enable --now lab-heartbeat
systemctl status lab-heartbeat --no-pager
systemctl is-enabled lab-heartbeat
sleep 15
tail -n 3 /var/log/lab-heartbeat.log
journalctl -u lab-heartbeat -n 10 --no-pager
```

```text
lab-heartbeat.service - Lab heartbeat
     Loaded: loaded (/etc/systemd/system/lab-heartbeat.service; enabled; preset: disabled)
     Active: active (running) since Mon 2026-12-21 10:02:11 UTC; 42s ago
   Main PID: 5120 (lab-heartbeat.s)
2026-12-21T10:02:16+00:00 heartbeat
2026-12-21T10:02:21+00:00 heartbeat
2026-12-21T10:02:26+00:00 heartbeat
```

### Langkah 9: Uji restart otomatis

```bash
systemctl show lab-heartbeat -p MainPID -p NRestarts
kill -KILL "$(systemctl show -p MainPID --value lab-heartbeat)"
sleep 7
systemctl show lab-heartbeat -p MainPID -p NRestarts
```

`SIGTERM` dianggap keluar normal sehingga tidak memicu `Restart=on-failure`. `SIGKILL` memicu restart, terlihat dari PID baru dan `NRestarts` yang meningkat.

## Kriteria verifikasi

- `psacct` aktif dan enabled setelah reboot.
- `rsyslog` tidak aktif dan disabled setelah reboot.
- User `labsvc` ada dengan shell `/sbin/nologin`.
- Unit kustom lolos `systemd-analyze verify`.
- Log `lab-heartbeat` bertambah minimal tiga baris dalam 15 detik.
- Setelah `SIGKILL`, PID berubah dan `NRestarts` meningkat.
- Setelah cleanup, unit kustom tidak ditemukan dan artefaknya terhapus.

## Penilaian dan pemulihan

Periksa lagi butir di "Kriteria verifikasi" sebelum mengakhiri lab. Ulangi langkah yang belum memenuhi syarat, lalu lanjut ke pemulihan.

Bersihkan layanan kustom dari sesi root:

```bash
systemctl disable --now lab-heartbeat
rm -f /etc/systemd/system/lab-heartbeat.service
systemctl daemon-reload
systemctl reset-failed lab-heartbeat
rm -f /usr/local/bin/lab-heartbeat.sh /var/log/lab-heartbeat.log
userdel labsvc
```

`systemctl status lab-heartbeat` harus menyatakan unit tidak ditemukan. Kembalikan VM ke snapshot `sebelum-lab-10` bila ingin keadaan benar-benar bersih.

> [!WARNING]
> Uji restart layanan dan reboot hanya di VM lab yang sudah di-snapshot. Jangan mencobanya pada server produksi tanpa rencana pemulihan.

Pelajaran terkait: [Mengontrol Service Sistem](/system-administration/070-mengontrol-service-sistem) dan [Ringkasan](/system-administration/073-ringkasan).
