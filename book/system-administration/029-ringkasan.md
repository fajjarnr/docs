# Ringkasan

Bab ini membahas cara mendapatkan bantuan di RHEL 9 tanpa menghafal semua opsi perintah. Sumber yang paling dekat selalu ada di sistem itu sendiri: halaman manual, bantuan singkat, dan dokumentasi paket.

Poin penting yang perlu diingat:

- `man` menampilkan halaman manual untuk berkas, perintah, dan fungsi. Penulisan rujukannya memakai nama halaman diikuti nomor seksi dalam tanda kurung, misalnya `passwd (1)` untuk perintah dan `passwd (5)` untuk format berkas.
- Di dalam `man`, gunakan `/kata`, `n`, `Shift` + `n`, `Space`, dan `q` untuk mencari serta bernavigasi. Pencarian menerima regular expression.
- `man -f` atau `whatis` memberi deskripsi satu baris, `man -k` atau `apropos` mencari judul dan deskripsi, sedangkan `man -K` mencari di seluruh teks halaman. `man -w` menunjukkan path berkas halaman.
- `--help` dan `help` memberi bantuan singkat, sedangkan `/usr/share/doc` menyimpan README dan contoh dari paket. Daftar berkas dokumentasi paket dapat dilihat dengan `rpm -qd <paket>`.
- Saat perintah gagal, baca pesan error dan `echo $?`, lalu verifikasi penyebabnya di halaman manual sebelum mencoba perbaikan.

## Checklist

- [ ] Dapat membuka halaman manual pada seksi yang tepat.
- [ ] Dapat mencari halaman dengan `man -f`, `apropos`, `man -k`, dan `whatis`.
- [ ] Dapat memakai `--help`, `help`, dan dokumentasi di `/usr/share/doc`.
- [ ] Dapat mendiagnosis perintah yang gagal berdasarkan pesan error dan exit code.

Pelajaran terkait: [Membaca Halaman Manual](/system-administration/026-membaca-halaman-manual), [Guided Exercise: Membaca Halaman Manual](/system-administration/027-guided-exercise-membaca-halaman-manual), [Lab: Mendapatkan Bantuan di RHEL](/system-administration/028-lab-mendapatkan-bantuan-di-rhel), dan [Mengalihkan Output ke File atau Program](/system-administration/030-mengalihkan-output-ke-file-atau-program).
