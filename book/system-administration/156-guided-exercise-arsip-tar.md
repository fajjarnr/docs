# Guided Exercise: Arsip tar

Latihan ini memandu Anda mengarsipkan pohon direktori `/etc`, memeriksa daftar isinya, mengekstraknya ke lokasi lain, lalu mengerjakan arsip buatan sendiri dengan pengecualian dan checksum. Sebagian langkah memakai hak root, sisanya cukup sebagai user biasa. Konsepnya ada di [Mengelola Arsip tar Terkompresi](/system-administration/155-mengelola-arsip-tar-terkompresi).

## Tujuan dan persiapan

Setelah latihan ini Anda dapat membuat arsip gzip, membaca isinya tanpa mengekstrak, memulihkan arsip ke direktori kosong, dan membuktikan bahwa hasil ekstraksi sesuai sumber. Siapkan struktur contoh di home:

```bash
mkdir -p ~/latihan-tar/src/cache ~/latihan-tar/backup ~/latihan-tar/restore
cd ~/latihan-tar/src
printf 'port=8080\nmode=lab\n' > app.conf
printf 'id,nama\n1,ani\n2,budi\n' > data.txt
echo "log sementara" > app.log
truncate -s 5M cache/besar.bin
ls -la ~/latihan-tar/src
```

## Langkah 1: Arsipkan /etc dengan gzip

Dari sesi root, buat arsip `/etc` di `/tmp`:

```bash
sudo tar -czf /tmp/etc.tar.gz /etc
tar: Removing leading `/' from member names
```

Peringatan itu wajar: `tar` membuang garis miring awal supaya file di dalam arsip memakai path relatif dan extraction tidak menimpa `/etc` asli.

## Langkah 2: Periksa daftar isi

```bash
sudo tar -tzf /tmp/etc.tar.gz | head -n 10
```

Nama yang muncul diawali `etc/`, misalnya `etc/fstab`, `etc/crypttab`, atau `etc/resolv.conf`. Opsi kompresi tidak wajib saat hanya melihat daftar karena `tar` membaca jenis kompresi dari header arsip.

## Langkah 3: Ekstrak ke direktori terpisah

```bash
sudo mkdir /backuptest
cd /backuptest
sudo tar -xzf /tmp/etc.tar.gz
sudo ls -l | head -n 10
sudo ls -l etc | head -n 10
```

Hasil ekstraksi berupa direktori `etc` di dalam `/backuptest`, berisi salinan berkas konfigurasi. Ekstrak ke direktori yang masih kosong agar tidak ada file yang tertimpa.

## Langkah 4: Buat arsip dengan pengecualian

Kembali ke direktori home dan buat arsip dari direktori `src`, tanpa log dan cache:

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

## Langkah 5: Buat dan verifikasi checksum

```bash
cd ~/latihan-tar/backup
sha256sum src-$(date +%F).tar.gz > src-$(date +%F).tar.gz.sha256
sha256sum -c src-$(date +%F).tar.gz.sha256
```

Hasil yang diharapkan adalah `src-<tanggal>.tar.gz: OK`. Jika checksum gagal, arsip mungkin terpotong atau berubah setelah dibuat; buat ulang arsip dan ulangi.

## Langkah 6: Ekstrak dan bandingkan

Ekstrak ke direktori `restore` yang masih kosong, lalu bandingkan dengan sumber:

```bash
tar -xzf ~/latihan-tar/backup/src-$(date +%F).tar.gz -C ~/latihan-tar/restore
ls -la ~/latihan-tar/restore
diff -r --exclude='*.log' --exclude='cache' ~/latihan-tar/src ~/latihan-tar/restore
tar -tvzf ~/latihan-tar/backup/src-$(date +%F).tar.gz
```

`diff` tidak boleh mengeluarkan output. Direktori `restore` hanya berisi `app.conf` dan `data.txt`. Keluaran `tar -tvzf` menampilkan izin, pemilik, dan ukuran yang sesuai dengan sumber.

## Kriteria verifikasi

Latihan berhasil jika:

- `/tmp/etc.tar.gz` berisi entri yang diawali `etc/`.
- `/backuptest/etc` berisi salinan berkas dari `/etc`.
- `tar -tzf` menampilkan `./app.conf` dan `./data.txt`, tanpa `./app.log` atau `./cache/besar.bin`.
- `sha256sum -c` melaporkan `OK`.
- `diff -r` antara sumber dan hasil ekstraksi tidak menghasilkan output.
- `tar -tvzf` menampilkan metadata file yang sesuai dengan sumber.

## Pembersihan dan pemulihan

Hapus arsip dan direktori hasil latihan:

```bash
sudo rm -rf /backuptest /tmp/etc.tar.gz
cd ~
rm -rf ~/latihan-tar
```

> [!CAUTION]
> `rm -rf` menghapus direktori beserta seluruh isinya secara permanen. Periksa bahwa path yang Anda tulis benar sebelum menekan Enter, terutama untuk perintah yang dijalankan dengan sudo.

Tidak ada konfigurasi sistem yang diubah. Jika ingin mengulang latihan, buat kembali struktur di langkah persiapan.

Pelajaran terkait: [Mengelola Arsip tar Terkompresi](/system-administration/155-mengelola-arsip-tar-terkompresi), [Guided Exercise: Transfer File Aman](/system-administration/158-guided-exercise-transfer-file-aman), dan [Lab: Arsip dan Transfer File](/system-administration/161-lab-arsip-dan-transfer-file).
