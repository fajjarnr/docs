# Lab: Mengelola File dari Command Line

Anda ditugaskan menyiapkan struktur direktori untuk aplikasi internal di server lab. Rekan tim akan menaruh konfigurasi, log, dan data di tempat yang benar, memakai symbolic link untuk konfigurasi aktif dan hard link untuk arsip data. Setelah selesai, struktur harus dapat ditelusuri dan file salah tempat sudah dibersihkan.

## Tujuan

- Membangun pohon direktori proyek dengan `mkdir -p` dan brace expansion dalam satu perintah.
- Menyalin, memindahkan, mengganti nama, dan menghapus file dengan aman, termasuk memakai `cd -` untuk berpindah bolak-balik.
- Menautkan file konfigurasi aktif dengan symbolic link dan data dengan hard link.
- Menemukan serta membersihkan file yang salah tempat memakai wildcard dan metadata.
- Membuat nama file unik dengan substitusi perintah `date`.

## Persiapan

- Lab VM RHEL 9 dengan user biasa dan akses sudo.
- Buat snapshot VM bernama `sebelum-lab-files` sebelum mulai.
- Ruang kerja di `~/lab-files`. Tidak ada layanan produksi yang terdampak.
- Manfaatkan tab completion saat mengetik path panjang agar nama file tidak salah ketik.

## Langkah 1: Membangun struktur proyek

Satu perintah `mkdir` sudah cukup untuk membuat seluruh cabang karena brace expansion menghasilkan banyak nama:

```bash
mkdir -p ~/lab-files/aplikasi/{bin,etc,logs,data}
mkdir -p ~/lab-files/rilis/{v1,v2} ~/lab-files/arsip
cd ~/lab-files
echo "mode=produksi" > rilis/v1/app.conf
echo "mode=uji" > rilis/v2/app.conf
echo "2026-12-21 INFO mulai" > aplikasi/logs/app.log
printf 'id,nama\n1,contoh\n' > aplikasi/data/data.csv
ls -R
```

Perhatikan bahwa `~/lab-files/aplikasi/bin` dan direktori lain dibuat sekaligus. Brace expansion juga bisa memakai rentang, misalnya `mkdir -p rilis/season{1..2}`, dan tidak memerlukan `-p` bila direktori induknya sudah ada.

## Langkah 2: Membuat symbolic link konfigurasi aktif

Arahkan `aplikasi/etc/app.conf` ke konfigurasi rilis pertama, lalu ganti ke rilis kedua tanpa menyalin isi file:

```bash
ln -s ../../rilis/v1/app.conf aplikasi/etc/app.conf
ls -l aplikasi/etc/app.conf
cat aplikasi/etc/app.conf
ln -sfn ../../rilis/v2/app.conf aplikasi/etc/app.conf
ls -l aplikasi/etc/app.conf
cat aplikasi/etc/app.conf
```

Setelah perintah kedua, `cat` harus menampilkan `mode=uji` dan `ls -l` menunjukkan target `../../rilis/v2/app.conf`.

Berpindah langsung ke direktori konfigurasi dan kembali lagi dengan argumen `-` pada `cd`. Argumen ini merujuk ke direktori kerja sebelumnya dan paling handy bila perpindahan terakhir dilakukan dengan satu perintah `cd`:

```bash
cd ~/lab-files/aplikasi/etc
pwd
cd -
pwd
```

## Langkah 3: Membuat hard link arsip data

```bash
ln aplikasi/data/data.csv arsip/data.csv
ls -li aplikasi/data/data.csv arsip/data.csv
stat -c '%i %h %n' aplikasi/data/data.csv arsip/data.csv
```

Kedua path harus menunjuk nomor inode yang sama dengan link count 2. Uji dengan menambah baris lewat salah satu nama:

```bash
echo "2,arsip" >> arsip/data.csv
cat aplikasi/data/data.csv
```

Baris baru harus terlihat di kedua path. Hard link seperti ini melindungi arsip dari penghapusan tidak sengaja pada nama asli, dan isinya ikut bertambah saat file asli diubah.

## Langkah 4: Menyalin dan memindahkan dengan pola

Buat beberapa berkas tambahan, lalu pindahkan memakai pola dan path relatif:

```bash
touch tv_season{1..2}_episode{1..4}.ogg
mkdir -p aplikasi/media/season{1..2}
mv tv_season1* aplikasi/media/season1
mv tv_season2* aplikasi/media/season2
cp aplikasi/media/season1/*episode1.ogg arsip/
```

Perintah `mv` di atas memakai wildcard. Pola kurung siku memilih beberapa nama sekaligus tanpa wildcard, misalnya `cp aplikasi/media/season1/*episode[12].ogg arsip/` yang hanya menyalin episode 1 dan 2. Sementara itu, `cp` dengan `date` menghasilkan nama unik:

