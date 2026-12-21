# Guided Exercise: Akses Superuser

Latihan ini memandu Anda memakai `sudo` untuk membaca file terproteksi, membuka shell root sementara, menjalankan perintah sebagai user lain, dan memeriksa kebijakan serta log sudo. Anda memerlukan akun user biasa yang terdaftar di aturan sudo, misalnya anggota grup `wheel`. Pelajari konsepnya di [Memperoleh Akses Superuser](/system-administration/040-memperoleh-akses-superuser).

## Tujuan dan persiapan

Setelah latihan ini Anda dapat memakai `sudo` dengan benar, membaca aturan yang berlaku, dan menemukan jejak audit perintah sudo. Pastikan Anda login sebagai user biasa yang dapat menjalankan `sudo`, bukan root.

```bash
whoami
id
sudo -l
```

`sudo -l` akan meminta password Anda sendiri jika cache autentikasi belum aktif, lalu menampilkan daftar perintah yang diizinkan.

## Langkah 1: Menjalankan perintah dengan sudo

Baca file log yang hanya dapat diakses root, lalu bandingkan dengan percobaan tanpa sudo. Percobaan tanpa sudo harus gagal dengan pesan permission denied.

```bash
tail -n 5 /var/log/secure
sudo tail -n 5 /var/log/secure
```

## Langkah 2: Membuka shell root sementara

Jalankan `sudo -i`, periksa identitas dan direktori kerja, lalu keluar. Shell ini adalah login shell root dengan environment root.

```bash
sudo -i
id
pwd
exit
```

Contoh output (nilai dapat berbeda):

```text
# id
uid=0(root) gid=0(root) groups=0(root) context=unconfined_u:unconfined_r:unconfined_t:s0-s0:c0.c1023
# pwd
/root
```

## Langkah 3: Menjalankan perintah sebagai user lain

Gunakan `sudo -u` untuk menjalankan perintah atas nama akun lain tanpa mengetahui password akun tersebut. Akun `chrony` tersedia di sistem RHEL 9 standar.

```bash
sudo -u chrony id
sudo -u chrony whoami
```

## Langkah 4: Memeriksa kebijakan sudo

Periksa aturan grup `wheel` dan isi direktori drop-in. Perintah berikut hanya membaca, tidak mengubah konfigurasi.

```bash
sudo grep -R '^%wheel' /etc/sudoers /etc/sudoers.d 2>/dev/null
ls -l /etc/sudoers.d/
sudo visudo -c
```

## Langkah 5: Memeriksa log sudo dan menghapus cache

Lihat jejak perintah sudo yang baru Anda jalankan, lalu hapus cache autentikasi dengan `sudo -k` agar sudo meminta password lagi.

```bash
sudo journalctl _COMM=sudo -n 10 --no-pager
sudo -k
sudo -l
```

## Kriteria verifikasi

- `sudo tail -n 5 /var/log/secure` berhasil, sedangkan `tail -n 5 /var/log/secure` tanpa sudo gagal.
- Di dalam `sudo -i`, `id` menunjukkan `uid=0(root)` dan `pwd` menunjukkan `/root`.
- `sudo -u chrony id` menampilkan UID akun `chrony`.
- `sudo visudo -c` melaporkan `parsed OK`.
- Setelah `sudo -k`, `sudo -l` meminta password lagi.

## Pembersihan dan pemulihan

Latihan ini tidak mengubah file sistem. Pastikan tidak ada shell root yang masih terbuka, lalu bersihkan cache sudo.

```bash
exit
sudo -k
```

Jika Anda membuka sesi root di terminal lain, tutup dengan `exit`. Tidak ada file atau akun yang perlu dihapus.

Pelajaran terkait: [Memperoleh Akses Superuser](/system-administration/040-memperoleh-akses-superuser), [Mengelola Akun User Lokal](/system-administration/042-mengelola-akun-user-lokal), dan [Lab: Mengelola User dan Grup Lokal](/system-administration/048-lab-mengelola-user-dan-grup-lokal).
