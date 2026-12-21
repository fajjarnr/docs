# Lab: Arsip dan Transfer File

Dalam lab ini Anda berperan sebagai administrator `servera` yang harus membackup aplikasi sampel, mengirim arsip terverifikasi ke `serverb`, membuat mirror direktori dengan `rsync`, lalu menguji restore dari arsip. Semua pekerjaan dilakukan di VM lab.

## Tujuan

Setelah lab ini Anda dapat:

- Membuat arsip `tar.gz` dengan pengecualian dan checksum.
- Mentransfer arsip ke host remote dengan `scp` dan memverifikasinya.
- Menyinkronkan direktori aplikasi ke remote dengan `rsync --delete`.
- Menguji restore arsip ke direktori terpisah.

## Persiapan

Ambil snapshot VM sebelum mulai. Pastikan akun `admin` di `servera` dapat login ke `serverb.lab.example.com` memakai kunci SSH dan direktori home dapat ditulis:

```bash
ssh admin@serverb.lab.example.com 'hostname && mkdir -p ~/lab20-transfer'
df -h /home
```

Pada koneksi pertama, cocokkan fingerprint host key sebelum menjawab `yes`.

## Langkah 1: Siapkan aplikasi sampel

```bash
mkdir -p ~/lab20-app/conf ~/lab20-app/cache ~/backup-lab20 ~/restore-lab20
printf 'port=8080\ndata_dir=/home/admin/lab20-app/data\n' > ~/lab20-app/conf/app.conf
printf 'id,nama\n1,ani\n2,budi\n3,citra\n' > ~/lab20-app/data.csv
printf '#!/bin/bash\necho "server mulai port 8080"\n' > ~/lab20-app/run.sh
chmod +x ~/lab20-app/run.sh
truncate -s 5M ~/lab20-app/cache/besar.bin
echo "log sementara" > ~/lab20-app/app.log
~/lab20-app/run.sh
```

Perintah terakhir harus mencetak `server mulai port 8080`.

## Langkah 2: Buat arsip dan checksum

```bash
cd ~/backup-lab20
tar -czf app-full-$(date +%F).tar.gz -C ~ --exclude='*.log' --exclude='cache' lab20-app
sha256sum app-full-$(date +%F).tar.gz > app-full-$(date +%F).tar.gz.sha256
sha256sum -c app-full-$(date +%F).tar.gz.sha256
tar -tzf app-full-$(date +%F).tar.gz
```

Daftar isi harus memuat `lab20-app/conf/app.conf`, `lab20-app/data.csv`, dan `lab20-app/run.sh`, tanpa `app.log` atau `cache/besar.bin`.

## Langkah 3: Kirim arsip dengan scp

```bash
scp ~/backup-lab20/app-full-$(date +%F).tar.gz \
    ~/backup-lab20/app-full-$(date +%F).tar.gz.sha256 \
    admin@serverb.lab.example.com:/home/admin/lab20-transfer/
ssh admin@serverb.lab.example.com \
    'cd ~/lab20-transfer && sha256sum -c app-full-*.sha256'
```

Contoh output (nilai dapat berbeda):

```text
app-full-2026-12-21.tar.gz: OK
```

## Langkah 4: Buat mirror dengan rsync

Siapkan direktori remote, jalankan mode uji, lalu sinkronkan:

```bash
ssh admin@serverb.lab.example.com 'mkdir -p ~/lab20-app-mirror'
rsync -avn --delete ~/lab20-app/ admin@serverb.lab.example.com:/home/admin/lab20-app-mirror/
rsync -avz --delete ~/lab20-app/ admin@serverb.lab.example.com:/home/admin/lab20-app-mirror/
ssh admin@serverb.lab.example.com 'ls -la ~/lab20-app-mirror'
```

Mode uji harus menampilkan `conf/app.conf`, `data.csv`, `run.sh`, `cache/`, dan `app.log` sebelum versi nyata dijalankan. Setelah sinkronisasi, direktori remote berisi struktur yang sama dengan `~/lab20-app`.

## Langkah 5: Uji restore

```bash
tar -xzf ~/backup-lab20/app-full-$(date +%F).tar.gz -C ~/restore-lab20
ls -la ~/restore-lab20/lab20-app
diff ~/lab20-app/data.csv ~/restore-lab20/lab20-app/data.csv
~/restore-lab20/lab20-app/run.sh
```

`diff` tidak boleh mengeluarkan output dan skrip restore harus tetap executable serta mencetak port 8080.

## Kriteria verifikasi

Lab dianggap selesai jika:

- `tar -tzf` tidak menampilkan `app.log` atau `cache/besar.bin`.
- `sha256sum -c` lolos di `servera` dan `serverb` dengan hasil `OK`.
- `rsync -avn --delete` dijalankan sebelum versi nyata dan outputnya sesuai.
- `~/lab20-app-mirror` di `serverb` berisi `conf/app.conf`, `data.csv`, dan `run.sh`.
- Hasil restore di `~/restore-lab20/lab20-app` identik untuk `data.csv` dan `run.sh` tetap executable.

## Pembersihan dan pemulihan

Hapus artefak lab di kedua host:

```bash
rm -rf ~/lab20-app ~/backup-lab20 ~/restore-lab20
ssh admin@serverb.lab.example.com 'rm -rf ~/lab20-transfer ~/lab20-app-mirror'
```

> [!CAUTION]
> `rm -rf` menghapus direktori beserta seluruh isinya secara permanen. Pastikan path yang Anda tulis hanya direktori lab, dan jangan pernah menjalankan `rm -rf ~` atau path dengan variabel kosong.

Jika direktori remote sudah ada sebelum lab, gunakan nama lain atau pulihkan snapshot VM. Memulihkan snapshot juga membersihkan arsip, mirror, dan file uji sekaligus.

Pelajaran terkait: [Mengelola Arsip tar Terkompresi](/system-administration/155-mengelola-arsip-tar-terkompresi), [Mentransfer File Antar Sistem Secara Aman](/system-administration/157-mentransfer-file-antar-sistem-secara-aman), dan [Menyinkronkan File Antar Sistem Secara Aman](/system-administration/159-menyinkronkan-file-antar-sistem-secara-aman).
