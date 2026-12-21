# Lab: Keamanan Server

## Skenario

Server lab menjalankan web di port 8443 dan SSH. Hanya subnet `192.0.2.0/24` yang boleh SSH, semua host boleh membuka 8443, login root lewat SSH dimatikan, dan SELinux tetap enforcing. Di sisi lain, akun `production5` memakai home directory NFS dari server lain dan harus bisa login dengan kunci SSH, sementara koneksi dari alamat `172.25.250.10` harus ditolak. Ada pula layanan Apache di port 30080 yang gagal start. Anda diminta menerapkan semua aturan secara permanen, menguji dari klien berbeda, memperbaiki masalah SELinux, lalu mendokumentasikan rollback.

Dalam mode latihan RHCSA, kerjakan lab ini tanpa membuka petunjuk atau materi, lalu periksa hasil akhirnya dengan Kriteria verifikasi.

## Tujuan

- Web tersaji di port 8443 dari `/srv/portal` dan dapat diakses klien lain.
- SSH hanya diterima dari `192.0.2.0/24`; host di luar subnet ditolak.
- Login tanpa kata sandi dengan pasangan kunci SSH berhasil dari satu host ke host lain.
- `PermitRootLogin no` berlaku dan `sshd -t` bersih.
- Home NFS `production5` terpasang lewat autofs dan Boolean `use_nfs_home_dirs` mengizinkan login dengan kunci.
- Alamat `172.25.250.10` masuk zona `block` dan koneksinya ditolak.
- Apache di port 30080 aktif setelah label port dan aturan firewall diperbaiki.
- `getenforce` bernilai `Enforcing` di server lab, tidak ada AVC baru, dan semua aturan bertahan setelah reboot.

## Persiapan

Siapkan VM RHEL 9 dengan `sudo`, konsol VM, snapshot, dan akun di grup `wheel` yang bisa login SSH. Siapkan klien di subnet `192.0.2.0/24` dan, bila tersedia, klien di luar subnet. Server `servera.lab.example.com` harus mengekspor `/user-homes/production5`. Dasar firewall ada di [Mengelola Firewall Server](/system-administration/205-mengelola-firewall-server) dan [Mengontrol Label Port SELinux](/system-administration/207-mengontrol-label-port-selinux).

Bila server NFS belum tersedia, siapkan pada VM kedua dan pakai alamatnya sebagai pengganti `servera.lab.example.com` di langkah berikutnya:

```bash
sudo dnf install -y nfs-utils
sudo useradd production5
sudo passwd production5
sudo mkdir -p /user-homes/production5
sudo chown production5:production5 /user-homes/production5
sudo chmod 700 /user-homes/production5
echo '/user-homes/production5 192.0.2.0/24(rw,sync)' | sudo tee -a /etc/exports
sudo systemctl enable --now nfs-server
sudo firewall-cmd --permanent --add-service=nfs
sudo firewall-cmd --reload
```

> [!WARNING]
> Rich rule SSH dan zona `block` yang salah dapat mengunci akses jarak jauh. Jangan menutup sesi SSH pertama sebelum login dari sesi kedua berhasil, dan pastikan konsol VM tersedia. Jangan mematikan SELinux atau firewalld hanya untuk melewati kegagalan.

## Langkah 1: Catat kondisi awal

```bash
sudo firewall-cmd --list-all
getenforce
sudo semanage port -l | grep -w 8443
sudo sshd -T | grep -i permitrootlogin
sudo ls -ld /user-homes/production5
sudo ls -ld /localhome
```

Catat izin `/user-homes/production5` dan pastikan `/localhome` belum ada. Simpan pula label awal port 8443 karena nantinya mungkin perlu dikembalikan.

## Langkah 2: Autentikasi dengan pasangan kunci

Buat kunci SSH tanpa passphrase, lalu kirim kunci publik ke akun yang sama di host tujuan:

```bash
ssh-keygen
ssh-copy-id student@servera
ssh student@servera
```

Jangan tutup koneksi terakhir sebelum langkah berikutnya selesai. `ssh-copy-id` meminta kata sandi sekali untuk memasang kunci, setelah itu login berikutnya tidak boleh meminta kata sandi lagi. Kunci privat di `~/.ssh/id_rsa` tidak pernah dikirim ke host lain.

## Langkah 3: Siapkan web di port 8443

```bash
sudo dnf install -y httpd policycoreutils-python-utils
sudo mkdir -p /srv/portal
echo '<h1>Portal Aman</h1>' | sudo tee /srv/portal/index.html
sudo semanage fcontext -a -t httpd_sys_content_t "/srv/portal(/.*)?"
sudo restorecon -Rv /srv/portal
```

