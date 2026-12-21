# Guided Exercise: Mengelola Password User

Latihan ini memandu Anda mengatur password awal, memaksa penggantian password, menetapkan masa berlaku, serta mengunci dan membuka akun. Anda memerlukan akses sudo. Pelajari konsepnya di [Mengelola Password User](/system-administration/046-mengelola-password-user).

## Tujuan dan persiapan

Setelah latihan ini Anda dapat mengatur password user lain, membaca status password, dan menerapkan kebijakan `chage`. Buat akun sementara `pwlab`.

```bash
getent passwd pwlab || echo "Akun pwlab belum ada"
sudo useradd -m -s /bin/bash pwlab
getent passwd pwlab
```

## Langkah 1: Mengatur password awal

Jalankan `sudo passwd pwlab`, lalu ketik password sementara yang kuat dua kali. Password tidak tampil di layar saat diketik.

```bash
sudo passwd pwlab
sudo passwd -S pwlab
```

Contoh output (nilai dapat berbeda):

```text
pwlab PS 2026-12-21 0 99999 7 -1 (Password set, SHA512 crypt.)
```

Status `PS` menunjukkan password sudah aktif.

## Langkah 2: Memaksa penggantian password

Atur agar password harus diganti pada login pertama, lalu periksa hasilnya dengan `chage -l`.

```bash
sudo chage -d 0 pwlab
sudo chage -l pwlab
```

Baris `Last password change` harus menampilkan `password must be changed`. Jika Anda login sebagai `pwlab`, sistem akan meminta password baru sebelum masuk ke shell.

## Langkah 3: Menetapkan masa berlaku password

Terapkan kebijakan password maksimal 90 hari dengan peringatan 14 hari sebelum kedaluwarsa. Periksa kembali hasilnya.

```bash
sudo chage -M 90 -m 1 -W 14 pwlab
sudo chage -l pwlab
```

Nilai `Maximum number of days between password change` harus 90, `Minimum` 1, dan `Number of days of warning` 14.

## Langkah 4: Mengunci dan membuka password

Kunci password dengan `passwd -l`, periksa statusnya, lalu buka kembali dengan `passwd -u`.

```bash
sudo passwd -l pwlab
sudo passwd -S pwlab
sudo passwd -u pwlab
sudo passwd -S pwlab
```

## Langkah 5: Menguji akun kedaluwarsa

Buat akun kedaluwarsa dengan `chage -E 0`, lalu cabut dengan `chage -E -1`. Akun kedaluwarsa menolak login, sedangkan password terkunci hanya menolak autentikasi password.

```bash
sudo chage -E 0 pwlab
sudo chage -l pwlab
sudo chage -E -1 pwlab
sudo chage -l pwlab
```

## Kriteria verifikasi

```bash
sudo passwd -S pwlab
sudo chage -l pwlab
```

Hasil yang diharapkan: status `PS`, `Last password change` menunjukkan `password must be changed`, masa berlaku maksimal 90 hari, peringatan 14 hari, dan `Account expires` kembali `never`.

## Pembersihan dan pemulihan

Hapus akun latihan beserta home directory-nya. Jika akun sempat dikunci, tidak perlu dibuka karena akun akan dihapus.

> [!CAUTION]
> `sudo userdel -r pwlab` menghapus akun dan home directory `/home/pwlab` tanpa konfirmasi. Pastikan tidak ada data yang masih diperlukan.

```bash
sudo userdel -r pwlab
getent passwd pwlab || echo "Akun pwlab sudah dihapus"
```

Pelajaran terkait: [Mengelola Password User](/system-administration/046-mengelola-password-user), [Mengelola Akun User Lokal](/system-administration/042-mengelola-akun-user-lokal), dan [Lab: Mengelola User dan Grup Lokal](/system-administration/048-lab-mengelola-user-dan-grup-lokal).
