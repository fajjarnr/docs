# Guided Exercise: Mengelola Akun User Lokal

Latihan ini memandu Anda membuat akun user lokal, memeriksa home directory dan isi `/etc/skel`, mengubah atribut akun, lalu memindahkan home directory. Anda memerlukan akses sudo. Pelajari konsepnya di [Mengelola Akun User Lokal](/system-administration/042-mengelola-akun-user-lokal).

## Tujuan dan persiapan

Setelah latihan ini Anda dapat membuat user dengan `useradd`, mengubah komentar dan shell dengan `usermod`, memindahkan home directory, serta menghapus akun dengan aman. Pastikan nama `rani` belum dipakai.

```bash
getent passwd rani || echo "Akun rani belum ada"
ls /etc/skel
```

## Langkah 1: Membuat akun user

Buat user `rani` dengan home directory, shell bash, dan komentar. Perhatikan bahwa akun ini belum memiliki password yang dapat dipakai login.

```bash
sudo useradd -m -s /bin/bash -c "Rani Putri" rani
getent passwd rani
id rani
```

## Langkah 2: Memeriksa home directory dan isi skel

Periksa bahwa home directory dibuat dan file awal dari `/etc/skel` ikut tersalin. File `.bashrc` dan `.bash_profile` adalah template yang dipakai setiap user baru.

```bash
ls -la /home/rani
ls -la /home/rani/.bashrc /home/rani/.bash_profile
sudo ls -la /etc/skel
```

## Langkah 3: Mengubah komentar dan shell

Ubah komentar akun, lalu ganti shell sementara ke `/bin/sh` dan periksa hasilnya. Setelah itu kembalikan shell ke `/bin/bash`.

```bash
sudo usermod -c "Rani Putri (Ops)" rani
sudo usermod -s /bin/sh rani
getent passwd rani
sudo usermod -s /bin/bash rani
```

Contoh output (nilai dapat berbeda):

```text
rani:x:1001:1001:Rani Putri (Ops):/home/rani:/bin/sh
```

## Langkah 4: Memindahkan home directory

Pindahkan home directory ke `/home/rani-baru` dengan opsi `-d` dan `-m`. Opsi `-m` memindahkan isi direktori lama, bukan hanya mengubah catatan di `/etc/passwd`.

```bash
sudo usermod -d /home/rani-baru -m rani
getent passwd rani
ls -la /home/rani-baru
ls -ld /home/rani 2>&1
```

`getent passwd rani` harus menunjuk ke `/home/rani-baru`, dan direktori lama seharusnya sudah tidak ada. Jika direktori lama masih ada, periksa pesan error dari `usermod`.

## Kriteria verifikasi

```bash
getent passwd rani
id rani
sudo ls -la /home/rani-baru/.bashrc
```

Hasil yang diharapkan: entri `rani` memiliki komentar `Rani Putri (Ops)`, shell `/bin/bash`, dan home `/home/rani-baru`; `id rani` menampilkan UID dan grup; file `.bashrc` ada di home baru.

## Pembersihan dan pemulihan

Hapus akun latihan beserta home directory barunya, lalu pastikan entri sudah hilang. Jika Anda ingin mempertahankan akun untuk latihan password, lewati langkah ini dan catat lokasi home barunya.

> [!CAUTION]
> `sudo userdel -r rani` menghapus akun dan home directory `/home/rani-baru` tanpa konfirmasi. Pastikan tidak ada data yang masih diperlukan.

```bash
sudo userdel -r rani
getent passwd rani || echo "Akun rani sudah dihapus"
ls -ld /home/rani-baru 2>&1
```

Pelajaran terkait: [Mengelola Akun User Lokal](/system-administration/042-mengelola-akun-user-lokal), [Mengelola Akun Grup Lokal](/system-administration/044-mengelola-akun-grup-lokal), dan [Mengelola Password User](/system-administration/046-mengelola-password-user).
