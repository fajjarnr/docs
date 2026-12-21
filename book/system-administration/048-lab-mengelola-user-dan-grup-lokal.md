# Lab: Mengelola User dan Grup Lokal

Lab ini merangkai seluruh pekerjaan identitas dalam satu skenario: kebijakan password untuk user baru, dua grup dengan hak berbeda, akun layanan tanpa login, serta pengujian dari sudut pandang masing-masing akun. Anda akan menerapkan hasilnya pada VM RHEL 9 dengan akses sudo.

Di lingkungan kelas RH124, jalankan `lab start users-review`, lalu `lab grade users-review` untuk menilai hasil, dan `lab finish users-review` di akhir. Pada VM lokal, gunakan kriteria verifikasi dan pembersihan di bawah.

## Tujuan

- Menetapkan default umur password di `/etc/login.defs` untuk akun baru.
- Membuat grup tambahan dengan GID tertentu dan grup lain dengan izin sudo penuh maupun terbatas.
- Membuat akun manusia, akun dengan kebijakan khusus, dan akun layanan ber-shell `/sbin/nologin`.
- Mengatur password awal, paksaan ganti password, dan kedaluwarsa akun.
- Membuktikan hak setiap akun dari identitasnya sendiri.

## Persiapan

Ambil snapshot VM bernama `sebelum-lab-07`. Pastikan grup `konsultan` dan `ops-team` serta nama `dimas`, `sinta`, `eka`, `rani`, `budi`, dan `sari` belum dipakai.

```bash
getent group konsultan ops-team || echo "Grup lab belum ada"
getent passwd dimas sinta eka rani budi sari || true
```

## Langkah 1: Default password untuk user baru

Ubah `PASS_MAX_DAYS` menjadi 30 di `/etc/login.defs`. Biarkan `PASS_MIN_DAYS` dan `PASS_WARN_AGE` sesuai nilai bawaan.

```bash
sudo grep -n 'PASS_MAX_DAYS' /etc/login.defs
sudo vim /etc/login.defs
```

```text
PASS_MAX_DAYS   30
PASS_MIN_DAYS   0
PASS_WARN_AGE   7
```

Perubahan ini hanya menyentuh akun yang dibuat setelahnya. Akun yang sudah ada tetap memakai aturan lama.

## Langkah 2: Membuat grup dan drop-in sudo

Buat `konsultan` dengan GID 35000 dan `ops-team` tanpa GID eksplisit. Grup `konsultan` mendapat hak penuh lewat drop-in, sedangkan `ops-team` hanya mendapat dua perintah pemeriksaan `sshd`.

```bash
sudo groupadd -g 35000 konsultan
sudo groupadd ops-team
sudo visudo -f /etc/sudoers.d/konsultan
sudo visudo -f /etc/sudoers.d/ops-team
```

Isi `/etc/sudoers.d/konsultan`:

```text
%konsultan ALL=(ALL) ALL
```

Isi `/etc/sudoers.d/ops-team`:

```text
Cmnd_Alias OPS_SSHD = /usr/bin/systemctl status sshd --no-pager, /usr/bin/journalctl -u sshd -n 50 --no-pager
%ops-team ALL=(root) OPS_SSHD
```

```bash
sudo chmod 0440 /etc/sudoers.d/konsultan /etc/sudoers.d/ops-team
ls -l /etc/sudoers.d/
sudo visudo -c
```

## Langkah 3: Membuat akun manusia dan akun layanan

Tiga akun konsultan memakai `konsultan` sebagai grup tambahan. Dua akun operasi masuk `ops-team`, dan `sari` menjadi akun layanan tanpa home dan tanpa login interaktif.

```bash
sudo useradd -G konsultan dimas
sudo useradd -G konsultan sinta
sudo useradd -G konsultan eka
sudo useradd -m -s /bin/bash -c "Rani Putri" -G ops-team rani
sudo useradd -m -s /bin/bash -c "Budi Santoso" -G ops-team budi
sudo useradd -r -s /sbin/nologin -c "Akun layanan sari" sari
id dimas sinta eka rani budi sari
getent group konsultan ops-team
```

## Langkah 4: Password, paksaan ganti, dan kedaluwarsa

