# Review 2: Keamanan dan Storage

Review ini menggabungkan SELinux, LVM, LUKS, NFS, firewalld, dan pemulihan boot. Setiap skenario punya titik pemeriksaan dan petunjuk, bukan jawaban lengkap. Kerjakan di VM RHEL 9 yang boleh dirusak dan siapkan snapshot awal sebelum mulai. Satu VM dengan akses root sudah cukup. Kerjakan skenario berurutan, catat perintah yang dipakai dan output penting, lalu periksa sendiri apakah titik pemeriksaan terpenuhi. Jika gagal, kembali ke pelajaran terkait sebelum lanjut. Jangan menyalin perintah tanpa memahami efeknya, terutama yang memformat disk.

## Skenario 1: layanan data di LVM dengan SELinux

Anda diminta menyiapkan direktori `/srv/data` sebesar 2 GiB sebagai logical volume, terpasang permanen, dan dapat ditulis proses web. Materi LVM dan XFS ada di [LVM dan XFS](/system-administration/111-lvm-dan-xfs).

Langkah yang diharapkan meliputi pembuatan physical volume, volume group, logical volume, filesystem XFS, entri `/etc/fstab` dengan UUID, lalu `mount -a`. Setelah itu atur konteks SELinux agar proses web bisa menulis:

```bash
lsblk
sudo vgs
sudo lvs
df -h /srv/data
ls -Zd /srv/data
sudo semanage fcontext -a -t httpd_sys_rw_content_t "/srv/data(/.*)?"
sudo restorecon -Rv /srv/data
```

Contoh output (nilai dapat berbeda):

```text
$ sudo vgs
  VG      #PV #LV #SN Attr   VSize  VFree
  vgdata    1   1   0 wz--n- <2.00g    0

$ sudo lvs
  LV     VG     Attr       LSize
  lvdata vgdata -wi-ao---- 2.00g

$ ls -Zd /srv/data
unconfined_u:object_r:httpd_sys_rw_content_t:s0 /srv/data
```

Titik pemeriksaan: volume aktif setelah reboot, `mount -a` tanpa error, `ls -Zd` menunjukkan tipe konteks yang diminta, dan `getenforce` bernilai Enforcing. Petunjuk: jika tulisan ditolak, periksa `ausearch -m avc -ts recent` sebelum menyentuh SELinux. Ingat, `semanage fcontext` hanya mengubah aturan; `restorecon` yang menerapkannya.

> [!TIP]
> Uji `sudo findmnt /srv/data` dan `sudo mount -a` setelah menambah entri `/etc/fstab`. Konteks SELinux baru terpasang setelah `restorecon`; jangan memakai `chcon` karena label bisa hilang saat relabel berikutnya.

## Skenario 2: LUKS, NFS, dan fstab yang aman

Siapkan satu disk tambahan berisi volume LUKS terenkripsi yang dipasang ke `/srv/secure`. Lalu buat ekspor NFS `/srv/data` hanya untuk subnet internal dan pasang di klien. Dasar enkripsi ada di [Enkripsi LUKS](/system-administration/115-enkripsi-luks) dan NFS di [NFS Server dan Client](/system-administration/120-nfs-server-dan-client).

Petunjuk: gunakan `cryptsetup luksFormat`, `luksOpen`, lalu `mkfs.xfs` pada mapper. Untuk `/etc/fstab`, gunakan `UUID=` dan opsi `nofail` pada entri non-esensial agar kegagalan mount tidak membuat sistem darurat. Untuk NFS, periksa `firewall-cmd --list-services` dan pastikan hanya subnet yang diizinkan di `/etc/exports`; uji dengan `showmount -e` dan `mount -t nfs`.

Contoh output (nilai dapat berbeda):

```text
$ sudo cryptsetup luksDump /dev/vdc | head -n 4
LUKS header information
Version:        2
Epoch:          3
UUID:           5d2e7f9a-1c34-4b8e-9a01-7f3c2d1e4a56

$ showmount -e 192.0.2.10
Export list for 192.0.2.10:
/srv/data 192.0.2.0/24
```

> [!CAUTION]
> `cryptsetup luksFormat` dan `mkfs.xfs` menimpa seluruh isi perangkat target tanpa konfirmasi tambahan. Periksa perangkat dengan `lsblk` dan pastikan bukan disk sistem. Simpan password LUKS di tempat aman; kehilangan password berarti data tidak bisa dipulihkan.

## Skenario 3: pemulihan boot dan perbaikan layanan

