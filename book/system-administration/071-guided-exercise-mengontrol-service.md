# Guided Exercise: Mengontrol Service

Latihan ini melatih siklus kerja administrator terhadap satu service yang tidak kritis: memeriksa keadaan awal, menghentikan dan menyalakannya, mengubah status boot, membaca log, lalu memulihkan semula. Anda memerlukan VM RHEL 9 dengan akses `sudo` dan contoh di bawah memakai `chronyd`.

## Tujuan dan persiapan

Tujuan latihan adalah menguasai `start`, `stop`, `enable`, `disable`, dan membaca bukti di journal. Jangan berlatih pada `sshd`, `NetworkManager`, atau `firewalld` dari sesi SSH jarak jauh. Jika `chronyd` tidak tersedia, ganti dengan layanan lain yang tidak kritis, misalnya `rsyslog`, dan sesuaikan namanya di setiap perintah.

Catat keadaan awal yang harus dipulihkan nanti:

```bash
systemctl is-active chronyd
systemctl is-enabled chronyd
systemctl show chronyd -p ActiveState -p UnitFileState -p MainPID
```

Contoh output (nilai dapat berbeda):

```text
active
enabled
ActiveState=active
UnitFileState=enabled
MainPID=1082
```

> [!TIP]
> Catat hasil kedua perintah `is-active` dan `is-enabled` sebelum mengubah apa pun. Keadaan itulah yang harus dikembalikan di akhir latihan.

## Langkah 1: Uji stop dan start

```bash
sudo systemctl stop chronyd
systemctl is-active chronyd
sudo systemctl start chronyd
systemctl is-active chronyd
```

Hasil yang diharapkan adalah `inactive` setelah stop dan `active` setelah start.

## Langkah 2: Ubah status boot

`disable --now` menghentikan layanan sekaligus mencegahnya menyala saat boot. `enable --now` melakukan kebalikannya.

```bash
sudo systemctl disable --now chronyd
systemctl is-active chronyd
systemctl is-enabled chronyd
sudo systemctl enable --now chronyd
systemctl is-active chronyd
systemctl is-enabled chronyd
```

Hasil yang diharapkan adalah `inactive` dan `disabled`, lalu kembali `active` dan `enabled`.

## Langkah 3: Baca log perubahan

```bash
sudo journalctl -u chronyd -n 20 --no-pager
sudo journalctl -u chronyd -b --since "10 min ago" --no-pager
```

Temukan baris yang mencatat stop dan start yang baru Anda lakukan.

## Langkah 4: Periksa unit gagal dan pulihkan

```bash
systemctl --failed
systemctl show chronyd -p ActiveState -p SubState -p UnitFileState -p MainPID
```

Bandingkan status akhir dengan catatan awal. Jika awalnya `active` dan `enabled`, biarkan seperti itu. Jika awalnya `disabled`, jalankan `sudo systemctl disable --now chronyd` hanya bila servis tersebut memang tidak dipakai untuk sinkronisasi waktu di lab Anda.

## Kriteria verifikasi

- Perpindahan status stop/start dan disable/enable sesuai hasil yang diharapkan.
- Log journal memuat aktivitas start dan stop terbaru.
- Status akhir `is-active` dan `is-enabled` sama dengan catatan awal.
- `systemctl --failed` tidak menambah unit gagal baru.

## Pembersihan dan pemulihan

Kembalikan layanan ke keadaan awal sesuai catatan di bagian persiapan. Bila ada unit gagal baru yang muncul karena latihan, periksa dengan `systemctl status <unit> --no-pager -l` dan `sudo journalctl -u <unit> -n 50 --no-pager`. Latihan ini tidak mengubah file unit atau drop-in.

> [!WARNING]
> Jangan menghentikan atau menonaktifkan `sshd`, `NetworkManager`, atau `firewalld` dari sesi SSH jarak jauh. Lakukan latihan dari konsol lab dan pulihkan status awal setelah selesai.

Pelajaran terkait: [Mengontrol Service Sistem](/system-administration/070-mengontrol-service-sistem), [Lab: Mengontrol Service dan Daemon](/system-administration/072-lab-mengontrol-service-dan-daemon), dan [Mengidentifikasi Proses yang Berjalan Otomatis](/system-administration/068-mengidentifikasi-proses-yang-berjalan-otomatis).
