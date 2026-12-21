# Ringkasan

Bab ini membahas tiga keterampilan yang saling melengkapi: mengarahkan aliran data, mengedit file teks dengan aman, dan mengatur lingkungan shell.

Redirection memisahkan stdout dan stderr dari terminal. Gunakan `>` untuk menimpa, `>>` untuk menambahkan, `2>` untuk error, dan `&>` untuk menggabungkan keduanya. Pipe `|` menyaring output antar perintah, sedangkan `tee` menulis ke file sambil menampilkan hasil. Untuk file milik root, gunakan `sudo tee`, bukan `sudo cmd >`. Here-document dengan penanda berkutip (`<<'EOF'`) menulis banyak baris tanpa ekspansi variabel.

Pengeditan file mencakup mode Vim (`i`, `Esc`, `:wq`, `:q!`), pencarian `/kata`, penggantian `:%s/lama/baru/g`, serta perapian dengan `sed -i.bak`. Selalu buat backup sebelum mengubah file di `/etc`, uji sintaks layanan, dan bandingkan hasil dengan `diff -u`.

Lingkungan shell dikelola lewat variabel, `export`, dan `PATH`. Periksa perintah dengan `which` atau `type -a`. Pengaturan pribadi disimpan di `~/.bashrc` atau `~/.bash_profile`, pengaturan global di `/etc/profile.d/`, lalu dimuat ulang dengan `source`. Hindari output atau input interaktif di file startup.

## Checklist

- [ ] Menggunakan `>`, `>>`, `2>`, `|`, dan `tee` dengan benar, termasuk `sudo tee` untuk file root.
- [ ] Mengedit file konfigurasi di Vim, membuat backup, dan memverifikasi dengan `diff -u`.
- [ ] Merapikan akhir baris dan spasi memakai `sed -i.bak`.
- [ ] Mengubah `PATH` dan alias secara permanen di `~/.bashrc` lalu mengujinya di shell baru.

Pelajaran terkait: [Mengalihkan Output ke File atau Program](/system-administration/030-mengalihkan-output-ke-file-atau-program), [Mengedit File Teks dari Shell](/system-administration/032-mengedit-file-teks-dari-shell), [Mengubah Lingkungan Shell](/system-administration/034-mengubah-lingkungan-shell), dan [Menjelaskan Konsep User dan Grup](/system-administration/038-menjelaskan-konsep-user-dan-grup).
