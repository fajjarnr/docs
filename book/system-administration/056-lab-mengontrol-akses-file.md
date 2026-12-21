# Lab: Mengontrol Akses File

Lab ini meminta Anda merancang akses direktori kolaborasi untuk tim produk dari kebutuhan bisnis, bukan dari daftar perintah. Anda menggabungkan mode, setgid, sticky bit, umask, dan verifikasi dari beberapa identitas user.

## Tujuan

Anda akan menyiapkan `/srv/kolaborasi` untuk grup `tim_produk` yang beranggotakan `nadiau` dan `prasetyou`, dengan `tamuu` sebagai user di luar tim. Aturan yang harus dipenuhi:

- Hanya anggota `tim_produk` yang dapat masuk, melihat daftar isi, dan membuat file.
- File dan subdirektori baru otomatis dimiliki grup `tim_produk`.
- Anggota dapat membaca dan menulis file anggota lain.
- Anggota tidak dapat menghapus atau mengganti nama file milik anggota lain, tetapi pemilik file dapat menghapus file sendiri.
- User di luar grup tidak dapat melihat, membaca, atau membuat file, meskipun mengetahui nama file.
- Anggota dengan shell bash mendapat umask `0007` sehingga file baru dapat ditulis grup dan tertutup untuk other.

## Persiapan

Siapkan RHEL 9 di mesin virtual dengan akses sudo dan ambil snapshot VM. Pastikan grup dan user berikut belum ada.

```bash
getent group tim_produk
id nadiau prasetyou tamuu
```

## Langkah 1: Membuat grup dan user

```bash
sudo groupadd tim_produk
sudo useradd -m -s /bin/bash -G tim_produk nadiau
sudo useradd -m -s /bin/bash -G tim_produk prasetyou
sudo useradd -m -s /bin/bash tamuu
sudo passwd nadiau
sudo passwd prasetyou
sudo passwd tamuu
```

`tamuu` sengaja tidak dimasukkan ke `tim_produk`.

## Langkah 2: Menyiapkan direktori dan umask

```bash
sudo mkdir -p /srv/kolaborasi
sudo chown root:tim_produk /srv/kolaborasi
sudo chmod 3770 /srv/kolaborasi
printf 'if id -nG | grep -qw tim_produk; then umask 0007; fi\n' | sudo tee /etc/profile.d/tim_produk-umask.sh
sudo chmod 644 /etc/profile.d/tim_produk-umask.sh
ls -ld /srv/kolaborasi
```

Mode `3770` memberi setgid dan sticky bit, akses penuh untuk pemilik dan grup, tanpa akses untuk other. Skrip profil hanya mengubah umask anggota `tim_produk`.

## Langkah 3: Menguji akses anggota tim

```bash
sudo -u nadiau bash -lc 'umask; echo draf awal > /srv/kolaborasi/rencana.txt'
ls -l /srv/kolaborasi/rencana.txt
sudo -u prasetyou bash -lc 'echo revisi >> /srv/kolaborasi/rencana.txt'
sudo -u prasetyou rm /srv/kolaborasi/rencana.txt
sudo -u nadiau rm /srv/kolaborasi/rencana.txt
```

Contoh output (nilai dapat berbeda):

```text
$ ls -l /srv/kolaborasi/rencana.txt
-rw-rw----. 1 nadiau tim_produk 10 Dec 21 09:00 /srv/kolaborasi/rencana.txt
$ sudo -u prasetyou rm /srv/kolaborasi/rencana.txt
rm: cannot remove '/srv/kolaborasi/rencana.txt': Operation not permitted
```

Penambahan isi oleh `prasetyou` berhasil. Penghapusan olehnya gagal karena sticky bit, sedangkan `nadiau` sebagai pemilik file berhasil menghapus.

## Langkah 4: Menguji user di luar grup

```bash
sudo -u tamuu ls /srv/kolaborasi
sudo -u tamuu cat /srv/kolaborasi/rencana.txt
sudo -u tamuu touch /srv/kolaborasi/coba.txt
```

Ketiganya harus gagal dengan `Permission denied`.

## Kriteria verifikasi

```bash
getent group tim_produk
id nadiau prasetyou tamuu
ls -ld /srv/kolaborasi
sudo -u nadiau bash -lc 'touch /srv/kolaborasi/uji.txt; ls -l /srv/kolaborasi/uji.txt'
sudo -u prasetyou bash -lc 'umask'
sudo -u prasetyou rm /srv/kolaborasi/uji.txt
sudo -u tamuu ls /srv/kolaborasi
```

Kriteria lulus: mode direktori `3770` milik `root:tim_produk`, umask anggota `0007`, file baru bergrup `tim_produk` dengan mode `660`, penghapusan oleh bukan pemilik gagal, dan `tamuu` ditolak di semua operasi.

## Langkah 5: Mencatat offboarding

Tuliskan langkah ketika `prasetyou` keluar dari tim: cabut keanggotaan dengan `sudo gpasswd -d prasetyou tim_produk`, minta ia login ulang, lalu verifikasi dengan `sudo -u prasetyou ls /srv/kolaborasi`. File miliknya tetap ada; pindahkan kepemilikan ke anggota lain dengan `sudo chown nadiau:tim_produk`.

## Pembersihan dan pemulihan

> [!CAUTION]
> Pembersihan menghapus direktori dan akun lab. Pastikan tidak ada data nyata di path atau nama tersebut.

```bash
sudo rm -rf /srv/kolaborasi
sudo rm -f /etc/profile.d/tim_produk-umask.sh
sudo userdel -r nadiau
sudo userdel -r prasetyou
sudo userdel -r tamuu
sudo groupdel tim_produk
```

Pelajaran terkait: [Mengelola Permission File dari Command Line](/system-administration/052-mengelola-permission-file-dari-command-line), [Mengelola Permission Default dan Akses File](/system-administration/054-mengelola-permission-default-dan-akses-file), dan [Guided Exercise: Permission Default dan ACL](/system-administration/055-guided-exercise-permission-default-dan-acl).
