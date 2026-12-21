# Ringkasan

Bab ini merangkum pengelolaan file lewat command line, mulai dari bentuk pohon filesystem sampai cara shell menafsirkan pola sebelum perintah dijalankan.

Poin penting yang perlu diingat:

- Filesystem Linux adalah satu pohon direktori terbalik yang berakar di `/`. Direktori utama meliputi `/etc` untuk konfigurasi, `/var/log` untuk log, `/home` untuk user, dan `/tmp` untuk file sementara.
- Path absolut diawali `/` dan menyebut lokasi di dalam hierarki secara lengkap. Path relatif tidak diawali `/` dan dihitung dari direktori kerja. Titik `.`, dua titik `..`, dan tilde `~` dipakai untuk menyebut lokasi secara ringkas; perintah `pwd` memastikan posisi Anda.
- `mkdir`, `rmdir`, `cp`, `mv`, dan `rm` adalah perintah inti pengelolaan file. `rm -r` tidak bisa dibatalkan, jadi periksa target terlebih dahulu dan uji wildcard dengan `echo`.
- Hard link dan soft link adalah dua cara agar banyak nama menunjuk ke data yang sama. Hard link (`ln`) memakai inode yang sama dalam satu filesystem; symbolic link (`ln -s`) menyimpan path target dan boleh menyeberang filesystem.
- Bash menyediakan pencocokan pola, ekspansi, dan substitusi supaya perintah bisa dijalankan secara efisien. Wildcard `*`, `?`, dan `[...]` diperluas sebelum perintah berjalan, begitu pula brace `{a,b}`, tilde, variabel, dan `$(perintah)`.

## Checklist

- [ ] Dapat menjelaskan fungsi direktori utama di RHEL 9.
- [ ] Dapat membuat, menyalin, memindahkan, dan menghapus file dengan aman.
- [ ] Dapat membedakan hard link dan symbolic link berdasarkan inode dan perilakunya.
- [ ] Dapat menggunakan wildcard dan brace expansion tanpa risiko menghapus file yang salah.

Pelajaran terkait: [Menjelaskan Konsep Hierarki Filesystem Linux](/system-administration/014-menjelaskan-konsep-hierarki-filesystem-linux), [Mengelola File dengan Alat Command Line](/system-administration/018-mengelola-file-dengan-alat-command-line), [Membuat Link Antar File](/system-administration/020-membuat-link-antar-file), dan [Mencocokkan Nama File dengan Ekspansi Shell](/system-administration/022-mencocokkan-nama-file-dengan-ekspansi-shell).