VM gagal boot setelah seseorang mengubah parameter kernel. Dari layar GRUB, masuk ke sistem dan kembalikan konfigurasi.

Latihan: tambahkan `systemd.unit=rescue.target` atau `rd.break` pada baris `linux`, masuk ke sistem, lalu periksa log boot sebelumnya:

```bash
journalctl -b -1 -p err
systemctl --failed
grubby --info=ALL
```

Contoh output setelah masuk kembali (nilai dapat berbeda):

```text
$ systemctl --failed
  UNIT LOAD ACTIVE SUB DESCRIPTION
0 loaded units listed.

$ journalctl -b -1 -p err --no-pager
-- Logs begin at Sun 2026-12-20 22:10:03 UTC, end at Mon 2026-12-21 09:12:41 UTC. --
Dec 21 09:01:22 lab01 kernel: Kernel command line: ... quiet
```

Titik pemeriksaan: Anda bisa menjelaskan perbedaan rescue dan emergency, berhasil login tanpa mematikan SELinux, dan menemukan penyebab dari log. Petunjuk: jika memakai `rd.break`, jangan lupa `touch /.autorelabel`. Jika mengubah `/etc/default/grub`, regenerasi konfigurasi ke `/boot/grub2/grub.cfg` (path seragam RHEL 9 untuk BIOS dan UEFI). Materi pemulihan boot ada di [Memulihkan Boot dan Root Password](/system-administration/126-memulihkan-boot-dan-root-password).

> [!WARNING]
> Memakai `rd.break` atau `systemd.unit=rescue.target` menghentikan boot normal dan masuk shell dengan hak tinggi. Setelah `rd.break`, SELinux dapat memerlukan relabel; jangan lupa `touch /.autorelabel` sebelum reboot, dan jangan menonaktifkan SELinux sebagai jalan pintas perbaikan.

## Skenario 4: firewall dan akses SSH yang aman

Server menjalankan web di port 8443 dan SSH. Hanya subnet `192.0.2.0/24` yang boleh SSH; semua host boleh mengakses 8443.

Rencanakan aturan permanen, terapkan, lalu uji dari dua klien berbeda:

```bash
sudo firewall-cmd --get-active-zones
sudo firewall-cmd --permanent --zone=public --add-port=8443/tcp
sudo firewall-cmd --permanent --zone=public --add-rich-rule='rule family="ipv4" source address="192.0.2.0/24" service name="ssh" accept'
sudo firewall-cmd --reload
sudo firewall-cmd --list-all
sudo ss -tulpn
```

Contoh output `firewall-cmd --list-all` (nilai dapat berbeda):

```text
public (active)
  target: default
  interfaces: eth0
  services: ssh
  ports: 8443/tcp
  rich rules:
        rule family="ipv4" source address="192.0.2.0/24" service name="ssh" accept
```

Titik pemeriksaan: klien di subnet bisa SSH, klien di luar subnet tidak bisa, dan port 8443 bisa diakses. Petunjuk: jika menghapus service `ssh` sebelum menambah rich rule, siapkan akses konsol. Jangan mencampur aturan manual nftables dengan firewalld. Materi firewalld ada di [firewalld Zone dan Service](/system-administration/130-firewalld-zone-dan-service).

> [!WARNING]
> Rich rule SSH yang salah bisa mengunci akses jarak jauh. Siapkan konsol VM, uji aturan dari sesi SSH kedua sebelum menutup sesi pertama, dan jangan menghapus service `ssh` sebelum rich rule terbukti berfungsi.

## Checklist review

- [ ] Volume LVM terpasang lewat UUID dan bertahan setelah reboot.
- [ ] Konteks SELinux diterapkan dengan `semanage` dan `restorecon`.
- [ ] LUKS dan NFS berfungsi sesuai batasan akses.
- [ ] Rescue, emergency, dan `rd.break` dipahami beserta dampaknya pada SELinux.
- [ ] Rich rule firewall teruji dari klien yang berbeda.

Lanjutkan ke [Review 2: Instalasi, Container, dan Kesiapan](/system-administration/146-review-2-instalasi-dan-container), lalu terapkan urutan diagnosis di [Strategi Menyelesaikan Lab Terpadu](/system-administration/147-strategi-lab-terpadu).

Pelajaran terkait: [LVM dan XFS](/system-administration/111-lvm-dan-xfs), [Enkripsi LUKS](/system-administration/115-enkripsi-luks), dan [firewalld Zone dan Service](/system-administration/130-firewalld-zone-dan-service).
