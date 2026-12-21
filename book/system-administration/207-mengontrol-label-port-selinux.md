# Mengontrol Label Port SELinux

Selain memberi label pada berkas dan proses, SELinux juga memberi label pada port jaringan. Kebijakan `targeted` sudah mengisi port yang lazim dipakai, sehingga layanan berjalan tanpa perubahan. Masalah muncul ketika aplikasi dipindahkan ke port nonstandar: membuka port di firewalld saja tidak cukup bila label port belum sesuai dengan tipe yang diizinkan bagi domain layanan itu.

## Mengapa port memiliki label

Kebijakan SSH memasangkan 22/TCP dengan `ssh_port_t`, sedangkan kebijakan HTTP memakai `http_port_t` untuk 80/TCP dan 443/TCP. Saat proses yang menjadi target mencoba membuka port untuk mendengarkan, SELinux memeriksa apakah kebijakan memuat entri yang mengizinkan ikatan antara domain proses dan konteks port. Mekanisme ini juga mencegah layanan nakal mengambil alih port yang seharusnya dipakai layanan resmi.

Konteks port bersifat spesifik per protokol. Satu nomor port dapat muncul lebih dari sekali dalam daftar, misalnya sekali untuk TCP dan sekali untuk UDP, tetapi satu port pada satu protokol hanya bisa memiliki satu konteks. Port 8008/TCP sudah termasuk `http_port_t` karena sering dipakai aplikasi web, jadi tidak perlu ditambahkan lagi.

Kebijakan `targeted` pada umumnya sudah mencakup seluruh port yang diharapkan. Perubahan yang Anda lakukan dengan `semanage` bersifat lokal dan tidak dapat mengubah label bawaan yang berasal dari modul kebijakan layanan. Untuk mengubah label bawaan, modul kebijakan layanan harus diubah dan dimuat ulang, suatu pembahasan yang berada di luar pelajaran ini.

## Membaca daftar label

Paket `policycoreutils-python-utils` menyediakan perintah `semanage`. Daftar port dari `/etc/services` berguna untuk mencari tujuan sebuah port:

```bash
grep gopher /etc/services
```

```text
gopher          70/tcp                          # Internet Gopher
gopher          70/udp
```

Daftar label port keseluruhan dapat difilter menurut nama layanan maupun nomor port:

```bash
sudo semanage port -l
sudo semanage port -l | grep ftp
sudo semanage port -l | grep -w 70
```

Contoh keluaran (nilai dapat berbeda):

```text
$ sudo semanage port -l | grep ftp
ftp_data_port_t                tcp      20
ftp_port_t                     tcp      21, 989, 990
ftp_port_t                     udp      989, 990
tftp_port_t                    udp      69
$ sudo semanage port -l | grep -w 70
gopher_port_t                  tcp      70
gopher_port_t                  udp      70
$ sudo semanage port -l | grep -E 'http_port_t|http_cache_port_t|ssh_port_t'
http_cache_port_t              tcp      8080, 8118, 8123, 10001-10010
http_cache_port_t              udp      3130
http_port_t                    tcp      80, 81, 443, 488, 8008, 8009, 8443, 9000
ssh_port_t                     tcp      22
```

Pada sistem enforcing, kegagalan bind muncul sebagai AVC dengan operasi `name_bind`. Sumbernya dapat dibaca dengan `ausearch -m avc -ts recent` atau `sealert -a /var/log/audit/audit.log`.

## Menambah, mengubah, dan menghapus label

Opsi `-a` menambahkan label untuk port yang belum terdaftar, `-t` menyebut tipe, dan `-p` menyebut protokol:

```bash
sudo semanage port -a -t port_label -p tcp|udp PORTNUMBER
```

Misalnya, agar layanan gopher dapat mendengarkan di 71/TCP:

```bash
sudo semanage port -a -t gopher_port_t -p tcp 71
sudo semanage port -l -C
```

```text
SELinux Port Type              Proto    Port Number

gopher_port_t                  tcp      71
```

Opsi `-C` hanya menampilkan perubahan lokal terhadap kebijakan default, sehingga berguna untuk audit.

Dokumentasi khusus layanan tersedia dalam halaman manual bernama `<layanan>_selinux`. Halaman itu memuat tipe, Boolean, dan tipe port yang relevan, tetapi tidak terpasang secara default:

```bash
sudo dnf -y install selinux-policy-doc
man -k _selinux
```

Untuk membuang label yang sudah Anda tambahkan:

```bash
sudo semanage port -d -t gopher_port_t -p tcp 71
```

