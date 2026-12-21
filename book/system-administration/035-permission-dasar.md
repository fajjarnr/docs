# Permission Dasar dan Umask

Hampir semua persoalan izin di Linux berujung pada satu pertanyaan: siapa pemilik file, grup mana yang terkait, dan siapa saja yang boleh membaca, menulis, atau mengeksekusinya. RHEL 9 memakai model izin klasik yang sederhana. Pelajaran ini membahas cara membaca izin, mengubahnya dengan `chmod`, mengganti kepemilikan, dan mengatur izin default lewat `umask`.

## Pemilik, grup, dan izin

Setiap file punya satu pemilik user, satu grup, dan tiga kelompok izin: owner, group, dan other. Tiap kelompok berisi tiga bit: read (`r`), write (`w`), dan execute (`x`). Lihat dengan `ls -l`.

```bash
ls -l /etc/hosts
-rw-r--r--. 1 root root 158 Jan 10 09:00 /etc/hosts
```

Tanda titik setelah permission menunjukkan file memiliki SELinux context. Untuk sekarang fokus pada sepuluh karakter pertama: tipe file, lalu `rwx` untuk owner, `rwx` untuk group, dan `rwx` untuk other. Tanda `-` berarti bit tersebut tidak aktif.

Arti `x` bergantung pada jenis file. Pada file biasa, `x` berarti file dapat dijalankan. Pada direktori, `x` berarti direktori dapat dimasuki dan isinya diakses. Direktori tanpa `x` tidak bisa ditembus meskipun memiliki `r`. Menghapus file ditentukan oleh izin tulis pada direktori induknya, bukan izin tulis pada file itu sendiri.

## chmod: simbolik dan oktal

`chmod` mengubah izin. Penulisan simbolik memakai `u` (owner), `g` (group), `o` (other), `a` (all), dengan operator `+`, `-`, dan `=`. Penulisan oktal memakai angka 4 untuk read, 2 untuk write, dan 1 untuk execute, dijumlahkan per kelompok.

```bash
chmod u+x script.sh
chmod g-w laporan.txt
chmod o-rwx rahasia.txt
chmod u=rwx,g=rx,o= -R /opt/app
chmod 755 /opt/app/run.sh
chmod 644 catatan.txt
chmod 600 ~/.ssh/id_ed25519
chmod 750 /srv/data
```

Oktal lebih ringkas saat semua bit ditulis sekaligus. Simbolik lebih aman ketika hanya ingin menambah atau mencabut satu bit tanpa mengubah sisanya. Hati-hati dengan `-R` pada direktori besar: perubahan izin rekursif mudah merusak file yang seharusnya tetap privat.

## chown dan chgrp

`chown` mengganti pemilik dan bisa sekaligus mengganti grup dengan format `user:group`. `chgrp` hanya mengganti grup. Hanya root yang dapat memindahkan kepemilikan ke user lain.

```bash
chown budi:developers /srv/project
chown -R www-data:www-data /var/www/app
chgrp developers /srv/shared
```

Hindari `chown -R` ke user aplikasi pada seluruh isi direktori konfigurasi tanpa memeriksa dampaknya. Sering kali hanya beberapa subdirektori yang perlu dimiliki user layanan, misalnya direktori unggahan atau cache, sementara kode program tetap milik root agar tidak bisa diubah oleh proses yang diretas.

## umask

`umask` menentukan izin default untuk file dan direktori baru. Nilainya adalah bit yang dicabut dari izin maksimal. File baru dimulai dari 666, direktori dari 777, lalu dikurangi umask.

```bash
umask
umask 0027
umask 0077
```

Dengan umask `022`, file baru menjadi `644` dan direktori `755`. Dengan `027`, file menjadi `640` dan direktori `750`, sehingga other tidak punya akses. Untuk lingkungan kerja tim yang berbagi file, umask `002` memberi grup hak tulis. Set umask permanen di `/etc/profile.d/` untuk semua user, atau di `~/.bashrc` untuk user tertentu.

## Ringkasan

- Baca izin dengan `ls -l`; ingat bahwa `x` pada direktori berarti izin masuk.
- Gunakan oktal untuk menetapkan izin lengkap dan simbolik untuk perubahan kecil.
- Ganti kepemilikan secukupnya dengan `chown` dan `chgrp`.
- Atur `umask` sesuai kebutuhan privasi atau kerja tim.
