# Guided Exercise: Sinkronisasi File

Latihan ini memandu Anda menyinkronkan pohon `/var/log` ke direktori di host lain, menambah entri log, lalu membuktikan bahwa sinkronisasi kedua hanya mengirim berkas yang berubah. Anda juga akan berlatih membaca dry-run dan memakai `--delete`. Prasyarat: akun `admin` di kedua host dan autentikasi kunci SSH ke `serverb.lab.example.com`. Konsepnya ada di [Menyinkronkan File Antar Sistem Secara Aman](/system-administration/159-menyinkronkan-file-antar-sistem-secara-aman).

## Tujuan dan persiapan

Setelah latihan ini Anda dapat membedakan sinkronisasi awal dari sinkronisasi inkremental, membaca output `rsync -avn`, dan memverifikasi hasil di host tujuan. Siapkan dua terminal: satu untuk mesin sumber dan satu untuk host tujuan.

```bash
ssh admin@serverb.lab.example.com 'mkdir -p ~/latihan-rsync ~/serverlogs'
mkdir -p ~/latihan-rsync/src/assets ~/latihan-rsync/src/cache ~/latihan-rsync/dest
printf '<h1>Halo</h1>\n' > ~/latihan-rsync/src/index.html
printf 'body { color: #1d1d1d; }\n' > ~/latihan-rsync/src/assets/style.css
echo "cache" > ~/latihan-rsync/src/cache/tmp.dat
echo "file lama" > ~/latihan-rsync/dest/lama.txt
```

## Langkah 1: Sinkronisasi awal /var/log

Pada mesin sumber, jalankan `rsync` dengan hak root karena tidak semua berkas `/var/log` dapat dibaca user biasa. Tanpa garis miring di akhir sumber, direktori `log` akan dibuat di dalam direktori tujuan:

```bash
sudo rsync -av /var/log admin@serverb.lab.example.com:/home/admin/serverlogs
```

Contoh output (nilai dapat berbeda):

```text
sending incremental file list
log/
log/README -> ../../usr/share/doc/systemd/README.logs
log/boot.log
...output omitted...
sent 1,390,819 bytes  received 508 bytes  309,183.78 bytes/sec
total size is 1,388,520  speedup is 1.00
```

## Langkah 2: Tambah entri lalu sinkronkan lagi

Tambahkan penanda waktu di `/var/log/messages`, lalu ulangi perintah yang sama:

```bash
sudo logger "Log files synchronized"
sudo rsync -av /var/log admin@serverb.lab.example.com:/home/admin/serverlogs
```

Pada sinkronisasi kedua, daftar transfer hanya memuat `log/messages` dan jumlah byte yang dikirim jauh lebih kecil. Di host tujuan, periksa baris terakhir:

```bash
ssh admin@serverb.lab.example.com 'tail -n 5 ~/serverlogs/log/messages'
```

Baris dengan teks `Log files synchronized` harus muncul di sana.

## Langkah 3: Mode uji tanpa --delete

Kembali ke direktori latihan lokal. Mode `-n` hanya menampilkan rencana transfer:

```bash
rsync -avn ~/latihan-rsync/src/ ~/latihan-rsync/dest/
ls -la ~/latihan-rsync/dest
```

Contoh output (nilai dapat berbeda):

```text
sending incremental file list
./
assets/
assets/style.css
cache/
cache/tmp.dat
index.html
```

Direktori `dest` masih hanya berisi `lama.txt`, karena `-n` tidak menyalin apa pun. File itu tidak muncul dalam daftar karena tidak ada di sumber.

## Langkah 4: Salin biasa lalu jadikan cermin

```bash
rsync -av ~/latihan-rsync/src/ ~/latihan-rsync/dest/
ls -la ~/latihan-rsync/dest
rsync -avn --delete ~/latihan-rsync/src/ ~/latihan-rsync/dest/
rsync -av --delete ~/latihan-rsync/src/ ~/latihan-rsync/dest/
diff -r ~/latihan-rsync/src ~/latihan-rsync/dest && echo "tujuan identik dengan sumber"
```

Setelah penyalinan biasa, `lama.txt` masih dipertahankan. Mode uji dengan `--delete` menampilkan `deleting lama.txt`; setelah perintah nyata dijalankan, file itu hilang dan `diff` tidak mengeluarkan output.

## Langkah 5: Sinkronkan ke host remote

```bash
rsync -avz --delete ~/latihan-rsync/src/ admin@serverb.lab.example.com:/home/admin/latihan-rsync/
ssh admin@serverb.lab.example.com 'ls -la ~/latihan-rsync'
sha256sum ~/latihan-rsync/src/index.html
ssh admin@serverb.lab.example.com 'sha256sum ~/latihan-rsync/index.html'
```

Nilai checksum `index.html` di kedua host harus sama.

## Kriteria verifikasi

Latihan berhasil jika:

- Sinkronisasi awal menghasilkan direktori `~/serverlogs/log` di host tujuan.
- Sinkronisasi kedua hanya mengirim `log/messages`, dan `tail` di host tujuan menampilkan `Log files synchronized`.
- `rsync -avn` menampilkan file yang akan dikirim tanpa mengubah isi `dest`.
- `rsync -avn --delete` menampilkan `deleting lama.txt`, dan setelah versi nyata file itu hilang.
- `diff -r` antara sumber dan `dest` tidak menghasilkan output.
- `index.html` di `~/latihan-rsync` pada host tujuan memiliki checksum yang sama dengan sumber.

## Pembersihan dan pemulihan

Hapus artefak latihan di kedua host:

```bash
rm -rf ~/latihan-rsync
ssh admin@serverb.lab.example.com 'rm -rf ~/latihan-rsync ~/serverlogs'
```

> [!CAUTION]
> Perintah `rm -rf` di atas hanya boleh dijalankan untuk direktori latihan. Periksa path sebelum menjalankannya dan jangan memakai variabel yang tidak terdefinisi.

Tidak ada konfigurasi layanan yang diubah. Jika direktori remote sudah ada sebelum latihan, jangan dihapus; gunakan direktori lain atau pulihkan snapshot VM.

Pelajaran terkait: [Menyinkronkan File Antar Sistem Secara Aman](/system-administration/159-menyinkronkan-file-antar-sistem-secara-aman), [Guided Exercise: Transfer File Aman](/system-administration/158-guided-exercise-transfer-file-aman), dan [Lab: Arsip dan Transfer File](/system-administration/161-lab-arsip-dan-transfer-file).