```bash
cp arsip/tv_season1_episode1.ogg \
  arsip/episode1_$(date +%F).ogg
cp arsip/tv_season1_episode1.ogg \
  arsip/episode1_$(date +%s).ogg
```

`date +%F` menghasilkan tanggal lengkap `YYYY-MM-DD`, sedangkan `date +%s` menghasilkan jumlah detik sejak epoch 1970-01-01 00:00 UTC. Keduanya dipakai lewat substitusi perintah `$(...)` agar nama salinan tidak bentrok dengan file yang sudah ada.

## Langkah 5: Menemukan file salah tempat

Buat beberapa file yang sengaja salah tempat, termasuk file lama:

```bash
touch aplikasi/logs/salah-{1,2}.conf
touch aplikasi/data/salah.log
touch -d '2025-01-01 08:00' aplikasi/bin/lama-{1,2}.sh
ls -l aplikasi/bin aplikasi/logs aplikasi/data
```

Temukan ketiganya memakai wildcard dan metadata, lalu catat path dan alasannya. File `.conf` tidak semestinya berada di `logs`, file `.log` tidak semestinya berada di `data`, dan file di `bin` yang timestamp-nya lebih tua dari 30 hari perlu ditinjau.

```bash
ls aplikasi/logs/*.conf
ls aplikasi/data/*.log
ls -l aplikasi/bin/*.sh
stat -c '%y %n' aplikasi/bin/lama-*.sh
```

Tulis catatan berisi daftar file salah tempat, alasan, dan perintah yang direncanakan:

```bash
{
  echo "Daftar file salah tempat:"
  echo "1. aplikasi/logs/salah-*.conf: konfigurasi berada di direktori log"
  echo "2. aplikasi/data/salah.log: log berada di direktori data"
  echo "3. aplikasi/bin/lama-*.sh: timestamp lebih dari 30 hari, perlu tinjauan"
  echo "Rencana: hapus file salah tempat setelah diverifikasi, pertahankan hard link arsip."
} > catatan-pembersihan.txt
cat catatan-pembersihan.txt
```

## Langkah 6: Membuang direktori dan membersihkan file

Setelah catatan dibuat, hapus file salah tempat yang sudah diverifikasi. Uji ekspansi lebih dulu dengan `echo`:

```bash
echo rm aplikasi/logs/salah-*.conf
rm aplikasi/logs/salah-*.conf
rm aplikasi/data/salah.log
rm aplikasi/bin/lama-*.sh
```

Buat satu direktori kosong untuk mengamati beda `rm` dan `rmdir`. Perintah `rm` tanpa `-r` menolak direktori dengan pesan `Is a directory`, dan sebuah direktori tidak bisa dihapus ketika ia sedang menjadi direktori kerja Anda:

```bash
mkdir -p ~/lab-files/kosong
cd ~/lab-files/kosong
pwd
cd ~/lab-files
rm kosong
rmdir kosong
```

Setelah itu hapus direktori yang berisi dengan opsi rekursif:

```bash
rm -r ~/lab-files/aplikasi/media/season1
```

## Kriteria verifikasi

- `ls -l aplikasi/etc/app.conf` menampilkan symlink ke `../../rilis/v2/app.conf`.
- `stat -c '%i %h %n' aplikasi/data/data.csv arsip/data.csv` menunjukkan inode sama dan link count 2.
- `ls aplikasi/logs aplikasi/data aplikasi/bin` tidak lagi memuat file salah tempat.
- `catatan-pembersihan.txt` memuat tiga temuan beserta alasan dan rencana.
- `cat aplikasi/etc/app.conf` menampilkan `mode=uji` dan `cat aplikasi/data/data.csv` menampilkan dua baris data.
- Direktori `arsip` berisi salinan dengan tanggal dan dengan angka epoch.

## Pembersihan dan pemulihan

Latihan ini hanya mengubah isi direktori home. Setelah dinilai, hapus direktori kerja:

```bash
cd ~
ls -la ~/lab-files
rm -r ~/lab-files
```

> [!CAUTION]
> `rm -r ~/lab-files` menghapus seluruh struktur tanpa tempat sampah. Pastikan path dengan `pwd` dan `ls` sebelum menjalankannya. Jika perlu mengembalikan mesin ke kondisi awal, pulihkan snapshot `sebelum-lab-files`.

Pelajaran terkait: [Mengelola File dengan Alat Command Line](/system-administration/018-mengelola-file-dengan-alat-command-line), [Membuat Link Antar File](/system-administration/020-membuat-link-antar-file), dan [Mencocokkan Nama File dengan Ekspansi Shell](/system-administration/022-mencocokkan-nama-file-dengan-ekspansi-shell).
