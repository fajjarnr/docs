# Membaca Halaman Manual

Administrator tidak perlu menghafal semua opsi perintah. Yang perlu dikuasai adalah cara menemukan jawaban di sistem yang sedang dikelola. Dokumentasi lokal RHEL 9 tersedia dalam beberapa bentuk: halaman manual, ringkasan `--help`, halaman `info`, serta berkas dokumentasi yang dikirim bersama paket di `/usr/share/doc`.

## Apa itu halaman manual

Halaman manual, atau man page, dikirim oleh paket perangkat lunak dan disimpan di subdirektori `/usr/share/man`. Aksesnya lewat perintah `man`. Kumpulan halaman ini berasal dari Linux Programmer's Manual yang dulu sangat besar, sehingga dibagi menjadi beberapa seksi sesuai topiknya.

| Seksi | Isi | Keterangan |
| --- | --- | --- |
| 1 | Perintah user | Program executable dan program shell |
| 2 | System call | Rutin kernel yang dipanggil dari userspace |
| 3 | Fungsi pustaka | Fungsi yang disediakan pustaka program |
| 4 | File khusus | Misalnya file perangkat |
| 5 | Format file | Berbagai file konfigurasi dan struktur |
| 6 | Game dan screensaver | Seksi bersejarah untuk program hiburan |
| 7 | Konvensi, standar, dan lain-lain | Protokol dan filesystem |
| 8 | Administrasi sistem | Perintah privileged dan tugas pemeliharaan |
| 9 | API kernel | Panggilan internal kernel |

Nama topik yang sama bisa muncul di lebih dari satu seksi. Karena itu penulisan rujukan man page menyertakan nomor seksi di dalam tanda kurung. `passwd (1)` menjelaskan perintah untuk mengubah password, sementara `passwd (5)` menjelaskan format file `/etc/passwd` yang menyimpan akun lokal.

Perintah `man` mencari seksi secara berurutan dari awal, sehingga `man passwd` secara bawaan menampilkan `passwd (1)`. Untuk memilih seksi tertentu, sebutkan nomornya lebih dulu:

```bash
man 1 passwd
man 5 passwd
man 8 sshd
```

Seksi yang paling sering dipakai administrator adalah 1 untuk perintah user, 5 untuk format file, dan 8 untuk perintah administrasi. Seksi 2 berguna saat menggunakan alat diagnostik yang berhubungan dengan system call. Seksi lain umumnya dipakai programmer atau untuk administrasi tingkat lanjut.

## Berpindah dan mencari di dalam man

Halaman manual ditampilkan satu layar per kali. Menguasai tombol navigasi membuat pencarian jauh lebih cepat daripada menggulir dengan mouse.

| Tombol | Fungsi |
| --- | --- |
| `Space` | Maju satu layar |
| `PageDown` | Maju satu layar |
| `PageUp` | Mundur satu layar |
| `DownArrow` | Maju satu baris |
| `UpArrow` | Mundur satu baris |
| `d` | Maju setengah layar |
| `u` | Mundur setengah layar |
| `/string` | Mencari string ke depan |
| `n` | Mengulang pencarian terakhir ke depan |
| `Shift` + `n` | Mengulang pencarian terakhir ke belakang |
| `g` | Ke awal halaman |
| `Shift` + `g` | Ke akhir halaman |
| `q` | Keluar dan kembali ke prompt |

Pencarian di dalam man menerima regular expression. Teks biasa seperti `passwd` bekerja seperti yang diharapkan, tetapi karakter meta seperti `$`, `*`, `.`, dan `^` memiliki makna khusus. Pencarian seperti `make $$$` bisa memberi hasil yang tidak terduga. Detailnya ada di halaman `regex (7)`.

## Bagian-bagian halaman manual

Hampir semua topik memakai judul yang sama dan dalam urutan yang sama, meskipun tidak semua judul muncul pada setiap halaman.

| Judul | Isi |
| --- | --- |
| NAME | Nama topik dan deskripsi singkat |
| SYNOPSIS | Ringkasan sintaks perintah |
| DESCRIPTION | Penjelasan dasar topik |
| OPTIONS | Penjelasan opsi perintah |
| EXAMPLES | Contoh pemakaian perintah, fungsi, atau file |
| FILES | Daftar file dan direktori terkait |
| SEE ALSO | Topik terkait, biasanya halaman manual lain |
| BUGS | Bug yang sudah diketahui |
| AUTHOR | Informasi kontributor topik |

