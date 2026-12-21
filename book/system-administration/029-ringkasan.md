# Ringkasan

Bab ini membahas cara mendapatkan bantuan di RHEL 9 tanpa harus menghafal semua opsi perintah. Anda berlatih membaca halaman manual, mencari halaman dengan kata kunci, memakai `--help`, dan memeriksa dokumentasi paket.

Poin penting yang perlu diingat:

- `man` membuka halaman manual. Sebutkan nomor seksi bila nama sama, misalnya `man 1 passwd` untuk perintah dan `man 5 passwd` untuk format file.
- Di dalam `man`, gunakan `/kata`, `n`, `Space`, `b`, dan `q` untuk mencari serta bernavigasi.
- `apropos` atau `man -k` mencari halaman berdasarkan kata kunci, `whatis` menampilkan deskripsi singkat, dan `man -w` menunjukkan path halaman.
- `--help` dan `help` memberi bantuan singkat, sedangkan `/usr/share/doc` menyimpan README dan contoh dari paket. Daftar file dokumentasi paket dapat dilihat dengan `rpm -qd <paket>`.
- Saat perintah gagal, baca pesan error dan `echo $?`, lalu verifikasi penyebabnya di halaman manual sebelum mencoba perbaikan.

## Checklist

- [ ] Dapat membuka halaman manual pada seksi yang tepat.
- [ ] Dapat mencari halaman dengan `apropos`, `man -k`, dan `whatis`.
- [ ] Dapat memakai `--help`, `help`, dan dokumentasi di `/usr/share/doc`.
- [ ] Dapat mendiagnosis perintah yang gagal berdasarkan pesan error dan exit code.

Pelajaran terkait: [Membaca Halaman Manual](/system-administration/026-membaca-halaman-manual), [Guided Exercise: Membaca Halaman Manual](/system-administration/027-guided-exercise-membaca-halaman-manual), [Lab: Mendapatkan Bantuan di RHEL](/system-administration/028-lab-mendapatkan-bantuan-di-rhel), dan [Mengalihkan Output ke File atau Program](/system-administration/030-mengalihkan-output-ke-file-atau-program).
