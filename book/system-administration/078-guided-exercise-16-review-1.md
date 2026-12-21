# Guided Exercise 16: Latihan Terpadu Dasar RHEL

Latihan ini menggabungkan user, grup, izin direktori, layanan, firewall, dan verifikasi dalam satu alur yang dipandu. Kerjakan di VM RHEL 9 yang boleh diubah dan sudah memiliki snapshot.

## Tujuan

Setelah latihan ini Anda dapat membuat grup dan user, menyiapkan direktori bersama dengan izin yang benar, mengaktifkan layanan web sederhana, membuka portnya di firewall, dan membuktikan setiap langkah dengan perintah verifikasi. Rujukan materi: [Permission Dasar](/system-administration/035-permission-dasar), [Systemd dan Service](/system-administration/045-systemd-dan-service), dan [Firewalld: Zone dan Service](/system-administration/130-firewalld-zone-dan-service).

## Persiapan

Pastikan Anda punya akses `sudo`, paket `httpd` terpasang, dan `firewalld` aktif. Periksa keadaan awal:

```bash
sudo systemctl is-active firewalld
rpm -q httpd || sudo dnf install httpd
getent group webteam || echo "grup belum ada"
getent passwd web1 || echo "user belum ada"
```

Jika `firewalld` belum aktif, jalankan `sudo systemctl enable --now firewalld`. Jangan mengubah aturan SSH yang sedang Anda pakai untuk login.

> [!TIP]
> Jangan mengubah atau menutup layanan SSH di firewall saat latihan. Buka jendela konsol VM sebagai cadangan sebelum mengubah aturan `firewalld` atau konfigurasi layanan.

## Langkah 1: user, grup, dan direktori bersama

Buat grup `webteam`, user `web1` dan `web2` sebagai anggota, lalu siapkan direktori `/srv/webteam`:

```bash
sudo groupadd webteam
sudo useradd -m -G webteam web1
sudo useradd -m -G webteam web2
sudo mkdir -p /srv/webteam
sudo chgrp webteam /srv/webteam
sudo chmod 2770 /srv/webteam
```

Verifikasi:

```bash
id web1
ls -ld /srv/webteam
```

Keluaran `id web1` harus memuat `webteam`, dan `ls -ld` harus menunjukkan grup `webteam` dengan bit setgid (`drwxrws---`).

Contoh output (nilai dapat berbeda):

```text
$ id web1
uid=1002(web1) gid=1003(web1) groups=1003(web1),1002(webteam)
$ ls -ld /srv/webteam
drwxrws---. 2 root webteam 6 Dec 21 10:30 /srv/webteam
$ sudo systemctl is-active httpd
active
```

## Langkah 2: izin dan uji dari dua akun

Buat file sebagai `web1`, lalu coba tulis sebagai `web2` dan sebagai user lain:

```bash
sudo -u web1 touch /srv/webteam/file1
ls -l /srv/webteam/file1
sudo -u web2 touch /srv/webteam/file2 && echo "web2 OK"
sudo -u nobody touch /srv/webteam/file3 2>&1 || echo "nobody ditolak"
```

Checkpoint: file baru dimiliki grup `webteam`, `web2` berhasil, dan `nobody` ditolak.

## Langkah 3: layanan web dan firewall

Pasang halaman uji dan aktifkan `httpd`:

```bash
echo "Halaman uji webteam" | sudo tee /var/www/html/index.html
sudo systemctl enable --now httpd
sudo systemctl is-enabled httpd
sudo systemctl is-active httpd
```

Buka layanan HTTP di firewall secara permanen, lalu verifikasi:

```bash
sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --reload
sudo firewall-cmd --list-services
ss -tlnp | grep ':80'
curl -fsS http://localhost/ | grep "Halaman uji"
```

Checkpoint: `httpd` enabled dan active, port 80 mendengarkan, `http` ada di daftar layanan permanen, dan `curl` menampilkan teks halaman.

## Langkah 4: pengujian menyeluruh dan bukti

Kumpulkan ringkasan bukti ke satu file:

```bash
{
  id web1
  ls -ld /srv/webteam
  systemctl is-enabled httpd; systemctl is-active httpd
  firewall-cmd --list-services
  curl -fsS http://localhost/
} | tee /root/bukti-latihan16.txt
```

Pastikan tidak ada baris error di file tersebut. Untuk membersihkan bila diperlukan, nonaktifkan layanan uji hanya jika memang tidak dipakai: `sudo systemctl disable --now httpd` dan hapus aturan firewall `sudo firewall-cmd --permanent --remove-service=http && sudo firewall-cmd --reload`. Jangan hapus user atau grup pada latihan ini agar bisa dibandingkan dengan Lab 16.

## Troubleshooting

Jika `curl` gagal, periksa urutan: apakah `httpd` aktif, apakah port 80 terbuka di `ss`, apakah `http` ada di `firewall-cmd --list-all`. Jika `web2` gagal menulis, periksa apakah user benar-benar masuk grup (`id web2`) dan apakah direktori memakai setgid. Jika perubahan firewall hilang setelah reload, Anda lupa `--permanent`. Jika `systemctl enable` melaporkan unit tidak ditemukan, pastikan nama unit `httpd`, bukan `nginx`.

Pelajaran terkait: [Systemd dan Service](/system-administration/045-systemd-dan-service), [Lab 15: Triage dan Laporan Insiden](/system-administration/074-lab-15-triage-insiden), dan [Firewalld: Zone dan Service](/system-administration/130-firewalld-zone-dan-service).