Baca `SYNOPSIS` lebih dulu untuk melihat bentuk perintah, lalu lanjut ke `OPTIONS` untuk opsi yang relevan. Bagian `EXAMPLES` dan `SEE ALSO` sering memberi contoh dan menunjukkan perintah terkait.

## Mencari halaman berdasarkan kata kunci

`man -f` menampilkan ringkasan satu baris untuk setiap halaman yang cocok dengan judulnya. Perintah ini identik dengan `whatis`:

```bash
man -f passwd
whatis passwd
man -w cp
```

Contoh output (nilai dapat berbeda):

```text
passwd (1)           - update user's authentication tokens
passwd (5)           - password file
/usr/share/man/man1/cp.1.gz
```

Pencarian yang lebih luas memakai `man -k`, yang sama dengan `apropos`. Perintah ini mencari tidak hanya judul tetapi juga deskripsi seluruh halaman, sehingga tetap berguna meski nama pastinya tidak diketahui. Kata kunci diperlakukan sebagai regular expression.

```bash
man -k copy | head
apropos "sort lines"
man -k passwd
```

Opsi `man -K` dengan huruf besar mencari kata kunci di seluruh teks halaman, bukan hanya judul dan deskripsi. Pencarian ini memakan sumber daya dan waktu lebih besar. `man` menampilkan halaman pertama yang cocok; tekan `q` untuk melihat halaman berikutnya, `Ctrl-D` untuk melewatinya, dan `Ctrl-C` untuk berhenti.

```bash
sudo man -K passwd
```

Pencarian kata kunci bergantung pada indeks yang dibuat oleh `mandb (8)` dan harus dijalankan sebagai root. Layanan `man-db-cache-update` menjalankan `mandb` otomatis ketika paket yang membawa halaman manual dipasang. Jika `apropos` tidak menemukan padahal halaman ada, jalankan `sudo mandb` di lab lalu ulangi.

## Bantuan singkat dan dokumentasi paket

Banyak perintah menyediakan ringkasan opsi yang lebih pendek lewat `--help`:

```bash
cp --help | head -n 20
systemctl --help
dnf help install
```

Tidak semua perintah mendukung `--help`, dan sebagian memakai subperintah seperti `dnf help install`. Perintah bawaan shell seperti `cd` tidak punya halaman manual tersendiri; gunakan `help cd`.

Paket RHEL juga mengirim README dan contoh konfigurasi di `/usr/share/doc`. Daftar berkas dokumentasi milik sebuah paket ditampilkan dengan `rpm -qd`:

```bash
ls /usr/share/doc | head
rpm -qd openssh-server
ls /usr/share/doc/openssh-server
```

Beberapa perintah GNU punya halaman `info` yang lebih mendalam, misalnya `info coreutils`. Gunakan itu ketika halaman manual terlalu singkat untuk topik yang kompleks.

> [!TIP]
> Uji contoh dari dokumentasi di lab atau pada salinan file sebelum menerapkannya di server produksi. Jangan menyalin perintah destruktif tanpa memahami setiap opsinya. Perhatikan pula versi paket dengan `rpm -q <paket>`, karena opsi bisa berbeda antarversi.

Rujukan tambahan: halaman manual `man (1)`, `mandb (8)`, `man-pages (7)`, `less (1)`, `intro (1)`, `intro (2)`, `intro (5)`, `intro (7)`, dan `intro (8)`.

## Checklist

- [ ] Memilih seksi manual yang tepat sebelum menjalankan `man`.
- [ ] Menggunakan `man -f`, `apropos`, `man -k`, dan `whatis` untuk menemukan halaman yang relevan.
- [ ] Menjelaskan beda `man -k` dan `man -K`.
- [ ] Memakai `--help` atau `help` untuk bantuan singkat.
- [ ] Memeriksa dokumentasi paket di `/usr/share/doc` dan `rpm -qd`.
- [ ] Menguji contoh dari dokumentasi di lab sebelum menerapkannya.

Pelajaran terkait: [Guided Exercise: Membaca Halaman Manual](/system-administration/027-guided-exercise-membaca-halaman-manual), [Lab: Mendapatkan Bantuan di RHEL](/system-administration/028-lab-mendapatkan-bantuan-di-rhel), dan [Menjalankan Perintah dengan Shell Bash](/system-administration/010-menjalankan-perintah-dengan-shell-bash).