Buat `/etc/httpd/conf.d/portal.conf`:

```bash
sudo tee /etc/httpd/conf.d/portal.conf >/dev/null <<'EOF'
Listen 8443
<VirtualHost *:8443>
  DocumentRoot /srv/portal
  <Directory /srv/portal>
    Require all granted
  </Directory>
</VirtualHost>
EOF
```

Izinkan port di SELinux dan nyalakan httpd:

```bash
sudo semanage port -a -t http_port_t -p tcp 8443 2>/dev/null || \
  sudo semanage port -m -t http_port_t -p tcp 8443
sudo httpd -t
sudo systemctl enable --now httpd
sudo ss -ltnp | grep 8443
```

Bila label awal 8443 adalah `http_cache_port_t`, opsi `-m` mengubahnya menjadi `http_port_t`. Catat label awal untuk keperluan rollback.

Pada host yang menyimpan home NFS, ubah mode SELinux bawaan menjadi permissive lewat `/etc/sysconfig/selinux`, lalu reboot host itu. Server lab tempat web dan SSH berjalan tetap memakai `Enforcing`.

## Langkah 4: Home NFS lewat autofs

Pastikan `/localhome` belum ada, pasang paket autofs, lalu tulis dua berkas peta:

```bash
sudo dnf install autofs
echo '/- /etc/auto.production5' | sudo tee /etc/auto.master.d/production5.autofs
getent passwd production5
echo '/localhome/production5 -rw servera.lab.example.com:/user-homes/production5' | \
  sudo tee /etc/auto.production5
sudo systemctl restart autofs
```

Baris pertama di `/etc/auto.production5` adalah titik mount, opsi, lalu sumber NFS. Peta `/-` di `auto.master.d` menandakan jalur absolut, jadi mount point tidak dibuat di bawah direktori induk otomatis.

```bash
sudo ls -ld /localhome/production5
sudo -u production5 ls -ld /localhome/production5
```

Sebelum direktori diakses, kepemilikannya dapat tampil sebagai `root`. Setelah diakses, autofs memasang ekspor dan menampilkan izin serta pemilik yang sama seperti di server sumber, yaitu `drwx------` milik `production5`.

## Langkah 5: Boolean untuk home NFS

Dari host sumber, coba login sebagai `production5` ke server lab dengan kunci saja. Perintah ini masih gagal karena sebuah Boolean SELinux melarangnya:

```bash
ssh -o pubkeyauthentication=yes -o passwordauthentication=no production5@serverb
```

```text
production5@serverb: Permission denied (publickey,gssapi-keyex,gssapi-with-mic,password).
```

Aktifkan Boolean di server lab, lalu ulangi percobaan:

```bash
sudo setsebool -P use_nfs_home_dirs true
ssh -o pubkeyauthentication=yes -o passwordauthentication=no production5@serverb
```

Opsi `-P` menyimpan nilai Boolean secara persisten. Kunci publik `production5` perlu dipasang lebih dulu dengan `ssh-copy-id`; kata sandi akun tersebut adalah `redhat` bila diminta.

## Langkah 6: Aturan firewall permanen

```bash
sudo firewall-cmd --permanent --zone=public --add-port=8443/tcp
sudo firewall-cmd --permanent --zone=public --add-rich-rule='rule family="ipv4" source address="192.0.2.0/24" service name="ssh" accept'
sudo firewall-cmd --permanent --zone=public --remove-service=ssh
sudo firewall-cmd --permanent --zone=block --add-source=172.25.250.10/32
sudo firewall-cmd --reload
sudo firewall-cmd --list-all
sudo firewall-cmd --zone=block --list-all
```

```text
public (active)
  target: default
  interfaces: eth0
  services: cockpit dhcpv6-client
  ports: 8443/tcp
  rich rules:
        rule family="ipv4" source address="192.0.2.0/24" service name="ssh" accept
```

Layanan `ssh` umum dihapus, sehingga hanya aturan kaya dari subnet tertentu yang mengizinkan SSH. Alamat `172.25.250.10/32` masuk zona `block` dan semua paketnya ditolak.

## Langkah 7: Hardening SSH

```bash
echo 'PermitRootLogin no' | sudo tee /etc/ssh/sshd_config.d/50-no-root.conf
sudo sshd -t
sudo systemctl reload sshd
sudo sshd -T | grep -i permitrootlogin
```

Hasilnya harus `permitrootlogin no`. Jangan reload sshd bila `sshd -t` melaporkan error, karena itu dapat memutus akses jarak jauh.

## Langkah 8: Perbaiki Apache di port 30080

