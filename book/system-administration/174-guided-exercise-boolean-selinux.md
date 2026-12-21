# Guided Exercise: Boolean SELinux

Latihan ini menyajikan konten dari direktori `public_html` di dalam home melalui httpd. Permintaan ditolak karena boolean `httpd_enable_homedirs` masih nonaktif. Anda akan membaca AVC, mengaktifkan boolean secara permanen, lalu mematikan dan membersihkan kembali.

## Tujuan dan persiapan

Gunakan `getsebool`, `setsebool -P`, `ausearch`, dan `curl` di VM RHEL 9 dengan snapshot. Pastikan SELinux enforcing dan httpd terpasang:

```bash
getenforce
stat -c '%a' "$HOME" > ~/home-mode.txt
rpm -q httpd >/dev/null || sudo dnf install -y httpd
sudo systemctl enable --now httpd
cat ~/home-mode.txt
```

Catat mode direktori home sebelum diubah, umumnya `700`.

## Langkah 1: Siapkan konten dan alias

```bash
mkdir -p ~/public_html
echo "Halaman dari home" > ~/public_html/index.html
chmod 755 ~/public_html
chmod 644 ~/public_html/index.html
chmod o+x "$HOME"
sudo tee /etc/httpd/conf.d/home-lab.conf > /dev/null <<EOF
Alias /home-lab $HOME/public_html
<Directory $HOME/public_html>
    Require all granted
</Directory>
EOF
sudo apachectl configtest
sudo systemctl restart httpd
```

`chmod o+x "$HOME"` sementara diperlukan agar httpd dapat melewati direktori home. Jangan biarkan izin ini tanpa pemulihan.

## Langkah 2: Buktikan penolakan dan baca AVC

```bash
getsebool httpd_enable_homedirs
curl -s -o /dev/null -w "%{http_code}\n" http://localhost/home-lab/
sudo ausearch -m avc -ts recent | grep -E 'comm="httpd".*public_html' | tail -n 1
```

Contoh output (nilai dapat berbeda):

```text
httpd_enable_homedirs --> off
403
... avc: denied { read } ... name="index.html" ... tcontext=unconfined_u:object_r:httpd_user_content_t:s0 tclass=file permissive=0
```

Target `httpd_user_content_t` pada konten home dan boolean `httpd_enable_homedirs` yang off menunjukkan masalah kebijakan, bukan izin Unix.

## Langkah 3: Aktifkan boolean secara permanen

```bash
sudo setsebool -P httpd_enable_homedirs on
getsebool httpd_enable_homedirs
curl -s -o /dev/null -w "%{http_code}\n" http://localhost/home-lab/
curl -s http://localhost/home-lab/
```

Contoh output (nilai dapat berbeda):

```text
httpd_enable_homedirs --> on
200
Halaman dari home
```

`setsebool -P` dapat membutuhkan waktu beberapa detik. Tidak perlu me-restart httpd karena boolean berlaku langsung.

## Kriteria verifikasi

- `getsebool httpd_enable_homedirs` menampilkan `off` sebelum perubahan.
- AVC menyebut target `httpd_user_content_t` dan `comm="httpd"`.
- Setelah `setsebool -P`, boolean bernilai `on` dan `curl` menghasilkan `200`.
- `getenforce` tetap `Enforcing`; tidak ada mode permissive yang dipakai.

## Pembersihan dan pemulihan

Matikan kembali boolean, hapus konfigurasi, pulihkan izin home, dan bersihkan file uji:

```bash
sudo setsebool -P httpd_enable_homedirs off
getsebool httpd_enable_homedirs
sudo rm -f /etc/httpd/conf.d/home-lab.conf
sudo systemctl restart httpd
rm -rf ~/public_html
chmod "$(cat ~/home-mode.txt)" "$HOME"
rm -f ~/home-mode.txt
stat -c '%a' "$HOME"
```

Mode home harus kembali seperti yang dicatat di awal. Jika httpd baru dipasang untuk latihan ini, hentikan dengan `sudo systemctl disable --now httpd`. Jika `chmod` gagal, perbaiki izin home secara manual dan jangan biarkan direktori terbuka.

> [!WARNING]
> `chmod o+x "$HOME"` membuka jalur masuk bagi user lain. Gunakan hanya di VM lab dan segera pulihkan mode awal setelah selesai.

Pelajaran terkait: [Menyesuaikan Kebijakan SELinux dengan Boolean](/system-administration/173-menyesuaikan-kebijakan-selinux-dengan-boolean), [Mengontrol Context File SELinux](/system-administration/171-mengontrol-context-file-selinux), dan [Lab: Mengelola Keamanan SELinux](/system-administration/177-lab-mengelola-keamanan-selinux).
