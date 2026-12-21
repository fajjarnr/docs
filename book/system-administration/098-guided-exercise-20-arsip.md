# Guided Exercise 20: Mengarsipkan dan Menyalin Data

Latihan ini menggabungkan pembuatan arsip tar terkompresi dengan penyalinan rsync yang aman. Anda akan membuat arsip dari sampel data, mengecualikan file yang tidak perlu, memeriksa isi dengan `tar -t`, menghitung checksum, lalu menyalin ke direktori tujuan memakai rsync dalam mode uji sebelum menjalankan versi nyata.

## Tujuan

Setelah latihan ini Anda dapat membuat arsip `tar.gz` dengan `--exclude`, memvalidasi arsip dan checksum, serta menjalankan rsync tanpa risiko menimpa atau menghapus data yang salah.

## Persiapan

Gunakan lab VM. Semua pekerjaan dilakukan di direktori lab yang bisa dihapus. Buat struktur sampel:

```bash
sudo mkdir -p /srv/lab20/src /srv/lab20/backup /srv/lab20/dest
sudo bash -c 'echo "konfigurasi utama" > /srv/lab20/src/app.conf; echo "data" > /srv/lab20/src/data.txt; mkdir -p /srv/lab20/src/cache; dd if=/dev/zero of=/srv/lab20/src/cache/besar.bin bs=1M count=5'
echo "log sementara" | sudo tee /srv/lab20/src/app.log >/dev/null
sudo chown -R "$USER" /srv/lab20
```

Tidak ada data produksi yang disentuh. Kerjakan langkah di bawah ini dan cocokkan hasilnya.

## Langkah 1: buat arsip dengan pengecualian

Buat arsip relatif dari dalam direktori sumber, kecualikan cache dan file log:

```bash
cd /srv/lab20/src
tar -czvf /srv/lab20/backup/src-$(date +%F).tar.gz --exclude='*.log' --exclude='cache' .
```

Perhatikan bahwa `.` dipakai agar path di dalam arsip relatif. Periksa daftar isi dan pastikan `app.log` serta direktori `cache` tidak muncul:

```bash
tar -tzf /srv/lab20/backup/src-$(date +%F).tar.gz
```

Kriteria: arsip berisi `./app.conf` dan `./data.txt`, tanpa `./app.log` atau `./cache/besar.bin`.

## Langkah 2: verifikasi checksum dan ekstraksi uji

> [!CAUTION]
> Hanya ekstrak arsip yang Anda buat sendiri ke direktori kosong. Jangan pernah mengekstrak arsip dari sumber tidak terpercaya sebagai root karena dapat berisi path absolut atau symlink berbahaya.

Hitung checksum lalu ekstrak ke direktori kosong untuk memastikan arsip dapat dipulihkan:

```bash
cd /srv/lab20/backup
sha256sum src-$(date +%F).tar.gz > src-$(date +%F).tar.gz.sha256
sha256sum -c src-$(date +%F).tar.gz.sha256

mkdir -p /srv/lab20/restore
tar -xzf /srv/lab20/backup/src-$(date +%F).tar.gz -C /srv/lab20/restore
diff /srv/lab20/src/app.conf /srv/lab20/restore/app.conf
ls -la /srv/lab20/restore
```

Kriteria: `sha256sum -c` melaporkan `OK`, `diff` tidak mengeluarkan apa pun, dan `app.log` tidak ada di hasil ekstrak.

## Langkah 3: salin dengan rsync mode uji

Buat file tambahan di tujuan agar terlihat perilaku rsync tanpa `--delete`. Salin isi direktori sumber ke tujuan hanya dengan mode uji:

```bash
echo "file lama" > /srv/lab20/dest/lama.txt
rsync -avn /srv/lab20/src/ /srv/lab20/dest/
```

Perhatikan `-n` hanya menampilkan daftar file yang akan dikirim. Lalu jalankan versi nyata dan bandingkan:

```bash
rsync -av /srv/lab20/src/ /srv/lab20/dest/
diff -r /srv/lab20/src /srv/lab20/dest
ls -la /srv/lab20/dest
```

Catat bahwa `lama.txt` masih ada karena `--delete` tidak dipakai. Jika latihan ini memakai `--delete` di lain waktu, biasakan menjalankan `-n` lebih dulu dan menunjukkan isi direktori tujuan.

## Verifikasi akhir

Tunjukkan arsip, file checksum, keluar dari `sha256sum -c`, daftar isi arsip, hasil `diff -r`, dan isi `/srv/lab20/dest`. Pastikan tidak ada file di luar `/srv/lab20` yang berubah.

## Pembersihan dan troubleshooting

> [!CAUTION]
> `sudo rm -rf /srv/lab20` menghapus seluruh direktori lab secara permanen. Periksa path dan pastikan tidak ada data penting di dalamnya sebelum menjalankan.

> [!TIP]
> Biasakan menjalankan `rsync -avn` sebelum versi nyata dan memeriksa output baris `deleting` bila memakai `--delete`. Dasar arsip ada di [Arsip tar dan Kompresi](/system-administration/095-tar-dan-kompresi) dan teknik transfer di [Transfer File Aman](/system-administration/096-transfer-file-aman).

Hapus direktori lab setelah selesai: `sudo rm -rf /srv/lab20`. Jika `tar` complain soal path, periksa bahwa Anda sudah `cd` ke direktori sumber dan memakai `.` sebagai target. Jika checksum gagal, arsip mungkin terpotong atau berubah setelah dibuat; buat ulang arsip dan ulangi. Jika rsync tidak menyalin apa pun, periksa tanda garis miring di akhir path sumber dan apakah direktori tujuan dapat ditulis.

## Contoh output

Daftar isi arsip dan hasil verifikasi checksum:

Contoh output (nilai dapat berbeda):

```text
$ tar -tzf /srv/lab20/backup/src-2026-12-20.tar.gz
./
./app.conf
./data.txt
$ sha256sum -c src-2026-12-20.tar.gz.sha256
src-2026-12-20.tar.gz: OK
```

Pelajaran terkait: [Arsip tar dan Kompresi](/system-administration/095-tar-dan-kompresi), [Transfer File Aman](/system-administration/096-transfer-file-aman), dan [Backup, Verifikasi, dan Uji Restore](/system-administration/097-backup-verifikasi-dan-restore).
