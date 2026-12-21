# Menjelaskan Konsep Hierarki Filesystem Linux

Seluruh file di Linux tersimpan dalam satu hierarki berbentuk pohon terbalik: akar berada di atas, lalu cabang direktori dan subdirektori menjalar ke bawah. Direktori paling atas adalah `/`, dan karakter `/` juga dipakai sebagai pemisah antarkomponen nama file. Bila `etc` adalah subdirektori dari `/`, pathnya `/etc`; bila di dalamnya ada file `issue`, pathnya `/etc/issue`. RHEL 9 mengikuti Filesystem Hierarchy Standard, sehingga peta direktori ini berlaku di hampir semua distribusi Linux.

Pohon direktori Linux memakai `/` sebagai akar, dengan beberapa direktori yang menjadi symbolic link:

```mermaid
flowchart TD
  Akar["/ - akar hierarki"]
  Bin["/bin"]
  Sbin["/sbin"]
  Etc["/etc"]
  Home["/home"]
  Usr["/usr"]
  Var["/var"]
  Tmp["/tmp"]
  Alice["alice"]
  Bob["bob"]
  Eve["eve"]
  UsrBin["bin"]
  UsrSbin["sbin"]
  UsrTmp["tmp"]
  VarTmp["tmp"]
  Akar --> Bin
  Akar --> Sbin
  Akar --> Etc
  Akar --> Home
  Akar --> Usr
  Akar --> Var
  Akar --> Tmp
  Home --> Alice
  Home --> Bob
  Home --> Eve
  Usr --> UsrBin
  Usr --> UsrSbin
  Usr --> UsrTmp
  Var --> VarTmp
  Bin -.->|"symlink"| UsrBin
  Sbin -.->|"symlink"| UsrSbin
  Tmp -.->|"symlink"| VarTmp
  UsrTmp -.->|"symlink"| VarTmp
```

## Sifat isi direktori

Empat istilah membantu menggambarkan isi direktori:

- Statis tidak berubah sampai sengaja disunting atau dikonfigurasi ulang.
- Dinamis atau variabel bisa diubah atau ditambah oleh proses yang aktif.
- Persisten tetap ada setelah reboot, misalnya pengaturan konfigurasi.
- Runtime berasal dari proses atau sistem dan dihapus saat reboot.

## Direktori utama dan isinya

| Direktori | Isi utama |
| --- | --- |
| `/boot` | file yang memulai proses boot, termasuk kernel dan bootloader |
| `/dev` | file perangkat khusus yang dipakai sistem mengakses hardware |
| `/etc` | file konfigurasi khusus sistem dan layanan |
| `/home` | direktori home user biasa tempat data dan konfigurasi pribadi |
| `/root` | home superuser administratif `root`, tidak dapat dibaca user biasa |
| `/run` | data runtime proses sejak boot terakhir, seperti file PID dan lock; dibuat ulang saat reboot |
| `/tmp` | ruang temporary yang dapat ditulis semua user; file yang tidak diakses, diubah, atau dimodifikasi selama 10 hari dihapus otomatis |
| `/usr` | perangkat lunak terpasang, pustaka bersama, dan data program bersifat read-only |
| `/var` | data variabel khusus sistem yang tetap ada antar-boot, seperti database, cache, log, antrean cetak, dan konten web |
| `/proc` dan `/sys` | filesystem virtual yang dibentuk kernel saat diakses |
| `/opt` dan `/srv` | tempat aplikasi tambahan dan data layanan, bukan di `/usr` |

Subdirektori penting di `/usr` antara lain `/usr/bin` untuk perintah user biasa, `/usr/sbin` untuk perintah administrasi sistem, dan `/usr/local` untuk perangkat lunak yang disesuaikan secara lokal. Dokumentasi paket tersedia di `/usr/share/doc`.

Data di `/run` menggantikan peran `/var/run` dan `/var/lock` pada rilis RHEL sebelumnya. Isi `/proc` dan `/sys` tidak disimpan di disk; kernel membentuknya saat diakses, misalnya untuk melihat status proses atau parameter perangkat. `/var/tmp` juga direktori temporary, tetapi file yang tidak diakses, diubah, atau dimodifikasi selama lebih dari 30 hari akan dihapus otomatis.

