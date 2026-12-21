# Lab: Mengelola User dan Grup Lokal

Anda diminta menyiapkan akses untuk tim operasi kecil di server RHEL 9. Tim membutuhkan satu grup, dua akun manusia dengan kebijakan password berbeda, satu akun layanan tanpa login, dan delegasi sudo yang terbatas.

## Tujuan

- Membuat grup dan akun user sesuai peran.
- Menerapkan masa berlaku password dan akun dengan `chage`.
- Membuat akun layanan dengan shell `/sbin/nologin`.
- Mendelegasikan sudo terbatas lewat drop-in.

## Persiapan

Gunakan VM RHEL 9 dengan akses sudo dan ambil snapshot bernama `sebelum-lab-07`. Pastikan nama `ops-team`, `rani`, `budi`, dan `sari` belum dipakai.

```bash
getent group ops-team || echo "Grup belum ada"
getent passwd rani budi sari || true
```

## Langkah 1: Membuat grup dan akun

Buat grup `ops-team`, dua akun manusia dengan home directory dan shell bash, serta satu akun layanan dengan shell `/sbin/nologin` dan opsi `-r`.

```bash
sudo groupadd ops-team
sudo useradd -m -s /bin/bash -c "Rani Putri" -G ops-team rani
sudo useradd -m -s /bin/bash -c "Budi Santoso" -G ops-team budi
sudo useradd -r -s /sbin/nologin -c "Akun layanan sari" sari
id rani budi sari
getent group ops-team
```

## Langkah 2: Mengatur password dan masa berlaku

Atur password awal untuk `rani` dan `budi`. Akun `sari` tidak diberi password sehingga statusnya terkunci.

```bash
sudo passwd rani
sudo passwd budi
sudo passwd -S sari
sudo chage -d 0 rani
sudo chage -M 90 -m 1 -W 14 rani
sudo chage -E 2027-06-30 budi
sudo chage -l rani
sudo chage -l budi
```

Persyaratan: `rani` wajib mengganti password pada login pertama, password maksimal berlaku 90 hari dengan peringatan 14 hari, dan akun `budi` kedaluwarsa pada 30 Juni 2027.

## Langkah 3: Membuat delegasi sudo terbatas

Buat drop-in `/etc/sudoers.d/ops-team` dengan `visudo -f`. Aturan hanya mengizinkan anggota `ops-team` memeriksa status `sshd` dan 50 baris terakhir log `sshd`.

```bash
sudo visudo -f /etc/sudoers.d/ops-team
```

```text
Cmnd_Alias OPS_SSHD = /usr/bin/systemctl status sshd --no-pager, /usr/bin/journalctl -u sshd -n 50 --no-pager
%ops-team ALL=(root) OPS_SSHD
```

Simpan, lalu pastikan mode dan sintaksnya benar.

```bash
sudo chmod 0440 /etc/sudoers.d/ops-team
ls -l /etc/sudoers.d/ops-team
sudo visudo -c
```

## Langkah 4: Menguji akses dari identitas user

Periksa aturan untuk setiap akun, lalu uji nyata sebagai `rani`: buka `su - rani`, ganti password saat diminta, jalankan perintah yang diizinkan dan yang ditolak, lalu `exit`.

```bash
sudo -l -U rani
sudo -l -U budi
sudo -l -U sari
su - rani
sudo systemctl status sshd --no-pager
sudo cat /etc/shadow
exit
```

Perintah `sudo cat /etc/shadow` sebagai `rani` harus ditolak. `sudo -l -U sari` harus menyatakan `sari` tidak boleh menjalankan sudo.

## Kriteria verifikasi

```bash
getent group ops-team
id rani budi sari
sudo passwd -S rani
sudo passwd -S budi
sudo passwd -S sari
sudo chage -l rani
sudo chage -l budi
sudo -l -U rani
sudo -l -U sari
sudo visudo -c
ls -l /etc/sudoers.d/ops-team
```

Hasil yang diharapkan: `rani` dan `budi` berada di grup `ops-team`; `sari` memakai `/sbin/nologin` dan password `LK`; `rani` wajib mengganti password dengan batas 90 hari; `budi` memiliki tanggal kedaluwarsa; aturan sudo hanya memuat dua perintah untuk `%ops-team`; `sari` tidak memiliki hak sudo; `visudo -c` melaporkan `parsed OK`; drop-in dimiliki `root:root` dengan mode `0440`.

## Pembersihan dan pemulihan

Tutup semua sesi `rani` sebelum menghapus akun.

> [!CAUTION]
> `sudo userdel -r` menghapus akun beserta home directory tanpa konfirmasi.

```bash
sudo rm /etc/sudoers.d/ops-team
sudo userdel -r rani
sudo userdel -r budi
sudo userdel sari
sudo groupdel ops-team
sudo visudo -c
getent passwd rani budi sari || echo "Akun lab sudah dihapus"
getent group ops-team || echo "Grup lab sudah dihapus"
```

Pelajaran terkait: [Mengelola Akun User Lokal](/system-administration/042-mengelola-akun-user-lokal), [Mengelola Akun Grup Lokal](/system-administration/044-mengelola-akun-grup-lokal), dan [Mengelola Password User](/system-administration/046-mengelola-password-user).
