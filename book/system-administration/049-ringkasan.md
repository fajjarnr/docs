# Ringkasan

Bab ini membangun fondasi kontrol akses di RHEL 9. Urutannya penting: terlebih dahulu kenali identitas, lalu pahami bagaimana hak dinaikkan, baru setelah itu kelola akun dan grup serta atur umur password.

## Tiga jenis akun dan empat file kunci

Linux mengenal superuser, akun sistem, dan user biasa. `root` memegang UID 0 dan hak penuh; akun sistem memakai UID rendah serta biasanya ber-shell `/sbin/nologin`; user manusia mulai dari UID 1000 dan memiliki home directory. Setiap user memiliki satu grup primer dan boleh menjadi anggota banyak grup tambahan. Bila ia termasuk grup yang diberi izin atas suatu file, izin itu berlaku tanpa memandang apakah grup itu primer atau tambahan.

Data identitas tersebar di `/etc/passwd`, `/etc/shadow`, `/etc/group`, dan `/etc/gshadow`. Gunakan `getent`, `id`, dan `groups` untuk membacanya. Jangan menyunting keempat file itu dengan editor teks, karena perubahan langsung bisa merusak database akun dan melewati pemeriksaan yang dilakukan perintah resmi.

## Dua jalur menuju hak administratif

`su` memindahkan sesi ke akun lain dan meminta password akun tujuan. `su -` melakukan hal yang sama sambil menjalankan skrip login sehingga lingkungan menjadi milik akun tujuan. `sudo` meminta password user yang menjalankan, memberi hak per perintah, dan mencatat setiap pemakaian. Karena jejaknya jelas, `sudo` lebih disukai daripada login langsung sebagai root. Aturan tinggal di `/etc/sudoers` dan direktori `/etc/sudoers.d/`, diedit dengan `visudo`, divalidasi dengan `visudo -c`, serta dibatasi sejauh mungkin.

## Perintah pengelolaan

| Kebutuhan | Perintah |
| --- | --- |
| Membuat, mengubah, menghapus user | `useradd`, `usermod`, `userdel` |
| Membuat, mengubah, menghapus grup | `groupadd`, `groupmod`, `groupdel` |
| Menambah atau mengeluarkan anggota | `usermod -aG`, `gpasswd -a`, `gpasswd -d` |
| Mengganti grup primer atau tambahan | `usermod -g`, `usermod -G` |
| Menyetel dan membaca password | `passwd`, `passwd -S` |
| Mengatur umur password dan akun | `chage`, `chage -l` |

Ingat tiga jebakan yang paling sering: `usermod -aG` wajib memakai `-a` agar grup lama tidak hilang, `usermod -d ... -m` memindahkan isi home, dan `userdel -r` menghapus akun beserta home serta mail spool. Perubahan keanggotaan grup baru terbaca saat login berikutnya atau setelah `newgrp`.

Password disimpan sebagai hash di `/etc/shadow`. `passwd -e` atau `chage -d 0` memaksa penggantian pada login berikutnya. `passwd -l` mengunci autentikasi password, `usermod -L` mengunci akun, dan `chage -E 0` membuat akun kedaluwarsa. Kedaluwarsa tanggal di masa depan sebaiknya dihitung dengan `date -d "+N days" +%F`, bukan ditulis manual. Default untuk akun baru ada di `/etc/login.defs` dan `/etc/default/useradd`, tetapi tidak mengubah akun yang sudah ada.

## Checklist

- [ ] Membaca identitas dan keanggotaan grup dengan `getent`, `id`, dan `groups`.
- [ ] Menjalankan perintah administratif dengan `sudo` dan aturan yang dibatasi.
- [ ] Membuat, mengubah, dan menghapus user serta grup dengan perintah resmi.
- [ ] Mengatur password, masa berlaku, dan penguncian akun dengan `passwd` dan `chage`.

Pelajaran terkait: [Menjelaskan Konsep User dan Grup](/system-administration/038-menjelaskan-konsep-user-dan-grup), [Memperoleh Akses Superuser](/system-administration/040-memperoleh-akses-superuser), [Mengelola Akun User Lokal](/system-administration/042-mengelola-akun-user-lokal), dan [Menafsirkan Permission Filesystem Linux](/system-administration/050-menafsirkan-permission-filesystem-linux).
