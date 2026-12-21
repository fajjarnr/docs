# Merancang Permission Direktori Bersama

Direktori bersama adalah salah satu sumber masalah izin paling sering. Anggota tim harus bisa berbagi file, tetapi orang di luar tim tidak boleh membaca, dan siapa pun tidak boleh menghapus pekerjaan orang lain tanpa sengaja. Di RHEL 9, kebutuhan ini dipenuhi dengan kombinasi kepemilikan grup, setgid, sticky bit, default ACL, dan umask yang konsisten. Jika perlu mengulang konsep setgid, sticky bit, dan ACL, lihat [Special Bits dan ACL](/system-administration/036-special-bits-dan-acl).

## Memetakan kebutuhan akses

Sebelum menyentuh `chmod`, tulis kebutuhan dalam kalimat sederhana: siapa yang boleh masuk direktori, siapa yang boleh membuat file, siapa yang boleh mengubah isi file orang lain, dan siapa yang boleh menghapus. Izin masuk dan daftar isi ada pada direktori. Izin mengubah isi ada pada file. Izin menghapus ditentukan oleh direktori induk, bukan oleh file yang dihapus.

```bash
ls -ld /srv/tim /srv/tim/proyek
getfacl -p /srv/tim/proyek
umask
```

## Setgid dan kepemilikan grup

Grup pemilik harus ditetapkan ke grup tim, lalu direktori diberi bit setgid agar file baru mewarisi grup tersebut, bukan grup primer pembuatnya. Setgid tidak memberi akses apa pun dengan sendirinya; izin grup tetap harus mengizinkan tulis pada direktori.

```bash
sudo groupadd tim
sudo mkdir -p /srv/tim/proyek
sudo chown root:tim /srv/tim/proyek
sudo chmod 2770 /srv/tim/proyek
ls -ld /srv/tim/proyek
```

Mode `2770` berarti pemilik dan grup bebas, other tidak punya akses, dan setgid aktif. Setelah direktori berisi file lama yang grupnya salah, perbaiki secara terpisah.

> [!CAUTION]
> `chown -R`, `chmod -R`, dan `setfacl -R` mengubah seluruh isi direktori. Pastikan path dan grup yang dituju benar sebelum menjalankannya.

> [!TIP]
> Catat mode dan ACL dengan `ls -ld` serta `getfacl -p` sebelum perubahan, lalu uji akses dari identitas sebenarnya dengan `sudo -u`.

```bash
sudo chgrp -R tim /srv/tim/proyek
sudo find /srv/tim/proyek -type d -exec chmod g+s {} +
```

## Sticky bit untuk area tukar

Jika semua anggota grup perlu membuat file di satu direktori tetapi Anda tidak ingin mereka saling menghapus, pasang sticky bit. Mode `3770` menggabungkan setgid dan sticky. Setelah itu anggota grup tetap bisa membuat dan mengubah file sesuai izinnya, tetapi menghapus atau mengganti nama file hanya bisa dilakukan pemilik file, pemilik direktori, atau root.

```bash
sudo mkdir -p /srv/tim/tukar
sudo chown root:tim /srv/tim/tukar
sudo chmod 3770 /srv/tim/tukar
```

Contoh output (nilai dapat berbeda):

```text
$ ls -ld /srv/tim/proyek /srv/tim/tukar
drwxrws---. 2 root tim 6 Dec 21 09:00 /srv/tim/proyek
drwxrws--T. 2 root tim 6 Dec 21 09:00 /srv/tim/tukar
```

Sticky bit tidak melarang orang lain membuka dan mengubah isi file jika file itu memberi izin tulis ke grupnya. Jika file harus privat bagi pembuatnya, atur umask atau default ACL yang lebih ketat.

## Default ACL dan umask

ACL bawaan menetapkan izin yang diwarisi file baru. Opsi `-d` hanya memasang entri default, sehingga isi direktori yang sudah ada tidak berubah. Untuk file yang sudah ada, gunakan `setfacl -R -m` dengan bit `X` kapital agar execute hanya diberikan ke direktori dan file yang memang sudah executable.

```bash
sudo setfacl -d -m g::rwx -m o::--- /srv/tim/proyek
sudo setfacl -d -m u:tamu:r-X /srv/tim/proyek
sudo setfacl -R -m g:tim:rwX /srv/tim/proyek
getfacl -p /srv/tim/proyek
```

Perhatikan umask. Default ACL tetap dipengaruhi umask saat file dibuat. Jika umask user `0022`, file baru membawa grup `r--` dan anggota tim tidak bisa menulis. Untuk anggota tim yang berkolaborasi, set umask `0007` di profil mereka, misalnya lewat file di `/etc/profile.d/`, agar file baru menjadi `rw` untuk grup dan tertutup untuk other.

## Daftar periksa dan jebakan umum

- Pastikan grup pemilik direktori benar dan setgid aktif sebelum menguji pembuatan file.
- Uji dari identitas sebenarnya dengan `sudo -u`, bukan hanya membaca `ls -l`.
- Ingat bahwa default ACL tidak berlaku surut untuk file lama.
- Periksa mask ACL; entri grup dan named user dibatasi mask.
- Hati-hati memindahkan file dari filesystem lain; mode dan ACL lama ikut terbawa.
- Catat keputusan izin, lalu tinjau ulang saat anggota tim berubah.

## Ringkasan

- Setgid menjaga grup file baru, dan sticky bit melindungi file dari penghapusan oleh sesama anggota.
- Mode `2770` untuk direktori tim tertutup, `3770` untuk area tukar dengan penghapusan terbatas.
- Default ACL cocok untuk pengecualian, dan umask tetap memengaruhi izin file baru.
- Verifikasi dengan `getfacl` dan uji akses dari user yang bersangkutan.

Pelajaran terkait: [Permission Dasar dan Umask](/system-administration/035-permission-dasar), [Special Bits dan ACL](/system-administration/036-special-bits-dan-acl), dan [Lab 08: Direktori Kolaborasi Tim](/system-administration/039-lab-08-direktori-kolaborasi).
