# Mengelola File Sementara

Aplikasi dan layanan sering membuat file sementara yang tidak boleh menumpuk. Di RHEL 9, `/tmp`, `/var/tmp`, dan `/run` punya aturan pembersihan sendiri, dan administrator dapat menambah kebijakan direktori aplikasi. Pelajaran ini membahas `systemd-tmpfiles` untuk membuat direktori, mengatur kepemilikan, dan membersihkan file berdasarkan umur.

## Lokasi sementara dan siklus hidupnya

`/tmp` adalah direktori world-writable dengan bit sticky (`1777`) untuk file sementara jangka pendek. `/var/tmp` juga world-writable dan sticky, tetapi dipakai untuk file yang perlu bertahan setelah reboot. `/run` adalah tmpfs yang isinya hilang saat reboot. Paket sistem biasanya menaruh aturan pembersihan bawaan di `/usr/lib/tmpfiles.d/`; dua aturan yang paling dikenal ada di `/usr/lib/tmpfiles.d/tmp.conf`:

```text
q /tmp 1777 root root 10d
q /var/tmp 1777 root root 30d
```

Aturan itu membersihkan isi `/tmp` yang lebih tua dari 10 hari dan `/var/tmp` yang lebih tua dari 30 hari. Jangan menghapus isinya dengan `rm -rf` saat layanan berjalan; gunakan `systemd-tmpfiles`.

## Konfigurasi tmpfiles.d

Konfigurasi dibaca dari `/usr/lib/tmpfiles.d/` (bawaan paket), `/run/tmpfiles.d/` (runtime), dan `/etc/tmpfiles.d/` (administrator). Bila beberapa file memiliki nama yang sama, file di `/etc/tmpfiles.d/` yang berlaku. Setiap baris memiliki tujuh field: tipe, path, mode, user, grup, umur, dan argumen:

```text
# /etc/tmpfiles.d/labapp.conf
d /run/labapp 0750 root root -
d /var/tmp/labapp 0750 root root -
q /var/tmp/labapp 0750 root root 10d
```

Tipe `d` membuat direktori bila belum ada dan menyesuaikan mode serta kepemilikannya. Tipe `q` membersihkan isi direktori yang lebih tua dari umur tanpa mengubah atribut direktori; tipe `e` juga membersihkan isi tetapi menyesuaikan mode dan kepemilikan direktori. Tipe lain yang berguna meliputi `f` untuk membuat file, `F` untuk membuat atau memotong file, `L` dan `L+` untuk symlink, `r` dan `R` untuk menghapus file atau direktori saat `--remove`, serta `z` dan `Z` untuk memulihkan konteks SELinux. Tanda `-` pada umur berarti tidak ada pembersihan berbasis umur. Umur memakai satuan seperti `12h`, `10d`, atau `2w`.

## Menjalankan dan menguji aturan

Terapkan aturan secara manual untuk memeriksa hasilnya sebelum menunggu timer:

```bash
sudo tee /etc/tmpfiles.d/labapp.conf > /dev/null <<'EOF'
d /run/labapp 0750 root root -
d /var/tmp/labapp 0750 root root -
q /var/tmp/labapp 0750 root root 10d
EOF
sudo systemd-tmpfiles --create /etc/tmpfiles.d/labapp.conf
sudo touch -d '20 days ago' /var/tmp/labapp/lama.log
sudo systemd-tmpfiles --clean /etc/tmpfiles.d/labapp.conf
ls -ld /var/tmp/labapp
```

Contoh output (nilai dapat berbeda):

```text
drwxr-x---. 2 root root 6 Dec 21 10:20 /var/tmp/labapp
```

`--create` membuat dan menyesuaikan path sesuai aturan, sedangkan `--clean` menjalankan pembersihan berdasarkan umur. Opsi `--remove` menghapus path yang ditandai tipe `r` atau `R`. Konfigurasi aktif dapat diperiksa dengan `systemd-analyze cat-config tmpfiles.d`. Pembersihan rutin dijalankan oleh `systemd-tmpfiles-clean.timer`, yang memicu `systemd-tmpfiles-clean.service`; periksa statusnya dengan `systemctl list-timers systemd-tmpfiles-clean.timer`.

> [!WARNING]
> Aturan pembersihan bersifat destruktif. Jangan arahkan tipe `q` atau `e` ke direktori penting seperti `/etc`, `/var/lib`, atau home user. Uji pada direktori latihan dan pastikan umur yang dipilih tidak terlalu pendek.

## Kesalahan umum

Mode pada tmpfiles harus ditulis dengan angka nol di depan, misalnya `0750`, bukan `750`. Menaruh file di `/usr/lib/tmpfiles.d/` tidak tepat untuk kebijakan lokal karena dapat tertimpa pembaruan paket; gunakan `/etc/tmpfiles.d/`. Jika direktori dibuat dengan `d`, pastikan baris pembersihan `q` atau `e` diletakkan setelahnya dalam file yang sama. Perubahan baru berlaku setelah `systemd-tmpfiles --create` atau reboot, dan timer tidak berjalan setiap saat.

## Checklist

- [ ] Saya memahami perbedaan `/tmp`, `/var/tmp`, dan `/run`.
- [ ] Konfigurasi lokal disimpan di `/etc/tmpfiles.d/` dengan mode empat digit.
- [ ] Saya dapat menjelaskan field tipe, path, mode, user, grup, umur, dan argumen.
- [ ] Saya menguji `--create` dan `--clean` pada direktori latihan sebelum dipakai luas.
- [ ] Saya memeriksa timer `systemd-tmpfiles-clean.timer` dan konfigurasi aktif.

Pelajaran terkait: [Guided Exercise: File Sementara](/system-administration/140-guided-exercise-file-sementara), [Menjadwalkan Job Sistem Berulang](/system-administration/137-menjadwalkan-job-sistem-berulang), dan [Menjadwalkan Job User Berulang](/system-administration/135-menjadwalkan-job-user-berulang).
