# Guided Exercise: Permission Default dan ACL

Latihan ini membangun direktori bersama yang secara otomatis memberi grup yang tepat kepada file baru, lalu menguji bagaimana umask, ACL, dan sticky bit saling memengaruhi akses. Anda juga akan membuat umask permanen untuk satu akun dan membuktikan efeknya setelah login ulang. Anda memerlukan akses sudo.

Di lingkungan kelas RH124, jalankan `lab start perms-default` dan `lab finish perms-default`. Pada VM lokal, gunakan persiapan dan pembersihan di bawah.

## Tujuan dan persiapan

Setelah latihan Anda dapat mengatur izin default, memberi akses tambahan lewat ACL, membatasi penghapusan dengan sticky bit, dan membuat umask bertahan lintas sesi. Siapkan objek latihan bila belum ada.

```bash
sudo groupadd -f tima timb
id andika &>/dev/null || sudo useradd -M -s /sbin/nologin -G tima andika
id bayu &>/dev/null || sudo useradd -M -s /sbin/nologin -G tima bayu
id sitina &>/dev/null || sudo useradd -M -s /sbin/nologin -G timb sitina
sudo mkdir -p /srv/latihan-acl/tukar
```

## Langkah 1: Umask awal dan mode bawaan

Sebelum mengubah apa pun, lihat umask yang dipakai session dan mode yang dihasilkan.

```bash
umask
mkdir -p /tmp/latihan-umask
touch /tmp/latihan-umask/awal
mkdir /tmp/latihan-umask/direktori
ls -l /tmp/latihan-umask/awal
ls -ld /tmp/latihan-umask/direktori
```

Dengan umask `0022`, file menjadi `644` dan direktori `755`.

## Langkah 2: Menyetel setgid dan default ACL

Ubah grup pemilik direktori utama menjadi `tima` dan buka izin tulis grup. Perhatikan bahwa mengganti grup direktori saja tidak membuat file baru mengikuti grup itu; file tetap memakai grup primer pembuatnya.

```bash
sudo chown root:tima /srv/latihan-acl
sudo chmod 770 /srv/latihan-acl
sudo -u andika touch /srv/latihan-acl/sebelum-setgid.txt
ls -l /srv/latihan-acl/sebelum-setgid.txt
```

```text
-rw-r--r--. 1 andika andika 0 Dec 21 09:00 /srv/latihan-acl/sebelum-setgid.txt
```

Sekarang pasang setgid agar file baru mewarisi grup direktori, lalu tambahkan default ACL agar anggota grup dapat menulis dan other tertutup.

```bash
sudo chmod 2770 /srv/latihan-acl
sudo -u andika touch /srv/latihan-acl/sesudah-setgid.txt
ls -l /srv/latihan-acl/sesudah-setgid.txt
sudo setfacl -d -m g::rwx -m o::--- /srv/latihan-acl
ls -ld /srv/latihan-acl
getfacl -p /srv/latihan-acl
```

```text
-rw-r--r--. 1 andika tima 0 Dec 21 09:00 /srv/latihan-acl/sesudah-setgid.txt
```

## Langkah 3: Umask dan pewarisan grup

Uji bahwa file baru mendapat grup `tima` berkat setgid, dan bahwa umask `0007` membuat anggota grup dapat menulis.

```bash
sudo -u andika bash -c 'umask 0007; echo data > /srv/latihan-acl/andika.txt'
ls -l /srv/latihan-acl/andika.txt
sudo -u bayu bash -c 'echo tambahan >> /srv/latihan-acl/andika.txt'
```

```text
$ ls -l /srv/latihan-acl/andika.txt
-rw-rw----+ 1 andika tima 5 Dec 21 09:00 /srv/latihan-acl/andika.txt
```

Bandingkan dengan `umask 0027`, yang menghasilkan file `640`: grup hanya membaca. Perubahan umask hanya berlaku pada shell tempat perintah itu dijalankan.

## Langkah 4: Memberi akses baca kepada user luar grup

`sitina` tidak termasuk `tima`, tetapi bisa diberi akses tambahan lewat ACL tanpa mengubah keanggotaan grup.

```bash
sudo setfacl -m u:sitina:r-X /srv/latihan-acl
sudo setfacl -m u:sitina:r-- /srv/latihan-acl/andika.txt
sudo -u sitina cat /srv/latihan-acl/andika.txt
sudo -u sitina bash -c 'echo coba >> /srv/latihan-acl/andika.txt'
```

`sitina` harus bisa membaca isi file, tetapi penulisan ditolak. Periksa `getfacl /srv/latihan-acl/andika.txt` dan pastikan baris `mask` mengizinkan `r` untuk named user.

## Langkah 5: Membatasi penghapusan dengan sticky bit

```bash
sudo chown root:tima /srv/latihan-acl/tukar
sudo chmod 3770 /srv/latihan-acl/tukar
sudo -u andika touch /srv/latihan-acl/tukar/andika.txt
sudo -u bayu rm /srv/latihan-acl/tukar/andika.txt
sudo -u andika rm /srv/latihan-acl/tukar/andika.txt
```

Penghapusan oleh `bayu` gagal dengan `Operation not permitted` walaupun ia anggota `tima`. Pemilik file berhasil menghapus file sendiri.

## Langkah 6: Umask permanen untuk satu akun

Umask di shell berlaku sampai logout. Agar `andika` selalu memakai `0007`, tambahkan baris ke `.bashrc`-nya, lalu buat sesi baru untuk membuktikannya.

```bash
sudo sh -c 'echo "umask 0007" >> /home/andika/.bashrc'
sudo -u andika umask
```

Nilai masih terlihat lama pada shell yang sudah berjalan. Buka login shell baru sebagai `andika` dengan `su - andika` atau SSH, lalu jalankan `umask` lagi; sekarang harus muncul `0007`. File baru yang dibuat di direktori bersama akan bermode `660` dan bergrup `tima`.

```bash
su - andika
umask
touch /srv/latihan-acl/dari-login-baru
ls -l /srv/latihan-acl/dari-login-baru
exit
```

Pada latihan RH124, semua shell `operator1` dan `student` harus ditutup sebelum perintah `lab finish`; shell yang tertinggal membuat skrip gagal.

## Kriteria verifikasi

```bash
ls -ld /srv/latihan-acl /srv/latihan-acl/tukar
getfacl -p /srv/latihan-acl/andika.txt
sudo -u sitina cat /srv/latihan-acl/andika.txt
sudo -u bayu rm /srv/latihan-acl/tukar/andika.txt
```

Kriteria lulus: direktori utama bermode `2770` dengan default ACL, direktori `tukar` bermode `3770`, `sitina` dapat membaca tetapi tidak menulis, `bayu` tidak dapat menghapus file milik `andika`, dan umask baru `andika` terbaca `0007` pada login shell.

## Pembersihan dan pemulihan

> [!CAUTION]
> `sudo rm -rf /srv/latihan-acl` menghapus seluruh isi direktori latihan. Pastikan path tersebut benar sebelum menjalankannya.

```bash
sudo rm -rf /srv/latihan-acl /tmp/latihan-umask
sudo userdel andika
sudo userdel bayu
sudo userdel sitina
sudo groupdel tima
sudo groupdel timb
```

Pelajaran terkait: [Mengelola Permission Default dan Akses File](/system-administration/054-mengelola-permission-default-dan-akses-file), [Mengelola Permission File dari Command Line](/system-administration/052-mengelola-permission-file-dari-command-line), dan [Lab: Mengontrol Akses File](/system-administration/056-lab-mengontrol-akses-file).
