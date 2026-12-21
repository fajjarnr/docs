# Ringkasan

Bab ini menjawab dua pertanyaan: bagaimana sistem memutuskan apakah sebuah akses boleh diberikan, dan bagaimana administrator mengubah keputusan itu dengan aman.

## Membaca dan memutuskan izin

`ls -l` menampilkan jenis objek, tiga triplet izin, jumlah tautan, owner, dan grup. Kelompok paling spesifik menang: izin owner mengalahkan izin group, dan izin group mengalahkan izin other. Bit `r`, `w`, dan `x` punya arti berbeda pada file dan direktori. Pada direktori, `x` berarti izin masuk, sedangkan `w` memberi kemampuan menghapus dan mengganti nama entri terlepas dari kepemilikan file itu sendiri.

Perubahan izin memakai `chmod` dengan notasi simbolik untuk sentuhan kecil atau oktal untuk mode lengkap. `chown` mengganti owner dan dapat sekaligus grup; opsi `-R` berlaku rekursif pada seluruh pohon direktori. `chgrp` hanya mengganti grup. Mode `777` bukan jawaban untuk akses yang ditolak, karena biasanya masalah ada pada owner atau keanggotaan grup.

## Izin awal, bit khusus, dan ACL

Setiap proses memiliki umask. Tanpa argumen, `umask` menampilkan nilai shell saat ini. Nilai itu menghapus bit dari mode awal `0666` untuk file dan `0777` untuk direktori. Default Bash diatur di `/etc/login.defs` dan dapat dipengaruhi `/etc/profile`, `/etc/bashrc`, berkas di `/etc/profile.d/`, serta berkas inisialisasi akun.

Bit khusus menambah perilaku di luar tiga triplet biasa:

| Bit | Fungsi utama |
| --- | --- |
| setuid | File berjalan sebagai owner, contohnya `passwd`. |
| setgid | File berjalan sebagai grup pemilik; pada direktori, file baru mewarisi grup direktori. |
| sticky | Pada direktori, hanya pemilik file atau root yang dapat menghapusnya, contohnya `/tmp`. |

Untuk izin yang tidak bisa diwakili grup, gunakan `getfacl` dan `setfacl`. Entri named user dan group dibatasi oleh `mask`, sedangkan default ACL pada direktori diwarisi file baru. Pengujian akhir selalu dilakukan dari identitas yang bersangkutan dengan `sudo -u`, bukan dari root.

## Perintah kunci

| Kebutuhan | Perintah |
| --- | --- |
| Memeriksa mode dan ACL | `ls -l`, `getfacl` |
| Mengubah mode | `chmod` simbolik atau oktal |
| Mengubah owner dan grup | `chown`, `chgrp` |
| Mengatur izin awal | `umask` |
| Mengatur ACL | `setfacl -m`, `setfacl -d -m`, `setfacl -x`, `setfacl -b` |
| Menguji akses | `sudo -u <user> <perintah>` |

## Checklist

- [ ] Saya dapat menafsirkan mode file dan direktori dari `ls -l`.
- [ ] Saya dapat mengubah mode, pemilik, dan grup dengan aman.
- [ ] Saya dapat menghitung dan menerapkan umask yang sesuai kebutuhan.
- [ ] Saya dapat memasang setgid, sticky bit, serta ACL dan default ACL.
- [ ] Saya menguji hasil perubahan dengan `sudo -u` dan memeriksa `getfacl`.

Pelajaran terkait: [Menafsirkan Permission Filesystem Linux](/system-administration/050-menafsirkan-permission-filesystem-linux), [Mengelola Permission File dari Command Line](/system-administration/052-mengelola-permission-file-dari-command-line), [Mengelola Permission Default dan Akses File](/system-administration/054-mengelola-permission-default-dan-akses-file), dan [State dan Siklus Hidup Proses](/system-administration/058-state-dan-siklus-hidup-proses).
