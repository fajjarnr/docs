# Menjelaskan Konsep User dan Grup

Setiap proses di RHEL 9 berjalan atas nama sebuah user, dan setiap berkas memiliki user pemilik. Karena itu akun user menjadi batas keamanan antara orang dan program: proses hanya bisa membuka berkas yang diizinkan bagi user yang menjalankannya. Pelajaran ini membahas identitas user, database akun lokal, perbedaan UID dan GID, serta peran grup.

## Apa itu user

Sebuah akun user memberi identitas yang bisa dikenali manusia lewat username, tetapi sistem membedakan akun memakai nomor unik bernama UID. Pada sebagian besar akun manusia, password dipakai untuk membuktikan bahwa orang yang login adalah pemilik akun itu.

Ada tiga jenis akun:

- Superuser bernama `root` dengan UID 0. Akun ini memiliki akses penuh ke sistem.
- System user dipakai proses yang menyediakan layanan pendukung. Proses semacam ini, yang disebut daemon, umumnya tidak perlu berjalan sebagai superuser. Akun tidak privileged dipakai untuk memisahkan berkas dan sumber daya antarlayanan serta dari user biasa. Akun ini tidak dipakai untuk login interaktif.
- Regular user dipakai untuk pekerjaan sehari-hari dan memiliki akses terbatas, seperti halnya system user.

Perintah `id` tanpa argumen menampilkan identitas user yang sedang login. Dengan argumen username, perintah yang sama menampilkan identitas user lain:

```bash
id
id rani
id -nG rani
```

Contoh output (nilai dapat berbeda):

```text
uid=1001(rani) gid=1001(rani) groups=1001(rani),10(wheel),1002(developers) context=unconfined_u:unconfined_r:unconfined_t:s0-s0:c0.c1023
```

Kolom `context` berasal dari SELinux. Yang paling relevan di sini adalah `uid`, `gid` untuk grup primer, dan daftar `groups` untuk seluruh keanggotaan.

Untuk melihat pemilik berkas, pakai `ls -l`. Untuk melihat pemilik direktori alih-alih isinya, pakai `ls -ld`:

```bash
ls -l laporan.txt
ls -ld ~/Documents
```

Kolom ketiga pada keluaran adalah username pemilik. Sementara itu, `ps` menampilkan proses. Secara bawaan hanya proses dalam shell saat ini yang muncul. Opsi `-a` menampilkan semua proses yang memiliki terminal, dan `-u` menampilkan user yang menjalankan proses. Kolom pertama pada `ps -au` adalah username.

```bash
ps
ps -au
ps -u rani
```

## Database akun lokal

Sistem menerjemahkan nama user ke UID dan nama grup ke GID lewat database identitas. Secara bawaan, RHEL menyimpan data akun lokal dalam berkas teks di `/etc`.

`/etc/passwd` berisi satu baris per user dengan tujuh kolom yang dipisahkan titik dua:

```text
rani:x:1001:1001:Rani Putri:/home/rani:/bin/bash
```

Arti masing-masing kolom:

1. `rani`, username.
2. `x`, penanda bahwa password terenkripsi dahulu disimpan di sini. Kini nilainya hanya placeholder.
3. `1001`, UID akun.
4. `1001`, GID grup primer akun.
5. `Rani Putri`, komentar, deskripsi, atau nama lengkap.
6. `/home/rani`, home directory dan direktori kerja awal saat login shell dimulai.
7. `/bin/bash`, shell yang dijalankan saat login. Akun tertentu memakai `/sbin/nologin` untuk melarang login interaktif.

`/etc/shadow` hanya dapat dibaca root dan menyimpan hash password beserta informasi masa berlaku. `/etc/group` berisi empat kolom untuk setiap grup:

```text
developers:x:1002:rani,andi
```

Kolom-kolomnya berturut-turut adalah nama grup, kolom password grup yang sudah usang dan kini menjadi placeholder, GID, serta daftar user yang menjadi anggota tambahan. `/etc/gshadow` menyimpan password grup dan administrator grup.

Gunakan `getent` untuk menanyakan sumber identitas yang sedang aktif. Hasilnya tetap benar bila kelak sistem terhubung ke LDAP atau SSSD, sehingga jangan bergantung hanya pada `cat /etc/passwd`:

```bash
getent passwd root
getent group wheel
getent passwd rani
```

Contoh output (nilai dapat berbeda):

```text
root:x:0:0:root:/root:/bin/bash
wheel:x:10:rani
rani:x:1001:1001:Rani Putri:/home/rani:/bin/bash
```

