# Guided Exercise: Profil Tuning

Latihan ini melatih siklus aman pengelolaan profil tuned: mencatat profil awal, menerapkan profil baru, memeriksa hasilnya, lalu mengembalikan kondisi semula. Kerjakan di VM lab RHEL 9 dengan akses `sudo`.

## Tujuan dan persiapan

Anda akan memakai `tuned-adm` untuk mengganti profil, memverifikasi profil aktif, dan memulihkan profil awal. Pastikan layanan tuned berjalan:

```bash
systemctl is-active tuned
tuned-adm active
tuned-adm recommend
```

Jika `systemctl is-active tuned` tidak menghasilkan `active`, aktifkan dengan `sudo systemctl enable --now tuned`. Catat nama profil pada keluaran `tuned-adm active`, misalnya `virtual-guest` atau `balanced`; nama itu dipakai untuk rollback.

## Langkah 1: Lihat profil yang tersedia

Tampilkan daftar profil terpasang dan pilih profil yang akan diuji:

```bash
tuned-adm list | head -n 20
```

Nama seperti `balanced`, `throughput-performance`, `latency-performance`, dan `virtual-guest` dapat muncul. Anda tidak perlu menghafal isi setiap profil.

## Langkah 2: Terapkan profil baru

Terapkan `throughput-performance`, lalu periksa profil aktif:

```bash
sudo tuned-adm profile throughput-performance
tuned-adm active
```

Contoh output (nilai dapat berbeda):

```text
Current active profile: throughput-performance
```

Jika perintah mengembalikan error, periksa `systemctl status tuned` dan pastikan nama profil persis sama dengan yang ada di `tuned-adm list`.

## Langkah 3: Periksa detail dan layanan

Periksa detail profil aktif dan pastikan daemon tetap berjalan:

```bash
tuned-adm profile_info
systemctl is-active tuned
```

`tuned-adm profile_info` menampilkan ringkasan pengaturan profil yang sedang diterapkan. `systemctl is-active tuned` harus menghasilkan `active`. Perhatikan bahwa keluaran detail dapat berbeda antar sistem.

## Langkah 4: Kembalikan profil awal

Ganti `<profil-awal>` dengan nama yang Anda catat pada persiapan:

```bash
sudo tuned-adm profile <profil-awal>
tuned-adm active
```

Contoh output (nilai dapat berbeda):

```text
Current active profile: virtual-guest
```

## Kriteria verifikasi

- Profil awal berhasil dicatat sebelum perubahan.
- Setelah langkah 2, `tuned-adm active` menampilkan `throughput-performance`.
- `systemctl is-active tuned` menampilkan `active`.
- Setelah langkah 4, `tuned-adm active` kembali ke profil awal.
- `tuned-adm profile_info` selesai tanpa error.

## Pembersihan dan pemulihan

Pastikan profil sudah kembali ke nilai awal dan tidak tertinggal dalam keadaan `throughput-performance`:

```bash
tuned-adm active
systemctl is-active tuned
```

Latihan ini hanya mengubah state tuned dan tidak membuat file tambahan. Jika pengembalian gagal, periksa `systemctl status tuned`, lalu jalankan ulang `sudo tuned-adm profile <profil-awal>`. Jangan menonaktifkan layanan tuned sebagai jalan pintas.

Pelajaran terkait: [Menyesuaikan Profil Tuning](/system-administration/163-menyesuaikan-profil-tuning), [Mempengaruhi Penjadwalan Proses](/system-administration/165-mempengaruhi-penjadwalan-proses), dan [Guided Exercise: Penjadwalan Proses](/system-administration/166-guided-exercise-penjadwalan-proses).
