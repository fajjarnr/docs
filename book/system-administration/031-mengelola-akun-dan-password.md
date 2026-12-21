# Mengelola Akun dan Password

Setelah memahami file database akun, langkah berikutnya adalah membuat, mengubah, dan menghapus user serta grup dengan aman. Pelajaran ini membahas `useradd`, `usermod`, `userdel`, pengaturan password, grup lokal, serta dasar `su` dan `sudo` dengan prinsip least privilege.

## Membuat dan mengubah user

`useradd` membuat akun baru. Tanpa opsi, perintah ini tidak membuat home directory dan memakai shell default. Untuk user manusia, biasakan memberi home directory, shell, dan grup tambahan secara eksplisit.

```bash
useradd -m -s /bin/bash -c "Budi Santoso" -G developers budi
passwd budi
id budi
```

Opsi `-m` membuat home directory dan menyalin isi `/etc/skel` ke dalamnya. File seperti `.bashrc` dan `.bash_profile` menjadi template awal bagi setiap user baru. `usermod` mengubah akun yang sudah ada.

```bash
usermod -aG wheel budi
usermod -s /sbin/nologin budi
usermod -L budi
usermod -U budi
usermod -d /home/budi2 -m budi
```

Perhatikan `-aG`, bukan `-G` saja. `-G` tanpa `-a` mengganti seluruh daftar grup tambahan sehingga keanggotaan lama hilang. Perubahan grup baru berlaku pada sesi login berikutnya, bukan pada terminal yang sedang terbuka. `userdel -r` menghapus akun beserta home directory dan mail spool. Tanpa `-r`, file milik user tertinggal dengan UID lama dan bisa ikut menjadi milik user lain bila UID dipakai ulang.

## Password dan masa berlaku

Root dapat mengubah password user lain tanpa mengetahui password lama, serta mengunci atau membuka status password. `chage` mengatur masa berlaku password, penting untuk akun layanan dan akun bersama yang harus dirotasi.

```bash
passwd -S budi
passwd -l budi
passwd -u budi
passwd -e budi
chage -l budi
chage -M 90 -W 14 budi
chage -E 2027-01-01 budi
chage -d 0 budi
```

Perintah `passwd -e` dan `chage -d 0` sama-sama memaksa user mengganti password pada login berikutnya. Akun layanan seperti user aplikasi web sebaiknya memakai shell `/sbin/nologin` dan password terkunci, karena login interaktif tidak dibutuhkan.

## Grup lokal

```bash
groupadd developers
groupmod -n devs developers
groupdel developers
```

Grup tidak dapat dihapus selama masih menjadi grup primer salah satu user. Jika grup hanya dipakai sebagai grup tambahan, penghapusan membersihkan keanggotaan secara otomatis, tetapi file milik grup tersebut akan menampilkan GID tanpa nama. Periksa dengan `find / -gid <GID>` sebelum menghapus.

## su, sudo, dan least privilege

`su` berpindah ke user lain dan meminta password user tujuan; `su -` memuat environment login penuh. `sudo` menjalankan satu perintah sebagai root sesuai kebijakan di `/etc/sudoers` dan `/etc/sudoers.d/`. Di RHEL 9, anggota grup `wheel` mendapat hak sudo penuh dari baris default. Berikan akses sesuai peran, dan jangan mengedit `/etc/sudoers` langsung; gunakan `visudo` atau file terpisah.

```bash
su - budi
sudo systemctl restart sshd
echo 'budi ALL=(ALL) ALL' > /etc/sudoers.d/budi
chmod 0440 /etc/sudoers.d/budi
visudo -c
```

Sebelum menghapus user, cari file yang dimilikinya dan periksa proses yang masih berjalan atas namanya. Hentikan proses, pindahkan file yang dibutuhkan dengan `chown`, baru jalankan `userdel -r`.

```bash
find / -xdev -user budi -ls 2>/dev/null
ps -u budi
```

Berikan hak paling kecil yang cukup. Jangan menambahkan user ke `wheel` hanya karena diminta cepat, dan jangan membiarkan akun lama tetap aktif setelah tidak dipakai.

## Ringkasan

- Buat user manusia dengan `useradd -m` dan tambahkan grup memakai `usermod -aG`.
- Atur masa berlaku password dengan `chage`, dan kunci password akun layanan.
- Berikan sudo berdasarkan peran lewat `/etc/sudoers.d/` dan uji dengan `visudo -c`.
- Bersihkan proses dan file milik user sebelum menjalankan `userdel -r`.
