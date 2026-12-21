# Guided Exercise: Sinkronisasi Waktu

Latihan ini memandu Anda mengatur zona waktu, mengarahkan `chronyd` ke server NTP lab, lalu memverifikasi sinkronisasi dengan `timedatectl` dan `chronyc`. Anda memerlukan akses sudo, paket `chrony`, dan alamat server NTP yang dapat dijangkau. Contoh memakai `192.0.2.10`; ganti dengan alamat server NTP di lab Anda.

## Tujuan dan persiapan

Setelah latihan ini Anda dapat mengubah zona waktu, mengonfigurasi sumber NTP secara permanen, dan memastikan jam tersinkron. Catat zona waktu awal untuk pemulihan:

```bash
timedatectl
sudo systemctl is-active chronyd
```

Simpan nilai `Time zone` saat ini sebagai `<zona-awal>`. Jika `chronyd` belum aktif, jalankan `sudo systemctl enable --now chronyd`.

## Langkah 1: Ubah zona waktu

```bash
sudo timedatectl set-timezone Asia/Jakarta
timedatectl
```

Pastikan baris `Time zone` menampilkan `Asia/Jakarta (WIB, +0700)`. Perhatikan bahwa `Universal time` tetap sama; hanya `Local time` yang berubah.

## Langkah 2: Arahkan chrony ke server NTP

Cadangkan konfigurasi lama, komentari baris `pool`, lalu tambahkan server NTP lab:

```bash
sudo cp -a /etc/chrony.conf /etc/chrony.conf.bak
sudo sed -i -E 's/^(pool .*)/# \1/' /etc/chrony.conf
echo 'server 192.0.2.10 iburst' | sudo tee -a /etc/chrony.conf >/dev/null
sudo systemctl restart chronyd
sudo systemctl enable chronyd
```

Periksa bahwa baris baru ada dan baris pool tidak aktif:

```bash
grep -E "pool|^server" /etc/chrony.conf
```

## Langkah 3: Aktifkan NTP dan verifikasi

```bash
sudo timedatectl set-ntp true
timedatectl
sudo chronyc sources
sudo chronyc tracking
```

Contoh output (nilai dapat berbeda):

```text
$ timedatectl
               Local time: Mon 2026-12-21 09:15:00 WIB
           Universal time: Mon 2026-12-21 02:15:00 UTC
                 RTC time: Mon 2026-12-21 02:15:00
                Time zone: Asia/Jakarta (WIB, +0700)
System clock synchronized: yes
              NTP service: active
          RTC in local TZ: no
$ sudo chronyc sources
MS Name/IP address         Stratum Poll Reach LastRx Last sample
===============================================================================
^* 192.0.2.10                     2   6   377    35   -123us[ -145us] +/-   21ms
```

Jika sumber bertanda `^?`, chronyd belum dapat menjangkau server; periksa alamat, rute, dan firewall. Jika offset awal besar, jalankan `sudo chronyc makestep`.

## Kriteria verifikasi

Latihan berhasil jika:

- `timedatectl` menampilkan zona waktu `Asia/Jakarta`.
- `NTP service: active` dan `System clock synchronized: yes`.
- `sudo chronyc sources` menampilkan tanda `^*` pada server NTP yang dituju.
- `sudo chronyc tracking` menampilkan `Leap status: Normal`.
- `grep` menunjukkan baris `server 192.0.2.10 iburst` aktif dan baris pool telah dikomentari.

## Pembersihan dan pemulihan

Kembalikan konfigurasi chrony dan zona waktu awal:

```bash
sudo cp -a /etc/chrony.conf.bak /etc/chrony.conf
sudo systemctl restart chronyd
sudo timedatectl set-timezone <zona-awal>
sudo rm /etc/chrony.conf.bak
```

Restart `chronyd` akan menghentikan sinkronisasi sesaat. Jika latihan dilakukan di VM dengan snapshot, memulihkan snapshot adalah cara paling bersih untuk mengembalikan semua perubahan.

Pelajaran terkait: [Menjaga Waktu Tetap Akurat](/system-administration/151-menjaga-waktu-tetap-akurat), [Menyimpan System Journal](/system-administration/149-menyimpan-system-journal), dan [Menjelaskan Arsitektur Log Sistem](/system-administration/143-menjelaskan-arsitektur-log-sistem).
