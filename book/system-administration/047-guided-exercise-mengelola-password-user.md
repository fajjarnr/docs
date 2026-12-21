# Guided Exercise: Mengelola Password User

Latihan ini menyatukan dua cara mengunci akun, paksaan ganti password saat login pertama, penetapan umur password, dan kedaluwarsa akun yang dihitung dari tanggal hari ini. Anda juga akan melihat bahwa pengaturan bawaan hanya berlaku untuk user baru. Penguasaan konsep ada di [Mengelola Password User](/system-administration/046-mengelola-password-user).

Di lingkungan kelas RH124, jalankan `lab start users-password` dan `lab finish users-password`. Pada VM lokal, gunakan persiapan dan pembersihan di bawah.

## Tujuan dan persiapan

Setelah latihan ini Anda dapat mengunci dan membuka akun dengan `usermod`, memaksa penggantian password, menetapkan batas 90 hari, menghitung tanggal kedaluwarsa dengan `date`, dan mengubah default `/etc/login.defs`. Buat akun sementara `wulan` terlebih dahulu.

```bash
getent passwd wulan || echo "Akun wulan belum ada"
sudo useradd -m -s /bin/bash wulan
getent passwd wulan
```

## Langkah 1: Password awal dan statusnya

Pasang password awal, lalu baca statusnya. Password tidak ditampilkan saat diketik.

```bash
sudo passwd wulan
sudo passwd -S wulan
```

```text
wulan PS 2026-12-21 0 99999 7 -1 (Password set, SHA512 crypt.)
```

Status `PS` berarti password sudah aktif.

## Langkah 2: Mengunci dan membuka akun dengan usermod

`usermod -L` mencegah autentikasi password, sehingga percobaan `su` gagal. `usermod -U` mengembalikan akses. Berbeda dengan `passwd -l`, penguncian ini mengikuti entri akun, bukan hanya kolom password.

```bash
sudo usermod -L wulan
su - wulan
sudo usermod -U wulan
su - wulan
exit
```

```text
Password: kata-sandi-wulan
su: Authentication failure
```

Setelah dibuka, percobaan `su` kedua berhasil dan menampilkan prompt `wulan`.

## Langkah 3: Memaksa penggantian pada login pertama

Setel tanggal perubahan password ke nol agar sistem meminta password baru sebelum shell dibuka.

```bash
sudo chage -d 0 wulan
sudo chage -l wulan
```

Baris `Last password change` kini menampilkan `password must be changed`. Bila Anda login sebagai `wulan`, administrator memaksa penggantian password sebelum perintah lain dijalankan.

## Langkah 4: Menetapkan umur password

Terapkan batas maksimal 90 hari, minimum satu hari, dan peringatan 14 hari sebelum kedaluwarsa.

```bash
sudo chage -M 90 -m 1 -W 14 wulan
sudo chage -l wulan
```

Nilai `Maximum number of days between password change` harus 90, `Minimum` 1, dan `Number of days of warning` 14.

## Langkah 5: Mengunci password dengan passwd

Bandingkan dengan `passwd -l`, yang mengunci kolom password tanpa mengubah status akun secara keseluruhan.

```bash
sudo passwd -l wulan
sudo passwd -S wulan
sudo passwd -u wulan
sudo passwd -S wulan
```

Status berubah dari `PS` menjadi `LK`, lalu kembali ke `PS`.

## Langkah 6: Kedaluwarsa akun

Buat akun kedaluwarsa dengan `chage -E 0`, amati hasilnya, lalu cabut dengan `-E -1`. Akun kedaluwarsa menolak login, sedangkan password yang terkunci hanya menolak autentikasi password.

```bash
sudo chage -E 0 wulan
sudo chage -l wulan
sudo chage -E -1 wulan
sudo chage -l wulan
```

Untuk kedaluwarsa di masa depan, hitung tanggalnya dengan `date` agar tidak perlu menebak.

```bash
sudo date -d "+180 days" +%F
sudo chage -E $(date -d "+180 days" +%F) wulan
sudo chage -l wulan | grep "Account expires"
sudo chage -E -1 wulan
```

Nilai yang dikembalikan `date` bergantung pada tanggal sistem Anda, jadi pakai nilai yang muncul di terminal sendiri.

## Kriteria verifikasi

Lakukan pemeriksaan ini sebelum mencoba login sebagai `wulan` pada langkah berikutnya, karena login akan mengubah status password.

```bash
sudo passwd -S wulan
sudo chage -l wulan
```

Hasil yang diharapkan: status `PS`, `Last password change` menunjukkan `password must be changed`, masa berlaku maksimal 90 hari, peringatan 14 hari, dan `Account expires` kembali `never`.

## Langkah 7: Merasakan paksaan ganti password

Setelah verifikasi selesai, login sebagai `wulan` dengan password awal. Sistem akan meminta password lama, lalu password baru dua kali. Pada latihan RH124, password baru yang dipakai adalah `forsooth123`.

```console
[dimas@host ~]$ su - wulan
Password: kata-sandi-wulan
You are required to change your password immediately (administrator enforced)
Current password: kata-sandi-wulan
New password: forsooth123
Retype new password: forsooth123
[wulan@host ~]$
exit
```

Sekarang `chage -l wulan` akan menampilkan tanggal perubahan terakhir yang baru, bukan lagi `password must be changed`.

## Langkah 8: Default untuk user baru

Ubah `PASS_MAX_DAYS` di `/etc/login.defs` menjadi 180 agar semua akun baru mengikuti batas tersebut.

```bash
sudo grep -n 'PASS_MAX_DAYS' /etc/login.defs
sudo vim /etc/login.defs
```

```text
PASS_MAX_DAYS   180
PASS_MIN_DAYS   0
PASS_WARN_AGE   7
```

> [!IMPORTANT]
> Default password dan kedaluwarsa akun hanya berlaku untuk user baru. Akun yang sudah ada tetap memakai kebijakan yang berlaku saat dibuat, jadi ubah satu per satu dengan `chage` bila perlu.

## Pembersihan dan pemulihan

Hapus akun latihan beserta home directory-nya. Kembalikan `PASS_MAX_DAYS` ke nilai semula bila VM ini dipakai untuk latihan lain.

```bash
sudo userdel -r wulan
getent passwd wulan || echo "Akun wulan sudah dihapus"
```

> [!CAUTION]
> `sudo userdel -r wulan` menghapus akun dan `/home/wulan` tanpa konfirmasi. Pastikan tidak ada data yang masih diperlukan.

Pelajaran terkait: [Mengelola Password User](/system-administration/046-mengelola-password-user), [Mengelola Akun User Lokal](/system-administration/042-mengelola-akun-user-lokal), dan [Lab: Mengelola User dan Grup Lokal](/system-administration/048-lab-mengelola-user-dan-grup-lokal).
