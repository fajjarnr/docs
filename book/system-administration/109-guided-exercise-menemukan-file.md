# Guided Exercise: Menemukan File

Latihan ini memakai direktori uji berisi berkas dengan nama, ukuran, umur, dan tipe berbeda. Anda akan menyusun kriteria `find`, menjalankan aksi pada hasilnya, lalu mencoba kriteria pemilik, izin, dan perangkat blok yang dipakai di soal-soal praktik.

## Tujuan dan persiapan

Setelah latihan ini Anda dapat memfilter hasil `find` dengan nama, tipe, ukuran, waktu, pemilik, dan izin, serta menjelaskan kapan `locate` lebih cocok. Pahami materinya di [Menemukan File di Sistem](/system-administration/108-menemukan-file-di-sistem). Siapkan VM RHEL 9 dengan terminal dan akses `sudo`.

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
find /var/tmp/find-lab -type d
```

Hasil pertama memuat `app.log` dan `besar.log`, tetapi tidak `APP.LOG`. Varian `-iname` menambahkan `APP.LOG`. Pencarian `-type l` menampilkan symlink `tautan-hosts`, sedangkan `-type d` menampilkan direktori-direktori uji.

## Langkah 3: Filter ukuran dan waktu

```bash
find /var/tmp/find-lab -type f -size +1M
find /var/tmp/find-lab -type f -size -10k
find /var/tmp/find-lab -type f -mtime -7
find /var/tmp/find-lab -type f -mtime +14
find /var/tmp/find-lab -type f -mmin -120
```

`-size +1M` hanya menemukan `besar.log`. Karena umurnya 30 hari, berkas itu muncul pada `-mtime +14`, tetapi tidak pada `-mtime -7`. Satuan `M` membulatkan ukuran, jadi `-size -10k` berguna untuk melihat berkas kecil seperti `app.log` dan `services.bak`.

## Langkah 4: Pemilik, grup, dan izin

```bash
find /var/tmp/find-lab -user "$USER"
find /var/tmp/find-lab -group "$USER"
find /var/tmp/find-lab -type f -perm -o=r
find /var/tmp/find-lab -type f -perm /o=w
find /var/tmp/find-lab -type f -perm 644 -ls
```

Coba bandingkan hasil `-perm -o=r` dengan `-perm /o=w`. Tanda `-` mensyaratkan semua bit yang disebut terpenuhi, sedangkan tanda `/` cukup salah satu kelompok yang memenuhi. Opsi `-ls` menambahkan kolom izin dan pemilik pada keluaran.

## Langkah 5: Batasi kedalaman dan jalankan aksi

```bash
find /var/tmp/find-lab -maxdepth 2 -type f -name "*.log"
find /var/tmp/find-lab -type f -name "*.log" -exec wc -c {} +
```

`-maxdepth 2` membatasi penelusuran sampai dua tingkat di bawah direktori awal dan harus ditulis sebelum kriteria lain. `-exec ... {} +` menjalankan `wc -c` pada semua hasil dalam satu pemanggilan. Jalankan dulu tanpa `-exec` bila Anda ragu tentang daftar yang akan terkena aksi.

## Langkah 6: Perangkat blok dan locate

```bash
find /dev -type b | head
command -v locate && { sudo updatedb; locate -n 5 -i sshd_config; } || echo "locate belum terpasang"
```

Pencarian `-type b` di `/dev` menampilkan perangkat blok; nama yang muncul berbeda-beda antar sistem. Jika `locate` tersedia, hasilnya berasal dari database dan bisa tertinggal dari kondisi filesystem. Opsi `-n 5` membatasi lima baris pertama dan `-i` mengabaikan huruf besar kecil. Jika belum terpasang, lewati atau pasang paket `plocate` lalu ulangi.

## Kriteria verifikasi

- `find /var/tmp/find-lab -type f -name "*.log"` menampilkan dua berkas.
- Varian `-iname` menampilkan tiga berkas.
- `-type l` menampilkan symlink menuju `/etc/hosts`.
- Hasil `-size +1M` hanya `besar.log`.
- `-perm -o=r` dan `-perm /o=w` menghasilkan daftar yang berbeda.
- `find /dev -type b` menampilkan berkas perangkat blok.
- `-exec wc -c {} +` menampilkan ukuran berkas log yang cocok.

## Pembersihan dan pemulihan

```bash
rm -r /var/tmp/find-lab
```

Latihan ini tidak mengubah konfigurasi sistem. Jika `plocate` dipasang hanya untuk latihan, paket itu boleh dibiarkan atau dihapus dengan `sudo dnf remove plocate`; database locate tidak berbahaya untuk dibiarkan.

Pelajaran terkait: [Menemukan File di Sistem](/system-administration/108-menemukan-file-di-sistem), [Mengidentifikasi Filesystem dan Perangkat](/system-administration/104-mengidentifikasi-filesystem-dan-perangkat), dan [Lab: Mengakses Filesystem Linux](/system-administration/110-lab-mengakses-filesystem-linux).
