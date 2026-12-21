# Mengelola Permission Default dan Akses File

Model izin dasar hanya mengenal satu pemilik dan satu grup. Untuk file baru, direktori kerja tim, dan pengecualian akses, RHEL 9 menyediakan tiga alat tambahan: `umask` untuk izin default, special bit untuk perilaku khusus, dan Access Control List (ACL) untuk izin yang lebih rinci. Pelajaran ini membahas ketiganya dan cara memverifikasinya.

## umask: izin default file baru

`umask` adalah nilai bit yang dicabut dari izin maksimal saat file atau direktori dibuat. File biasa dimulai dari `666`, direktori dari `777`, lalu bit pada umask dihapus. Dengan umask `022`, file baru menjadi `644` dan direktori `755`.

```bash
umask
umask 027
umask 077
```

Contoh output (nilai dapat berbeda):

```text
$ umask
0022
$ umask 027; touch laporan.txt; ls -l laporan.txt
-rw-r-----. 1 operator operator 0 Dec 21 09:00 laporan.txt
```

Menetapkan `umask` di shell hanya berlaku pada sesi itu. Untuk semua user, buat skrip di `/etc/profile.d/` dengan `sudo tee`; untuk user tertentu, tambahkan di `~/.bashrc`. Umumnya `/etc/profile.d/` adalah tempat yang tepat karena satu kebijakan berlaku untuk semua akun.

```bash
printf 'umask 027\n' | sudo tee /etc/profile.d/umask-aman.sh
```

> [!NOTE]
> Untuk mengubah umask default login shell, administrator dapat menyunting nilai `UMASK` di `/etc/login.defs`. Nilai `umask` di profil shell juga dapat menimpanya, jadi periksa `umask` setelah login dengan user yang bersangkutan.

## Special bit: setuid, setgid, sticky

| Bit | Oktal | Tanda | Efek |
| --- | --- | --- | --- |
| setuid | 4000 | `s` pada owner | Program berjalan dengan identitas pemilik file |
| setgid | 2000 | `s` pada group | Program berjalan dengan grup pemilik file; pada direktori, file baru mewarisi grup direktori |
| sticky | 1000 | `t` pada other | File di direktori hanya dapat dihapus pemilik file, pemilik direktori, atau root |

Setgid pada direktori adalah dasar direktori kerja tim. Sticky bit melindungi file di area tukar seperti `/tmp`.

```bash
sudo chgrp developers /srv/shared
sudo chmod 2775 /srv/shared
sudo chmod g+s /srv/shared
sudo chmod o+t /srv/shared
```

> [!CAUTION]
> Jangan memasang setuid pada program sembarangan. Program setuid berjalan dengan hak pemiliknya, sehingga celah keamanan pada program itu menjadi eskalasi hak akses penuh.

## ACL dengan getfacl dan setfacl

ACL memberi izin kepada user atau grup tambahan tanpa mengubah struktur grup. Filesystem RHEL 9 seperti XFS dan ext4 mendukung ACL secara default. File dengan ACL extended ditandai `+` pada `ls -l`.

```bash
getfacl /srv/shared/laporan.txt
sudo setfacl -m u:citra:rw /srv/shared/laporan.txt
sudo setfacl -m g:auditors:r /srv/shared/laporan.txt
sudo setfacl -x u:citra /srv/shared/laporan.txt
sudo setfacl -b /srv/shared/laporan.txt
```

`-m` menambah atau mengubah entri, `-x` menghapus satu entri, dan `-b` menghapus semua entri ACL extended sementara izin dasar owner, group, dan other tetap ada. Semua entri group dan named user dibatasi oleh `mask`; jika hasil akses tidak sesuai, periksa baris `mask` pada `getfacl`.

Contoh output (nilai dapat berbeda):

```text
$ getfacl -c /srv/shared/laporan.txt
user::rw-
user:citra:rw-
group::r--
mask::rw-
other::---
```

## Default ACL pada direktori

Opsi `-d` memasang default ACL yang diwarisi file baru di dalam direktori. Default ACL hanya berlaku untuk file baru, tidak mengubah file lama. Untuk file lama, gunakan `setfacl -R -m` dengan bit `X` kapital agar execute hanya diberikan ke direktori dan file yang sudah executable.

```bash
sudo setfacl -d -m g:developers:rwx /srv/shared
sudo setfacl -k /srv/shared
getfacl -p /srv/shared
```

`setfacl -k` menghapus default ACL. Perhatikan bahwa umask tetap membatasi bit grup pada file baru, jadi untuk kolaborasi tim anggota perlu umask `002` atau `0007` sesuai kebutuhan.

> [!WARNING]
> `setfacl -R` dan `setfacl -b -R` mengubah ACL seluruh isi direktori. Catat hasil `getfacl -R` terlebih dahulu agar entri dapat dikembalikan.

## Checklist

- [ ] Anda dapat menghitung mode file dan direktori baru dari umask.
- [ ] Anda dapat memasang setgid, sticky, dan setuid sesuai kebutuhan.
- [ ] Anda dapat menambah, menghapus, dan membaca ACL dengan `setfacl` serta `getfacl`.
- [ ] Anda memahami peran mask dan batas umask pada default ACL.
- [ ] Anda dapat menguji hasil dari identitas yang tepat dengan `sudo -u`.

Pelajaran terkait: [Menafsirkan Permission Filesystem Linux](/system-administration/050-menafsirkan-permission-filesystem-linux), [Guided Exercise: Permission Default dan ACL](/system-administration/055-guided-exercise-permission-default-dan-acl), dan [Lab: Mengontrol Akses File](/system-administration/056-lab-mengontrol-akses-file).
