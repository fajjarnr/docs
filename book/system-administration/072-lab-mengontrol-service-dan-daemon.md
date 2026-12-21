# Lab: Mengontrol Service dan Daemon

Pada lab ini Anda membuat layanan sendiri dari nol: skrip kecil yang berjalan terus, dikelola systemd, memakai user khusus, dan menulis bukti aktivitas ke log. Semua perubahan dilakukan di VM lab dengan snapshot tersedia.

## Tujuan

- Membuat user sistem untuk menjalankan layanan.
- Menulis skrip dan unit file kustom di `/etc/systemd/system/`.
- Mengaktifkan layanan saat boot serta memverifikasi log dan restart otomatis.
- Membersihkan seluruh artefak lab.

## Persiapan

Siapkan VM RHEL 9 dengan akses `sudo`. Buat snapshot bernama `sebelum-lab-10` sebelum mulai. Anda perlu akses konsol atau SSH; koneksi tidak akan terganggu karena layanan ini tidak memakai port jaringan.

Layanan bernama `lab-heartbeat` menulis satu baris berisi timestamp ke `/var/log/lab-heartbeat.log` setiap lima detik. Layanan berjalan sebagai user sistem `labsvc` tanpa shell login dan tanpa home directory. Skrip disimpan di `/usr/local/bin/lab-heartbeat.sh`, unit di `/etc/systemd/system/lab-heartbeat.service`.

## Langkah 1: Siapkan user, skrip, dan log

```bash
sudo useradd --system --no-create-home --shell /sbin/nologin labsvc
sudo tee /usr/local/bin/lab-heartbeat.sh > /dev/null <<'EOF'
#!/bin/bash
while true; do
  printf '%s heartbeat\n' "$(date --iso-8601=seconds)" >> /var/log/lab-heartbeat.log
  sleep 5
done
EOF
sudo chmod 755 /usr/local/bin/lab-heartbeat.sh
sudo touch /var/log/lab-heartbeat.log
sudo chown labsvc:labsvc /var/log/lab-heartbeat.log
sudo chmod 640 /var/log/lab-heartbeat.log
```

## Langkah 2: Tulis unit service

Buat file unit dengan `sudo tee`, lalu muat ulang systemd dan periksa definisinya:

```bash
sudo tee /etc/systemd/system/lab-heartbeat.service > /dev/null <<'EOF'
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
sudo systemd-analyze verify /etc/systemd/system/lab-heartbeat.service
sudo systemctl daemon-reload
systemctl cat lab-heartbeat
```

> [!TIP]
> Jalankan `systemd-analyze verify` dan `systemctl cat` sebelum start untuk memastikan unit terbaca benar. Ingat `daemon-reload` setelah setiap perubahan unit.

## Langkah 3: Aktifkan dan verifikasi

```bash
sudo systemctl enable --now lab-heartbeat
systemctl status lab-heartbeat --no-pager
systemctl is-enabled lab-heartbeat
sleep 15
tail -n 3 /var/log/lab-heartbeat.log
sudo journalctl -u lab-heartbeat -n 10 --no-pager
```

Status harus `active (running)` dan `enabled`, dan log bertambah paling sedikit tiga baris.

Contoh output (nilai dapat berbeda):

```text
lab-heartbeat.service - Lab heartbeat
     Loaded: loaded (/etc/systemd/system/lab-heartbeat.service; enabled; preset: disabled)
     Active: active (running) since Mon 2026-12-21 10:02:11 UTC; 42s ago
   Main PID: 5120 (lab-heartbeat.s)
2026-12-21T10:02:16+00:00 heartbeat
2026-12-21T10:02:21+00:00 heartbeat
2026-12-21T10:02:26+00:00 heartbeat
```

## Langkah 4: Uji restart otomatis

Catat `MainPID`, hentikan paksa dengan `SIGKILL`, lalu tunggu beberapa detik dan periksa PID baru serta `NRestarts`:

```bash
systemctl show lab-heartbeat -p MainPID -p NRestarts
sudo kill -KILL "$(systemctl show -p MainPID --value lab-heartbeat)"
sleep 7
systemctl show lab-heartbeat -p MainPID -p NRestarts
```

`SIGTERM` dianggap keluar normal sehingga tidak memicu `Restart=on-failure`; `SIGKILL` memicu restart.

## Kriteria verifikasi

- User `labsvc` ada dan shell-nya `/sbin/nologin`.
- Unit lolos `systemd-analyze verify`.
- Saat aktif, log bertambah minimal tiga baris dalam 15 detik.
- Setelah proses utama dimatikan paksa, PID berubah dan `NRestarts` meningkat.
- Setelah cleanup, unit tidak ditemukan dan artefak sudah terhapus.

## Pembersihan dan pemulihan

```bash
sudo systemctl disable --now lab-heartbeat
sudo rm -f /etc/systemd/system/lab-heartbeat.service
sudo systemctl daemon-reload
sudo systemctl reset-failed lab-heartbeat
sudo rm -f /usr/local/bin/lab-heartbeat.sh /var/log/lab-heartbeat.log
sudo userdel labsvc
```

Pastikan `systemctl status lab-heartbeat` menyatakan unit tidak ditemukan. Bila VM ingin dikembalikan bersih, kembalikan snapshot `sebelum-lab-10`.

> [!WARNING]
> Uji restart layanan dan reboot hanya di VM lab yang sudah di-snapshot. Jangan menguji restart atau reboot pada server produksi tanpa rencana pemulihan.

Pelajaran terkait: [Mengontrol Service Sistem](/system-administration/070-mengontrol-service-sistem) dan [Ringkasan](/system-administration/073-ringkasan).
