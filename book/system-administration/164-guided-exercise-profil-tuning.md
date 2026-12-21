# Guided Exercise: Profil Tuning

Latihan ini melatih siklus aman pengelolaan profil tuned: memeriksa paket dan layanan, membaca profil aktif beserta induknya, menerapkan profil baru, mengamati perubahan parameter kernel, lalu mengembalikan kondisi semula. Kerjakan di VM lab RHEL 9 dengan akses `sudo`.

## Tujuan dan persiapan

Anda akan memakai `tuned-adm` untuk mengganti profil, `sysctl` untuk melihat nilai kernel, lalu memulihkan profil awal. Periksa paket dan layanan:

```bash
dnf list tuned
systemctl is-enabled tuned
systemctl is-active tuned
```

Keluaran yang diharapkan mencantumkan `tuned.noarch` di Installed Packages, `enabled` untuk `is-enabled`, dan `active` untuk `is-active`. Jika layanan belum menyala, aktifkan dengan `sudo systemctl enable --now tuned`. Catat nama profil pada `tuned-adm active`, misalnya `virtual-guest` atau `balanced`; nama itu dipakai untuk rollback.

## Langkah 1: Lihat daftar profil

```bash
sudo tuned-adm list
```

Daftar mencantumkan nama beserta ringkasan, antara lain `balanced` untuk profil umum, `desktop` untuk penggunaan interaktif, `latency-performance` untuk kinerja deterministik dengan konsumsi daya lebih tinggi, `network-throughput` untuk transfer jaringan besar, dan `virtual-guest` untuk mesin virtual. Baris terakhir menunjukkan profil yang sedang aktif.

## Langkah 2: Periksa profil aktif dan induknya

Anggap profil aktif adalah `virtual-guest`. Baca berkas konfigurasinya:

```bash
cat /usr/lib/tuned/virtual-guest/tuned.conf
sysctl vm.dirty_ratio
sysctl vm.swappiness
```

Berkas itu memuat `include=throughput-performance`, artinya seluruh pengaturan induk diwariskan. Ia lalu menimpa dua nilai menjadi `vm.dirty_ratio = 30` dan `vm.swappiness = 30`. Perintah `sysctl` harus menunjukkan kedua nilai itu pada sistem yang sedang berjalan.

Lanjut ke profil induk:

```bash
cat /usr/lib/tuned/throughput-performance/tuned.conf | head -n 40
sysctl vm.dirty_background_ratio
```

Di profil induk terlihat `vm.dirty_ratio = 40`, `vm.dirty_background_ratio = 10`, dan `vm.swappiness = 10`. Karena `virtual-guest` tidak menimpa `vm.dirty_background_ratio`, nilai 10 tetap diwariskan dan dapat diverifikasi dengan `sysctl`.

## Langkah 3: Terapkan profil baru

```bash
sudo tuned-adm profile throughput-performance
tuned-adm active
sysctl vm.dirty_ratio
sysctl vm.swappiness
```

Kini profil aktif `throughput-performance`, dengan `vm.dirty_ratio` bernilai 40 dan `vm.swappiness` bernilai 10. Jika perintah mengembalikan error, periksa `systemctl status tuned` dan pastikan ejaan nama profil sesuai daftar `tuned-adm list`.

## Langkah 4: Periksa detail dan layanan

```bash
tuned-adm profile_info
systemctl is-active tuned
tuned-adm recommend
```

`tuned-adm profile_info` menampilkan nama dan ringkasan profil aktif, sedangkan `tuned-adm recommend` memberi saran berdasarkan ciri sistem. Rekomendasi tidak harus sama dengan profil yang dipilih untuk latihan ini.

## Langkah 5: Kembalikan profil awal

Ganti `<profil-awal>` dengan nama yang Anda catat pada persiapan:

```bash
sudo tuned-adm profile <profil-awal>
tuned-adm active
sysctl vm.dirty_ratio
sysctl vm.swappiness
```

Contoh keluaran (nilai dapat berbeda):

```text
Current active profile: virtual-guest
vm.dirty_ratio = 30
vm.swappiness = 30
```

## Kriteria verifikasi

- Paket `tuned` terpasang dan layanan berstatus `enabled` serta `active`.
- `tuned-adm list` menampilkan profil beserta ringkasan dan profil aktif.
- `virtual-guest` mewarisi `throughput-performance` lewat `include`, dengan `vm.dirty_ratio` dan `vm.swappiness` bernilai 30.
- `vm.dirty_background_ratio` tetap 10 karena diwariskan dari profil induk.
- Setelah langkah 3, `tuned-adm active` menampilkan `throughput-performance`, `vm.dirty_ratio` 40, dan `vm.swappiness` 10.
- Setelah langkah 5, `tuned-adm active` kembali ke profil awal.

## Pembersihan dan pemulihan

Pastikan profil sudah kembali ke nilai awal dan tidak tertinggal dalam keadaan `throughput-performance`:

```bash
tuned-adm active
systemctl is-active tuned
```

Latihan ini hanya mengubah state tuned dan tidak membuat file tambahan. Jika pengembalian gagal, periksa `systemctl status tuned`, lalu jalankan ulang `sudo tuned-adm profile <profil-awal>`. Jangan menonaktifkan layanan tuned sebagai jalan pintas.

Pelajaran terkait: [Menyesuaikan Profil Tuning](/system-administration/163-menyesuaikan-profil-tuning), [Mempengaruhi Penjadwalan Proses](/system-administration/165-mempengaruhi-penjadwalan-proses), dan [Guided Exercise: Penjadwalan Proses](/system-administration/166-guided-exercise-penjadwalan-proses).
