# Guided Exercise: Mengelola Permission File

Latihan ini mempraktikkan perubahan mode dengan notasi simbolik dan oktal, penggantian pemilik serta grup, dan pengujian akses dari beberapa identitas user. Anda memerlukan akses sudo di mesin lab.

## Tujuan dan persiapan

Setelah latihan, Anda dapat menetapkan mode file, memindahkan kepemilikan, dan membuktikan hasilnya dengan `sudo -u`. Pastikan grup dan user latihan belum ada.

```bash
getent group tima timb
id andiu budiu
```

## Langkah 1: Menyiapkan user, grup, dan file latihan

```bash
sudo groupadd -f tima
sudo groupadd -f timb
id andiu &>/dev/null || sudo useradd -M -s /sbin/nologin -G tima andiu
id budiu &>/dev/null || sudo useradd -M -s /sbin/nologin -G timb budiu
sudo mkdir -p /srv/latihan-perm
printf 'laporan rapat\n' | sudo tee /srv/latihan-perm/laporan.txt
printf '#!/bin/bash\necho selesai\n' | sudo tee /srv/latihan-perm/skrip.sh
sudo chmod 644 /srv/latihan-perm/laporan.txt /srv/latihan-perm/skrip.sh
```

## Langkah 2: Mengubah mode secara simbolik dan oktal

Coba notasi simbolik untuk mencabut bit other, lalu notasi oktal untuk menetapkan mode lengkap.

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
sudo chown andiu:tima /srv/latihan-perm/laporan.txt
sudo chgrp tima /srv/latihan-perm/laporan.txt
ls -l /srv/latihan-perm/laporan.txt
```

Pemilik file kini `andiu` dengan grup `tima` dan mode `640`.

## Langkah 4: Menguji akses dari identitas berbeda

```bash
sudo -u andiu cat /srv/latihan-perm/laporan.txt
sudo -u budiu cat /srv/latihan-perm/laporan.txt
sudo -u budiu /srv/latihan-perm/skrip.sh
```

Contoh output (nilai dapat berbeda):

```text
$ sudo -u andiu cat /srv/latihan-perm/laporan.txt
laporan rapat
$ sudo -u budiu cat /srv/latihan-perm/laporan.txt
cat: /srv/latihan-perm/laporan.txt: Permission denied
```

`andiu` sebagai pemilik bisa membaca. `budiu` berada di grup `timb`, bukan `tima`, sehingga ditolak. Jika `sudo -u budiu /srv/latihan-perm/skrip.sh` berhasil, itu karena bit other pada mode `755`; coba `sudo chmod 750 /srv/latihan-perm/skrip.sh` lalu ulangi dan jelaskan hasilnya.

## Kriteria verifikasi

```bash
ls -l /srv/latihan-perm
id andiu budiu
sudo -u andiu cat /srv/latihan-perm/laporan.txt
sudo -u budiu cat /srv/latihan-perm/laporan.txt
```

Kriteria lulus: mode `laporan.txt` adalah `640` milik `andiu:tima`, `andiu` dapat membacanya, `budiu` ditolak, dan Anda dapat menjelaskan mengapa bit other tidak berlaku bagi pemilik.

## Pembersihan dan pemulihan

> [!CAUTION]
> `sudo rm -rf /srv/latihan-perm` menghapus seluruh isi direktori latihan. Pastikan path tersebut benar sebelum menjalankannya.

```bash
sudo rm -rf /srv/latihan-perm
sudo userdel andiu
sudo userdel budiu
sudo groupdel tima
sudo groupdel timb
```

User latihan tidak memiliki home directory, jadi tidak memerlukan `userdel -r`.

Pelajaran terkait: [Mengelola Permission File dari Command Line](/system-administration/052-mengelola-permission-file-dari-command-line), [Mengelola Permission Default dan Akses File](/system-administration/054-mengelola-permission-default-dan-akses-file), dan [Lab: Mengontrol Akses File](/system-administration/056-lab-mengontrol-akses-file).
