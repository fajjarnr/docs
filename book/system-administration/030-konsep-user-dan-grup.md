# Konsep User dan Grup Lokal

Setiap proses di RHEL 9 berjalan atas nama sebuah user. Karena itu, pengelolaan user dan grup adalah fondasi kontrol akses: siapa boleh login, siapa boleh membaca file, dan siapa boleh menjalankan perintah administratif. Di RHEL 9, akun lokal disimpan dalam file teks di bawah `/etc`, sehingga Anda dapat memeriksanya dengan perintah biasa.

## File database akun

Ada tiga file utama yang perlu dipahami. `/etc/passwd` menyimpan daftar user dengan format `nama:x:UID:GID:komentar:home:shell`. Kolom password berisi `x` karena password asli dipindah ke `/etc/shadow`. File `/etc/shadow` hanya bisa dibaca root dan menyimpan hash password beserta informasi masa berlaku. File `/etc/group` menyimpan daftar grup dengan format `nama:x:GID:anggota`.

File `/etc/login.defs` mengatur kebijakan default seperti rentang UID (`UID_MIN` dan `UID_MAX`), lokasi mail, dan masa berlaku password. Di RHEL 9, user biasa dimulai dari UID 1000. UID di bawah 1000 disediakan untuk akun sistem seperti `root`, `sshd`, dan `chrony`, yang tidak dirancang untuk login interaktif.

Gunakan `getent` alih-alih membaca file langsung. `getent` menanyakan sumber identitas yang aktif, sehingga hasilnya tetap benar bila kelak ada LDAP atau SSSD. Pengaturan profil autentikasi SSSD lewat `authselect` dibahas di [Kebijakan Password dan Delegasi sudo](/system-administration/032-kebijakan-password-dan-sudo).

```bash
grep -E '^(root|UID_MIN|UID_MAX|PASS_MAX_DAYS)' /etc/passwd /etc/login.defs
getent passwd root
getent shadow root
```

## UID, GID, dan akun sistem

UID adalah angka identitas user, sedangkan GID adalah angka identitas grup. Kernel bekerja dengan angka, bukan nama; nama hanya diterjemahkan dari database akun. Setiap user punya satu grup primer yang GID-nya tercantum di `/etc/passwd`, ditambah nol atau lebih grup tambahan yang tercatat di `/etc/group`.

Akun sistem dipakai oleh layanan agar proses tidak berjalan sebagai root. Akun seperti ini biasanya memiliki UID rendah, home directory yang jarang dipakai, dan shell `/sbin/nologin` sehingga tidak bisa login interaktif. Password-nya juga umumnya dikunci. Jangan menghapus akun sistem hanya karena tidak pernah dipakai login.

## Grup lokal

Grup menyederhanakan pemberian akses ke banyak user sekaligus. Contohnya, anggota grup `wheel` di RHEL 9 mendapat hak sudo penuh sesuai konfigurasi default. Grup lain seperti `developers` bisa memberi akses baca tulis ke direktori bersama tanpa memberi akses ke seluruh sistem.

```bash
getent group wheel
id budi
id -nG budi
groups budi
getent passwd | awk -F: '$3 >= 1000 && $3 < 65534 {print $1, $3}'
```

Contoh output (nilai dapat berbeda):

```text
$ getent passwd root
root:x:0:0:root:/root:/bin/bash
$ id budi
uid=1000(budi) gid=1000(budi) groups=1000(budi),10(wheel)
$ getent group wheel
wheel:x:10:budi
```

Perintah `id` menampilkan UID, GID primer, dan keanggotaan grup tambahan. `id -nG` hanya menampilkan nama grup. `groups` melakukan hal serupa dengan format lebih ringkas.

## Memeriksa akun sebelum mengubah

Kebiasaan yang baik adalah melihat kondisi akun sebelum mengubahnya. Periksa apakah user punya proses berjalan, file miliknya, atau entri di `/etc/sudoers.d/`. Untuk akun layanan, periksa juga unit systemd atau job cron yang merujuk nama user tersebut.

```bash
ps -u budi
find / -xdev -user budi -ls 2>/dev/null
grep -r budi /etc/sudoers.d 2>/dev/null
```

Perubahan pada database akun sebaiknya dilakukan lewat perintah resmi seperti `useradd`, `usermod`, `userdel`, `groupadd`, `groupmod`, dan `groupdel`, bukan dengan mengedit file `/etc/passwd` secara langsung. Perintah resmi menangani penguncian file dan konsistensi antar database. Langkah pengelolaan akun ada di [Mengelola Akun dan Password](/system-administration/031-mengelola-akun-dan-password).

> [!WARNING]
> Jangan mengedit `/etc/passwd`, `/etc/shadow`, atau `/etc/group` langsung. Perubahan manual dapat merusak konsistensi database akun.

## Ringkasan

- `/etc/passwd`, `/etc/shadow`, dan `/etc/group` menyimpan akun dan grup lokal.
- User biasa RHEL 9 dimulai dari UID 1000; UID rendah untuk akun sistem layanan.
- Gunakan `getent`, `id`, dan `groups` untuk memeriksa identitas dan keanggotaan.
- Ubah akun dengan perintah resmi, bukan dengan menyunting file database langsung.

Pelajaran terkait: [Mengelola Akun dan Password](/system-administration/031-mengelola-akun-dan-password), [Kebijakan Password dan Delegasi sudo](/system-administration/032-kebijakan-password-dan-sudo), dan [Guided Exercise 07: Membuat dan Mengelola Akun](/system-administration/033-guided-exercise-07-user).
