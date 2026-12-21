# Mengontrol Label Port SELinux

SELinux membatasi port jaringan yang boleh di-bind oleh domain layanan. httpd hanya boleh mendengarkan pada port bertipe `http_port_t`, sshd pada `ssh_port_t`, dan seterusnya. Jika layanan dipindahkan ke port nonstandar, membuka port di firewalld saja tidak cukup: proses tetap gagal bind sampai label port diubah.

## Mengapa port memiliki label

Dalam SELinux, setiap socket TCP dan UDP memiliki type context. Kebijakan mengizinkan domain proses tertentu menjalankan operasi `name_bind` hanya pada tipe port yang sesuai. Penolakan muncul di audit log sebagai AVC dengan operasi `name_bind` dan `permissive=0` pada sistem enforcing.

Periksa label port yang ada dan port yang didengarkan beserta konteks prosesnya:

```bash
sudo semanage port -l | grep -E 'http_port_t|http_cache_port_t|ssh_port_t'
sudo ss -Ztlnp | grep -E ':80|:8080|:22'
```

Contoh output (nilai dapat berbeda):

```text
$ sudo semanage port -l | grep -E 'http_port_t|http_cache_port_t|ssh_port_t'
http_cache_port_t              tcp      8080, 8118, 8123, 10001-10010
http_port_t                    tcp      80, 81, 443, 488, 8008, 8009, 8443, 9000
ssh_port_t                     tcp      22
```

Perintah `semanage` tersedia setelah paket `policycoreutils-python-utils` terpasang.

## Menambah dan mengubah label port

Gunakan `-a` untuk menambahkan label pada port yang belum terdaftar dalam kebijakan:

```bash
sudo semanage port -a -t http_port_t -p tcp 9876
```

Jika port sudah memiliki label lain, `-a` gagal dengan pesan bahwa port sudah terdefinisi, misalnya `Port tcp/8080 already defined`. Untuk port seperti itu, gunakan `-m` untuk mengubah label yang sudah ada. Contohnya port 8080 yang terdaftar sebagai `http_cache_port_t`:

```bash
sudo semanage port -l | grep -w 8080
sudo semanage port -m -t http_port_t -p tcp 8080
sudo semanage port -l | grep http_port_t
```

Setelah label diubah, restart layanan dan verifikasi bahwa proses berjalan dengan domain yang benar serta mendengarkan di port tersebut:

```bash
sudo systemctl restart httpd
curl -sS -I --max-time 5 http://localhost:8080/
sudo ss -Ztlnp | grep 8080
```

Contoh output (nilai dapat berbeda):

```text
$ sudo ss -Ztlnp | grep 8080
LISTEN 0 511 0.0.0.0:8080 0.0.0.0:* users:(("httpd",pid=2214,fd=4)) "system_u:system_r:httpd_t:s0"
```

Untuk menghapus entri yang Anda tambahkan sendiri, gunakan `semanage port -d -t <tipe> -p tcp <port>`. Jika port sebelumnya sudah memiliki label lain, kembalikan label itu dengan `-m`, misalnya:

```bash
sudo semanage port -m -t http_cache_port_t -p tcp 8080
```

## Contoh sshd pada port alternatif

Misalkan sshd dipindahkan ke port 2222. Ubah konfigurasi `Port 2222` di `/etc/ssh/sshd_config`, labeli port, buka port di firewalld, lalu restart layanan. Pastikan port belum terdaftar sebelum memakai `-a`:

```bash
sudo semanage port -l | grep -w 2222
sudo semanage port -a -t ssh_port_t -p tcp 2222
sudo firewall-cmd --permanent --add-port=2222/tcp
sudo firewall-cmd --reload
sudo systemctl restart sshd
sudo ss -Ztlnp | grep 2222
```

Jika `sshd` gagal start setelah perubahan, periksa `sudo journalctl -u sshd -n 30` dan `sudo ausearch -m avc -ts recent`. Jangan menutup sesi SSH lama sebelum sesi baru di port 2222 terbukti berhasil.

> [!WARNING]
> Mengubah port SSH dan menghapus akses port lama dapat mengunci Anda. Siapkan akses konsol dan sesi SSH kedua. Jika ada SELinux AVC `name_bind`, perbaiki label port; lakukan perubahan label sebelum restart sshd, bukan sesudahnya.

## Prinsip dan jebakan umum

Label port bersifat global untuk tipe tersebut. Mengubah port 8080 menjadi `http_port_t` membuat semua domain yang diizinkan memakai `http_port_t` dapat membind port itu. Jangan melabeli rentang port besar tanpa alasan, dan jangan menonaktifkan SELinux untuk mengatasi penolakan bind.

Jika layanan gagal start karena port, baca AVC lebih dulu:

```bash
sudo ausearch -m avc -ts recent | grep -i name_bind
```

Pesan AVC biasanya menyebut `scontext` domain layanan, `tcontext` tipe port saat ini, dan `tclass=tcp_socket`. Cocokkan tipe port tujuan dengan yang dibutuhkan layanan, lalu pilih `-a` atau `-m`. Setelah perubahan, uji akses dari klien dan periksa tidak ada AVC baru. Jangan memakai `audit2allow` untuk masalah label port; `semanage port` adalah perbaikan yang tepat.

> [!TIP]
> Catat setiap perubahan label port beserta alasan dan port asal. Saat layanan dipindahkan kembali ke port standar atau dihapus, kembalikan label port agar kebijakan tidak menyimpang dari default.

## Checklist

- [ ] Tipe port yang dibutuhkan layanan dipahami dan diperiksa dengan `semanage port -l`.
- [ ] `-a` dipakai hanya untuk port yang belum terdaftar; `-m` dipakai untuk mengubah label yang sudah ada.
- [ ] Layanan diuji bind dan diakses setelah restart, dengan `ss -Ztlnp` menunjukkan domain yang benar.
- [ ] firewalld juga membuka port nonstandar yang dipakai.
- [ ] Label port dikembalikan ke nilai semula setelah pengujian atau perubahan layanan.

Pelajaran terkait: [Mengelola Firewall Server](/system-administration/205-mengelola-firewall-server), [Guided Exercise: Label Port SELinux](/system-administration/208-guided-exercise-label-port-selinux), dan [Mengubah Mode Enforcement SELinux](/system-administration/169-mengubah-mode-enforcement-selinux).
