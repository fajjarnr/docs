# Menafsirkan Permission Filesystem Linux

Sebelum mengubah izin, Anda harus bisa membaca apa yang tertera di `ls -l` dan meramalkan keputusan kernel. Izin di Linux melekat pada objeknya sendiri, tidak diwariskan otomatis ke objek di bawahnya seperti pada NTFS. Pemahaman ini mencegah solusi cepat berupa `chmod 777` yang sebenarnya menyembunyikan masalah kepemilikan atau keanggotaan grup.

## Tiga kelompok izin

Setiap file dimiliki oleh satu user, biasanya pembuatnya, dan satu grup, biasanya grup primer pembuatnya. Ada tiga kelompok izin: owner, group, dan other untuk semua user lain yang bukan owner dan bukan anggota grup pemilik. Kelompok paling spesifik yang menang. Izin owner mengesampingkan izin group, dan izin group mengesampingkan izin other. Artinya, bila Anda adalah pemilik, triplet group dan other tidak menambah hak Anda sedikit pun.

Kolaborasi memakai grup. Misalkan `sinta` masuk grup `sinta` dan `web`, sedangkan `dimas` masuk grup `dimas`, `wheel`, dan `web`. Agar mereka berdua bisa mengerjakan berkas yang sama, berkas itu sebaiknya dimiliki grup `web`, lalu izin group dibuka. System akan memakai izin `web` untuk keduanya.

## Anatomi ls -l

```bash
ls -l /etc/hosts
ls -ld /srv
ls -l /home/operator
```

Contoh output (nilai dapat berbeda):

```text
$ ls -l /etc/hosts
-rw-r--r--. 1 root root 158 Jan 10 09:00 /etc/hosts
$ ls -ld /srv
drwxr-xr-x. 2 root root 6 Jan 10 09:00 /srv
```

Karakter pertama menunjukkan jenis objek:

| Karakter | Jenis |
| --- | --- |
| `-` | File biasa |
| `d` | Direktori |
| `l` | Symbolic link |
| `c` | Character device |
| `b` | Block device |
| `p` | Named pipe |
| `s` | Local socket |

Sembilan karakter berikutnya terbagi menjadi tiga triplet, masing-masing `rwx` untuk owner, group, dan other. Tanda `-` berarti bit tidak aktif. Kolom setelah mode adalah jumlah tautan, lalu nama owner, lalu nama grup. Tanda titik di akhir mode menandakan file memiliki SELinux context, sedangkan tanda `+` menandakan ACL extended. Opsi `-d` dipakai agar `ls` menampilkan direktori itu sendiri, bukan isinya.

## Arti read, write, dan execute

Arti bit `x` bergantung pada jenis objek.

| Bit | Pada file | Pada direktori |
| --- | --- | --- |
| `r` | Isi file dapat dibaca | Nama-nama entri dapat didaftar |
| `w` | Isi file dapat diubah | Entri dapat dibuat, dihapus, atau diganti nama |
| `x` | File dapat dijalankan sebagai perintah | Direktori dapat dimasuki dan isinya diakses |

Direktori dengan izin `rw-` memang bisa didaftar, tetapi tidak bisa dimasuki, sehingga file di dalamnya tetap tertutup. Direktori dengan izin `--x` bisa ditembus bila nama file sudah diketahui, tetapi daftar isinya tidak terlihat dan metadata seperti ukuran serta timestamp tidak bisa dibaca. Karena itu direktori read-only biasanya memakai `r-x`, bukan `r--`.

Bila Anda memiliki izin tulis pada direktori, Anda dapat menghapus file di dalamnya terlepas dari siapa pemilik file itu atau izin apa yang melekat padanya. Penghapusan dan penggantian nama diatur oleh direktori induk, bukan oleh file. Sticky bit pada `/tmp` dipakai untuk membatasi perilaku ini.
Izin baca pada direktori Linux mirip *List folder contents* di Windows. Izin tulisnya mirip *Modify*, karena mencakup penghapusan file dan subdirektori. Bila sticky bit aktif, hanya pemilik file, pemilik direktori, atau root yang dapat menghapus. Perlu diingat pula bahwa izin Linux hanya berlaku pada objek yang diset, tidak turun ke objek di bawahnya.

## Urutan pemeriksaan akses

Kernel mencari kecocokan secara berurutan: owner, lalu group, lalu other, dan berhenti pada kecocokan pertama. User yang baru ditambahkan ke grup perlu login ulang agar keanggotaannya terbaca oleh proses baru.

