# Mengontrol Context File SELinux

Setiap file, proses, port, dan socket memiliki context SELinux. Penolakan sering terjadi karena type context tidak sesuai kebijakan, bukan karena izin Unix. Pelajaran ini membahas cara membaca dan memperbaiki context serta melabeli port.

## Membaca context file dan proses

Gunakan opsi `-Z` untuk menampilkan context:

```bash
ls -Z /var/www/html
ps -Z -C httpd
sudo ss -Ztlnp | grep -E ':(80|443)\b'
```

Contoh output (nilai dapat berbeda):

```text
$ ls -Z /var/www/html
unconfined_u:object_r:httpd_sys_content_t:s0 index.html
$ ps -Z -C httpd
LABEL                               PID TTY          TIME CMD
system_u:system_r:httpd_t:s0       2310 ?        00:00:00 httpd
$ sudo ss -Ztlnp | grep -E ':(80|443)\b'
LISTEN 0 511 0.0.0.0:80 0.0.0.0:* users:(("httpd",pid=2310,fd=4)) "system_u:system_r:httpd_t:s0"
```

Context terdiri dari user, role, type, dan level. Type paling sering menentukan akses, misalnya `httpd_t` untuk proses httpd, `httpd_sys_content_t` untuk konten, dan `http_port_t` untuk port yang boleh di-bind httpd.

## Label default dan restorecon

File yang dibuat atau dipindahkan dapat membawa label salah, misalnya `user_tmp_t` dari `/tmp`. Kembalikan label sesuai kebijakan dengan `restorecon`:

```bash
ls -Z /var/www/html/index.html
sudo restorecon -Rv /var/www/html
ls -Z /var/www/html/index.html
```

Contoh output (nilai dapat berbeda):

```text
$ sudo restorecon -Rv /var/www/html
Relabeled /var/www/html/index.html from unconfined_u:object_r:user_tmp_t:s0 to unconfined_u:object_r:httpd_sys_content_t:s0
```

`-R` rekursif, `-v` menampilkan perubahan, dan `-F` memaksa reset context default. `restorecon` memakai aturan kebijakan; perubahan `chcon` tidak tercatat dan hilang saat relabel.

> [!WARNING]
> Hindari `chcon` untuk perbaikan permanen karena perubahannya hilang saat relabel. `chmod 777` juga tidak mengubah type context.

## Mendaftarkan label dengan semanage fcontext

Direktori baru seperti `/webapp` umumnya berlabel `default_t`, bukan `httpd_sys_content_t`. Tambahkan aturan permanen terlebih dahulu, lalu terapkan ke file yang sudah ada:

```bash
sudo semanage fcontext -a -t httpd_sys_content_t "/webapp(/.*)?"
sudo semanage fcontext -l | grep webapp
sudo restorecon -Rv /webapp
```

Contoh output (nilai dapat berbeda):

```text
/webapp(/.*)?                                 all files          system_u:object_r:httpd_sys_content_t:s0
Relabeled /webapp/index.html from unconfined_u:object_r:default_t:s0 to unconfined_u:object_r:httpd_sys_content_t:s0
```

Ekspresi `(/.*)?` mencakup direktori dan isinya; kutip agar shell tidak menafsirkannya. Gunakan `-m` untuk mengubah aturan, `-d` untuk menghapusnya. `semanage fcontext -a` tidak langsung melabeli file; jalankan `restorecon`.

## Melabeli port httpd

Port juga memiliki type. Periksa label port sebelum mengubah:

```bash
sudo semanage port -l | grep -w 8080
sudo semanage port -l | grep http_port_t
```

Contoh output (nilai dapat berbeda):

```text
http_cache_port_t              tcp      8080, 8118, 8123, 10001-10010
http_port_t                    tcp      80, 81, 443, 488, 8008, 8009, 8443, 9000
```

Di RHEL 9, TCP `8080` terdaftar sebagai `http_cache_port_t`. Agar httpd dapat memakainya, ubah type dengan `-m`:

```bash
sudo semanage port -m -t http_port_t -p tcp 8080
sudo semanage port -l | grep -w 8080
```

Untuk mengembalikan `8080` ke label bawaannya, gunakan `-m -t http_cache_port_t`, bukan `-d`. Opsi `-d` menghapus definisi port sehingga port menjadi tidak berlabel.

Untuk port yang belum terdaftar, misalnya TCP `8088`, gunakan `-a`:

```bash
sudo semanage port -l | grep -w 8088
sudo semanage port -a -t http_port_t -p tcp 8088
sudo semanage port -d -t http_port_t -p tcp 8088
```

Jika `semanage port -l | grep -w 8088` sudah menampilkan type lain, jangan memakai `-a`; ubah dengan `-m`. Perubahan port tetap tersimpan dan berlaku setelah layanan dijalankan ulang.

## Checklist

- [ ] Context file dan proses dibaca dengan `ls -Z`, `ps -Z`, dan `ss -Ztlnp`.
- [ ] File yang salah label diperbaiki dengan `restorecon`, bukan `chcon` permanen.
- [ ] Direktori nonstandar didaftarkan dengan `semanage fcontext -a` lalu di-relabel.
- [ ] Port `8080` diubah dengan `-m` dari `http_cache_port_t` ke `http_port_t` bila diperlukan.
- [ ] Port baru yang belum terdaftar ditambahkan dengan `-a`, dan aturan hapus hanya untuk entri buatan sendiri.

Pelajaran terkait: [Guided Exercise: Context File SELinux](/system-administration/172-guided-exercise-context-file-selinux), [Menyesuaikan Kebijakan SELinux dengan Boolean](/system-administration/173-menyesuaikan-kebijakan-selinux-dengan-boolean), dan [Menyelidiki dan Menyelesaikan Masalah SELinux](/system-administration/175-menyelidiki-dan-menyelesaikan-masalah-selinux).
