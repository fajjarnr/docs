# Lab 30: Skenario Server Produksi

## Skenario

Siapkan server web mini untuk tim "Portal" di VM RHEL 9. Server harus punya akun tim yang rapi, penyimpanan permanen, layanan web di port 8080 yang menyala setelah reboot, SELinux enforcing, firewall minimal, backup, dan bukti pemeriksaan yang bisa diserahkan. Gunakan pelajaran sebelumnya sebagai rujukan.

## Tujuan dan daftar penerimaan

- **Akun:** grup `webops` ada; user `andi` berada di grup `webops` dan `wheel`; `id andi` membuktikannya. Login root lewat SSH dimatikan (`sudo sshd -T | grep -i permitrootlogin` menghasilkan `permitrootlogin no`), dan `sshd -t` bersih setelah perubahan.
- **Storage:** logical volume 1 GiB ber-XFS terpasang di `/srv/portal` lewat `UUID=` di `/etc/fstab`, dimiliki `root:webops` dengan mode `2775` (setgid). `findmnt /srv/portal` dan `ls -ld /srv/portal` membuktikannya.
- **Konten:** `index.html` bertema Portal ada di `/srv/portal` dan dapat dibaca httpd. User `andi` dapat membuat file baru di `/srv/portal` tanpa `sudo`.
- **Layanan:** halaman disajikan di port 8080 dan melayani `curl` dari server maupun klien lain. Gunakan httpd dengan konfigurasi tambahan di `/etc/httpd/conf.d/`, atau container rootless yang dikelola systemd/Quadlet; pilih satu dan catat alasannya. Layanan aktif setelah reboot tanpa login manual.
- **SELinux:** `getenforce` bernilai `Enforcing`; direktori web berlabel `httpd_sys_content_t` (atau label yang sesuai untuk pilihan container); port 8080 berlabel `http_port_t` bila memakai httpd; `sudo ausearch -m avc -ts today` tidak menunjukkan penolakan yang belum dijelaskan.
- **Firewall:** `firewall-cmd --list-all` dan `--permanent --list-all` hanya membuka `ssh` dan `8080/tcp`; tidak ada pembukaan luas seperti `http` atau `https` bila tidak dipakai.
- **Log dan kesehatan:** `systemctl --failed` kosong; `journalctl -u httpd -p err -b` atau journal layanan container bersih; log akses web terbaca.
- **Backup:** arsip `/root/backup-srv30-<tanggal>.tar.gz` berisi `/srv/portal`, konfigurasi web, `/etc/fstab`, dan `/root/anaconda-ks.cfg` bila ada. Pastikan arsip terdaftar dengan `tar -tzf` dan izinnya `600`.
- **Bukti:** `/home/andi/laporan-30.md` memuat output perintah pemeriksaan, checklist yang sudah dicentang, satu masalah yang ditemukan beserta perbaikannya, dan langkah rollback.

Contoh output pemeriksaan (nilai dapat berbeda):

```text
$ id andi
uid=1001(andi) gid=1001(andi) groups=1001(andi),10(wheel),1002(webops)

$ sudo sshd -T | grep -i permitrootlogin
permitrootlogin no

$ findmnt /srv/portal
TARGET      SOURCE                        FSTYPE OPTIONS
/srv/portal /dev/mapper/vgportal-lvportal xfs    rw,relatime

$ ls -ld /srv/portal
drwxrwsr-x. 2 root webops 6 Dec 21 10:05 /srv/portal

$ getenforce
Enforcing

$ sudo firewall-cmd --list-all
public (active)
  target: default
  interfaces: eth0
  services: ssh
  ports: 8080/tcp
  rich rules:
```

> [!TIP]
> Uji `sudo sshd -t` sebelum reload sshd dan buka sesi SSH kedua untuk memastikan user `andi` bisa login serta memakai `sudo` sebelum menutup akses root. Untuk pilihan container rootless, pastikan `Linger=yes` dan direktori Konten dimiliki user layanan dengan label `:Z`; detailnya ada di [Build Image dan Container dengan systemd](/system-administration/141-build-image-dan-systemd-container) dan [Jaringan, Volume, dan Keamanan Podman](/system-administration/142-jaringan-volume-dan-keamanan-podman).

## Sumber daya dan peringatan

