# Ringkasan

Bab ini membahas fondasi kontrol akses di RHEL 9, mulai dari identitas user hingga delegasi akses administratif.

Akun lokal tercatat di `/etc/passwd`, `/etc/shadow`, `/etc/group`, dan `/etc/gshadow`. User manusia dimulai dari UID 1000, sedangkan akun sistem memakai UID rendah dan shell `/sbin/nologin`. Periksa identitas dengan `getent`, `id`, dan `groups`; jangan mengedit file database secara langsung.

Akses superuser diberikan dengan `sudo`, yang meminta password user sendiri dan mencatat setiap perintah. Aturan disimpan di `/etc/sudoers` dan `/etc/sudoers.d/`, diedit dengan `visudo`, dibatasi perintahnya, dan divalidasi dengan `visudo -c`.

Akun dikelola dengan `useradd`, `usermod`, dan `userdel`. Ingat `usermod -aG` untuk menambah grup, `-d ... -m` untuk memindahkan home, dan `userdel -r` untuk menghapus akun beserta home. Grup dikelola dengan `groupadd`, `groupmod`, `groupdel`, dan `gpasswd`. Perubahan keanggotaan berlaku setelah login ulang atau `newgrp`.

Password diatur dengan `passwd` dan `chage`: `-e` atau `chage -d 0` memaksa penggantian, `-M`/`-W` mengatur masa berlaku, `passwd -l` mengunci password, dan `chage -E 0` menonaktifkan akun sepenuhnya.

## Checklist

- [ ] Membaca identitas dan keanggotaan grup dengan `getent`, `id`, dan `groups`.
- [ ] Menjalankan perintah administratif dengan `sudo` dan aturan yang dibatasi.
- [ ] Membuat, mengubah, dan menghapus user serta grup dengan perintah resmi.
- [ ] Mengatur password, masa berlaku, dan penguncian akun dengan `passwd` dan `chage`.

Pelajaran terkait: [Menjelaskan Konsep User dan Grup](/system-administration/038-menjelaskan-konsep-user-dan-grup), [Memperoleh Akses Superuser](/system-administration/040-memperoleh-akses-superuser), [Mengelola Akun User Lokal](/system-administration/042-mengelola-akun-user-lokal), dan [Menafsirkan Permission Filesystem Linux](/system-administration/050-menafsirkan-permission-filesystem-linux).
