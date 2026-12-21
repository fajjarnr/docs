# Guided Exercise: Menemukan File

Latihan ini menggunakan direktori uji berisi file dengan nama, ukuran, umur, dan tipe berbeda. Anda akan memfilter dengan `find`, menjalankan aksi pada hasil, lalu mencoba `locate` untuk pencarian berbasis database.

## Tujuan dan persiapan

Setelah latihan ini Anda dapat menyusun kriteria `find` yang tepat, membaca hasilnya, dan menjelaskan kapan `locate` lebih cocok. Pahami materinya di [Menemukan File di Sistem](/system-administration/108-menemukan-file-di-sistem). Siapkan VM RHEL 9 dengan terminal dan akses `sudo`.

## Langkah 1: Siapkan direktori uji

```bash
mkdir -p /var/tmp/find-lab/{logs,arsip,gambar}
printf 'error\n' > /var/tmp/find-lab/logs/app.log
printf 'error\n' > /var/tmp/find-lab/logs/APP.LOG
cp /etc/services /var/tmp/find-lab/arsip/services.bak
truncate -s 2M /var/tmp/find-lab/arsip/besar.log
touch -d '30 days ago' /var/tmp/find-lab/arsip/besar.log
ln -s /etc/hosts /var/tmp/find-lab/gambar/tautan-hosts
find /var/tmp/find-lab | sort
```

## Langkah 2: Cari berdasarkan nama dan tipe

```bash
find /var/tmp/find-lab -type f -name "*.log"
find /var/tmp/find-lab -type f -iname "*.log"
find /var/tmp/find-lab -type l
```

Hasil pertama memuat `app.log` dan `besar.log`, tetapi tidak `APP.LOG`. Hasil kedua menambahkan `APP.LOG`. Hasil ketiga menampilkan symlink `tautan-hosts`.

## Langkah 3: Filter ukuran dan waktu

```bash
find /var/tmp/find-lab -type f -size +1M
find /var/tmp/find-lab -type f -mtime -7
find /var/tmp/find-lab -type f -mtime +14
```

`-size +1M` hanya menemukan `besar.log`. Karena umurnya 30 hari, file itu juga muncul pada `-mtime +14`, tetapi tidak pada `-mtime -7`.

## Langkah 4: Batasi kedalaman dan jalankan aksi

```bash
find /var/tmp/find-lab -maxdepth 2 -type f -name "*.log"
find /var/tmp/find-lab -type f -name "*.log" -exec wc -c {} +
```

`-maxdepth 2` membatasi penelusuran sampai dua tingkat di bawah direktori awal. `-exec ... {} +` menjalankan `wc -c` pada semua file yang cocok dan menampilkan ukuran byte masing-masing.

## Langkah 5: Uji locate bila tersedia

```bash
command -v locate && { sudo updatedb; locate sshd_config | head; } || echo "locate belum terpasang"
```

Jika `locate` tersedia, hasilnya berasal dari database dan bisa berbeda dari kondisi filesystem. Jika belum terpasang, lewati langkah ini atau pasang paket `plocate` lalu ulangi.

## Kriteria verifikasi

- `find /var/tmp/find-lab -type f -name "*.log"` menampilkan dua file.
- Varian `-iname` menampilkan tiga file.
- `-type l` menampilkan symlink menuju `/etc/hosts`.
- Hasil `-size +1M` hanya `besar.log`.
- `-exec wc -c {} +` menampilkan ukuran kedua file log.

## Pembersihan dan pemulihan

Hapus direktori uji setelah selesai:

```bash
rm -r /var/tmp/find-lab
```

Latihan ini tidak mengubah konfigurasi sistem. Jika Anda memasang `plocate` hanya untuk latihan, paket itu boleh dibiarkan atau dihapus dengan `sudo dnf remove plocate`; database locate tidak berbahaya untuk dibiarkan.

Pelajaran terkait: [Menemukan File di Sistem](/system-administration/108-menemukan-file-di-sistem), [Mengidentifikasi Filesystem dan Perangkat](/system-administration/104-mengidentifikasi-filesystem-dan-perangkat), dan [Lab: Mengakses Filesystem Linux](/system-administration/110-lab-mengakses-filesystem-linux).
