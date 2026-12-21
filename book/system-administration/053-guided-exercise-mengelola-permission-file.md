# Guided Exercise: Mengelola Permission File

Latihan ini mempraktikkan notasi simbolik dan oktal, memindahkan kepemilikan, menguji akses dari beberapa identitas, lalu membangun satu direktori kolaborasi yang dapat dipakai semua anggota grup. Anda memerlukan akses sudo di mesin lab.

Di lingkungan kelas RH124, jalankan `lab start perms-cli` dan `lab finish perms-cli`. Pada VM lokal, gunakan persiapan dan pembersihan di bawah.

## Tujuan dan persiapan

Setelah latihan Anda dapat menetapkan mode file, memindahkan owner dan grup, membuktikan hasilnya dengan `sudo -u`, dan memberi izin tulis grup pada direktori bersama. Pastikan grup `tima`, `timb`, dan `konsultan` belum ada.

```bash
getent group tima timb konsultan
id andika bayu sitina
```

## Langkah 1: Menyiapkan user, grup, dan file

Buat dua grup untuk pengujian akses dan satu grup untuk direktori bersama. Akun latihan sengaja tanpa home directory agar pembersihan lebih sederhana.

```bash
sudo groupadd -f tima
sudo groupadd -f timb
sudo groupadd -f konsultan
id andika &>/dev/null || sudo useradd -M -s /sbin/nologin -G tima andika
id bayu &>/dev/null || sudo useradd -M -s /sbin/nologin -G timb bayu
id sitina &>/dev/null || sudo useradd -M -s /sbin/nologin -G konsultan sitina
sudo mkdir -p /srv/latihan-perm
printf 'laporan rapat\n' | sudo tee /srv/latihan-perm/laporan.txt
printf '#!/bin/bash\necho selesai\n' | sudo tee /srv/latihan-perm/skrip.sh
sudo chmod 644 /srv/latihan-perm/laporan.txt /srv/latihan-perm/skrip.sh
```

## Langkah 2: Mengubah mode secara simbolik dan oktal

Cabut bit other dengan notasi simbolik, lalu tetapkan mode lengkap dengan oktal.

```bash
sudo chmod o-r /srv/latihan-perm/laporan.txt
ls -l /srv/latihan-perm/laporan.txt
sudo chmod 640 /srv/latihan-perm/laporan.txt
sudo chmod u+x /srv/latihan-perm/skrip.sh
sudo chmod 755 /srv/latihan-perm/skrip.sh
ls -l /srv/latihan-perm
```

Contoh output (nilai dapat berbeda):

```text
$ ls -l /srv/latihan-perm
-rw-r-----. 1 root root 31 Dec 21 09:00 laporan.txt
-rwxr-xr-x. 1 root root 28 Dec 21 09:00 skrip.sh
```

## Langkah 3: Mengganti pemilik dan grup

```bash
sudo chown andika:tima /srv/latihan-perm/laporan.txt
sudo chgrp tima /srv/latihan-perm/laporan.txt
ls -l /srv/latihan-perm/laporan.txt
```

Pemilik file kini `andika` dengan grup `tima` dan mode `640`.

## Langkah 4: Menguji akses dari identitas berbeda

```bash
sudo -u andika cat /srv/latihan-perm/laporan.txt
sudo -u bayu cat /srv/latihan-perm/laporan.txt
sudo -u bayu /srv/latihan-perm/skrip.sh
```

Contoh output (nilai dapat berbeda):

```text
$ sudo -u andika cat /srv/latihan-perm/laporan.txt
laporan rapat
$ sudo -u bayu cat /srv/latihan-perm/laporan.txt
cat: /srv/latihan-perm/laporan.txt: Permission denied
```

`andika` sebagai pemilik bisa membaca. `bayu` berada di grup `timb`, bukan `tima`, sehingga ditolak. Skrip dengan mode `755` tetap bisa dijalankan `bayu` lewat bit other. Coba `sudo chmod 750 /srv/latihan-perm/skrip.sh`, lalu ulangi dan jelaskan mengapa `bayu` sekarang ditolak.

## Langkah 5: Direktori kolaborasi

Buat direktori baru untuk grup `konsultan`. Awalnya anggota grup belum bisa menulis, karena mode bawaan `755` memberi grup hanya izin baca dan eksekusi.

```bash
sudo mkdir /srv/latihan-bersama
sudo chown :konsultan /srv/latihan-bersama
ls -ld /srv/latihan-bersama
sudo -u sitina touch /srv/latihan-bersama/coba.txt
```

Perintah terakhir gagal dengan `Permission denied`. Tambahkan izin tulis grup dengan cara simbolik, lalu tutup akses other dengan cara oktal.

```bash
sudo chmod g+w /srv/latihan-bersama
ls -ld /srv/latihan-bersama
sudo chmod 770 /srv/latihan-bersama
ls -ld /srv/latihan-bersama
```

```text
drwxrwx---. 2 root konsultan 6 Dec 21 09:00 /srv/latihan-bersama/
```

Sekarang dua anggota grup dapat membuat file masing-masing, sedangkan user di luar grup tidak dapat masuk.

```bash
sudo -u andika touch /srv/latihan-bersama/coba.txt 2>&1 || true
sudo -u sitina touch /srv/latihan-bersama/sitina.txt
id sitina
```

Perhatikan bahwa `andika` bukan anggota `konsultan`, sehingga ia tetap ditolak meskipun direktori memberi izin tulis kepada grup.

## Kriteria verifikasi

```bash
ls -l /srv/latihan-perm
id andika bayu sitina
sudo -u andika cat /srv/latihan-perm/laporan.txt
sudo -u bayu cat /srv/latihan-perm/laporan.txt
ls -ld /srv/latihan-bersama
sudo -u sitina touch /srv/latihan-bersama/uji.txt
```

Kriteria lulus: `laporan.txt` bermode `640` milik `andika:tima`; `andika` dapat membaca; `bayu` ditolak; direktori bersama bermode `770` bergrup `konsultan`; dan `sitina` dapat membuat file di dalamnya. Anda juga harus dapat menjelaskan mengapa bit other tidak berlaku bagi pemilik.

## Pembersihan dan pemulihan

> [!CAUTION]
> `sudo rm -rf` menghapus seluruh isi direktori yang disebut. Pastikan kedua path di bawah benar sebelum menjalankannya.

```bash
sudo rm -rf /srv/latihan-perm /srv/latihan-bersama
sudo userdel andika
sudo userdel bayu
sudo userdel sitina
sudo groupdel tima
sudo groupdel timb
sudo groupdel konsultan
```

User latihan tidak memiliki home directory, jadi tidak memerlukan `userdel -r`.

Pelajaran terkait: [Mengelola Permission File dari Command Line](/system-administration/052-mengelola-permission-file-dari-command-line), [Mengelola Permission Default dan Akses File](/system-administration/054-mengelola-permission-default-dan-akses-file), dan [Lab: Mengontrol Akses File](/system-administration/056-lab-mengontrol-akses-file).