Akses melalui path juga memerlukan bit `x` pada setiap direktori yang dilalui. Membaca `/srv/shared/laporan.txt` berarti menembus `/`, `/srv`, dan `/srv/shared`, lalu memiliki izin baca pada file. Root melewati pemeriksaan izin biasa, tetapi SELinux tetap dapat membatasi root melalui context proses dan file.

## Contoh interaksi izin

Anggaplah empat user memiliki keanggotaan berikut:

| User | Grup |
| --- | --- |
| `operator1` | operator1, konsultan1 |
| `database1` | database1, konsultan1 |
| `database2` | database2, operator2 |
| `contractor1` | contractor1, operator2 |

Mereka bekerja pada direktori `dir` dengan isi sebagai berikut:

```console
[database1@host dir]$ ls -la
total 24
drwxrwxr-x.  2 database1 konsultan1   4096 Mar  4 10:23 .
drwxr-xr-x. 10 root      root          4096 Mar  1 17:34 ..
-rw-rw-r--.  1 operator1 operator1     1024 Mar  4 11:02 app1.log
-rw-r--rw-.  1 operator1 konsultan1   3144 Mar  4 11:02 app2.log
-rw-rw-r--.  1 database1 konsultan1  10234 Mar  4 10:14 db1.conf
-rw-r-----.  1 database1 konsultan1   2048 Mar  4 10:18 db2.conf
```

Opsi `-a` menampilkan entri `.` yang mewakili `dir` sendiri dan `..` yang mewakili induknya. Dari data itu:

| Efek | Penjelasan |
| --- | --- |
| `operator1` dapat mengubah `db1.conf`. | Ia anggota `konsultan1`, dan grup itu memiliki izin baca serta tulis. |
| `database1` dapat melihat dan mengubah `db2.conf`. | Ia pemilik file dan memiliki izin baca serta tulis. |
| `operator1` dapat melihat tetapi tidak mengubah `db2.conf`. | Sebagai anggota `konsultan1`, ia hanya memperoleh izin baca. |
| `database2` dan `contractor1` tidak dapat mengakses `db2.conf`. | Keduanya masuk kelompok other, yang tidak memiliki bit baca maupun tulis. |
| `operator1` adalah satu-satunya yang dapat mengubah `app1.log`. | Izin tulis ada pada owner dan grup `operator1`, tetapi grup itu hanya berisi `operator1`. |
| `database2` dapat mengubah `app2.log`. | Ia bukan owner dan bukan anggota `konsultan1`, sehingga izin other yang memberi hak tulis berlaku. |
| `database1` dapat membaca tetapi tidak mengubah `app2.log`. | Ia anggota `konsultan1` yang hanya mendapat izin baca, dan izin group mengalahkan izin other yang lebih longgar. |
| `database1` dapat menghapus `app1.log` dan `app2.log`. | Ia memiliki izin tulis pada `dir`, ditunjukkan oleh entri `.`, sehingga kepemilikan file tidak menghalangi penghapusan. |

## Jebakan umum

- Mengira bit group berlaku untuk pemilik. Pemilik selalu memakai triplet owner.
- Melupakan bahwa keanggotaan grup dibaca saat proses dimulai, sehingga user perlu login ulang.
- Memberi `x` pada file teks lalu heran karena isinya tetap tidak dapat dibaca. `x` tidak memberi izin baca.
- Menguji akses dari shell root lalu menyimpulkan user lain juga bisa. Uji dengan `sudo -u <user> <perintah>`.

> [!TIP]
> Sebelum mengubah mode, catat kondisi awal dengan `ls -l`. Setelah perubahan, uji akses dari identitas yang benar dengan `sudo -u` agar hasilnya sesuai pengalaman user.

## Referensi

Man page `ls`(1) dan `info coreutils` bagian 13, Changing File Attributes.

## Checklist

- [ ] Anda dapat menyebutkan arti karakter pertama dan tiga triplet mode pada `ls -l`.
- [ ] Anda dapat menjelaskan perbedaan arti `r`, `w`, `x` pada file dan direktori.
- [ ] Anda memahami urutan pemeriksaan owner, group, other, dan berhenti pada kecocokan pertama.
- [ ] Anda dapat menjelaskan mengapa penghapusan file bergantung pada izin direktori induk.
- [ ] Anda menguji akses dengan `sudo -u`, bukan hanya dari akun root.

Pelajaran terkait: [Mengelola Permission File dari Command Line](/system-administration/052-mengelola-permission-file-dari-command-line), [Mengelola Permission Default dan Akses File](/system-administration/054-mengelola-permission-default-dan-akses-file), dan [Lab: Mengontrol Akses File](/system-administration/056-lab-mengontrol-akses-file).
