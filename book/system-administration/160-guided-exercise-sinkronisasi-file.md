# Guided Exercise: Sinkronisasi File

Latihan ini memandu Anda menjalankan `rsync` dalam mode uji, menyalin direktori lokal, menghapus file kadaluwarsa dengan `--delete`, lalu menyinkronkan direktori ke `serverb` melalui SSH. Prasyarat: akun `admin` di kedua host dan autentikasi kunci SSH ke `serverb.lab.example.com`. Pelajari konsepnya di [Menyinkronkan File Antar Sistem Secara Aman](/system-administration/159-menyinkronkan-file-antar-sistem-secara-aman).

## Tujuan dan persiapan

Setelah latihan ini Anda dapat membaca output dry-run rsync, membedakan penyalinan biasa dari mirror, dan memverifikasi sinkronisasi remote. Siapkan direktori lokal:

```bash
mkdir -p ~/latihan-rsync/src/assets ~/latihan-rsync/src/cache ~/latihan-rsync/dest
printf '<h1>Halo</h1>\n' > ~/latihan-rsync/src/index.html
printf 'body { color: #1d1d1d; }\n' > ~/latihan-rsync/src/assets/style.css
echo "cache" > ~/latihan-rsync/src/cache/tmp.dat
echo "file lama" > ~/latihan-rsync/dest/lama.txt
```

## Langkah 1: Mode uji tanpa --delete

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

Mode `-n` tidak menyalin apa pun. Direktori `dest` masih hanya berisi `lama.txt`. Perhatikan bahwa `lama.txt` tidak muncul di daftar transfer karena tidak ada di sumber.

## Langkah 2: Salin tanpa --delete

```bash
rsync -av ~/latihan-rsync/src/ ~/latihan-rsync/dest/
ls -la ~/latihan-rsync/dest
```

File dari sumber sekarang ada di tujuan, tetapi `lama.txt` masih dipertahankan.

## Langkah 3: Mirror dengan --delete

Uji dampak penghapusan terlebih dahulu:

```bash
rsync -avn --delete ~/latihan-rsync/src/ ~/latihan-rsync/dest/
```

Output harus memuat baris `deleting lama.txt` di samping daftar file yang ditransfer. Setelah sesuai harapan, jalankan versi nyata dan verifikasi:

```bash
rsync -av --delete ~/latihan-rsync/src/ ~/latihan-rsync/dest/
ls -la ~/latihan-rsync/dest
diff -r ~/latihan-rsync/src ~/latihan-rsync/dest && echo "tujuan identik dengan sumber"
```

`lama.txt` sekarang hilang dan `diff` tidak mengeluarkan output.

## Langkah 4: Sinkronkan ke serverb melalui SSH

Siapkan direktori remote, lalu transfer dengan kompresi:

```bash
ssh admin@serverb.lab.example.com 'mkdir -p ~/latihan-rsync'
rsync -avz --delete ~/latihan-rsync/src/ admin@serverb.lab.example.com:/home/admin/latihan-rsync/
ssh admin@serverb.lab.example.com 'ls -la ~/latihan-rsync'
sha256sum ~/latihan-rsync/src/index.html
ssh admin@serverb.lab.example.com 'sha256sum ~/latihan-rsync/index.html'
```

Nilai checksum `index.html` di kedua host harus sama.

## Kriteria verifikasi

Latihan berhasil jika:

- `rsync -avn` menampilkan file yang akan dikirim tanpa mengubah isi `dest`.
- Setelah langkah 2, `dest` berisi file sumber ditambah `lama.txt`.
- `rsync -avn --delete` menampilkan `deleting lama.txt`, dan setelah versi nyata file itu hilang.
- `diff -r` antara sumber dan `dest` tidak menghasilkan output.
- `index.html` di `~/latihan-rsync` pada `serverb` memiliki checksum yang sama dengan sumber.

## Pembersihan dan pemulihan

Hapus artefak latihan di kedua host:

```bash
rm -rf ~/latihan-rsync
ssh admin@serverb.lab.example.com 'rm -rf ~/latihan-rsync'
```

> [!CAUTION]
> Perintah `rm -rf` di atas hanya boleh dijalankan untuk direktori `~/latihan-rsync`. Periksa path sebelum menjalankannya dan jangan memakai variabel yang tidak terdefinisi.

Tidak ada konfigurasi layanan yang diubah. Jika direktori remote sudah ada sebelum latihan, jangan dihapus; gunakan direktori lain atau pulihkan snapshot VM.

Pelajaran terkait: [Menyinkronkan File Antar Sistem Secara Aman](/system-administration/159-menyinkronkan-file-antar-sistem-secara-aman), [Guided Exercise: Transfer File Aman](/system-administration/158-guided-exercise-transfer-file-aman), dan [Lab: Arsip dan Transfer File](/system-administration/161-lab-arsip-dan-transfer-file).
