# Guided Exercise: Transfer File Aman

Latihan ini memandu Anda menyalin file dengan `scp`, mengunggah dan mengunduh dengan `sftp`, lalu menyalin satu pohon direktori dari host remote memakai `get -r`. Semua transfer berjalan melalui SSH dan diakhiri dengan pemeriksaan isi atau checksum. Prasyarat: akun `admin` di kedua host dan autentikasi kunci SSH ke `serverb.lab.example.com`.

## Tujuan dan persiapan

Setelah latihan ini Anda dapat memakai `scp` dan `sftp` secara non-interaktif, memeriksa host key, memindahkan direktori dengan `get -r`, dan membuktikan file sampai utuh. Buat file uji dan checksum:

```bash
mkdir -p ~/latihan-transfer
cd ~/latihan-transfer
head -c 4M /dev/urandom > data.bin
printf 'catatan transfer aman\n' > catatan.txt
sha256sum data.bin > data.bin.sha256
cat data.bin.sha256
```

Pastikan SSH berbasis kunci bekerja dan siapkan direktori remote:

```bash
ssh admin@serverb.lab.example.com 'hostname; mkdir -p ~/latihan-transfer'
```

Pada koneksi pertama, cocokkan fingerprint host key sebelum menjawab `yes`. Contoh output (nilai dapat berbeda):

```text
serverb.lab.example.com
```

## Langkah 1: Salin file dengan scp

```bash
scp ~/latihan-transfer/data.bin ~/latihan-transfer/data.bin.sha256 \
  admin@serverb.lab.example.com:/home/admin/latihan-transfer/
```

Periksa checksum di sisi remote:

```bash
ssh admin@serverb.lab.example.com \
  'cd ~/latihan-transfer && sha256sum -c data.bin.sha256'
```

Hasil yang diharapkan adalah `data.bin: OK`. Jika gagal, periksa ruang disk remote dengan `df -h` dan ulangi penyalinan.

## Langkah 2: Unggah dan unduh dengan sftp

Gunakan `sftp` dalam mode batch agar perintah dapat diulang:

```bash
sftp admin@serverb.lab.example.com <<'EOF'
cd /home/admin/latihan-transfer
put /home/admin/latihan-transfer/catatan.txt
ls -l catatan.txt
get /home/admin/latihan-transfer/catatan.txt /home/admin/latihan-transfer/catatan-dari-server.txt
bye
EOF
```

Contoh output (nilai dapat berbeda):

```text
sftp> cd /home/admin/latihan-transfer
sftp> put /home/admin/latihan-transfer/catatan.txt
Uploading /home/admin/latihan-transfer/catatan.txt to /home/admin/latihan-transfer/catatan.txt
catatan.txt                               100%   22     0.0KB/s   00:00
sftp> get /home/admin/latihan-transfer/catatan.txt /home/admin/latihan-transfer/catatan-dari-server.txt
Fetching /home/admin/latihan-transfer/catatan.txt to /home/admin/latihan-transfer/catatan-dari-server.txt
sftp> bye
```

`cd` berpindah di direktori remote, sedangkan `lcd` berpindah di direktori lokal; gunakan `lpwd` untuk memeriksa posisi lokal.

## Langkah 3: Salin direktori /etc/ssh dengan get -r

Buat direktori tujuan di mesin lokal, lalu ambil pohon direktori dari remote. Isi seluruh `/etc/ssh` hanya dapat dibaca oleh root, jadi sesi `sftp` harus memakai akun yang memiliki hak tersebut.

```bash
mkdir -p ~/serverbackup
sftp admin@serverb.lab.example.com <<'EOF'
lcd /home/admin/serverbackup
lpwd
get -r /etc/ssh
bye
EOF
ls -lR ~/serverbackup
```

Perintah `get -r /etc/ssh` menyalin direktori beserta isinya ke direktori lokal yang sedang aktif. Di dalam `~/serverbackup/ssh` akan terlihat `ssh_config`, `sshd_config`, `moduli`, kunci host beserta file `.pub`, dan subdirektori `ssh_config.d` serta `sshd_config.d`.

## Langkah 4: Bandingkan checksum lokal

```bash
cd ~/latihan-transfer
sha256sum catatan.txt catatan-dari-server.txt
cmp catatan.txt catatan-dari-server.txt && echo "isi sama"
```

Kedua nilai hash harus identik dan `cmp` tidak mengeluarkan peringatan. File `catatan-dari-server.txt` adalah salinan yang diunduh kembali dari `serverb`.

## Kriteria verifikasi

Latihan berhasil jika:

- `data.bin` dan `data.bin.sha256` ada di `/home/admin/latihan-transfer` pada `serverb`.
- `ssh ... 'sha256sum -c data.bin.sha256'` mencetak `data.bin: OK`.
- Perintah `sftp` batch berhasil mengunggah `catatan.txt` dan mengunduh `catatan-dari-server.txt`.
- Checksum kedua file catatan sama dan `cmp` menyatakan isinya sama.
- `~/serverbackup/ssh` berisi berkas konfigurasi SSH hasil `get -r`, termasuk subdirektori `.d`.

## Pembersihan dan pemulihan

Hapus file latihan di kedua host:

```bash
rm -rf ~/latihan-transfer ~/serverbackup
ssh admin@serverb.lab.example.com 'rm -rf ~/latihan-transfer'
```

> [!CAUTION]
> Perintah `rm -rf` di atas hanya boleh dijalankan untuk direktori latihan. Periksa path dan pastikan tidak ada file lain yang Anda butuhkan di dalamnya.

Tidak ada konfigurasi layanan yang diubah. Jika host key `serverb` baru ditambahkan ke `~/.ssh/known_hosts` selama latihan, biarkan entri tersebut karena masih dipakai untuk koneksi berikutnya.

Pelajaran terkait: [Mentransfer File Antar Sistem Secara Aman](/system-administration/157-mentransfer-file-antar-sistem-secara-aman), [Guided Exercise: Sinkronisasi File](/system-administration/160-guided-exercise-sinkronisasi-file), dan [Lab: Arsip dan Transfer File](/system-administration/161-lab-arsip-dan-transfer-file).