## UID, GID, dan akun sistem

Kernel bekerja dengan angka. Nama user dan grup hanyalah terjemahan dari database akun. User `root` selalu ber UID 0. Di RHEL 9, user manusia dimulai dari UID 1000 sesuai `UID_MIN` di `/etc/login.defs`, sementara UID di bawah 1000 disediakan untuk akun sistem seperti `sshd`, `chrony`, dan `polkitd`.

Akun sistem dipakai layanan supaya proses tidak berjalan sebagai root. Akun seperti ini umumnya memakai shell `/sbin/nologin`, home directory yang tidak dipakai untuk login interaktif, dan password terkunci. Jangan menghapus akun sistem hanya karena akun itu tidak pernah dipakai login.

```bash
grep -E '^(UID_MIN|UID_MAX|GID_MIN|GID_MAX)' /etc/login.defs
getent passwd | awk -F: '$3 >= 1000 && $3 < 65534 {print $1, $3}'
```

## Grup primer dan grup tambahan

Grup adalah kumpulan user yang perlu berbagi akses ke berkas atau sumber daya lain. Dengan grup, akses bisa diberikan kepada sekumpulan user sekaligus, bukan satu per satu. Seperti user, grup punya nama untuk memudahkan manusia dan GID untuk kebutuhan sistem.

Setiap user memiliki tepat satu grup primer yang GID-nya tercatat di `/etc/passwd`. Grup primer memiliki berkas yang dibuat user. Saat regular user dibuat, sistem juga membuat grup bernama sama seperti user itu dan menjadikannya grup primer. User tersebut adalah satu-satunya anggota User Private Group. Desain ini menyederhanakan pengelolaan izin karena setiap user terpisah secara bawaan.

Selain itu, user boleh menjadi anggota grup tambahan atau supplementary group. Keanggotaan ini disimpan di `/etc/group`. Seorang user mendapat akses ke berkas bila grup primer atau salah satu grup tambahannya memiliki akses, jadi tidak penting apakah hak itu berasal dari grup primer atau tambahan. Misalnya, user dengan grup primer `rani` serta grup tambahan `wheel` dan `developers` bisa membaca berkas yang dapat dibaca oleh salah satu dari ketiga grup itu.

Grup `wheel` penting karena konfigurasi bawaan RHEL 9 memberinya hak sudo penuh. Grup lain seperti `developers` bisa memberi akses ke direktori bersama. Keanggotaan grup dibaca saat login, sehingga perubahan baru berlaku pada sesi login berikutnya.

```bash
groups rani
id -nG rani
getent group developers
```

## Memeriksa akun sebelum mengubah

Sebelum mengubah atau menghapus akun, periksa proses yang berjalan, berkas milik user, dan rujukan di aturan sudo. Perubahan database akun sebaiknya dilakukan lewat perintah resmi seperti `useradd`, `usermod`, `userdel`, `groupadd`, `groupmod`, dan `groupdel`, bukan dengan mengedit berkas `/etc` secara langsung.

```bash
ps -u rani
find / -xdev -user rani -ls 2>/dev/null
grep -r rani /etc/sudoers.d 2>/dev/null
```

> [!WARNING]
> Mengedit `/etc/passwd`, `/etc/shadow`, atau `/etc/group` secara manual dapat merusak konsistensi antar database akun. Gunakan perintah resmi yang menangani penguncian berkas dan validasi.

Rujukan tambahan: halaman manual `id (1)`, `passwd (5)`, `group (5)`, serta `info libc` bagian 30, Users and Groups. Simpul info itu tersedia bila paket `glibc-devel` terpasang.

## Checklist

- [ ] Menyebutkan isi dan format `/etc/passwd`, `/etc/shadow`, `/etc/group`, dan `/etc/gshadow`.
- [ ] Membedakan UID user manusia dan akun sistem berdasarkan `UID_MIN`.
- [ ] Membedakan superuser, system user, dan regular user.
- [ ] Membedakan grup primer dan grup tambahan serta membaca keanggotaan dengan `id`.
- [ ] Menggunakan `getent` alih-alih membaca berkas database secara langsung.
- [ ] Memeriksa proses dan berkas milik user sebelum mengubah akun.

Pelajaran terkait: [Mengelola Akun User Lokal](/system-administration/042-mengelola-akun-user-lokal), [Mengelola Akun Grup Lokal](/system-administration/044-mengelola-akun-grup-lokal), dan [Menafsirkan Permission Filesystem Linux](/system-administration/050-menafsirkan-permission-filesystem-linux).
