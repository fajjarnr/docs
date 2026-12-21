# Lab: Mengelola Keamanan SELinux

Dua permintaan masuk ke tim sistem: halaman di direktori baru gagal tampil, dan situs statis harus disajikan di port `8088`. Selesaikan keduanya dengan tetap memakai SELinux enforcing. Diagnosis datang lebih dulu dari log dan AVC, lalu perbaikan dibuat permanen dan diuji lagi setelah reboot.

## Tujuan

- Menemukan penolakan Apache lewat `sealert` dan `ausearch`.
- Membaca perbedaan context direktori baru dan direktori bawaan httpd.
- Mendaftarkan aturan fcontext serta label port secara permanen.
- Membuka port di firewalld dan membuktikan konfigurasi bertahan setelah reboot.

## Persiapan

Gunakan VM RHEL 9 lab dengan snapshot, akses `sudo`, dan konsol; jangan kerjakan di server produksi. Pastikan SELinux enforcing, httpd tersedia, `setroubleshoot-server` terpasang, dan port `8088` bebas:

```bash
getenforce
rpm -q httpd >/dev/null || sudo dnf install -y httpd
rpm -q setroubleshoot-server >/dev/null || sudo dnf install -y setroubleshoot-server
sudo systemctl enable --now httpd
sudo ss -tlnp | grep -w 8088 || echo "port 8088 bebas"
systemctl is-active firewalld
```

Jika `firewalld` belum aktif, jalankan `sudo systemctl enable --now firewalld`.

Siapkan juga halaman yang akan ditolak. Buat direktori di luar `/var/www` dengan label bawaan `default_t`, lalu arahkan httpd ke berkas itu:

```bash
sudo mkdir -p /lab-content
echo "Halaman uji kebijakan SELinux dari SERVERB." | sudo tee /lab-content/lab.html > /dev/null
sudo tee /etc/httpd/conf.d/lab-content.conf > /dev/null <<'EOF'
Alias /lab.html /lab-content/lab.html
<Directory /lab-content>
    Require all granted
</Directory>
EOF
sudo apachectl configtest
sudo systemctl restart httpd
ls -dZ /lab-content/lab.html
```

Nama `serverb` di langkah berikut merujuk ke VM ini; ganti dengan nama host atau alamatnya bila berbeda.

## Bagian A: Diagnosis halaman yang ditolak

Akses `http://serverb/lab.html` memakai browser. Alih-alih menampilkan halaman, browser memperlihatkan pesan `You do not have permission to access this resource.`

Gunakan `less /var/log/messages` untuk melacak UUID kejadian. Tekan `/`, ketik `sealert`, lalu tekan `n` berulang sampai ke kejadian terakhir:

```bash
sudo less /var/log/messages
```

```text
SELinux is preventing /usr/sbin/httpd from getattr access on the file /lab-content/lab.html. For complete SELinux messages run: sealert -l 35c9e452-2552-4ca3-8217-493b72ba6d0b
```

Dari perintah `sealert` yang disarankan, catat source context, target objects, policy type, dan enforcing mode. Jalankan perintah itu sekarang:

```bash
sudo sealert -l 35c9e452-2552-4ca3-8217-493b72ba6d0b
```

```text
*****  Plugin catchall_labels (83.8 confidence) suggests   *******************
If you want to allow httpd to have getattr access on the lab.html file
Then you need to change the label on /lab-content/lab.html
Do
# semanage fcontext -a -t FILE_TYPE '/lab-content/lab.html'
Source Context                system_u:system_r:httpd_t:s0
Target Context                unconfined_u:object_r:default_t:s0
Target Objects                /lab-content/lab.html [ file ]
Policy Type                   targeted
Enforcing Mode                Enforcing
Hash: httpd,httpd_t,default_t,file,getattr
```

Untuk membaca penolakan langsung dari jurnal audit, jalankan `ausearch` pada `/var/log/audit/audit.log`:

```bash
sudo ausearch -m AVC -ts recent
```

```text
type=AVC msg=audit(1703161200.123:456): avc:  denied  { getattr } for  pid=2345 comm="httpd" path="/lab-content/lab.html" dev="vda3" ino=54321 scontext=system_u:system_r:httpd_t:s0 tcontext=unconfined_u:object_r:default_t:s0 tclass=file permissive=0
```

Perintah `ausearch` memakai `-m AVC` untuk memilih jenis pesan dan `-ts` untuk membatasi berdasarkan waktu; kata kunci `recent` berarti sejak boot terakhir. Baris AVC di atas menunjukkan `httpd` ditolak saat mengakses `/lab-content/lab.html`, dengan konteks proses `system_r:httpd_t`. Karena berkasnya masih berlabel `default_t`, label itulah yang diperbaiki pada langkah berikutnya.

Laporan menawarkan daftar panjang FILE_TYPE. Jangan memilih secara acak. Periksa context dua direktori:

```bash
ls -dZ /lab-content /var/www/html
```

```text
unconfined_u:object_r:default_t:s0 /lab-content
system_u:object_r:httpd_sys_content_t:s0 /var/www/html
```

Type yang tepat untuk konten web adalah `httpd_sys_content_t`. Daftarkan aturan untuk direktori beserta isinya, lalu relabel:

```bash
sudo semanage fcontext -a -t httpd_sys_content_t '/lab-content(/.*)?'
sudo restorecon -R /lab-content/
ls -Z /lab-content/lab.html
```

