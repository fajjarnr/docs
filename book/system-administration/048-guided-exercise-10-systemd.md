# Guided Exercise 10: Mengelola Service systemd

Latihan ini melatih siklus kerja harian administrator terhadap sebuah service: membaca definisinya, mengubah status aktif dan status boot, lalu memeriksa bukti di journal. Semua langkah dilakukan di lab VM dan memakai layanan yang tidak kritis.

## Tujuan

- Membaca unit, properti, dan dependensi sebuah service.
- Menghentikan, menyalakan, menonaktifkan, dan mengaktifkan service beserta status boot-nya.
- Membaca log service dari journal.
- Mengembalikan service ke keadaan semula dan memastikan tidak ada unit gagal baru.

## Persiapan

Siapkan lab VM RHEL 9 dengan akses `sudo`. Gunakan konsol atau sesi SSH yang tidak bergantung pada service uji. Contoh di bawah memakai `chronyd`. Jika `chronyd` tidak terpasang, pilih service lain yang tidak kritis, misalnya `rsyslog`, dan ganti namanya di setiap perintah. Jangan berlatih stop atau disable pada `sshd`, `NetworkManager`, atau `firewalld` dari sesi jarak jauh.

Periksa service tersedia dan catat keadaan awalnya:

```bash
systemctl list-unit-files --type=service | grep -E 'chronyd|rsyslog'
systemctl is-active chronyd; systemctl is-enabled chronyd
```

Contoh output (nilai dapat berbeda):

```text
$ systemctl is-active chronyd
active
$ systemctl is-enabled chronyd
enabled
$ systemctl show chronyd -p ActiveState -p SubState -p UnitFileState -p MainPID
ActiveState=active
SubState=running
UnitFileState=enabled
MainPID=1082
```

> [!TIP]
> Catat hasil `is-active` dan `is-enabled` sebelum mengubah apa pun agar Anda bisa memulihkan keadaan awal dengan tepat.

> [!WARNING]
> Jangan menghentikan `sshd`, `NetworkManager`, atau `firewalld` dari sesi SSH jarak jauh. Gunakan konsol lab dan pulihkan status awal setelah latihan.

Catat hasil kedua perintah terakhir. Keadaan itulah yang harus dipulihkan di akhir latihan. Konsep unit dan status layanan dibahas di [Konsep systemd dan Service](/system-administration/045-systemd-dan-service).

## Langkah

1. Inspeksi definisi unit dan dependensinya:

```bash
systemctl status chronyd --no-pager
systemctl cat chronyd
systemctl show chronyd -p FragmentPath -p MainPID -p User -p After
systemctl list-dependencies chronyd
```

Perhatikan path file unit, user yang dipakai, dan unit yang harus aktif sebelumnya.

2. Uji stop dan start sambil mengamati perubahan status:

```bash
sudo systemctl stop chronyd
systemctl is-active chronyd
sudo systemctl start chronyd
systemctl is-active chronyd
```

Hasil yang diharapkan adalah `inactive` setelah stop dan `active` setelah start.

3. Ubah status boot. `disable --now` menghentikan service sekaligus mencegahnya menyala saat boot:

```bash
sudo systemctl disable --now chronyd
systemctl is-active chronyd; systemctl is-enabled chronyd
sudo systemctl enable --now chronyd
systemctl is-active chronyd; systemctl is-enabled chronyd
```

Hasil yang diharapkan adalah `inactive` dan `disabled`, lalu kembali `active` dan `enabled`.

4. Baca log service:

```bash
journalctl -u chronyd -n 20 --no-pager
journalctl -u chronyd -b --since "10 min ago" --no-pager
```

Temukan baris yang mencatat start dan stop yang baru saja Anda lakukan.

5. Periksa daftar unit gagal dan properti ringkas:

```bash
systemctl --failed
systemctl show chronyd -p ActiveState -p SubState -p UnitFileState -p MainPID
```

6. Pulihkan keadaan awal sesuai catatan di bagian Persiapan. Misalnya, bila awalnya `active` dan `enabled`, biarkan dalam keadaan itu. Bila awalnya hanya `active` tetapi `disabled`, sesuaikan perintah enable atau disable agar status akhirnya sama.

## Verifikasi

- Anda dapat menyebutkan path file unit dan minimal satu dependensi `chronyd`.
- Perpindahan status stop/start dan disable/enable sesuai hasil yang diharapkan.
- Log journal memuat aktivitas start dan stop.
- Status akhir `is-active` dan `is-enabled` sama dengan catatan awal.
- `systemctl --failed` tidak menambah unit gagal baru.

## Troubleshooting

Jika `systemctl status` menampilkan `inactive (dead)` saat Anda yakin service berjalan, periksa apakah Anda menguji unit yang benar dengan `systemctl list-units --type=service --all | grep chrony`. Bila perintah `journalctl` mengeluh soal izin, jalankan dengan `sudo` atau pastikan user berada di grup `systemd-journal`. Jika `disable --now` ditolak, pastikan perintah memakai `sudo`; pesan polkit biasanya menyebut otorisasi yang kurang. Jangan menutup sesi SSH lama sampai Anda yakin service yang dipakai untuk koneksi tidak tersentuh. Untuk diagnosis unit yang gagal, lihat [Dependensi dan Troubleshooting Service](/system-administration/047-dependensi-dan-troubleshooting-service).

Pelajaran terkait: [Konsep systemd dan Service](/system-administration/045-systemd-dan-service) dan [Lab 10: Membuat Service Kustom](/system-administration/049-lab-10-service-kustom).
