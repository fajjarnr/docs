# Guided Exercise: Context File SELinux

Anda akan menyajikan `/webapp` melalui httpd. Karena di luar lokasi standar, labelnya tidak cocok dan httpd ditolak saat enforcing. Anda akan membaca AVC, mendaftarkan aturan `fcontext`, dan mengembalikan label dengan `restorecon`.

## Tujuan dan persiapan

Latihan ini melatih `semanage fcontext`, `restorecon`, `ausearch`, dan `curl` di VM RHEL 9 bersnapshot. Pastikan SELinux enforcing dan httpd tersedia:

```bash
getenforce
rpm -q httpd >/dev/null || sudo dnf install -y httpd
sudo systemctl enable --now httpd
```

## Langkah 1: Siapkan konten dan konfigurasi httpd

Buat direktori dan file, lalu tambahkan alias sementara:

```bash
sudo mkdir -p /webapp
echo "Halaman webapp" | sudo tee /webapp/index.html > /dev/null
sudo chmod 755 /webapp
sudo chmod 644 /webapp/index.html
sudo tee /etc/httpd/conf.d/webapp.conf > /dev/null <<'EOF'
Alias /app /webapp
<Directory /webapp>
    Require all granted
</Directory>
EOF
sudo apachectl configtest
sudo systemctl restart httpd
```

## Langkah 2: Buktikan penolakan dan baca AVC

Uji akses dan ambil AVC:

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://localhost/app/
sudo ausearch -m avc -ts recent | grep -E 'comm="httpd".*webapp' | tail -n 1
```

Contoh output (nilai dapat berbeda):

```text
403
type=AVC msg=audit(...): avc: denied { read } for pid=2411 comm="httpd" name="index.html" ... tcontext=unconfined_u:object_r:default_t:s0 tclass=file permissive=0
```

Target `default_t` menunjukkan file belum berlabel konten web.

## Langkah 3: Daftarkan aturan fcontext

Daftarkan aturan permanen untuk `/webapp` beserta isinya, lalu terapkan:

```bash
sudo semanage fcontext -a -t httpd_sys_content_t "/webapp(/.*)?"
sudo semanage fcontext -l | grep webapp
sudo restorecon -Rv /webapp
ls -Z /webapp/index.html
```

Contoh output (nilai dapat berbeda):

```text
/webapp(/.*)?                                 all files          system_u:object_r:httpd_sys_content_t:s0
Relabeled /webapp/index.html from unconfined_u:object_r:default_t:s0 to unconfined_u:object_r:httpd_sys_content_t:s0
```

## Langkah 4: Verifikasi akses

Pastikan halaman tersaji tanpa AVC baru:

```bash
getenforce
curl -s -o /dev/null -w "%{http_code}\n" http://localhost/app/
curl -s http://localhost/app/
```

Hasil yang diharapkan: `Enforcing`, kode `200`, dan isi `Halaman webapp`. AVC lama dapat diabaikan setelah memeriksa timestamp.

## Kriteria verifikasi

- AVC menunjukkan target `default_t` sebelum perbaikan.
- `semanage fcontext -l | grep webapp` menampilkan aturan dengan type `httpd_sys_content_t`.
- Label `/webapp/index.html` setelah `restorecon` adalah `httpd_sys_content_t`.
- `curl` menghasilkan `200` dan `getenforce` tetap `Enforcing`.

## Pembersihan dan pemulihan

Hapus konfigurasi, aturan fcontext, dan direktori latihan:

```bash
sudo rm -f /etc/httpd/conf.d/webapp.conf
sudo systemctl restart httpd
sudo semanage fcontext -d -t httpd_sys_content_t "/webapp(/.*)?"
sudo rm -rf /webapp
sudo semanage fcontext -l | grep webapp
getenforce
```

`grep` terakhir seharusnya kosong dan `curl` menghasilkan `404`. Jika httpd baru dipasang untuk latihan ini, hentikan dengan `sudo systemctl disable --now httpd`. Jika konfigurasi httpd gagal, periksa `sudo apachectl configtest` dan `sudo journalctl -u httpd -n 30`.

> [!WARNING]
> `rm -rf /webapp` menghapus seluruh isi direktori; jalankan hanya untuk direktori latihan ini.

Pelajaran terkait: [Mengontrol Context File SELinux](/system-administration/171-mengontrol-context-file-selinux), [Menyesuaikan Kebijakan SELinux dengan Boolean](/system-administration/173-menyesuaikan-kebijakan-selinux-dengan-boolean), dan [Lab: Mengelola Keamanan SELinux](/system-administration/177-lab-mengelola-keamanan-selinux).
