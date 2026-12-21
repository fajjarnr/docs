# Mengelola Permission Default dan Akses File

Izin biasa hanya memberi satu triplet untuk owner, satu untuk group, dan satu untuk other. Ada tiga alat tambahan untuk kebutuhan yang tidak bisa diwakili model itu: bit khusus yang mengubah perilaku eksekusi dan penghapusan, `umask` yang menentukan izin awal file baru, serta Access Control List yang memberi izin kepada user atau grup tertentu tanpa mengubah struktur grup. Pelajaran ini menghubungkan ketiganya dan menunjukkan cara memverifikasinya.

## Special permission sebagai jenis keempat

Special permission melengkapi tiga jenis izin dasar. Ada tiga bit yang paling sering dipakai:

| Bit | Oktal | Tanda | Efek pada file | Efek pada direktori |
| --- | --- | --- | --- | --- |
| `u+s` setuid | 4000 | `s` pada owner | File berjalan sebagai pemilik file, bukan sebagai yang menjalankan | Tidak ada efek |
| `g+s` setgid | 2000 | `s` pada group | File berjalan sebagai grup pemilik file | File baru mewarisi grup pemilik direktori |
| `o+t` sticky | 1000 | `t` pada other | Tidak ada efek | User dengan izin tulis tidak dapat menghapus atau mengganti nama file milik orang lain |

Perintah `passwd` adalah contoh setuid: ia perlu menulis `/etc/shadow` yang hanya dapat dibaca root, sehingga dijalankan sebagai owner file.

```console
[user@host ~]$ ls -l /usr/bin/passwd
-rwsr-xr-x. 1 root root 35504 Jul 16  2010 /usr/bin/passwd
```

Huruf `s` kecil menggantikan `x` pada triplet owner. Bila owner tidak memiliki bit eksekusi, tanda yang muncul adalah `S` kapital.

Setgid pada direktori membuat file baru mengikuti grup direktori, bukan grup primer pembuatnya. Ini dasar direktori kerja tim.

```console
[user@host ~]$ ls -ld /run/log/journal
drwxr-sr-x. 3 root systemd-journal 60 May 18 09:15 /run/log/journal
```

Pada file executable, setgid membuat perintah berjalan sebagai grup pemilik file. Perintah `locate` memakai pola ini agar dapat membaca database yang dimiliki grup `slocate`:

```console
[user@host ~]$ ls -l /usr/bin/locate
-rwx--s--x. 1 root slocate 47128 Aug 12 17:17 /usr/bin/locate
```

Sama seperti setuid, tanda `s` pada triplet group berubah menjadi `S` kapital bila bit eksekusi grup tidak ada.

Sticky bit membatasi penghapusan. Contohnya `/tmp`, yang boleh ditulis semua user tetapi tidak boleh dipakai untuk menghapus file orang lain.

```console
[user@host ~]$ ls -ld /tmp
drwxrwxrwt. 39 root root 4096 Feb  8 20:52 /tmp
```

Bila other tidak memiliki bit eksekusi, tanda sticky muncul sebagai `T` kapital.

Cara memasangnya:

```bash
sudo chmod g+s example
sudo chmod o-t example
sudo chmod 2770 example
sudo chmod 00770 example
```

Digit keempat di depan angka oktal menyimpan bit khusus. Angka `00770` sengaja memakai nol di depan untuk mencabut setgid; tanpa digit itu, nilai `770` tidak menyentuh bit khusus sama sekali.

> [!CAUTION]
> Jangan memasang setuid pada program sembarangan. Program setuid berjalan dengan hak pemiliknya, sehingga celah pada program itu menjadi eskalasi hak penuh.

## Izin awal dan umask

File baru mendapat mode awal `0666`, direktori baru `0777`. Execute tidak pernah ditambahkan otomatis ke file biasa, sehingga penyerang tidak bisa langsung menjalankan file yang baru ia buat. Nilai `umask` kemudian menghapus bit tertentu dari mode awal ini. Bila bit ada di umask, bit bersangkutan dicabut.

```bash
umask
umask 027
umask 077
```

```text
$ umask
0022
$ umask 027; touch laporan.txt; ls -l laporan.txt
-rw-r-----. 1 operator operator 0 Dec 21 09:00 laporan.txt
```

Dengan umask `0022`, file menjadi `644` dan direktori `755`. Umask `0002` hanya mencabut izin tulis other, sedangkan `0077` mencabut seluruh izin group dan other. Nol di depan berarti bit khusus, owner, dan group tidak disentuh; `umask 077` sama dengan `umask 0077`.

Perhitungan mode akhir untuk file dan direktori dengan umask `0022`:

