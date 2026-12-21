# Guided Exercise: Boolean SELinux

Fitur UserDir pada Apache sudah diaktifkan di konfigurasi httpd, tetapi halaman di `~/public_html` tetap ditolak selama Boolean `httpd_enable_homedirs` off. Latihan ini menelusuri penolakan itu, menyalakan Boolean secara permanen, lalu mengembalikan semua perubahan.

Di lingkungan kelas RH134, jalankan `lab start selinux-booleans` lebih dulu dan `lab finish selinux-booleans` setelah selesai. Di VM mandiri, kedua perintah itu digantikan snapshot dan pemeriksaan manual.

## Tujuan dan persiapan

Gunakan `getsebool`, `setsebool -P`, `ausearch`, dan `curl` di VM RHEL 9 dengan snapshot. Pastikan SELinux enforcing dan httpd terpasang. Catat mode direktori home sebelum diubah karena izinnya nanti perlu disesuaikan agar httpd dapat masuk ke direktori itu:

```bash
getenforce
stat -c '%a' "$HOME" > ~/home-mode.txt
rpm -q httpd >/dev/null || sudo dnf install -y httpd
sudo systemctl enable --now httpd
cat ~/home-mode.txt
```

Nilai yang tercatat umumnya `700`.

## Langkah 1: Aktifkan UserDir di konfigurasi httpd

Sunting `/etc/httpd/conf.d/userdir.conf`. Pada bagian `<IfModule mod_userdir.c>`, beri tanda komentar pada baris yang menetapkan `UserDir disabled`, lalu aktifkan baris `UserDir public_html`:

```bash
sudo vim /etc/httpd/conf.d/userdir.conf
```

```text
<IfModule mod_userdir.c>
    # UserDir disabled
    UserDir public_html
</IfModule>
```

Setelah itu jalankan ulang httpd:

```bash
sudo systemctl restart httpd
sudo apachectl configtest
```

## Langkah 2: Siapkan konten dan izin home

Buat halaman di `~/public_html`, lalu berikan izin lintas direktori home. Izin `711` pada home memperbolehkan pengguna lain menelusuri direktori tanpa bisa membaca daftar isinya:

```bash
mkdir -p ~/public_html
echo "Halaman dari home" > ~/public_html/index.html
chmod 755 ~/public_html
chmod 644 ~/public_html/index.html
chmod 711 ~
ls -ld ~
```

```text
drwx--x--x. 16 student student 4096 Nov  3 09:28 /home/student
```

Izin `o+x` atau `711` bersifat sementara dalam latihan ini dan harus dipulihkan di akhir.

## Langkah 3: Buktikan penolakan

Periksa status Boolean, coba akses halaman, lalu baca AVC:

```bash
getsebool -a | grep home
getsebool httpd_enable_homedirs
curl -s -o /dev/null -w "%{http_code}\n" http://localhost/~student/index.html
sudo ausearch -m avc -ts recent | grep -E 'comm="httpd".*public_html' | tail -n 1
```

```text
httpd_enable_homedirs --> off
403
... avc: denied { read } ... name="index.html" ... tcontext=unconfined_u:object_r:httpd_user_content_t:s0 tclass=file permissive=0
```

Target `httpd_user_content_t` dan Boolean yang masih off menunjukkan masalah kebijakan, bukan kegagalan izin Unix.

## Langkah 4: Aktifkan Boolean secara permanen

```bash
sudo setsebool -P httpd_enable_homedirs on
getsebool httpd_enable_homedirs
sudo semanage boolean -l | grep httpd_enable_homedirs
curl -s -o /dev/null -w "%{http_code}\n" http://localhost/~student/index.html
curl -s http://localhost/~student/index.html
```

```text
httpd_enable_homedirs --> on
httpd_enable_homedirs          (on   ,  on)  Allow httpd to enable homedirs
200
Halaman dari home
```

Tidak perlu me-restart httpd karena Boolean berlaku langsung. Bila halaman belum tampil di browser, tutup dan buka kembali jendela browser sebelum menyimpulkan gagal.

## Kriteria verifikasi

- `getsebool httpd_enable_homedirs` menampilkan `off` sebelum perubahan.
- AVC menyebut target `httpd_user_content_t` dan `comm="httpd"`.
- Setelah `setsebool -P`, Boolean bernilai `on` dalam mode runtime maupun nilai default.
- `curl` ke `http://localhost/~student/index.html` menghasilkan `200` dan menampilkan isi halaman.
- `getenforce` tetap `Enforcing`; mode permissive tidak dipakai.

## Pembersihan dan pemulihan

Matikan Boolean, kembalikan izin home, dan bersihkan berkas latihan:

```bash
sudo setsebool -P httpd_enable_homedirs off
getsebool httpd_enable_homedirs
sudo rm -f /etc/httpd/conf.d/userdir.conf
sudo systemctl restart httpd
rm -rf ~/public_html
chmod "$(cat ~/home-mode.txt)" ~
rm -f ~/home-mode.txt
stat -c '%a' ~
```

`chmod` terakhir harus mengembalikan mode seperti yang dicatat di awal. Bila berkas `userdir.conf` sudah ada sebelum latihan, kembalikan isinya dari cadangan, jangan menghapusnya. Jika httpd baru dipasang untuk latihan ini, hentikan dengan `sudo systemctl disable --now httpd`.

> [!WARNING]
> `chmod 711 ~` atau `chmod o+x "$HOME"` membuka jalur masuk bagi pengguna lain. Gunakan hanya di VM lab dan pulihkan mode awal segera setelah selesai.

Pelajaran terkait: [Menyesuaikan Kebijakan SELinux dengan Boolean](/system-administration/173-menyesuaikan-kebijakan-selinux-dengan-boolean), [Mengontrol Context File SELinux](/system-administration/171-mengontrol-context-file-selinux), dan [Lab: Mengelola Keamanan SELinux](/system-administration/177-lab-mengelola-keamanan-selinux).
