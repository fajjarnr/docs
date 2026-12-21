# Menjaga Waktu Tetap Akurat

Stempel waktu log hanya berguna jika jam sistem akurat dan konsisten antarserver. Jam yang meleset membuat urutan kejadian menyesatkan, autentikasi berbasis tiket gagal, dan sertifikat dianggap belum atau sudah kedaluwarsa. RHEL 9 memakai `chronyd` untuk sinkronisasi waktu melalui Network Time Protocol dan `timedatectl` untuk memeriksa serta mengatur zona waktu.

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

`System clock synchronized: yes` dan `NTP service: active` menunjukkan sinkronisasi berjalan. Ubah zona waktu dengan `sudo timedatectl set-timezone Asia/Jakarta`. Perubahan zona waktu tidak menggeser waktu absolut, hanya cara waktu lokal ditampilkan. Pada server, biarkan RTC dalam UTC (`RTC in local TZ: no`) agar konsisten saat musim panas atau perubahan waktu.

Nama zona waktu berasal dari basis data publik IANA, yang memakai nama benua atau samudra diikuti kota terbesar di wilayah itu, misalnya `America/Denver` untuk sebagian besar zona Mountain di Amerika Serikat. Pengecualian ada: wilayah yang memakai aturan daylight saving berbeda memakai nama tersendiri, seperti `America/Phoenix` untuk bagian Arizona yang tidak mengikuti daylight saving. Perintah `tzselect` menanyakan lokasi secara interaktif dan mencetak nama zona yang benar tanpa mengubah pengaturan sistem. Untuk menjadikan UTC sebagai zona waktu server, gunakan `timedatectl set-timezone UTC`, karena `tzselect` tidak menawarkan nama UTC.

`timedatectl set-time` mengubah waktu sistem dengan format `YYYY-MM-DD hh:mm:ss`; bagian tanggal atau jam boleh dihilangkan. Jika automatic time synchronization masih aktif, perubahan ditolak dengan pesan `Failed to set time: Automatic time synchronization is enabled`. Matikan dulu NTP dengan `set-ntp false`, lalu ubah waktunya.

## Mengelola chronyd

`chronyd` adalah daemon NTP dan `chronyc` adalah alat kontrolnya. Konfigurasi utama ada di `/etc/chrony.conf`; RHEL 9 biasanya memakai baris `pool 2.rhel.pool.ntp.org iburst` yang mengambil server dari NTP Pool Project tanpa konfigurasi tambahan. Untuk jaringan tertutup, sumber diganti dengan server lokal.

```bash
sudo systemctl enable --now chronyd
sudo timedatectl set-ntp true
chronyc sources
```

Jika `chrony` belum terpasang, pasang dengan `sudo dnf install -y chrony`. `chronyd` mengikuti RTC yang biasanya tidak tepat dengan menyinkronkannya ke server NTP. Saat tidak ada koneksi jaringan, daemon menghitung drift jam dan menyimpannya di file yang ditentukan nilai `driftfile` di `/etc/chrony.conf`.

Kualitas sumber waktu dinyatakan dengan stratum, yaitu jumlah lompatan dari jam referensi berkinerja tinggi. Jam referensi adalah stratum 0, server yang terhubung langsung ke jam itu adalah stratum 1, dan mesin yang menyinkron dari server tersebut menjadi stratum 2. Di `/etc/chrony.conf`, sumber dinyatakan sebagai `server` bila ia satu stratum di atas server lokal atau sebagai `peer` bila berada pada stratum yang sama. Tiap baris berisi satu sumber, diawali alamat IP atau nama DNS. Opsi `iburst` disarankan karena membuat `chronyd` mengambil empat pengukuran dalam waktu singkat saat layanan mulai, sehingga sinkronisasi awal lebih cepat. Rincian opsi lain ada di `man 5 chrony.conf`.

