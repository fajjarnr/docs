# Guided Exercise: Permission Default dan ACL

Latihan ini mempraktikkan `umask`, setgid, sticky bit, dan ACL pada direktori bersama. Anda memerlukan akses sudo serta membuat akun sementara `andiu`, `budiu` (grup `tima`), dan `sitib` (grup `timb`).

## Tujuan dan persiapan

Setelah latihan, Anda dapat mengatur izin default, memberi akses tambahan lewat ACL, dan membuktikan batas sticky bit. Siapkan objek latihan bila belum ada.

```bash
sudo groupadd -f tima timb
id andiu &>/dev/null || sudo useradd -M -s /sbin/nologin -G tima andiu
id budiu &>/dev/null || sudo useradd -M -s /sbin/nologin -G tima budiu
id sitib &>/dev/null || sudo useradd -M -s /sbin/nologin -G timb sitib
sudo mkdir -p /srv/latihan-acl/tukar
```

## Langkah 1: Menyetel setgid dan default ACL

```bash
sudo chown root:tima /srv/latihan-acl
sudo chmod 2770 /srv/latihan-acl
sudo setfacl -d -m g::rwx -m o::--- /srv/latihan-acl
ls -ld /srv/latihan-acl
getfacl -p /srv/latihan-acl
```

Mode awal `2770` memasang setgid. Default ACL memastikan file baru di dalamnya dapat ditulis anggota grup dan tertutup untuk other.

## Langkah 2: Menguji umask dan pewarisan grup

```bash
sudo -u andiu bash -c 'umask 0007; echo data > /srv/latihan-acl/andiu.txt'
ls -l /srv/latihan-acl/andiu.txt
sudo -u budiu bash -c 'echo tambahan >> /srv/latihan-acl/andiu.txt'
```

Contoh output (nilai dapat berbeda):

```text
$ ls -l /srv/latihan-acl/andiu.txt
-rw-rw----+ 1 andiu tima 5 Dec 21 09:00 /srv/latihan-acl/andiu.txt
```

File baru dimiliki grup `tima` berkat setgid, dan umask `0007` membuat anggota grup dapat menulis.

## Langkah 3: Memberi akses baca kepada user di luar grup

```bash
sudo setfacl -m u:sitib:r-X /srv/latihan-acl
sudo setfacl -m u:sitib:r-- /srv/latihan-acl/andiu.txt
sudo -u sitib cat /srv/latihan-acl/andiu.txt
sudo -u sitib bash -c 'echo coba >> /srv/latihan-acl/andiu.txt'
```

`sitib` harus bisa membaca isi file, tetapi penulisan ditolak. Periksa `getfacl /srv/latihan-acl/andiu.txt` dan pastikan baris `mask` mengizinkan `r` untuk named user.

## Langkah 4: Menguji sticky bit

```bash
sudo chown root:tima /srv/latihan-acl/tukar
sudo chmod 3770 /srv/latihan-acl/tukar
sudo -u andiu touch /srv/latihan-acl/tukar/andiu.txt
sudo -u budiu rm /srv/latihan-acl/tukar/andiu.txt
sudo -u andiu rm /srv/latihan-acl/tukar/andiu.txt
```

Penghapusan oleh `budiu` gagal dengan `Operation not permitted` meskipun ia anggota grup `tima`. Pemilik file berhasil menghapus file sendiri.

## Kriteria verifikasi

```bash
ls -ld /srv/latihan-acl /srv/latihan-acl/tukar
getfacl -p /srv/latihan-acl/andiu.txt
sudo -u sitib cat /srv/latihan-acl/andiu.txt
sudo -u budiu rm /srv/latihan-acl/tukar/andiu.txt
```

Kriteria lulus: direktori utama bermode `2770` dengan default ACL, direktori `tukar` bermode `3770`, `sitib` dapat membaca tetapi tidak menulis, dan `budiu` tidak dapat menghapus file milik `andiu`.

## Pembersihan dan pemulihan

> [!CAUTION]
> `sudo rm -rf /srv/latihan-acl` menghapus seluruh isi direktori latihan. Pastikan path tersebut benar sebelum menjalankannya.

```bash
sudo rm -rf /srv/latihan-acl
sudo userdel andiu
sudo userdel budiu
sudo userdel sitib
sudo groupdel tima
sudo groupdel timb
```


Pelajaran terkait: [Mengelola Permission Default dan Akses File](/system-administration/054-mengelola-permission-default-dan-akses-file), [Mengelola Permission File dari Command Line](/system-administration/052-mengelola-permission-file-dari-command-line), dan [Lab: Mengontrol Akses File](/system-administration/056-lab-mengontrol-akses-file).
