# Menggunakan man dan Dokumentasi Lokal

Administrator yang baik tidak menghafal semua opsi. Ia tahu di mana mencari jawaban dan bagaimana membaca dokumentasi yang sudah terpasang di sistem. Pelajaran ini membahas halaman manual, pencarian manual, bantuan singkat, dan dokumentasi paket di `/usr/share/doc`.

## Struktur halaman manual

Hampir semua perintah dan file konfigurasi memiliki halaman manual:

```bash
man ls
man sshd_config
```

Halaman manual dibagi dalam beberapa seksi. Tiga yang paling sering dipakai administrator adalah seksi 1 untuk perintah pengguna, seksi 5 untuk format file termasuk file konfigurasi, dan seksi 8 untuk perintah administrasi sistem. Karena nama bisa sama di beberapa seksi, sebutkan nomornya:

```bash
man 5 passwd
man 1 passwd
```

Di dalam `man`, gunakan `/kata` untuk mencari, `n` untuk hasil berikutnya, `Shift+G` untuk ke akhir dokumen, dan `q` untuk keluar. Halaman manual biasanya memiliki bagian `EXAMPLES` dan `SEE ALSO` yang berguna untuk menemukan perintah terkait. Jika halaman tidak ada, periksa apakah paket dokumentasinya sudah terpasang.

## Mencari manual dengan apropos

Jika Anda hanya tahu kata kuncinya, gunakan `apropos` atau `man -k`:

```bash
apropos "copy files"
man -k permissions
whatis ls
```

Contoh output (nilai dapat berbeda):

```text
$ whatis ls
ls (1)               - list directory contents
$ man -w cp
/usr/share/man/man1/cp.1.gz
```

`apropos` mencari di nama dan deskripsi singkat halaman manual. Jika hasilnya kosong, database manual mungkin belum dibuat:

```bash
sudo mandb
```

`whatis` membaca deskripsi singkat satu perintah. Hasil pencarian bisa panjang, jadi saring dengan `grep`, misalnya `apropos copy | grep -i file`.

## --help, info, dan dokumentasi lokal

Banyak perintah menyediakan ringkasan bantuan cepat:

```bash
ls --help
dnf --help
dnf install --help
```

Ini lebih singkat daripada `man` dan cocok untuk mengingat opsi. Tidak semua perintah mendukung `--help`; jika gagal, kembali ke `man`. Beberapa perintah GNU juga memiliki halaman `info` yang kadang lebih mendalam:

```bash
info coreutils
```

Dokumentasi tambahan dari paket biasanya tersimpan di `/usr/share/doc`. Lokasi ini berisi README, contoh konfigurasi, dan catatan perubahan:

```bash
ls /usr/share/doc/httpd
rpm -qd httpd
rpm -ql httpd | grep doc
```

`rpm -qd` menampilkan daftar file dokumentasi milik paket. `rpm -ql` menampilkan seluruh file paket, termasuk contoh konfigurasi. Jika paket belum terpasang, `dnf info <paket>` menunjukkan ringkasan dan repositori asalnya.

## Kebiasaan membaca dokumentasi

Baca bagian `SYNOPSIS` untuk memahami bentuk perintah, lalu `OPTIONS` untuk opsi yang relevan dengan masalah Anda. Jangan menyalin contoh tanpa memahami path dan asumsi yang dipakai. Di produksi, uji perintah di lab atau dengan opsi aman terlebih dahulu. Saat menemukan pesan kesalahan, cari teks pesannya di dokumentasi resmi sebelum mencoba solusi acak dari forum; lihat juga [Membaca Pesan Error dan Mencari Solusi](/system-administration/022-membaca-error-dan-mencari-solusi).

> [!TIP]
> Uji contoh dari manual di lab atau pada salinan file sebelum menerapkannya di produksi.

## Checklist

- [ ] Tentukan seksi manual yang tepat sebelum menjalankan `man`.
- [ ] Gunakan `apropos` dan `man -k` saat hanya tahu kata kunci.
- [ ] Periksa `/usr/share/doc/<paket>` untuk contoh konfigurasi dari vendor.
- [ ] Uji contoh dari dokumentasi di lab sebelum diterapkan di produksi.

Pelajaran terkait: [Dukungan Red Hat dan Bertanya Efektif](/system-administration/021-support-dan-bertanya-efektif), [Membaca Pesan Error dan Mencari Solusi](/system-administration/022-membaca-error-dan-mencari-solusi), dan [Guided Exercise 05: Menelusuri Man Page](/system-administration/023-guided-exercise-05-man).