```mermaid
flowchart LR
  F["File 0666 - rw-rw-rw-"] -->|"kurang umask 0022"| FR["0644 - rw-r--r--"]
  D["Direktori 0777 - rwxrwxrwx"] -->|"kurang umask 0022"| DR["0755 - rwxr-xr-x"]
```

Beberapa hasil yang sering dipakai:

| Umask | File baru | Direktori baru |
| --- | --- | --- |
| `0000` | `666` | `777` |
| `0007` | `660` | `770` |
| `0022` | `644` | `755` |
| `0027` | `640` | `750` |

Nilai umask Bash berasal dari `/etc/login.defs` dan `/etc/bashrc`. User dapat menimpanya lewat `.bash_profile` atau `.bashrc` di home directory. administrator juga bisa menaruh skrip startup di `/etc/profile.d/`:

```bash
printf 'umask 027\n' | sudo tee /etc/profile.d/umask-aman.sh
```

Contoh skrip yang membedakan user dengan UID di atas 199 dan nama grup primer sama dengan nama user:

```text
# Overrides default umask configuration
if [ $UID -gt 199 ] && [ "`id -gn`" = "`id -un`" ]; then
    umask 007
else
    umask 022
fi
```

Bila semua akun harus memakai `0022`, isi skrip cukup satu baris `umask 022`. Umask yang berlaku bertahan sampai user logout atau mengubahnya sendiri dengan perintah `umask`.

Ada perbedaan antarversi yang perlu diingat. Di RHEL 8 dan lebih lama, user dengan UID 200 atau lebih dan nama grup primer sama dengan nama akunnya mendapat umask `0002`; selain itu `0022`. Di RHEL 9.0 dan 9.1, login shell selalu memakai `0022`, tetapi shell interaktif non-login seperti terminal grafis masih memakai `0002` untuk akun yang memenuhi syarat itu. Perilaku ini direncanakan berubah sehingga semua shell memakai `0022`; pelacakannya ada di Bugzilla 2062601.

> [!NOTE]
> `UMASK` di `/etc/login.defs` mengatur umask login shell. Nilai dari profil shell dapat menimpanya, jadi periksa `umask` setelah login dengan akun yang bersangkutan.

## ACL untuk izin yang lebih rinci

Filesystem seperti XFS dan ext4 mendukung ACL. File dengan ACL extended ditandai `+` di akhir mode pada `ls -l`.

```bash
getfacl /srv/shared/laporan.txt
sudo setfacl -m u:citra:rw /srv/shared/laporan.txt
sudo setfacl -m g:auditors:r /srv/shared/laporan.txt
sudo setfacl -x u:citra /srv/shared/laporan.txt
sudo setfacl -b /srv/shared/laporan.txt
```

Opsi `-m` menambah atau mengubah entri, `-x` menghapus satu entri, dan `-b` menghapus seluruh entri extended sementara izin dasar owner, group, dan other tetap ada. Entri named user dan group dibatasi oleh `mask`, jadi bila hasil akses tidak sesuai, periksa baris mask.

```text
$ getfacl -c /srv/shared/laporan.txt
user::rw-
user:citra:rw-
group::r--
mask::rw-
other::---
```

Default ACL dipasang pada direktori dengan `-d` dan diwarisi oleh file yang dibuat setelahnya. File lama tidak berubah, jadi untuk mereka gunakan `setfacl -R -m` dengan `X` kapital.

```bash
sudo setfacl -d -m g:pengembang:rwx /srv/shared
sudo setfacl -k /srv/shared
getfacl -p /srv/shared
```

`setfacl -k` mencabut default ACL. Perlu diingat bahwa umask tetap membatasi bit grup pada file baru, sehingga kolaborasi tim biasanya memakai umask `0007` atau `0002` agar group benar-benar dapat menulis.

> [!WARNING]
> `setfacl -R` dan `setfacl -b -R` mengubah ACL seluruh isi direktori. Catat hasil `getfacl -R` terlebih dahulu agar entri dapat dikembalikan.

## Checklist

- [ ] Anda dapat menghitung mode file dan direktori baru dari umask.
- [ ] Anda dapat memasang setgid, sticky, dan setuid sesuai kebutuhan.
- [ ] Anda dapat menambah, menghapus, dan membaca ACL dengan `setfacl` serta `getfacl`.
- [ ] Anda memahami peran mask dan batas umask pada default ACL.
- [ ] Anda dapat menguji hasil dari identitas yang tepat dengan `sudo -u`.

## Referensi

Man page `bash`(1), `ls`(1), `chmod`(1), dan `umask`(1).

Pelajaran terkait: [Menafsirkan Permission Filesystem Linux](/system-administration/050-menafsirkan-permission-filesystem-linux), [Guided Exercise: Permission Default dan ACL](/system-administration/055-guided-exercise-permission-default-dan-acl), dan [Lab: Mengontrol Akses File](/system-administration/056-lab-mengontrol-akses-file).
