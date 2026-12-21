# Guided Exercise 30: Latihan Terpadu RHEL

## Tujuan dan persiapan

Latihan ini menggabungkan storage, SELinux, firewall, dan layanan web dalam satu alur. Hasil akhir: `/srv/portal` berada di logical volume 1 GiB yang terpasang permanen, httpd menyajikan halaman di port 8080, SELinux enforcing, dan firewall hanya membuka port yang diperlukan. Semua harus bertahan setelah reboot.

Siapkan VM RHEL 9 dengan `sudo`, konsol VM, snapshot, dan satu disk kosong `/dev/vdb` minimal 2 GiB.

> [!CAUTION]
> Langkah `pvcreate` dan `mkfs.xfs` menghapus isi `/dev/vdb` tanpa konfirmasi. Pastikan lewat `lsblk` bahwa itu bukan disk sistem, dan jangan menjalankan prosedur ini di luar VM lab. Langkah rollback juga memakai `lvremove`, `vgremove`, dan `pvremove` yang bersifat permanen.

## Langkah pengerjaan

### Langkah 1: Catat kondisi awal

```bash
lsblk
getenforce
sudo firewall-cmd --list-all
systemctl is-active httpd
```

Catat output di laporan. Jika `/dev/vdb` tidak terlihat, hentikan dan pasang disk.

### Langkah 2: Volume LVM dan mount permanen

```bash
sudo pvcreate /dev/vdb
sudo vgcreate vgportal /dev/vdb
sudo lvcreate -n lvportal -L 1G vgportal
sudo mkfs.xfs /dev/vgportal/lvportal
sudo mkdir -p /srv/portal
sudo blkid /dev/vgportal/lvportal
```

Salin `UUID="..."` ke baris baru di `/etc/fstab`:

```text
UUID=<uuid-lv> /srv/portal xfs defaults 0 0
```

Uji dengan `sudo mount -a`, `df -h /srv/portal`, lalu `sudo findmnt /srv/portal`. `mount -a` harus tanpa error dan `findmnt` menunjukkan sumber `/dev/mapper/vgportal-lvportal` bertipe `xfs`. Dasar LVM dan XFS ada di [LVM dan XFS](/system-administration/111-lvm-dan-xfs).

### Langkah 3: Konten dan konteks SELinux

```bash
sudo dnf install httpd policycoreutils-python-utils
echo '<h1>Portal Tim</h1>' | sudo tee /srv/portal/index.html
sudo semanage fcontext -a -t httpd_sys_content_t "/srv/portal(/.*)?"
sudo restorecon -Rv /srv/portal
ls -Zd /srv/portal
```

Pemeriksaan: label menampilkan `httpd_sys_content_t`. `semanage fcontext` hanya mendaftarkan aturan; `restorecon` yang menerapkannya pada file yang sudah ada.

### Langkah 4: Layanan di port 8080

Buat `/etc/httpd/conf.d/portal.conf`:

```text
Listen 8080
<VirtualHost *:8080>
  DocumentRoot /srv/portal
  <Directory /srv/portal>
    Require all granted
  </Directory>
</VirtualHost>
```

Lalu izinkan port di SELinux dan firewall, dan nyalakan layanan:

```bash
sudo semanage port -a -t http_port_t -p tcp 8080
sudo firewall-cmd --permanent --add-port=8080/tcp
sudo firewall-cmd --reload
sudo httpd -t
sudo systemctl enable --now httpd
sudo ss -ltnp | grep 8080
```

Pemeriksaan: `httpd -t` menghasilkan `Syntax OK`, layanan aktif, dan httpd mendengarkan di 8080. Bila `semanage port -a` melaporkan port sudah terdaftar, lewati dan catat.

### Langkah 5: Verifikasi dari beberapa sisi

```bash
curl -s http://127.0.0.1:8080
sudo firewall-cmd --list-all
sudo ausearch -m avc -ts recent
sudo journalctl -u httpd -p err -b --no-pager
```

