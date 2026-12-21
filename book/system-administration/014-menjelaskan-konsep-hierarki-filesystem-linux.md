# Menjelaskan Konsep Hierarki Filesystem Linux

Di Linux, semua file dan direktori berada dalam satu pohon yang berakar di `/`. Tidak ada huruf drive seperti di Windows. Filesystem Hierarchy Standard (FHS) menentukan direktori mana yang dipakai untuk konfigurasi, data variabel, program, dan file sementara. RHEL 9 mengikuti standar ini, sehingga pengetahuan tentang hierarki filesystem berlaku di hampir semua distribusi Linux.

## Direktori utama dan isinya

Beberapa direktori paling penting yang perlu Anda kenali:

| Direktori | Isi utama |
| --- | --- |
| `/etc` | file konfigurasi sistem dan layanan |
| `/home` | direktori pribadi user biasa |
| `/root` | home user root, tidak dapat dibaca user biasa |
| `/var` | data yang berubah, termasuk log di `/var/log` |
| `/tmp` | file sementara yang dapat dibersihkan otomatis |
| `/usr` | program dan data read-only, misalnya `/usr/bin` dan `/usr/share/doc` |
| `/boot` | kernel dan file bootloader |
| `/dev` | file perangkat |
| `/proc` dan `/sys` | filesystem virtual yang dibuat kernel |

`/proc` dan `/sys` tidak menyimpan data di disk. Isinya dibentuk kernel saat diakses, misalnya untuk melihat status proses atau parameter perangkat.

## Path absolut dan relatif

Path absolut dimulai dari `/` dan tidak bergantung pada posisi Anda saat ini, misalnya `/etc/hosts`. Path relatif dihitung dari direktori kerja, misalnya `hosts` bila Anda sedang berada di `/etc`.

```bash
pwd
ls /
cd /var/log
ls -l messages
cd ..
cd ~
```

Perintah `pwd` menampilkan direktori kerja saat ini. Tanda `~` merujuk ke direktori home Anda, `.` merujuk ke direktori saat ini, dan `..` merujuk ke direktori induk. Di skrip dan konfigurasi, path absolut lebih aman karena tidak bergantung pada direktori kerja yang mungkin berbeda.

## Memeriksa filesystem yang terpasang

Satu pohon direktori dapat berasal dari beberapa filesystem berbeda yang dipasang di mount point tertentu. Misalnya, `/home` dapat berada di partisi terpisah. Gunakan perintah berikut untuk memeriksanya:

```bash
df -hT
lsblk -f
findmnt /
```

Contoh output (nilai dapat berbeda):

```text
$ df -hT /
Filesystem     Type  Size  Used Avail Use% Mounted on
/dev/vda3      xfs    20G  4.2G   16G  21% /
```

Informasi ini penting saat ruang disk penuh, saat mencari file besar, atau sebelum membuat link. Hard link hanya dapat dibuat di dalam filesystem yang sama, sedangkan symbolic link dapat menunjuk ke filesystem lain.

## Direktori penting untuk administrator

Sebagian besar pekerjaan administrasi menyentuh beberapa direktori tetap. Konfigurasi layanan ada di `/etc`, misalnya `/etc/ssh/sshd_config`. Log ada di `/var/log`, misalnya `/var/log/messages` dan `/var/log/secure`. Unit systemd kustom biasanya diletakkan di `/etc/systemd/system`. Dokumentasi paket tersedia di `/usr/share/doc`.

Untuk aplikasi tambahan, gunakan `/opt` atau `/srv`, bukan `/usr`. Isi `/usr` adalah milik paket dan dapat ditimpa saat pembaruan.

> [!WARNING]
> Jangan menyimpan data penting di `/tmp` atau `/var/tmp`. Keduanya dapat dibersihkan oleh layanan sistem, dan file di `/tmp` dapat hilang setelah reboot.

## Kesalahan umum

Kesalahan paling sering terjadi karena mengira semua direktori berada di satu filesystem, atau karena menulis ke direktori yang salah. Biasakan memeriksa `pwd` dan `ls -l` sebelum menyalin atau menghapus. Untuk melihat ke mana sebuah path mengarah setelah link diselesaikan, gunakan `realpath`.

## Checklist

- [ ] Memahami fungsi utama `/etc`, `/var`, `/usr`, `/home`, `/tmp`, dan `/dev`.
- [ ] Membedakan path absolut dan path relatif.
- [ ] Memeriksa mount point dengan `df -hT` atau `findmnt` sebelum mengelola ruang disk.
- [ ] Menyimpan data aplikasi di `/opt` atau `/srv`, bukan di `/usr`.
- [ ] Tidak menyimpan data penting di `/tmp`.

Pelajaran terkait: [Menentukan File Berdasarkan Nama](/system-administration/016-menentukan-file-berdasarkan-nama), [Mengelola File dengan Alat Command Line](/system-administration/018-mengelola-file-dengan-alat-command-line), dan [Menjalankan Perintah dengan Shell Bash](/system-administration/010-menjalankan-perintah-dengan-shell-bash).
