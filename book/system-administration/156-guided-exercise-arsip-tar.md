# Guided Exercise: Arsip tar

Latihan ini memandu Anda membuat arsip terkompresi dari data contoh, mengecualikan file yang tidak perlu, memeriksa checksum, lalu mengekstrak arsip ke direktori terpisah. Semua pekerjaan dilakukan di direktori home sebagai user biasa, sehingga tidak diperlukan akses sudo. Pelajari konsepnya di [Mengelola Arsip tar Terkompresi](/system-administration/155-mengelola-arsip-tar-terkompresi).

## Tujuan dan persiapan

Setelah latihan ini Anda dapat membuat arsip gzip dengan `--exclude`, memverifikasi integritasnya, dan membuktikan hasil ekstraksi sesuai sumber. Siapkan struktur contoh:

```bash
mkdir -p ~/latihan-tar/src/cache ~/latihan-tar/backup ~/latihan-tar/restore
cd ~/latihan-tar/src
printf 'port=8080\nmode=lab\n' > app.conf
printf 'id,nama\n1,ani\n2,budi\n' > data.txt
echo "log sementara" > app.log
truncate -s 5M cache/besar.bin
ls -la ~/latihan-tar/src
```

## Langkah 1: Buat arsip dengan pengecualian

Buat arsip relatif dari dalam direktori sumber, kecualikan file log dan direktori cache:

```bash
cd ~/latihan-tar
tar -czvf ~/latihan-tar/backup/src-$(date +%F).tar.gz \
  -C ~/latihan-tar/src --exclude='*.log' --exclude='cache' .
tar -tzf ~/latihan-tar/backup/src-$(date +%F).tar.gz
```

Contoh output (nilai dapat berbeda):

```text
$ tar -tzf ~/latihan-tar/backup/src-$(date +%F).tar.gz
./
./app.conf
./data.txt
```

Pastikan `app.log` dan `cache/besar.bin` tidak muncul. Jika keduanya masih ada, periksa kembali pola `--exclude` dan posisi opsi sebelum target `.`.

## Langkah 2: Buat dan verifikasi checksum

```bash
cd ~/latihan-tar/backup
sha256sum src-$(date +%F).tar.gz > src-$(date +%F).tar.gz.sha256
sha256sum -c src-$(date +%F).tar.gz.sha256
```

Hasil yang diharapkan adalah `src-<tanggal>.tar.gz: OK`. Jika checksum gagal, arsip mungkin terpotong atau berubah setelah dibuat; buat ulang arsip dan ulangi.

## Langkah 3: Ekstrak dan bandingkan

Ekstrak ke direktori `restore` yang masih kosong, lalu bandingkan dengan sumber:

```bash
tar -xzf ~/latihan-tar/backup/src-$(date +%F).tar.gz -C ~/latihan-tar/restore
ls -la ~/latihan-tar/restore
diff -r --exclude='*.log' --exclude='cache' ~/latihan-tar/src ~/latihan-tar/restore
```

`diff` tidak boleh mengeluarkan output. Direktori `restore` hanya berisi `app.conf` dan `data.txt`, tanpa `app.log` atau `cache`.

## Langkah 4: Periksa metadata arsip

Lihat izin, kepemilikan, dan ukuran file di dalam arsip:

```bash
tar -tvzf ~/latihan-tar/backup/src-$(date +%F).tar.gz
```

Bandingkan izin dan pemilik dengan file di `~/latihan-tar/src`. Tar menyimpan metadata tersebut bersama isi file.

## Kriteria verifikasi

Latihan berhasil jika:

- `tar -tzf` menampilkan `./app.conf` dan `./data.txt`, tanpa `./app.log` atau `./cache/besar.bin`.
- `sha256sum -c` melaporkan `OK`.
- `diff -r` antara sumber dan hasil ekstraksi tidak menghasilkan output.
- `tar -tvzf` menampilkan metadata file yang sesuai dengan sumber.

## Pembersihan dan pemulihan

Hapus seluruh direktori latihan:

```bash
rm -rf ~/latihan-tar
```

> [!CAUTION]
> `rm -rf ~/latihan-tar` menghapus direktori latihan beserta seluruh isinya secara permanen. Periksa bahwa path yang Anda tulis benar sebelum menekan Enter.

Tidak ada file sistem atau konfigurasi yang diubah. Jika ingin mengulang latihan, buat kembali struktur di langkah persiapan.

Pelajaran terkait: [Mengelola Arsip tar Terkompresi](/system-administration/155-mengelola-arsip-tar-terkompresi), [Guided Exercise: Transfer File Aman](/system-administration/158-guided-exercise-transfer-file-aman), dan [Lab: Arsip dan Transfer File](/system-administration/161-lab-arsip-dan-transfer-file).
