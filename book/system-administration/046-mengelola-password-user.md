# Mengelola Password User

Password user disimpan sebagai hash di `/etc/shadow`, bukan di `/etc/passwd`. Administrator mengatur password awal, memaksa penggantian, mengatur masa berlaku, serta mengunci akun yang tidak dipakai. Pelajaran ini membahas `passwd`, `chage`, dan kebijakan default di `/etc/login.defs`.

## Isi /etc/shadow dan status password

Setiap baris `/etc/shadow` berisi nama login, hash password, tanggal perubahan terakhir, minimum hari, maksimum hari, hari peringatan, hari nonaktif, tanggal kedaluwarsa akun, dan kolom cadangan. File ini hanya dapat dibaca root. Jangan menyalin atau menampilkan hash password ke tempat yang tidak aman.

```bash
sudo passwd -S rani
sudo chage -l rani
```

Contoh output (nilai dapat berbeda):

```text
rani PS 2026-12-21 0 99999 7 -1 (Password set, SHA512 crypt.)
Last password change                                    : Dec 21, 2026
Password expires                                        : never
Password inactive                                       : never
Account expires                                         : never
Minimum number of days between password change          : 0
Maximum number of days between password change          : 99999
Number of days of warning before password expires       : 7
```

Status `PS` berarti password aktif, `LK` berarti terkunci, dan `NP` berarti tanpa password. Hash pada RHEL 9 umumnya memakai SHA512.

## Mengatur dan mengganti password

User biasa mengganti password sendiri dengan `passwd`, yang meminta password lama. Root dapat mengganti password user lain dengan `sudo passwd rani` tanpa mengetahui password lama. Opsi `-e` memaksa user mengganti password pada login berikutnya, `-l` mengunci password, `-u` membuka kunci, dan `-d` menghapus password.

```bash
sudo passwd rani
sudo passwd -e rani
sudo passwd -l rani
sudo passwd -u rani
sudo passwd -S rani
```

> [!WARNING]
> `passwd -l` mengunci autentikasi password, tetapi tidak memblokir login dengan kunci SSH. Untuk menolak semua login, gunakan `chage -E 0`. Opsi `passwd -d` menghapus password dan hanya boleh dipakai pada akun yang memang harus tanpa password, misalnya untuk konsol lab terisolasi.

## Mengatur masa berlaku dengan chage

`chage` mengatur masa berlaku password dan akun. `-M` menetapkan jumlah hari maksimum password berlaku, `-m` jumlah hari minimum sebelum password boleh diganti, `-W` hari peringatan sebelum kedaluwarsa, `-I` hari setelah kedaluwarsa sebelum akun dinonaktifkan, dan `-E` tanggal kedaluwarsa akun (format `YYYY-MM-DD` atau jumlah hari sejak 1 Januari 1970).

```bash
sudo chage -M 90 -m 1 -W 14 rani
sudo chage -I 7 rani
sudo chage -E 2027-12-31 rani
sudo chage -d 0 rani
sudo chage -l rani
```

`chage -d 0` mengatur tanggal perubahan terakhir ke nol sehingga user wajib mengganti password pada login berikutnya. Nilai `-1` pada `-E` mencabut tanggal kedaluwarsa akun.

## Kebijakan default password

`/etc/login.defs` menyimpan default untuk akun baru, termasuk `PASS_MAX_DAYS`, `PASS_MIN_DAYS`, `PASS_WARN_AGE`, dan `ENCRYPT_METHOD`. Perubahan di file ini hanya berlaku untuk akun yang dibuat setelahnya, jadi akun lama harus disesuaikan dengan `chage`.

```bash
grep -E '^(PASS_|ENCRYPT_METHOD)' /etc/login.defs
```

Kebijakan kompleksitas password dan penguncian setelah percobaan gagal diatur oleh PAM. Di RHEL 9, konfigurasi PAM dikelola dengan `authselect`; jangan mengedit file di `/etc/pam.d/` secara manual. Periksa status akun dengan `sudo faillock --user rani` bila fitur faillock diaktifkan.

## Checklist

- [ ] Membaca status password dengan `passwd -S` dan masa berlaku dengan `chage -l`.
- [ ] Mengganti password user lain dengan `sudo passwd <user>`.
- [ ] Memaksa penggantian password dengan `passwd -e` atau `chage -d 0`.
- [ ] Mengatur `-M`, `-m`, `-W`, dan `-E` sesuai kebijakan akun.
- [ ] Membedakan kunci password (`passwd -l`) dari akun kedaluwarsa (`chage -E 0`).

Pelajaran terkait: [Memperoleh Akses Superuser](/system-administration/040-memperoleh-akses-superuser), [Mengelola Akun User Lokal](/system-administration/042-mengelola-akun-user-lokal), dan [Guided Exercise: Mengelola Password User](/system-administration/047-guided-exercise-mengelola-password-user).
