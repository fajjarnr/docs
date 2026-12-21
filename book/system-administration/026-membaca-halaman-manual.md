# Membaca Halaman Manual

Administrator yang baik tidak menghafal semua opsi perintah. Mereka tahu ke mana harus mencari jawaban di sistem yang sedang dikelola. RHEL 9 menyertakan halaman manual, ringkasan `--help`, halaman `info`, dan dokumentasi paket di `/usr/share/doc`. Pelajaran ini membahas cara membaca dan menelusuri sumber-sumber tersebut secara efektif.

## Seksi halaman manual

Hampir semua perintah dan file konfigurasi memiliki halaman manual yang dibuka dengan `man`. Halaman manual dibagi menjadi beberapa seksi. Tiga seksi yang paling sering dipakai administrator adalah:

- Seksi 1: perintah pengguna, misalnya `man 1 passwd`.
- Seksi 5: format file dan file konfigurasi, misalnya `man 5 passwd`.
- Seksi 8: perintah administrasi sistem, misalnya `man 8 sshd`.

Nama yang sama dapat muncul di seksi berbeda. Tanpa nomor seksi, `man passwd` membuka halaman pertama yang ditemukan. Jika Anda mencari perilaku perintah, sebutkan seksi 1; jika mencari format file konfigurasi, sebutkan seksi 5.

```bash
man 1 passwd
man 5 passwd
```

## Menavigasi dan mencari di dalam man

Di dalam `man`, gunakan `/kata` lalu `Enter` untuk mencari kata, `n` untuk hasil berikutnya, dan `N` untuk hasil sebelumnya. Tombol `Space` dan `b` menggulir satu layar, `g` dan `G` melompat ke awal dan akhir, sedangkan `q` menutup halaman.

Untuk mencari halaman berdasarkan kata kunci, gunakan `apropos` atau `man -k`:

```bash
apropos "sort lines"
man -k copy | head
whatis cp
man -w cp
```

Contoh output (nilai dapat berbeda):

```text
$ whatis cp
cp (1)               - copy files and directories
$ man -w cp
/usr/share/man/man1/cp.1.gz
```

`whatis` menampilkan deskripsi singkat satu halaman, sedangkan `man -w` menunjukkan path file halaman manual. Jika `apropos` tidak menemukan apa pun padahal halaman ada, database manual mungkin belum diperbarui. Jalankan `sudo mandb` di lab.

## Bantuan singkat dengan --help

Banyak perintah menyediakan ringkasan opsi yang lebih singkat daripada halaman manual:

```bash
cp --help | head -n 20
systemctl --help
dnf help install
```

Hasil `--help` cocok untuk mengingat opsi yang sering dipakai. Tidak semua perintah mendukung `--help`, dan beberapa perintah menggunakan subperintah seperti `dnf help install`. Perintah bawaan shell seperti `cd` tidak memiliki halaman manual program; gunakan `help cd` untuk melihat bantuannya.

## Dokumentasi paket dan info

Selain halaman manual, paket RHEL sering menyertakan README dan contoh konfigurasi di `/usr/share/doc`. Daftar file dokumentasi milik paket dapat dilihat dengan `rpm -qd`:

```bash
ls /usr/share/doc | head
rpm -qd openssh-server
ls /usr/share/doc/openssh-server
```

Beberapa perintah GNU juga memiliki halaman `info` yang lebih mendalam, misalnya `info coreutils`. Gunakan `info` bila halaman manual terasa terlalu singkat untuk topik yang kompleks.

## Kebiasaan membaca dokumentasi

Baca bagian `SYNOPSIS` untuk memahami bentuk perintah, lalu bagian `OPTIONS` untuk opsi yang relevan. Bagian `EXAMPLES` dan `SEE ALSO` sering memberi contoh dan menunjukkan perintah terkait. Perhatikan versi paket yang terpasang dengan `rpm -q <paket>` sebelum menerapkan saran dari halaman manual, karena opsi dapat berbeda antarversi.

> [!TIP]
> Uji contoh dari halaman manual di lab atau pada salinan file sebelum menerapkannya di server produksi. Jangan menyalin perintah destruktif tanpa memahami setiap opsinya.

## Checklist

- [ ] Memilih seksi manual yang tepat sebelum menjalankan `man`.
- [ ] Menggunakan `apropos`, `man -k`, dan `whatis` untuk menemukan halaman yang relevan.
- [ ] Memakai `--help` atau `help` untuk bantuan singkat.
- [ ] Memeriksa dokumentasi paket di `/usr/share/doc` dan `rpm -qd`.
- [ ] Menguji contoh dari dokumentasi di lab sebelum menerapkannya.

Pelajaran terkait: [Guided Exercise: Membaca Halaman Manual](/system-administration/027-guided-exercise-membaca-halaman-manual), [Lab: Mendapatkan Bantuan di RHEL](/system-administration/028-lab-mendapatkan-bantuan-di-rhel), dan [Menjalankan Perintah dengan Shell Bash](/system-administration/010-menjalankan-perintah-dengan-shell-bash).
