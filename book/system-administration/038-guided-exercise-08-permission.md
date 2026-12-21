# Guided Exercise 08: Mengatur Permission dan ACL

Latihan ini mempraktikkan perubahan mode numerik dan simbolik, pemilik dan grup, setgid, sticky bit, serta ACL. Anda akan menguji setiap perubahan dari beberapa identitas user agar perbedaan antara izin yang tertulis dan akses yang benar-benar terjadi terlihat jelas. Latihan ini mempraktikkan konsep dari [Permission Dasar dan Umask](/system-administration/035-permission-dasar) dan [Special Bits dan ACL](/system-administration/036-special-bits-dan-acl).

## Tujuan dan persiapan

Anda perlu akses sudo di mesin lab. Latihan akan membuat tiga akun sementara `andiu`, `budiu` (grup `tima`), dan `sitib` (grup `timb`), serta direktori `/srv/latihan8`. Periksa dulu agar objek tersebut belum ada. Akun latihan memakai shell `/sbin/nologin` dan tanpa home directory karena hanya dipakai untuk pengujian.

## Langkah

1. Siapkan grup, user, dan direktori kerja.

```bash
sudo groupadd -f tima
sudo groupadd -f timb
id andiu || sudo useradd -M -s /sbin/nologin -G tima andiu
id budiu || sudo useradd -M -s /sbin/nologin -G tima budiu
id sitib || sudo useradd -M -s /sbin/nologin -G timb sitib
sudo mkdir -p /srv/latihan8/materi /srv/latihan8/drop
```

2. Atur direktori materi dengan setgid dan mode numerik.

```bash
sudo chown root:tima /srv/latihan8/materi
sudo chmod 2770 /srv/latihan8/materi
ls -ld /srv/latihan8/materi
```

Tanda `s` pada posisi grup menunjukkan setgid aktif. Tambahkan ACL default agar file baru bisa ditulis anggota grup dan tidak terbuka untuk other.

```bash
sudo setfacl -d -m g::rwx -m o::--- /srv/latihan8/materi
getfacl -p /srv/latihan8/materi
```

3. Uji pewarisan grup dan izin tulis.

```bash
sudo -u andiu bash -c 'umask 0007; echo data > /srv/latihan8/materi/andiu.txt'
ls -l /srv/latihan8/materi/andiu.txt
sudo -u budiu bash -c 'echo tambahan >> /srv/latihan8/materi/andiu.txt'
sudo -u sitib ls /srv/latihan8/materi
```

Dua perintah pertama harus berhasil dan file dimiliki grup `tima` dengan izin `rw-rw----`. Perintah terakhir harus ditolak.

4. Beri `sitib` akses baca lewat ACL tanpa memasukkannya ke grup `tima`. Izinkan masuk direktori, beri akses baca pada file yang sudah ada, lalu tetapkan default ACL untuk file berikutnya.

```bash
sudo setfacl -m u:sitib:r-X /srv/latihan8/materi
sudo setfacl -m u:sitib:r-- /srv/latihan8/materi/andiu.txt
sudo setfacl -d -m u:sitib:r-- /srv/latihan8/materi
sudo -u sitib ls /srv/latihan8/materi
sudo -u sitib sh -c 'cat /srv/latihan8/materi/andiu.txt'
sudo -u sitib sh -c 'echo coba >> /srv/latihan8/materi/andiu.txt'
```

Perintah tulis terakhir harus ditolak. Periksa mask dengan `getfacl` bila hasil baca tidak sesuai harapan.

5. Atur direktori drop dengan sticky bit dan setgid, lalu uji penghapusan.

```bash
sudo chown root:tima /srv/latihan8/drop
sudo chmod 3770 /srv/latihan8/drop
sudo -u andiu touch /srv/latihan8/drop/andiu.txt
sudo -u budiu rm /srv/latihan8/drop/andiu.txt
sudo -u andiu rm /srv/latihan8/drop/andiu.txt
```

Penghapusan oleh `budiu` harus gagal dengan pesan `Operation not permitted` meskipun `budiu` berada di grup `tima`. Penghapusan oleh pemilik file berhasil. Contoh perubahan simbolik: `sudo chmod g-w /srv/latihan8/drop` lalu kembalikan dengan `sudo chmod g+w /srv/latihan8/drop`.

## Verifikasi

```bash
ls -ld /srv/latihan8/materi /srv/latihan8/drop
getfacl -p /srv/latihan8/materi
sudo -u sitib sh -c 'cat /srv/latihan8/materi/andiu.txt'
sudo -u budiu rm /srv/latihan8/drop/andiu.txt
```

Contoh output (nilai dapat berbeda):

```text
$ ls -ld /srv/latihan8/materi /srv/latihan8/drop
drwxrws---+ 2 root tima 6 Dec 21 09:00 /srv/latihan8/materi
drwxrws--T. 2 root tima 6 Dec 21 09:00 /srv/latihan8/drop
$ id budiu
uid=1002(budiu) gid=1002(budiu) groups=1002(budiu),1001(tima)
```

Kriteria berhasil: mode direktori materi `2770`, mode drop `3770`, file baru mewarisi grup `tima`, `sitib` bisa membaca tetapi tidak menulis, dan `budiu` tidak bisa menghapus file milik `andiu`.

> [!TIP]
> Uji setiap aturan dari identitas user dengan `sudo -u` dan periksa `getfacl` setelah perubahan, jangan hanya mengandalkan tampilan `ls -l`.

## Troubleshooting dan pembersihan

Jika user tidak mendapat grup yang diharapkan, periksa `id andiu` dan pastikan `sudo -u` dipakai, bukan shell lama yang belum login ulang. Jika ACL tidak memberi hasil, jalankan `getfacl` dan periksa baris `mask`. Setelah selesai, bersihkan:

> [!CAUTION]
> `sudo rm -rf /srv/latihan8` menghapus seluruh isi direktori latihan tanpa konfirmasi. Pastikan path tersebut benar dan hanya berisi objek latihan sebelum menjalankannya.

```bash
sudo rm -rf /srv/latihan8
sudo userdel andiu
sudo userdel budiu
sudo userdel sitib
sudo groupdel tima
sudo groupdel timb
```

Pelajaran terkait: [Special Bits dan ACL](/system-administration/036-special-bits-dan-acl), [Merancang Permission Direktori Bersama](/system-administration/037-permission-direktori-bersama), dan [Lab 08: Direktori Kolaborasi Tim](/system-administration/039-lab-08-direktori-kolaborasi).