> [!WARNING]
> Jangan menyimpan data penting di `/tmp` atau `/var/tmp`. Keduanya dibersihkan layanan sistem, dan isi `/tmp` bisa hilang setelah reboot.

## Empat direktori lama yang jadi symbolic link

Pada RHEL 7 dan setelahnya, empat direktori di `/` memiliki isi yang sama dengan pasangannya di `/usr`:

- `/bin` dan `/usr/bin`
- `/sbin` dan `/usr/sbin`
- `/lib` dan `/usr/lib`
- `/lib64` dan `/usr/lib64`

Direktori di `/` adalah symbolic link ke direktori yang bersangkutan di `/usr`. Di rilis RHEL lebih lama, keempatnya benar-benar direktori terpisah dengan kumpulan file yang berbeda.

## Path absolut dan relatif

Path absolut dimulai dari `/` dan tidak bergantung pada posisi Anda saat ini, misalnya `/etc/hosts`. Path relatif dihitung dari direktori kerja, misalnya `hosts` bila Anda sedang berada di `/etc`, atau `log/messages` bila posisi Anda di `/var`.

```bash
pwd
ls /
cd /var/log
ls -l messages
cd ..
cd ~
```

`pwd` menampilkan direktori kerja saat ini. Tanda `~` merujuk home user, `.` direktori saat ini, dan `..` direktori induk. Dalam skrip dan konfigurasi, path absolut lebih aman karena tidak bergantung pada direktori kerja yang bisa berbeda saat perintah dijalankan.

## Filesystem yang terpasang

Satu pohon direktori bisa berasal dari beberapa filesystem yang dipasang pada mount point tertentu. Misalnya, `/home` dapat berada di partisi terpisah. Periksa dengan:

```bash
df -hT
lsblk -f
findmnt /
```

Contoh keluaran (nilai dapat berbeda):

```text
$ df -hT /
Filesystem     Type  Size  Used Avail Use% Mounted on
/dev/vda3      xfs    20G  4.2G   16G  21% /
```

Informasi ini penting saat ruang disk penuh, saat mencari file besar, atau sebelum membuat link. Hard link hanya bisa dibuat dalam filesystem yang sama, sedangkan symbolic link boleh menunjuk ke filesystem lain.

## Direktori yang paling sering disentuh administrator

Konfigurasi layanan ada di `/etc`, misalnya `/etc/ssh/sshd_config`. Log ada di `/var/log`, seperti `/var/log/messages` dan `/var/log/secure`. Unit systemd buatan sendiri biasanya diletakkan di `/etc/systemd/system`. Isi `/usr` adalah milik paket dan dapat ditimpa saat pembaruan, jadi aplikasi tambahan sebaiknya memakai `/opt` atau `/srv`.

## Kesalahan umum

Kesalahan paling sering muncul karena mengira semua direktori berada dalam satu filesystem, atau karena menulis ke direktori yang salah. Biasakan memeriksa `pwd` dan `ls -l` sebelum menyalin atau menghapus. Untuk melihat ke mana sebuah path mengarah setelah semua link diselesaikan, gunakan `realpath`.

## Rujukan

Halaman man `hier(7)`.

## Checklist

- [ ] Saya memahami fungsi utama `/etc`, `/var`, `/usr`, `/home`, `/tmp`, `/run`, dan `/dev`.
- [ ] Saya dapat menyebut perbedaan isi statis, dinamis, persisten, dan runtime.
- [ ] Saya mengetahui bahwa `/bin`, `/sbin`, `/lib`, dan `/lib64` adalah symbolic link pada RHEL 7 ke atas.
- [ ] Saya membedakan path absolut dan path relatif.
- [ ] Saya memeriksa mount point dengan `df -hT` atau `findmnt` sebelum mengelola ruang disk.
- [ ] Saya menyimpan data aplikasi di `/opt` atau `/srv`, bukan di `/usr`, dan tidak memakai `/tmp` untuk data penting.

Pelajaran terkait: [Menentukan File Berdasarkan Nama](/system-administration/016-menentukan-file-berdasarkan-nama), [Mengelola File dengan Alat Command Line](/system-administration/018-mengelola-file-dengan-alat-command-line), dan [Menjalankan Perintah dengan Shell Bash](/system-administration/010-menjalankan-perintah-dengan-shell-bash).