Bila kebutuhan berubah dan port sudah memiliki label, gunakan `-m`. Cara ini lebih ringkas daripada menghapus lalu menambah lagi:

```bash
sudo semanage port -m -t http_port_t -p tcp 71
sudo semanage port -l -C
sudo semanage port -l | grep http
```

```text
SELinux Port Type              Proto    Port Number

http_port_t                    tcp      71
http_cache_port_t              tcp      8080, 8118, 8123, 10001-10010
http_cache_port_t              udp      3130
http_port_t                    tcp      71, 80, 81, 443, 488, 8008, 8009, 8443, 9000
pegasus_http_port_t            tcp      5988
pegasus_https_port_t           tcp      5989
```

Contoh lain yang sering muncul adalah 8080/TCP. Port ini awalnya berlabel `http_cache_port_t`, sedangkan httpd membutuhkan `http_port_t`. Karena 8080 sudah terdaftar, `-a` akan ditolak dengan pesan bahwa port sudah didefinisikan; gunakan `-m`:

```bash
sudo semanage port -l | grep -w 8080
sudo semanage port -m -t http_port_t -p tcp 8080
sudo systemctl restart httpd
sudo ss -Ztlnp | grep 8080
```

```text
LISTEN 0 511 0.0.0.0:8080 0.0.0.0:* users:(("httpd",pid=2214,fd=4)) "system_u:system_r:httpd_t:s0"
```

Untuk mengembalikan kondisi awal, pakai `-m -t http_cache_port_t -p tcp 8080`.

## Contoh sshd pada port alternatif

Misalkan sshd dipindahkan ke 2222/TCP. Ubah `Port 2222` di `/etc/ssh/sshd_config`, beri label port, buka port di firewalld, lalu restart layanan. Pastikan port belum terdaftar sebelum memakai `-a`:

```bash
sudo semanage port -l | grep -w 2222
sudo semanage port -a -t ssh_port_t -p tcp 2222
sudo firewall-cmd --permanent --add-port=2222/tcp
sudo firewall-cmd --reload
sudo systemctl restart sshd
sudo ss -Ztlnp | grep 2222
```

Jika sshd gagal start, baca `sudo journalctl -u sshd -n 30` dan `sudo ausearch -m avc -ts recent | grep -i name_bind`. Pesan AVC biasanya menyebut `scontext` domain layanan, `tcontext` tipe port saat ini, dan `tclass=tcp_socket`. Cocokkan tipe tujuan dengan yang dibutuhkan layanan, lalu pilih `-a` atau `-m`.

> [!WARNING]
> Mengubah port SSH dan menutup port lama dapat mengunci Anda. Siapkan akses konsol dan sesi SSH kedua. Lakukan perubahan label sebelum restart sshd, dan jangan menutup sesi lama sebelum sesi baru terbukti berhasil.

## Prinsip dan jebakan umum

Label port berlaku global untuk tipe tersebut. Mengubah 8080 menjadi `http_port_t` membuat semua domain yang diizinkan memakai tipe itu dapat membind port tersebut. Jangan melabeli rentang besar tanpa alasan, dan jangan menonaktifkan SELinux untuk mengatasi penolakan bind. Perbaikan yang tepat adalah `semanage port`, bukan `audit2allow`.

Setelah perubahan, uji akses dari klien dan pastikan tidak ada AVC baru. Halaman manual yang relevan adalah `semanage(8)`, `semanage-port(8)`, dan `<layanan>_selinux(8)`.

> [!TIP]
> Catat setiap perubahan label port beserta alasan dan port asalnya. Saat layanan kembali ke port standar atau dihapus, kembalikan labelnya agar kebijakan tidak menyimpang dari default.

## Checklist

- [ ] Tipe port yang dibutuhkan layanan dipahami dan diperiksa dengan `semanage port -l`.
- [ ] `-a` dipakai hanya untuk port yang belum terdaftar; `-m` dipakai untuk mengubah label yang sudah ada.
- [ ] Layanan diuji bind dan diakses setelah restart, dengan `ss -Ztlnp` menunjukkan domain yang benar.
- [ ] firewalld juga membuka port nonstandar yang dipakai.
- [ ] Label port dikembalikan ke nilai semula setelah pengujian atau perubahan layanan.

Pelajaran terkait: [Mengelola Firewall Server](/system-administration/205-mengelola-firewall-server), [Guided Exercise: Label Port SELinux](/system-administration/208-guided-exercise-label-port-selinux), dan [Mengubah Mode Enforcement SELinux](/system-administration/169-mengubah-mode-enforcement-selinux).
