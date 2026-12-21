# Menjelaskan Konsep User dan Grup

Setiap proses di RHEL 9 berjalan atas nama sebuah user. User dan grup menentukan siapa yang boleh login, file mana yang dapat dibaca, dan perintah administratif mana yang dapat dijalankan. Pelajaran ini membahas identitas user, file database akun lokal, perbedaan UID dan GID, serta peran grup.

## File database akun lokal

Akun lokal RHEL 9 disimpan dalam file teks di bawah `/etc`. `/etc/passwd` berisi satu baris per user dengan format `nama:x:UID:GID:komentar:home:shell`. Kolom kedua berisi `x` karena hash password dipindahkan ke `/etc/shadow`. File `/etc/shadow` hanya dapat dibaca root dan menyimpan hash password beserta informasi masa berlaku. `/etc/group` menyimpan daftar grup dengan format `nama:x:GID:anggota`, sedangkan `/etc/gshadow` menyimpan password grup dan administrator grup.

Gunakan `getent` untuk membaca database akun. `getent` menanyakan sumber identitas yang aktif, sehingga hasilnya tetap benar bila kelak ada LDAP atau SSSD. Jangan mengandalkan `cat /etc/passwd` sebagai satu-satunya sumber.

```bash
getent passwd root
getent group wheel
getent passwd rani
id rani
id -nG rani
```

Contoh output (nilai dapat berbeda):

```text
root:x:0:0:root:/root:/bin/bash
wheel:x:10:rani
rani:x:1001:1001:Rani Putri:/home/rani:/bin/bash
uid=1001(rani) gid=1001(rani) groups=1001(rani),10(wheel),1002(developers)
```

## UID, GID, dan akun sistem

UID adalah angka identitas user, dan GID adalah angka identitas grup. Kernel bekerja dengan angka; nama user dan grup hanya hasil penerjemahan dari database akun. User `root` selalu memiliki UID 0. Di RHEL 9, user manusia dimulai dari UID 1000 sesuai `UID_MIN` di `/etc/login.defs`, sedangkan UID di bawah 1000 disediakan untuk akun sistem seperti `sshd`, `chrony`, dan `polkitd`.

Akun sistem dipakai layanan agar proses tidak berjalan sebagai root. Akun seperti ini umumnya memiliki shell `/sbin/nologin`, home directory yang tidak dipakai untuk login interaktif, dan password terkunci. Jangan menghapus akun sistem hanya karena akun tersebut tidak pernah dipakai login.

```bash
grep -E '^(UID_MIN|UID_MAX|GID_MIN|GID_MAX)' /etc/login.defs
getent passwd | awk -F: '$3 >= 1000 && $3 < 65534 {print $1, $3}'
```

## Grup primer dan grup tambahan

Setiap user memiliki satu grup primer yang GID-nya tercatat di `/etc/passwd`, ditambah nol atau lebih grup tambahan yang tercatat di `/etc/group`. Pada RHEL 9, `useradd` secara default membuat grup privat dengan nama sama seperti user, lalu menjadikannya grup primer. Grup tambahan dipakai untuk berbagi akses tanpa mengubah grup primer.

Grup `wheel` penting karena konfigurasi default RHEL 9 memberinya hak sudo penuh. Grup lain seperti `developers` dapat memberi akses ke direktori bersama. Keanggotaan grup dibaca saat login, sehingga perubahan baru berlaku pada sesi login berikutnya.

```bash
groups rani
id -nG rani
getent group developers
```

## Memeriksa akun sebelum mengubah

Sebelum mengubah atau menghapus akun, periksa proses yang berjalan, file milik user, dan rujukan di aturan sudo. Perubahan database akun sebaiknya dilakukan lewat perintah resmi seperti `useradd`, `usermod`, `userdel`, `groupadd`, `groupmod`, dan `groupdel`, bukan dengan mengedit file `/etc` secara langsung.

```bash
ps -u rani
find / -xdev -user rani -ls 2>/dev/null
grep -r rani /etc/sudoers.d 2>/dev/null
```

> [!WARNING]
> Mengedit `/etc/passwd`, `/etc/shadow`, atau `/etc/group` secara manual dapat merusak konsistensi antar database akun. Gunakan perintah resmi yang menangani penguncian file dan validasi.

## Checklist

- [ ] Menyebutkan isi dan format `/etc/passwd`, `/etc/shadow`, `/etc/group`, dan `/etc/gshadow`.
- [ ] Membedakan UID user manusia dan akun sistem berdasarkan `UID_MIN`.
- [ ] Membedakan grup primer dan grup tambahan serta membaca keanggotaan dengan `id`.
- [ ] Menggunakan `getent` alih-alih membaca file database secara langsung.
- [ ] Memeriksa proses dan file milik user sebelum mengubah akun.

Pelajaran terkait: [Mengelola Akun User Lokal](/system-administration/042-mengelola-akun-user-lokal), [Mengelola Akun Grup Lokal](/system-administration/044-mengelola-akun-grup-lokal), dan [Menafsirkan Permission Filesystem Linux](/system-administration/050-menafsirkan-permission-filesystem-linux).