Pasang password awal `redhat` untuk ketiga konsultan. Sistem tetap menampilkan `BAD PASSWORD`, tetapi password diterima saat diketik ulang. Paksa ganti password pada login pertama, tentukan kedaluwarsa 90 hari ke depan dengan `date`, dan berikan `sinta` aturan lebih ketat 15 hari. Untuk tim operasi, `rani` wajib mengganti password pada login pertama dengan batas 90 hari dan peringatan 14 hari, sedangkan akun `budi` kedaluwarsa pada 30 Juni 2027.

```bash
sudo passwd dimas
sudo passwd sinta
sudo passwd eka
sudo chage -d 0 dimas sinta eka
sudo chage -E $(date -d "+90 days" +%F) dimas sinta eka
sudo chage -M 15 sinta
sudo passwd rani
sudo passwd budi
sudo chage -d 0 rani
sudo chage -M 90 -m 1 -W 14 rani
sudo chage -E 2027-06-30 budi
sudo passwd -S sari
```

`chage` menerima beberapa nama akun dalam satu perintah, jadi tanggal kedaluwarsa yang sama bisa diterapkan sekaligus. Akun `sari` tidak diberi password sehingga statusnya tetap terkunci.

## Langkah 5: Menguji hak dari identitas masing-masing

Periksa aturan untuk setiap akun, lalu uji nyata. Sebagai `dimas`, perintah apa pun harus lolos. Sebagai `rani`, hanya status dan log `sshd` yang lolos; `cat /etc/shadow` harus ditolak. `sari` tidak boleh menjalankan sudo sama sekali.

```bash
sudo -l -U dimas
sudo -l -U rani
sudo -l -U sari
su - dimas
sudo id
exit
su - rani
sudo systemctl status sshd --no-pager
sudo cat /etc/shadow
exit
```

Perintah `sudo cat /etc/shadow` sebagai `rani` harus gagal dengan pesan bahwa akun tidak diizinkan menjalankan perintah itu. Untuk melihat prompt paksaan ganti password, login sekali sebagai `dimas` dengan password awal lalu ikuti permintaan password baru.

## Kriteria verifikasi

```bash
getent group konsultan ops-team
id dimas sinta eka rani budi sari
sudo passwd -S dimas
sudo passwd -S rani
sudo passwd -S budi
sudo passwd -S sari
sudo chage -l dimas
sudo chage -l sinta
sudo chage -l rani
sudo chage -l budi
sudo -l -U dimas
sudo -l -U rani
sudo -l -U sari
sudo visudo -c
ls -l /etc/sudoers.d/
```

Hasil yang diharapkan: `konsultan` beranggotakan tiga user dan `ops-team` beranggotakan `rani` serta `budi`; `sari` memakai `/sbin/nologin` dan status `LK`; `dimas`, `sinta`, `eka`, dan `rani` wajib mengganti password; `sinta` memiliki batas 15 hari; `budi` kedaluwarsa 30 Juni 2027; `dimas` boleh menjalankan apa pun; `rani` hanya dua perintah `sshd`; `sari` tanpa hak sudo; `visudo -c` melaporkan `parsed OK`; dan kedua drop-in dimiliki `root:root` dengan mode `0440`.

## Pembersihan dan pemulihan

Tutup semua sesi akun lab sebelum menghapusnya, lalu kembalikan `PASS_MAX_DAYS` ke nilai awal bila VM dipakai lagi.

```bash
sudo rm -f /etc/sudoers.d/konsultan /etc/sudoers.d/ops-team
sudo userdel -r dimas
sudo userdel -r sinta
sudo userdel -r eka
sudo userdel -r rani
sudo userdel -r budi
sudo userdel sari
sudo groupdel konsultan
sudo groupdel ops-team
sudo visudo -c
getent passwd dimas sinta eka rani budi sari || echo "Akun lab sudah dihapus"
getent group konsultan ops-team || echo "Grup lab sudah dihapus"
```

> [!CAUTION]
> `sudo userdel -r` menghapus akun beserta home directory tanpa konfirmasi. Pastikan tidak ada data yang masih diperlukan dan tidak ada proses yang berjalan atas nama akun tersebut.

Pelajaran terkait: [Mengelola Akun User Lokal](/system-administration/042-mengelola-akun-user-lokal), [Mengelola Akun Grup Lokal](/system-administration/044-mengelola-akun-grup-lokal), dan [Mengelola Password User](/system-administration/046-mengelola-password-user).