Layanan Apache yang mendengarkan port 30080 gagal start:

```bash
sudo systemctl restart httpd.service
```

```text
Job for httpd.service failed because the control process exited with error code.
See "systemctl status httpd.service" and "journalctl -xeu httpd.service" for details.
```

Periksa statusnya:

```bash
sudo systemctl status httpd.service --no-pager
```

```text
(13)Permission denied: AH00072: make_sock: could not bind to address [::]:30080
(13)Permission denied: AH00072: make_sock: could not bind to address 0.0.0.0:30080
no listening sockets available, shutting down
```

Pesan `(13)Permission denied: AH00072: make_sock: could not bind to address [::]:30080` menandakan SELinux menolak pengikatan ke port nonstandar. Minta analisis dari `sealert`:

```bash
sudo sealert -a /var/log/audit/audit.log
```

Laporannya menyarankan mengubah tipe port ke `http_port_t`, lalu memperlihatkan pilihan tipe lain seperti `http_cache_port_t`, `jboss_management_port_t`, `jboss_messaging_port_t`, `ntop_port_t`, dan `puppet_port_t`. Terapkan yang sesuai untuk Apache:

```bash
sudo semanage port -a -t http_port_t -p tcp 30080
sudo systemctl restart httpd
sudo firewall-cmd --permanent --add-port=30080/tcp
sudo firewall-cmd --reload
sudo ss -ltnp | grep 30080
```

## Langkah 9: Verifikasi dari klien dan reboot

Dari klien di subnet `192.0.2.0/24`:

```bash
ssh labadmin@192.0.2.10
curl -s http://192.0.2.10:8443
curl -sI http://192.0.2.10:8443 | head -n 1
```

Dari klien di luar subnet, SSH harus timeout. Dari alamat `172.25.250.10`, semua koneksi ditolak. Di server:

```bash
getenforce
sudo ausearch -m avc -ts recent
sudo systemctl --failed
sudo systemctl reboot
```

Setelah reboot, ulangi pemeriksaan firewall, `curl` ke 8443 dan 30080, SSH dari klien yang diizinkan, serta login `production5` dengan kunci. Cocokkan hasilnya dengan daftar Kriteria verifikasi di bawah dan perbaiki bagian yang belum memenuhi.

## Kriteria verifikasi

- `curl` ke port 8443 menampilkan `Portal Aman` dari klien yang diizinkan.
- SSH dari subnet berhasil, SSH dari luar subnet ditolak, dan alamat `172.25.250.10` masuk zona `block`.
- `sudo firewall-cmd --list-all` menampilkan port `8443/tcp` dan rich rule, tanpa service `ssh` umum.
- `sudo sshd -T | grep -i permitrootlogin` bernilai `no`.
- Login `production5` dengan kunci berhasil hanya setelah `use_nfs_home_dirs` diaktifkan, dan home NFS terlihat dengan izin `drwx------`.
- Apache di port 30080 aktif, port berlabel `http_port_t`, dan `30080/tcp` terbuka permanen.
- `getenforce` bernilai `Enforcing`, tidak ada AVC baru, dan `systemctl --failed` kosong.

## Pembersihan dan pemulihan

```bash
sudo rm -f /etc/httpd/conf.d/portal.conf
sudo systemctl disable --now httpd
sudo firewall-cmd --permanent --zone=public --remove-port=8443/tcp
sudo firewall-cmd --permanent --zone=public --remove-port=30080/tcp
sudo firewall-cmd --permanent --zone=public --remove-rich-rule='rule family="ipv4" source address="192.0.2.0/24" service name="ssh" accept'
sudo firewall-cmd --permanent --zone=public --add-service=ssh
sudo firewall-cmd --permanent --zone=block --remove-source=172.25.250.10/32
sudo firewall-cmd --reload
sudo rm -f /etc/ssh/sshd_config.d/50-no-root.conf
sudo sshd -t && sudo systemctl reload sshd
sudo setsebool -P use_nfs_home_dirs false
sudo systemctl disable --now autofs
sudo rm -f /etc/auto.master.d/production5.autofs /etc/auto.production5
```

Kembalikan label port 8443 dan 30080 ke kondisi awal, kembalikan mode SELinux bawaan di host yang diubah, atau pulihkan snapshot bila kondisi awal tidak tercatat.

Pelajaran terkait: [Mengelola Firewall Server](/system-administration/205-mengelola-firewall-server), [Mengontrol Label Port SELinux](/system-administration/207-mengontrol-label-port-selinux), dan [Menyesuaikan Konfigurasi Layanan OpenSSH](/system-administration/078-menyesuaikan-konfigurasi-layanan-openssh).
