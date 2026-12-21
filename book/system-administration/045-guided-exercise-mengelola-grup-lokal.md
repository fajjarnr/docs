# Guided Exercise: Mengelola Grup Lokal

Latihan ini memandu Anda membuat grup lokal, menambahkan akun Anda sendiri ke grup tersebut, menguji keanggotaan dengan `newgrp`, mengganti nama grup, lalu membersihkan semuanya. Anda memerlukan akses sudo dan sebaiknya login sebagai user biasa, bukan root. Pelajari konsepnya di [Mengelola Akun Grup Lokal](/system-administration/044-mengelola-akun-grup-lokal).

## Tujuan dan persiapan

Setelah latihan ini Anda dapat membuat dan mengganti nama grup, menambah serta mengeluarkan anggota, dan memahami kapan perubahan keanggotaan berlaku. Pastikan nama `projectx` dan `projectx-dev` belum dipakai.

```bash
getent group projectx || echo "Grup projectx belum ada"
getent group projectx-dev || echo "Grup projectx-dev belum ada"
whoami
id
```

## Langkah 1: Membuat grup

Buat grup `projectx` lalu periksa GID dan daftar anggotanya.

```bash
sudo groupadd projectx
getent group projectx
```

Contoh output (nilai dapat berbeda):

```text
projectx:x:1003:
```

## Langkah 2: Menambahkan akun ke grup

Tambahkan akun Anda sendiri (`$USER`) ke grup sebagai anggota tambahan dengan `usermod -aG`. Periksa keanggotaan di database dan di sesi saat ini.

```bash
sudo usermod -aG projectx "$USER"
getent group projectx
id -nG "$USER"
id -nG
```

`getent group projectx` harus menampilkan nama Anda di kolom anggota. Namun `id -nG` pada shell yang sedang terbuka mungkin belum menampilkan `projectx`, karena keanggotaan dibaca saat login.

## Langkah 3: Menguji keanggotaan dengan newgrp

Jalankan `newgrp projectx` untuk memulai shell dengan grup tersebut sebagai grup primer sementara. Periksa `id -nG`, lalu keluar dengan `exit`.

```bash
newgrp projectx
id -nG
exit
```

Di dalam shell `newgrp`, `projectx` harus muncul sebagai grup aktif. Jika diminta password grup, batalkan dengan `Ctrl+C` dan periksa `sudo gpasswd -M "$USER" projectx`.

## Langkah 4: Mengganti nama grup

Ganti nama grup menjadi `projectx-dev`. Keanggotaan tetap terjaga karena GID tidak berubah.

```bash
sudo groupmod -n projectx-dev projectx
getent group projectx-dev
getent group projectx || echo "Nama lama sudah tidak ada"
```

## Kriteria verifikasi

```bash
getent group projectx-dev
id -nG "$USER"
newgrp projectx-dev
id -nG
exit
```

Hasil yang diharapkan: `getent group projectx-dev` menampilkan nama Anda sebagai anggota, `id -nG "$USER"` memuat `projectx-dev`, dan di dalam shell `newgrp` grup tersebut aktif.

## Pembersihan dan pemulihan

Keluarkan akun Anda dari grup, hapus grup, lalu verifikasi. Jika ada user lain yang ditambahkan selama latihan, keluarkan juga sebelum menghapus grup.

> [!CAUTION]
> `sudo groupdel projectx-dev` menghapus grup secara permanen. Pastikan grup bukan grup primer user mana pun dan tidak ada file yang masih membutuhkan GID tersebut.

```bash
sudo gpasswd -d "$USER" projectx-dev
sudo groupdel projectx-dev
getent group projectx-dev || echo "Grup sudah dihapus"
id -nG "$USER"
```

Jika `id -nG "$USER"` masih menampilkan `projectx-dev`, buka login shell baru; daftar grup di shell lama belum diperbarui.

Pelajaran terkait: [Menjelaskan Konsep User dan Grup](/system-administration/038-menjelaskan-konsep-user-dan-grup), [Mengelola Akun Grup Lokal](/system-administration/044-mengelola-akun-grup-lokal), dan [Lab: Mengelola User dan Grup Lokal](/system-administration/048-lab-mengelola-user-dan-grup-lokal).
