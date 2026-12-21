# Menjaga Waktu Tetap Akurat

Stempel waktu log hanya berguna jika jam sistem akurat dan konsisten antar server. Jam yang meleset membuat urutan kejadian menyesatkan, autentikasi berbasis tiket gagal, dan sertifikat dianggap belum atau sudah kedaluwarsa. RHEL 9 memakai `chronyd` untuk sinkronisasi waktu dan `timedatectl` untuk memeriksa serta mengatur zona waktu.

## Memeriksa waktu dan zona waktu

Periksa status jam, zona waktu, dan layanan NTP:

```bash
timedatectl
timedatectl list-timezones | grep -i jakarta
```

Contoh output (nilai dapat berbeda):

```text
               Local time: Mon 2026-12-21 09:00:00 WIB
           Universal time: Mon 2026-12-21 02:00:00 UTC
                 RTC time: Mon 2026-12-21 02:00:00
                Time zone: Asia/Jakarta (WIB, +0700)
System clock synchronized: yes
              NTP service: active
          RTC in local TZ: no
```

`System clock synchronized: yes` dan `NTP service: active` menunjukkan sinkronisasi berjalan. Ubah zona waktu dengan `sudo timedatectl set-timezone Asia/Jakarta`. Perubahan zona waktu tidak menggeser waktu absolut; hanya cara waktu lokal ditampilkan. Pada server, biarkan RTC dalam UTC (`RTC in local TZ: no`) agar konsisten saat musim panas atau perubahan waktu.

## Mengelola chronyd

`chronyd` adalah daemon NTP dan `chronyc` adalah alat kontrolnya. Konfigurasi utama ada di `/etc/chrony.conf`; RHEL 9 biasanya memakai baris `pool 2.rhel.pool.ntp.org iburst`. Pastikan layanan aktif dan otomatis berjalan:

```bash
sudo systemctl enable --now chronyd
sudo timedatectl set-ntp true
chronyc sources
```

Jika `chrony` belum terpasang, pasang dengan `sudo dnf install -y chrony`. Perintah `chronyc sources` menampilkan sumber waktu. Tanda `^*` berarti sumber terpilih, `^+` sumber kandidat, dan `^?` sumber tidak terjangkau. Untuk detail offset dan stratum, gunakan `sudo chronyc tracking`.

Contoh output (nilai dapat berbeda):

```text
$ chronyc sources
MS Name/IP address         Stratum Poll Reach LastRx Last sample
===============================================================================
^* 192.0.2.10                     2   6   377    35   -123us[ -145us] +/-   21ms
^+ 192.0.2.11                     2   6   377    34   +210us[ +180us] +/-   30ms
```

> [!TIP]
> Opsi `iburst` mempercepat sinkronisasi awal dengan mengirim beberapa paket saat chronyd mulai. Tanpa opsi ini, sinkronisasi pertama dapat memerlukan waktu lebih lama.

## Menyediakan server NTP lokal

Untuk jaringan tertutup, satu server dapat menjadi sumber waktu bagi klien. Tambahkan subnet klien dan izinkan layanan NTP di firewall:

```bash
sudo tee -a /etc/chrony.conf >/dev/null <<'EOF'
allow 192.0.2.0/24
local stratum 10
EOF
sudo systemctl restart chronyd
sudo firewall-cmd --permanent --add-service=ntp
sudo firewall-cmd --reload
```

`allow` membatasi klien yang boleh bertanya. `local stratum 10` membuat server tetap melayani waktu meskipun belum tersinkron ke sumber luar. Pada klien, arahkan `server servera.lab.example.com iburst` di `/etc/chrony.conf`, lalu restart `chronyd`.

## Menyesuaikan waktu secara manual

Hindari mengubah jam secara manual di produksi. Jika terpaksa, hentikan sinkronisasi lebih dulu agar chronyd tidak menolak perubahan:

```bash
sudo timedatectl set-ntp false
sudo timedatectl set-time "2026-12-21 09:00:00"
sudo timedatectl set-ntp true
```

Untuk melompati koreksi besar saat chronyd berjalan, gunakan `sudo chronyc makestep`. Perubahan manual dapat memengaruhi jadwal cron, log, sesi SSH, dan validasi sertifikat. Periksa kembali `timedatectl` setelah menyesuaikan.

> [!WARNING]
> Mengubah jam sistem ke belakang atau ke depan dapat membuat job cron berjalan dua kali atau terlewat. Pastikan perubahan waktu direncanakan dan dicatat.

## Checklist

- [ ] Periksa status waktu dengan `timedatectl` dan kenali arti ketiga baris statusnya.
- [ ] Atur zona waktu memakai `timedatectl set-timezone`.
- [ ] Pastikan `chronyd` aktif dengan `systemctl` dan `timedatectl set-ntp true`.
- [ ] Verifikasi sumber waktu dengan `chronyc sources` dan `chronyc tracking`.
- [ ] Konfigurasi `allow` serta firewall untuk server NTP lokal.

Pelajaran terkait: [Menjelaskan Arsitektur Log Sistem](/system-administration/143-menjelaskan-arsitektur-log-sistem), [Guided Exercise: Sinkronisasi Waktu](/system-administration/152-guided-exercise-sinkronisasi-waktu), dan [Menyimpan System Journal](/system-administration/149-menyimpan-system-journal).
