# Ringkasan

Bab ini membahas cara mengelola file sepenuhnya dari command line. Anda mempelajari hierarki filesystem Linux, penulisan path absolut dan relatif, operasi file dasar, jenis link, dan ekspansi shell.

Poin penting yang perlu diingat:

- Semua file berakar di `/`. Direktori utama meliputi `/etc` untuk konfigurasi, `/var/log` untuk log, `/home` untuk user, dan `/tmp` untuk file sementara.
- Path absolut dimulai dengan `/`, sedangkan path relatif dihitung dari direktori kerja. Gunakan `pwd` untuk memastikan posisi Anda.
- `mkdir -p`, `touch`, `cp -a`, `mv`, dan `rm` adalah perintah inti pengelolaan file. `rm -r` tidak dapat dibatalkan, jadi periksa target terlebih dahulu.
- Hard link (`ln`) menunjuk inode yang sama dalam satu filesystem. Symbolic link (`ln -s`) menyimpan path ke target dan dapat menyeberang filesystem.
- Shell mengekspansi `*`, `?`, `[...]`, dan brace `{a,b}` sebelum perintah dijalankan. Uji pola dengan `echo` sebelum dipakai untuk menghapus.

## Checklist

- [ ] Dapat menjelaskan fungsi direktori utama di RHEL 9.
- [ ] Dapat membuat, menyalin, memindahkan, dan menghapus file dengan aman.
- [ ] Dapat membedakan hard link dan symbolic link berdasarkan inode dan perilakunya.
- [ ] Dapat menggunakan wildcard dan brace expansion tanpa risiko menghapus file yang salah.

Pelajaran terkait: [Menjelaskan Konsep Hierarki Filesystem Linux](/system-administration/014-menjelaskan-konsep-hierarki-filesystem-linux), [Mengelola File dengan Alat Command Line](/system-administration/018-mengelola-file-dengan-alat-command-line), [Membuat Link Antar File](/system-administration/020-membuat-link-antar-file), dan [Mencocokkan Nama File dengan Ekspansi Shell](/system-administration/022-mencocokkan-nama-file-dengan-ekspansi-shell).
