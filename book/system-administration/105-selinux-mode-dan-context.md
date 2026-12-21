# Mode dan Context SELinux

SELinux adalah lapisan kontrol akses wajib yang aktif secara default di RHEL 9. Administrator yang baru pindah dari distribusi lain sering melihatnya sebagai penghalang: layanan berjalan, tetapi ditolak saat mengakses file atau port. Lesson ini membahas mode SELinux dan cara membaca serta memperbaiki context, tanpa langsung mematikan proteksinya.

## DAC dan MAC: dua lapis kontrol akses

Kontrol akses discretionary atau DAC adalah model izin file biasa: pemilik, grup, dan bit `rwx`. Jika user punya izin baca, ia bisa membaca file. Root melewati hampir semua pemeriksaan DAC.

Kontrol akses mandatory atau MAC menambah lapisan kedua. Setiap proses berjalan dengan label keamanan, dan setiap file, direktori, socket, serta port memiliki label. Kebijakan SELinux menentukan label mana yang boleh berinteraksi. Proses `httpd_t` tidak boleh membaca file bertipe `user_home_t` walaupun DAC mengizinkan.

Karena itu, masalah SELinux paling sering bukan izin file, melainkan context yang salah. `chmod 777` tidak menyelesaikan masalah itu dan justru menambah risiko.

## Tiga mode SELinux

- `enforcing`: kebijakan ditegakkan dan akses yang melanggar ditolak.
- `permissive`: pelanggaran hanya dicatat ke log audit, akses tetap berjalan.
- `disabled`: SELinux tidak dimuat sejak awal.

Periksa status runtime:

```bash
getenforce
sestatus
```

Berpindah antara enforcing dan permissive tanpa reboot:

```bash
sudo setenforce 0
sudo setenforce 1
```

`setenforce` tidak dapat mengubah mode menjadi `disabled`. Mode permanen diatur di `/etc/selinux/config`:

```text
SELINUX=enforcing
SELINUXTYPE=targeted
```

Mengubah dari `disabled` ke `enforcing` baru berlaku setelah reboot dan biasanya memerlukan relabel. Jangan menonaktifkan SELinux sebagai solusi cepat. Gunakan permissive sementara hanya untuk diagnosis, lalu kembalikan ke enforcing.

## Membaca context file dan proses

Context SELinux terdiri dari user, role, type, dan level. Type adalah bagian yang paling sering disentuh administrator. Gunakan opsi `-Z`:

```bash
ls -Z /var/www/html
ps -Zax | grep httpd
ss -Ztlnp
```

Context default ditentukan kebijakan, bukan isi file. Saat file dibuat di lokasi yang salah atau dipindahkan dari direktori lain, context-nya ikut terbawa. Akibatnya layanan bisa ditolak membaca file yang Anda salin dari `/tmp`.

Untuk mengembalikan context sesuai kebijakan default:

```bash
sudo restorecon -Rv /var/www/html
```

`restorecon` bekerja berdasarkan aturan pelabelan di kebijakan. Jika ingin melihat atau mengubah aturan secara permanen, gunakan `semanage fcontext`. Hindari `chcon` untuk perbaikan tetap karena labelnya mudah tertimpa saat relabel atau pemulihan.

## Memeriksa context pada port dan proses layanan

Selain file, context juga melekat pada port. Jika sebuah daemon diizinkan bind ke port tertentu, port tersebut harus memiliki tipe yang cocok. Lihat port berlabel:

```bash
sudo semanage port -l | grep http_port_t
sudo ss -tlnp
```

Saat layanan ditolak, bandingkan context proses dengan context file yang diakses:

```bash
ls -Z /var/www/html/index.html
ps -Z -C httpd
```

Perbedaan type yang tidak diizinkan kebijakan adalah petunjuk kuat bahwa masalahnya ada di pelabelan, bukan di izin Unix. Perbaiki labelnya, jangan menambahkan `chmod` atau menonaktifkan SELinux.

## Ringkasan

- DAC memeriksa izin file; MAC memeriksa label dan kebijakan.
- Periksa mode dengan `getenforce` dan `sestatus`.
- `setenforce` hanya untuk perpindahan sementara; mode permanen ada di `/etc/selinux/config`.
- Baca context dengan `ls -Z`, `ps -Z`, dan `ss -Z`.
- Kembalikan label dengan `restorecon`, bukan `chmod 777`.
- Kembalikan ke enforcing setelah diagnosis selesai.
