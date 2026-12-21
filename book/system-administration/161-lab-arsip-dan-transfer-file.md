# Lab: Arsip dan Transfer File

Dalam lab ini Anda berperan sebagai administrator yang membackup aplikasi sampel, mengirim arsip terverifikasi ke host lain, membuat mirror direktori dengan `rsync`, menguji restore dari arsip, lalu menarik direktori konfigurasi dari host lain untuk dibungkus dan dikirim kembali memakai `sftp`. Semua pekerjaan dilakukan di VM lab.

## Tujuan

Setelah lab ini Anda dapat:

- Membuat arsip `tar.gz` dengan pengecualian dan checksum.
- Mentransfer arsip ke host remote dengan `scp` dan memverifikasinya.
- Menyinkronkan direktori aplikasi ke remote dengan `rsync --delete`.
- Menguji restore arsip ke direktori terpisah.
- Menarik direktori `/etc` dari host lain dengan `rsync`, lalu mengarsipkan dan mengirimnya dengan `sftp`.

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

## Langkah 6: Tarik konfigurasi dari host lain

Buat direktori tujuan lalu jalankan `rsync` dengan akun yang dapat membaca seluruh `/etc`. Sinkronisasi dari remote ke lokal memakai format `user@host:/path` pada sumber:

```bash
sudo mkdir /configsync
sudo rsync -av admin@serverb.lab.example.com:/etc /configsync
```

Contoh output (nilai dapat berbeda):

```text
receiving incremental file list
etc/
etc/.pwd.lock
etc/fstab
...output omitted...
sent 11,519 bytes  received 20,203,285 bytes  40,429,608.00 bytes/sec
total size is 20,150,298  speedup is 1.00
```

Hasilnya adalah direktori `/configsync/etc` yang berisi salinan berkas konfigurasi host tujuan.

## Langkah 7: Arsipkan dan kirim konfigurasi dengan sftp

Buat arsip gzip dari direktori hasil sinkronisasi, periksa isinya, lalu unggah ke direktori home host lain:

```bash
sudo tar -czf configfile-backup-servera.tar.gz /configsync
tar: Removing leading `/' from member names
sudo tar -tzf configfile-backup-servera.tar.gz | tail -n 5
sftp admin@serverb.lab.example.com <<'EOF'
put configfile-backup-servera.tar.gz
bye
EOF
```

Peringatan `Removing leading` wajar karena `tar` menyimpan path relatif agar extraction tidak menimpa direktori sistem asli.

Di mesin lokal, ekstrak arsip ke direktori bersih untuk membuktikan isinya dapat dipulihkan:

```bash
mkdir -p /tmp/savedconfig
cd /tmp/savedconfig
tar -tzf ~/configfile-backup-servera.tar.gz | tail -n 5
tar -xzf ~/configfile-backup-servera.tar.gz
ls -lR | head -n 20
cd
```

Dalam `/tmp/savedconfig` akan muncul direktori `configsync/etc` beserta berkas konfigurasi seperti `vimrc`, `wgetrc`, dan `xattr.conf`.

## Kriteria verifikasi

Lab dianggap selesai jika:

- `tar -tzf` tidak menampilkan `app.log` atau `cache/besar.bin`.
- `sha256sum -c` lolos di kedua host dengan hasil `OK`.
- `rsync -avn --delete` dijalankan sebelum versi nyata dan outputnya sesuai.
- `~/lab20-app-mirror` di host tujuan berisi `conf/app.conf`, `data.csv`, dan `run.sh`.
- Hasil restore di `~/restore-lab20/lab20-app` identik untuk `data.csv` dan `run.sh` tetap executable.
- `/configsync/etc` berisi salinan direktori `/etc` dari host lain.
- `configfile-backup-servera.tar.gz` berisi entri `configsync/etc/...` dan berhasil diunggah dengan `sftp`.
- Ekstraksi ke `/tmp/savedconfig` menghasilkan `configsync/etc` yang dapat dibaca.

## Pembersihan dan pemulihan

Hapus artefak lab di kedua host:

```bash
cd ~
rm -rf ~/lab20-app ~/backup-lab20 ~/restore-lab20
sudo rm -rf /configsync /tmp/savedconfig configfile-backup-servera.tar.gz
ssh admin@serverb.lab.example.com 'rm -rf ~/lab20-transfer ~/lab20-app-mirror ~/configfile-backup-servera.tar.gz'
```

> [!CAUTION]
> `rm -rf` menghapus direktori beserta seluruh isinya secara permanen. Pastikan path yang Anda tulis hanya direktori lab, dan jangan pernah menjalankan `rm -rf ~` atau path dengan variabel kosong.

Jika direktori remote sudah ada sebelum lab, gunakan nama lain atau pulihkan snapshot VM. Memulihkan snapshot juga membersihkan arsip, mirror, dan file uji sekaligus.

Pelajaran terkait: [Mengelola Arsip tar Terkompresi](/system-administration/155-mengelola-arsip-tar-terkompresi), [Mentransfer File Antar Sistem Secara Aman](/system-administration/157-mentransfer-file-antar-sistem-secara-aman), dan [Menyinkronkan File Antar Sistem Secara Aman](/system-administration/159-menyinkronkan-file-antar-sistem-secara-aman).