Gunakan VM RHEL 9 baru atau bersih, disk tambahan minimal 2 GiB, akses konsol, user bersudo, snapshot, dan repositori yang tersedia. Jalankan hanya di VM lab; prinsip rollback dijelaskan di [Strategi Menyelesaikan Lab Terpadu](/system-administration/147-strategi-lab-terpadu) dan latihan dasarnya di [Guided Exercise 30: Latihan Terpadu RHEL](/system-administration/148-guided-exercise-30-review-2).

> [!CAUTION]
> Anda akan memformat disk, membuat volume LVM, mengubah firewall dan konfigurasi SSH, lalu me-reboot VM. `pvcreate`, `mkfs.xfs`, dan penghapusan volume bersifat permanen. Lakukan hanya pada VM lab yang dapat dipulihkan lewat snapshot dan konsol.

> [!WARNING]
> Jangan menonaktifkan login root lewat SSH sebelum terbukti user `andi` bisa login dan memakai `sudo` dari sesi terpisah. Uji konfigurasi sshd dengan `sshd -t` sebelum reload. Rich rule firewall yang terlalu sempit juga bisa mengunci SSH; sisakan akses konsol sampai perubahan terbukti.

## Tugas

1. Siapkan grup, user, kunci SSH untuk `andi`, dan hardening SSH. Uji login `andi` dari sesi terpisah sebelum menutup akses root.
2. Siapkan disk, volume LVM, filesystem, entri fstab, mount, kepemilikan, dan mode setgid. Pastikan `mount -a` bersih.
3. Siapkan konten dan layanan web di port 8080, termasuk label SELinux dan firewall yang diperlukan.
4. Uji dari dua sisi: lokal dan klien lain; uji juga sebagai user `andi` setelah menulis file baru.
5. Buat backup dan tulis laporan bukti.
6. Reboot VM, lalu verifikasi ulang seluruh daftar penerimaan tanpa menjalankan perintah start manual. Jika ada yang gagal, perbaiki, catat penyebabnya, dan ulangi uji reboot.
7. Setelah bukti lengkap, lakukan pembersihan atau dokumentasikan rollback: hentikan dan nonaktifkan layanan, hapus konfigurasi tambahan, tutup port firewall, kembalikan label SELinux, lepas mount, dan hapus volume. Simpan laporan dan arsip backup.

## Verifikasi, penyerahan, dan tugas lanjutan

Serahkan laporan, arsip backup, dan output `hostnamectl`, `findmnt /srv/portal`, `ls -ld /srv/portal`, `getenforce`, `firewall-cmd --list-all`, `systemctl is-active` untuk layanan, `curl -sI http://127.0.0.1:8080`, dan `journalctl -p err -b`. Laporan harus cukup untuk mengulang pemeriksaan dan memahami rollback.

Contoh output verifikasi layanan dan backup (nilai dapat berbeda):

```text
$ systemctl is-active httpd
active

$ curl -sI http://127.0.0.1:8080 | head -n 1
HTTP/1.1 200 OK

$ sudo tar -tzf /root/backup-srv30-2026-12-21.tar.gz | head -n 3
srv/portal/
srv/portal/index.html
etc/fstab

$ sudo stat -c '%a %n' /root/backup-srv30-2026-12-21.tar.gz
600 /root/backup-srv30-2026-12-21.tar.gz
```

> [!TIP]
> Periksa arsip backup dengan `tar -tzf` dan pastikan izinnya `600` karena dapat memuat konfigurasi sensitif. Jangan menyimpan password, hash, atau kunci privat di laporan. Bila layanan memakai container rootless, pastikan `Linger=yes` dan tidak ada error SELinux pada volume `:Z` sebelum menyerahkan bukti.

Checklist review dan referensi security/storage ada di [Review 2: Keamanan dan Storage](/system-administration/145-review-2-keamanan-dan-storage) dan [Review 2: Instalasi, Container, dan Kesiapan](/system-administration/146-review-2-instalasi-dan-container).

**Tugas lanjutan:** batasi SSH hanya untuk subnet lab memakai rich rule firewalld, dengan konsol VM tetap tersedia sebagai cadangan. Atau, tulis potongan `%post` Kickstart yang membuat grup `webops`, menyalin konten awal, dan menyiapkan direktori web, tanpa menyimpan password plaintext.

Pelajaran terkait: [Review 2: Keamanan dan Storage](/system-administration/145-review-2-keamanan-dan-storage), [Guided Exercise 30: Latihan Terpadu RHEL](/system-administration/148-guided-exercise-30-review-2), dan [LVM dan XFS](/system-administration/111-lvm-dan-xfs).