Muat ulang halaman di browser. Isi yang diharapkan: `Halaman uji kebijakan SELinux dari SERVERB.`

## Bagian B: Situs statis di port 8088

Siapkan konten di `/srv/site`. Jangan memakai `chcon` sebagai perbaikan akhir:

```bash
sudo mkdir -p /srv/site
echo "Selamat datang di situs lab" | sudo tee /srv/site/index.html > /dev/null
echo "body { color: #1d1d1d; }" | sudo tee /srv/site/style.css > /dev/null
sudo chmod 755 /srv/site
```

Daftarkan label file dan port. Gunakan `-a` hanya bila `grep -w 8088` kosong; jika sudah ada dengan type lain, gunakan `-m`:

```bash
sudo semanage fcontext -a -t httpd_sys_content_t "/srv/site(/.*)?"
sudo restorecon -Rv /srv/site
sudo semanage port -l | grep -w 8088
sudo semanage port -a -t http_port_t -p tcp 8088
sudo semanage port -l | grep -w 8088
```

> [!NOTE]
> Di RHEL 9, TCP `8080` sudah berlabel `http_cache_port_t`. Bila memakai `8080`, gunakan `sudo semanage port -m -t http_port_t -p tcp 8080`; untuk mengembalikan label bawaannya, pakai `-m -t http_cache_port_t -p tcp 8080`, bukan `-d`.

Konfigurasikan virtual host dan jalankan httpd:

```bash
sudo tee /etc/httpd/conf.d/site8088.conf > /dev/null <<'EOF'
Listen 8088
<VirtualHost *:8088>
    DocumentRoot "/srv/site"
    ErrorLog "/var/log/httpd/site8088_error.log"
    CustomLog "/var/log/httpd/site8088_access.log" combined
</VirtualHost>
EOF
sudo apachectl configtest
sudo systemctl restart httpd
sudo systemctl is-active httpd
sudo ss -Ztlnp | grep 8088
```

Jika restart gagal, periksa `journalctl -u httpd` dan AVC sebelum mengubah mode SELinux.

Buka port di firewalld, lalu uji dari lokal dan mesin lain:

```bash
sudo firewall-cmd --permanent --add-port=8088/tcp
sudo firewall-cmd --reload
sudo firewall-cmd --list-ports
curl -sI http://localhost:8088/ | head -n 1
curl -s http://localhost:8088/
curl -sI http://servera.lab.example.com:8088/ | head -n 1
```

Jika akses remote gagal, periksa aturan firewall dan alamat binding.

## Langkah akhir: uji setelah reboot

Boot ulang VM, lalu verifikasi kedua hasil:

```bash
getenforce
systemctl is-active httpd
ls -Z /lab-content/lab.html
ls -Z /srv/site/index.html
sudo semanage port -l | grep -w 8088
sudo ss -Ztlnp | grep 8088
sudo firewall-cmd --list-ports
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:8088/
curl -s -o /dev/null -w "%{http_code}\n" http://localhost/lab.html
```

Hasil yang diharapkan: `Enforcing`, `active`, label `httpd_sys_content_t`, `http_port_t`, aturan firewall tetap ada, dan kode `200` untuk kedua halaman.

## Kriteria verifikasi

- Laporan `sealert` menunjukkan `httpd_t` terhadap `default_t`.
- Label `/lab-content/lab.html` dan `/srv/site/index.html` adalah `httpd_sys_content_t`.
- `sudo semanage port -l | grep -w 8088` menampilkan `http_port_t`.
- `sudo ss -Ztlnp | grep 8088` menunjukkan `httpd` dengan context `httpd_t`.
- `sudo firewall-cmd --list-ports` memuat `8088/tcp`.
- `curl` menghasilkan `200` dan SELinux tetap `Enforcing` setelah reboot.

## Pembersihan dan pemulihan

```bash
sudo rm -f /etc/httpd/conf.d/site8088.conf
sudo rm -f /etc/httpd/conf.d/lab-content.conf
sudo systemctl restart httpd
sudo semanage fcontext -d -t httpd_sys_content_t '/lab-content(/.*)?'
sudo semanage fcontext -d -t httpd_sys_content_t "/srv/site(/.*)?"
sudo semanage port -d -t http_port_t -p tcp 8088
sudo firewall-cmd --permanent --remove-port=8088/tcp
sudo firewall-cmd --reload
sudo rm -rf /srv/site
sudo rm -rf /lab-content
getenforce
```

Bila label port diubah dengan `-m`, pulihkan type aslinya juga dengan `-m`, bukan `-d`. Hentikan httpd jika baru dipasang untuk lab. Pastikan tidak ada sisa port `8088`, lalu kembalikan VM dari snapshot bila perlu.

> [!WARNING]
> Jangan mematikan SELinux atau membuka seluruh rentang port. Semua perubahan hanya untuk VM bersnapshot.

Pelajaran terkait: [Mengubah Mode Enforcement SELinux](/system-administration/169-mengubah-mode-enforcement-selinux), [Mengontrol Context File SELinux](/system-administration/171-mengontrol-context-file-selinux), dan [Menyelidiki dan Menyelesaikan Masalah SELinux](/system-administration/175-menyelidiki-dan-menyelesaikan-masalah-selinux).