Halaman harus memuat `Portal Tim`; zona aktif hanya mengizinkan `ssh` dan `8080/tcp`; tidak ada AVC baru; tidak ada error httpd. Uji dari klien lain dengan `curl http://<ip-vm>:8080`. Jika `curl` lokal gagal tetapi layanan aktif, periksa `ls -Z /srv/portal` dan log; jangan mematikan SELinux.

Contoh output verifikasi (nilai dapat berbeda):

```text
$ findmnt /srv/portal
TARGET      SOURCE                        FSTYPE OPTIONS
/srv/portal /dev/mapper/vgportal-lvportal xfs    rw,relatime

$ ls -Zd /srv/portal
unconfined_u:object_r:httpd_sys_content_t:s0 /srv/portal

$ systemctl is-active httpd
active

$ sudo ss -ltnp | grep 8080
LISTEN 0  511  *:8080  *:*  users:(("httpd",pid=1533,fd=4))

$ sudo firewall-cmd --list-all
public (active)
  target: default
  interfaces: eth0
  services: ssh
  ports: 8080/tcp
  rich rules:

$ curl -s http://127.0.0.1:8080
<h1>Portal Tim</h1>
```

Konfigurasi firewalld dan port ada di [firewalld Zone dan Service](/system-administration/130-firewalld-zone-dan-service). Bila hasil verifikasi tidak sesuai dugaan, ikuti urutan lapisan di [Strategi Menyelesaikan Lab Terpadu](/system-administration/147-strategi-lab-terpadu).

### Langkah 6: Uji reboot

Reboot VM dengan `sudo reboot`, lalu setelah login ulangi `df -h /srv/portal`, `systemctl is-active httpd`, dan `curl -s http://127.0.0.1:8080`. Semua harus lulus tanpa intervensi. Bila gagal, periksa `journalctl -b -u httpd` dan `findmnt`.

## Titik pemeriksaan dan troubleshooting

- [ ] `findmnt /srv/portal` menunjukkan mount permanen.
- [ ] Konteks `/srv/portal` adalah `httpd_sys_content_t`.
- [ ] Port 8080 berlabel `http_port_t` dan terbuka permanen di firewall.
- [ ] `curl` lokal dan dari klien berhasil; tidak ada AVC atau error httpd.
- [ ] Semua bertahan setelah reboot.

Jika httpd gagal start, baca `journalctl -u httpd` dan `httpd -t`; penyebab umum adalah port sudah dipakai atau label port belum diatur. Jika 403, periksa konteks dan izin file. Jika klien luar timeout, periksa firewalld dan antarmuka publikasi.

## Rollback

Hentikan dan nonaktifkan `httpd`, hapus `portal.conf`, lalu `sudo firewall-cmd --permanent --remove-port=8080/tcp && sudo firewall-cmd --reload`, `sudo semanage port -d -t http_port_t -p tcp 8080`, `sudo semanage fcontext -d "/srv/portal(/.*)?"`, `sudo umount /srv/portal`, hapus baris fstab, lalu `sudo lvremove vgportal/lvportal`, `sudo vgremove vgportal`, `sudo pvremove /dev/vdb`. Hapus `/srv/portal` hanya setelah yakin tidak ada data lain.

> [!WARNING]
> Sebelum rollback, pastikan tidak ada klien atau layanan lain yang masih memakai `/srv/portal` atau port 8080. `lvremove` dan `pvremove` menghapus data secara permanen, dan `firewall-cmd --reload` menerapkan aturan permanen yang bisa memengaruhi akses lain. Uji ulang dari konsol setelah rollback.

Lanjutkan ke [Lab 30: Skenario Server Produksi](/system-administration/149-lab-30-skenario-produksi), lalu bandingkan dengan checklist di [Review 2: Keamanan dan Storage](/system-administration/145-review-2-keamanan-dan-storage).

Pelajaran terkait: [LVM dan XFS](/system-administration/111-lvm-dan-xfs), [firewalld Zone dan Service](/system-administration/130-firewalld-zone-dan-service), dan [Jaringan, Volume, dan Keamanan Podman](/system-administration/142-jaringan-volume-dan-keamanan-podman).
