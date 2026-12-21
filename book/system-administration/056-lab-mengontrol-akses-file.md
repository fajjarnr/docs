# Lab: Mengontrol Akses File

Lab ini meminta Anda merancang akses direktori kolaborasi dari kebutuhan bisnis, bukan dari daftar perintah. Anda menggabungkan mode, setgid, sticky bit, umask per grup, umask global, dan pengujian dari beberapa identitas user.

Di lingkungan kelas RH124, jalankan `lab start perms-review`, lalu `lab grade perms-review` untuk menilai hasil, dan `lab finish perms-review` di akhir. Pada VM lokal, gunakan kriteria verifikasi dan pembersihan di bawah.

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

Buat grup `tim_produk`, dua anggota dengan shell bash dan home directory, serta satu user di luar tim.

```bash
sudo groupadd tim_produk
sudo useradd -m -s /bin/bash -G tim_produk nadiau
sudo useradd -m -s /bin/bash -G tim_produk prasetyou
sudo useradd -m -s /bin/bash tamuu
sudo passwd nadiau
sudo passwd prasetyou
sudo passwd tamuu
id nadiau prasetyou tamuu
```

`tamuu` sengaja tidak dimasukkan ke `tim_produk`.

## Langkah 2: Membangun direktori dan membuktikan keadaan awal

Buat direktori dan ubah grup pemiliknya. Sebelum izin tulis grup ditambahkan, anggota tim seharusnya gagal membuat file walaupun grupnya sudah tepat.

```bash
sudo mkdir -p /srv/kolaborasi
sudo chown root:tim_produk /srv/kolaborasi
ls -ld /srv/kolaborasi
sudo -u nadiau touch /srv/kolaborasi/rencana.txt
```

Percobaan itu menghasilkan `Permission denied`, karena mode awal `755` memberi grup hanya izin baca dan eksekusi. Sekarang pasang setgid, izin penuh untuk owner dan grup, tutup other, lalu tambahkan sticky bit. Skrip profil mengubah umask hanya untuk anggota `tim_produk`.

```bash
sudo chmod 3770 /srv/kolaborasi
printf 'if id -nG | grep -qw tim_produk; then umask 0007; fi\n' | sudo tee /etc/profile.d/tim_produk-umask.sh
sudo chmod 644 /etc/profile.d/tim_produk-umask.sh
ls -ld /srv/kolaborasi
```

Output `ls -ld` menampilkan `drwxrws--T.` atau `drwxrws---.` tergantung bit other, dengan `s` pada triplet grup sebagai tanda setgid.

## Langkah 3: Menguji akses anggota tim

Buat file sebagai `nadiau`, lalu minta `prasetyou` membaca, menambah isi, dan akhirnya menghapusnya. Hanya pemilik file yang boleh menghapus.

```bash
sudo -u nadiau bash -lc 'umask; echo draf awal > /srv/kolaborasi/rencana.txt'
ls -l /srv/kolaborasi/rencana.txt
sudo -u prasetyou cat /srv/kolaborasi/rencana.txt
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

Penambahan isi oleh `prasetyou` berhasil karena ia anggota grup. Penghapusan gagal karena sticky bit, sedangkan `nadiau` sebagai pemilik berhasil.

## Langkah 4: Menguji user di luar grup

```bash
sudo -u tamuu ls /srv/kolaborasi
sudo -u tamuu cat /srv/kolaborasi/rencana.txt
sudo -u tamuu touch /srv/kolaborasi/coba.txt
```

Ketiganya harus gagal dengan `Permission denied`. Walaupun `tamuu` mengetahui nama file, ia tidak memiliki bit `x` pada direktori untuk menembusnya.

## Langkah 5: Umask global untuk login shell

Selain skrip per grup, ubah default login shell di `/etc/login.defs` menjadi `007`. Periksa dulu nilai yang berlaku, lalu sunting dan verifikasi setelah login ulang.

```bash
su - tamuu
umask
exit
sudo grep -n 'UMASK' /etc/login.defs
sudo vim /etc/login.defs
```

```text
UMASK           007
```

```bash
ssh tamuu@localhost
umask
exit
```

Sekarang umask terbaca `0007`. Perlu dibedakan: `UMASK` di `/etc/login.defs` berlaku untuk login shell semua user, sedangkan skrip di `/etc/profile.d/` memberi `0007` hanya kepada anggota `tim_produk` pada shell interaktif. Keduanya boleh dipakai bersama.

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

## Langkah 6: Mencatat offboarding

Bila `prasetyou` keluar dari tim, cabut keanggotaannya dan minta ia login ulang agar daftar grupnya diperbarui.

```bash
sudo gpasswd -d prasetyou tim_produk
sudo -u prasetyou ls /srv/kolaborasi
```

Perintah terakhir tetap gagal karena `prasetyou` tidak lagi memiliki grup yang diizinkan. File miliknya tidak ikut hilang; bila datanya masih dibutuhkan, pindahkan kepemilikannya dengan `sudo chown nadiau:tim_produk <file>`.

## Pembersihan dan pemulihan

> [!CAUTION]
> Pembersihan menghapus direktori dan akun lab. Pastikan tidak ada data nyata di path atau nama tersebut, dan kembalikan `UMASK` di `/etc/login.defs` ke nilai semula bila VM dipakai lagi.

```bash
sudo rm -rf /srv/kolaborasi
sudo rm -f /etc/profile.d/tim_produk-umask.sh
sudo userdel -r nadiau
sudo userdel -r prasetyou
sudo userdel -r tamuu
sudo groupdel tim_produk
```

Pelajaran terkait: [Mengelola Permission File dari Command Line](/system-administration/052-mengelola-permission-file-dari-command-line), [Mengelola Permission Default dan Akses File](/system-administration/054-mengelola-permission-default-dan-akses-file), dan [Guided Exercise: Permission Default dan ACL](/system-administration/055-guided-exercise-permission-default-dan-acl).
