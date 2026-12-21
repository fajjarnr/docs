# Ringkasan

Bab ini membahas cara RHEL 9 menentukan dan mengontrol akses file. Anda mempelajari pembacaan mode pada `ls -l`, perubahan izin dengan `chmod`, penggantian kepemilikan dengan `chown` dan `chgrp`, penetapan izin default dengan `umask`, perilaku setuid, setgid, dan sticky bit, serta pemberian akses tambahan dengan ACL.

Perintah kunci yang perlu diingat: `ls -l` dan `getfacl` untuk memeriksa, `chmod` simbolik atau oktal untuk mode, `chown user:group` untuk kepemilikan, `setfacl -m` dan `setfacl -d -m` untuk ACL dan default ACL, serta `umask` untuk izin file baru di sesi shell. Pengujian akses selalu dilakukan dari identitas yang benar dengan `sudo -u`, bukan dari akun root.

Ingat bahwa `x` pada direktori berarti izin masuk, penghapusan file ditentukan oleh izin direktori induk, dan mode `777` bukan solusi. Untuk direktori kerja tim, kombinasi setgid, sticky bit, dan umask yang tepat lebih aman daripada membuka izin terlalu lebar.

## Checklist

- [ ] Saya dapat menafsirkan mode file dan direktori dari `ls -l`.
- [ ] Saya dapat mengubah mode, pemilik, dan grup dengan aman.
- [ ] Saya dapat menghitung dan menerapkan umask yang sesuai kebutuhan.
- [ ] Saya dapat memasang setgid, sticky bit, serta ACL dan default ACL.
- [ ] Saya menguji hasil perubahan dengan `sudo -u` dan memeriksa `getfacl`.

Pelajaran terkait: [Menafsirkan Permission Filesystem Linux](/system-administration/050-menafsirkan-permission-filesystem-linux), [Mengelola Permission File dari Command Line](/system-administration/052-mengelola-permission-file-dari-command-line), [Mengelola Permission Default dan Akses File](/system-administration/054-mengelola-permission-default-dan-akses-file), dan [State dan Siklus Hidup Proses](/system-administration/058-state-dan-siklus-hidup-proses).