Perintah `chronyc sources` menampilkan sumber waktu. Tanda `^*` berarti sumber terpilih, `^+` sumber kandidat, dan `^?` sumber tidak terjangkau. Untuk detail offset dan stratum, gunakan `sudo chronyc tracking`.

Contoh output (nilai dapat berbeda):

```text
$ chronyc sources
MS Name/IP address         Stratum Poll Reach LastRx Last sample
===============================================================================
^* 192.0.2.10                     2   6   377    35   -123us[ -145us] +/-   21ms
^+ 192.0.2.11                     2   6   377    34   +210us[ +180us] +/-   30ms
```

Perintah `chronyc sources -v` menampilkan tabel yang sama dengan `chronyc sources`, tetapi menyertakan legenda di bagian atas. Dua huruf di awal tiap baris membentuk kode sumber: huruf pertama adalah mode, dengan `^` untuk server, `=` untuk rekan (peer), dan `#` untuk jam lokal; huruf kedua adalah keadaan, dengan `*` untuk sumber terbaik saat ini, `+` untuk sumber yang digabungkan, `-` untuk sumber yang tidak digabungkan, `x` untuk sumber yang mungkin dalam kesalahan, `~` untuk sumber yang terlalu berubah-ubah, dan `?` untuk sumber yang tidak dapat dipakai.

Legenda itu juga menjelaskan kolom tabel. Reachability register ditulis dalam notasi oktal, kolom Poll adalah Log2 dari interval polling, dan tiga nilai pada Last sample berarti `xxxx` sebagai offset tersesuaikan, `yyyy` sebagai offset terukur, dan `zzzz` sebagai perkiraan galat.

> [!TIP]
> Opsi `iburst` mempercepat sinkronisasi awal dengan mengirim beberapa paket saat chronyd mulai. Tanpa opsi ini, sinkronisasi pertama dapat memerlukan waktu lebih lama.

## set-ntp dan layanan NTP

`timedatectl set-ntp` menerima `true` atau `false` untuk menyalakan atau mematikan sinkronisasi otomatis. Di RHEL 9 perintah ini mengatur apakah layanan `chronyd` aktif; distribusi lain mungkin memakai layanan NTP atau SNTP yang berbeda. Mengubah pengaturan lewat aplikasi GNOME Settings juga memperbarui nilai yang sama.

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

`allow` membatasi klien yang boleh bertanya. `local stratum 10` membuat server tetap melayani waktu meskipun belum tersinkron ke sumber luar. Pada klien, arahkan baris `server <nama-server> iburst` di `/etc/chrony.conf`, lalu restart `chronyd`.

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

Rujukan lanjutan: halaman manual `timedatectl(1)`, `tzselect(8)`, `chronyd(8)`, `chrony.conf(5)`, dan `chronyc(1)`, situs NTP Pool Project di http://www.ntppool.org/, serta basis data zona waktu IANA di http://www.iana.org/time-zones.

## Checklist

- [ ] Periksa status waktu dengan `timedatectl` dan kenali arti ketiga baris statusnya.
- [ ] Atur zona waktu memakai `timedatectl set-timezone` dan temukan nama dengan `tzselect`.
- [ ] Jelaskan stratum serta perbedaan `server` dan `peer` di `chrony.conf`.
- [ ] Pastikan `chronyd` aktif dengan `systemctl` dan `timedatectl set-ntp true`.
- [ ] Verifikasi sumber waktu dengan `chronyc sources` dan `chronyc tracking`.
- [ ] Konfigurasi `allow` serta firewall untuk server NTP lokal.

Pelajaran terkait: [Menjelaskan Arsitektur Log Sistem](/system-administration/143-menjelaskan-arsitektur-log-sistem), [Guided Exercise: Sinkronisasi Waktu](/system-administration/152-guided-exercise-sinkronisasi-waktu), dan [Menyimpan System Journal](/system-administration/149-menyimpan-system-journal).
