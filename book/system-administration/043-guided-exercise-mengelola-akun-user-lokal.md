# Guided Exercise: Mengelola Akun User Lokal

Latihan ini membuat beberapa akun, memasang password awal, mengubah komentar dan shell, memindahkan home directory, lalu menghapus salah satu akun beserta datanya. Anda memerlukan akses sudo. Konsepnya ada di [Mengelola Akun User Lokal](/system-administration/042-mengelola-akun-user-lokal).

Di lingkungan kelas RH124, jalankan `lab start users-user` sebelum mulai dan `lab finish users-user` setelah selesai. Pada VM lokal, gunakan langkah persiapan dan pembersihan di bawah.

## Tujuan dan persiapan

Setelah latihan ini Anda dapat membuat user, membaca entri yang dihasilkan di `/etc/passwd`, mengenali pesan peringatan password, mengubah atribut akun, dan menghapus akun dengan aman. Pastikan nama `raka`, `ayu`, dan `tama` belum dipakai.

```bash
getent passwd raka ayu tama || echo "Sebagian akun belum ada"
ls /etc/skel
```

## Langkah 1: Membuat akun pertama

Buat `raka` dengan home directory, shell bash, dan komentar. Periksa entri yang muncul di akhir `/etc/passwd`.

```bash
sudo -i
useradd -m -s /bin/bash -c "Raka Prakoso" raka
tail -n 3 /etc/passwd
id raka
```

Contoh output (nilai dapat berbeda):

```text
raka:x:1002:1002:Raka Prakoso:/home/raka:/bin/bash
```

## Langkah 2: Memasang password awal

Password belum aktif setelah `useradd`, jadi pasang sendiri. Password pendek memang memicu peringatan, tetapi tetap diterima saat diketik ulang oleh root.

```console
[root@host ~]# passwd raka
Changing password for user raka.
New password: redhat
BAD PASSWORD: The password is shorter than 8 characters
Retype new password: redhat
passwd: all authentication tokens updated successfully.
```

## Langkah 3: Membuat dua akun lagi

Tambahkan `ayu` dan `tama`, lalu beri keduanya password yang sama seperti sebelumnya.

```bash
useradd -m ayu
passwd ayu
useradd -m tama
passwd tama
tail -n 3 /etc/passwd
```

## Langkah 4: Mengisi komentar dan mengganti shell

Ubah kolom komentar `raka` dan `ayu`, lalu verifikasi. Setelah itu coba ganti shell `raka` ke `/bin/sh`, baca hasilnya, lalu kembalikan ke `/bin/bash`.

```bash
usermod -c "Raka Prakoso (Ops)" raka
usermod -c "Ayu Lestari" ayu
tail -n 3 /etc/passwd
usermod -s /bin/sh raka
getent passwd raka
usermod -s /bin/bash raka
```

```text
raka:x:1002:1002:Raka Prakoso (Ops):/home/raka:/bin/sh
ayu:x:1003:1003:Ayu Lestari:/home/ayu:/bin/bash
tama:x:1004:1004::/home/tama:/bin/bash
```

## Langkah 5: Memindahkan home directory

Pindahkan home `raka` ke `/home/raka-baru`. Opsi `-m` memindahkan isi direktori lama, bukan hanya menulis alamat baru ke `/etc/passwd`.

```bash
usermod -d /home/raka-baru -m raka
getent passwd raka
ls -la /home/raka-baru
ls -ld /home/raka 2>&1
```

Entri harus menunjuk ke `/home/raka-baru`, direktori lama seharusnya tidak ada lagi, dan file template dari `/etc/skel` seperti `.bashrc` serta `.bash_profile` tetap ikut. Bila direktori lama masih ada, baca pesan error dari `usermod`.

## Langkah 6: Menghapus akun beserta data

Hapus `tama` dengan `-r`, lalu pastikan entri dan home directorynya hilang.

```bash
userdel -r tama
tail -n 3 /etc/passwd
ls -ld /home/tama 2>&1
```

Perhatikan bahwa dua akun lain tidak terpengaruh. Menghapus tanpa `-r` akan meninggalkan direktori `/home/tama` dengan UID numerik tanpa nama.

## Kriteria verifikasi

```bash
getent passwd raka ayu tama
id raka
sudo ls -la /home/raka-baru/.bashrc
sudo passwd -S raka
```

Hasil yang diharapkan: `raka` memiliki komentar `Raka Prakoso (Ops)`, shell `/bin/bash`, dan home `/home/raka-baru`; `ayu` memiliki komentar `Ayu Lestari`; `tama` tidak lagi tercantum; `id raka` menampilkan UID dan grup; file `.bashrc` ada di home baru; status password `raka` adalah `PS`.

## Pembersihan dan pemulihan

Keluar dari shell root, lalu hapus akun latihan beserta home directory barunya.

```bash
exit
sudo userdel -r raka
sudo userdel -r ayu
getent passwd raka ayu tama || echo "Akun latihan sudah dihapus"
ls -ld /home/raka-baru /home/ayu 2>&1
```

> [!CAUTION]
> `sudo userdel -r` menghapus akun dan home directory tanpa konfirmasi. Pastikan tidak ada data yang masih diperlukan.

Pelajaran terkait: [Mengelola Akun User Lokal](/system-administration/042-mengelola-akun-user-lokal), [Mengelola Akun Grup Lokal](/system-administration/044-mengelola-akun-grup-lokal), dan [Mengelola Password User](/system-administration/046-mengelola-password-user).
