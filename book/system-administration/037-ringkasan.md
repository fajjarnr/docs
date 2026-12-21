# Ringkasan

Bab ini menghubungkan tiga keterampilan: mengarahkan aliran data, menyunting berkas teks dengan aman, dan mengatur lingkungan shell.

Sebuah program yang berjalan disebut proses. Setiap proses memakai tiga kanal komunikasi standar: stdin, stdout, dan stderr. I/O redirection membuat proses membaca input dari berkas atau menulis hasil serta error ke berkas. Pipeline menyambungkan stdout satu proses ke stdin proses lain, sehingga keluaran bisa diformat atau dipakai untuk menyusun perintah yang lebih kompleks. Gunakan `>` untuk menimpa, `>>` untuk menambahkan, `2>` untuk error, dan `&>` untuk menggabungkan keduanya. `tee` menulis ke berkas sambil menampilkan hasil, dan `sudo tee` diperlukan untuk berkas milik root. Here-document dengan penanda berkutip (`<<'EOF'`) menulis banyak baris tanpa ekspansi variabel.

Pengeditan berkas mencakup mode Vim (`i`, `Esc`, `:wq`, `:q!`), pencarian `/kata`, penggantian `:%s/lama/baru/g`, dan pemilihan teks lewat mode visual. Vim dianjurkan karena hampir selalu terpasang di distribusi Linux. Selalu buat backup sebelum mengubah berkas di `/etc`, uji sintaks layanan, dan bandingkan hasil dengan `diff -u`. Perapian akhir baris serta spasi bisa memakai `sed -i.bak`.

Lingkungan shell dikelola lewat variabel. Variabel shell unik untuk sesinya masing-masing, sedangkan variabel lingkungan diwariskan ke program yang dijalankan dari shell itu. `PATH` menentukan direktori pencarian perintah; periksa dengan `which` atau `type -a`. Pengaturan pribadi disimpan di `~/.bashrc` atau `~/.bash_profile`, pengaturan global di `/etc/profile.d/`, lalu dimuat ulang dengan `source`. Hindari output atau input interaktif di berkas startup.

## Checklist

- [ ] Menggunakan `>`, `>>`, `2>`, `|`, dan `tee` dengan benar, termasuk `sudo tee` untuk berkas root.
- [ ] Mengedit berkas konfigurasi di Vim, membuat backup, dan memverifikasi dengan `diff -u`.
- [ ] Merapikan akhir baris dan spasi memakai `sed -i.bak`.
- [ ] Mengubah `PATH` dan alias secara permanen di `~/.bashrc` lalu mengujinya di shell baru.

Pelajaran terkait: [Mengalihkan Output ke File atau Program](/system-administration/030-mengalihkan-output-ke-file-atau-program), [Mengedit File Teks dari Shell](/system-administration/032-mengedit-file-teks-dari-shell), [Mengubah Lingkungan Shell](/system-administration/034-mengubah-lingkungan-shell), dan [Menjelaskan Konsep User dan Grup](/system-administration/038-menjelaskan-konsep-user-dan-grup).
