# Review 2: Keamanan dan Storage

Review ini menggabungkan SELinux, LVM, LUKS, NFS, firewalld, dan pemulihan boot. Setiap skenario punya titik pemeriksaan dan petunjuk, bukan jawaban lengkap. Kerjakan di VM RHEL 9 yang boleh dirusak dan siapkan snapshot awal sebelum mulai. Satu VM dengan akses root sudah cukup. Kerjakan skenario berurutan, catat perintah yang dipakai dan output penting, lalu periksa sendiri apakah titik pemeriksaan terpenuhi. Jika gagal, kembali ke pelajaran terkait sebelum lanjut. Jangan menyalin perintah tanpa memahami efeknya, terutama yang memformat disk.

## Skenario 1: Layanan data di LVM dengan SELinux

Anda diminta menyiapkan direktori `/srv/data` sebesar 2 GiB sebagai logical volume, terpasang permanen, dan dapat ditulis proses web.

Langkah yang diharapkan meliputi pembuatan physical volume, volume group, logical volume, filesystem XFS, entri `/etc/fstab` dengan UUID, lalu `mount -a`. Setelah itu atur konteks SELinux agar proses web bisa menulis:

```bash
lsblk
sudo vgs
sudo lvs
df -h /srv/data
ls -Zd /srv/data
sudo semanage fcontext -a -t httpd_sys_content_t "/srv/data(/.*)?"
sudo restorecon -Rv /srv/data
```

Titik pemeriksaan: volume aktif setelah reboot, `mount -a` tanpa error, `ls -Zd` menunjukkan tipe konteks yang diminta, dan `getenforce` bernilai Enforcing. Petunjuk: jika tulisan ditolak, periksa `ausearch -m avc -ts recent` sebelum menyentuh SELinux. Ingat, `semanage fcontext` hanya mengubah aturan; `restorecon` yang menerapkannya.

## Skenario 2: LUKS, NFS, dan fstab yang aman

Siapkan satu disk tambahan berisi volume LUKS terenkripsi yang dipasang ke `/srv/secure`. Lalu buat ekspor NFS `/srv/data` hanya untuk subnet internal dan pasang di klien.

Petunjuk: gunakan `cryptsetup luksFormat`, `luksOpen`, lalu `mkfs.xfs` pada mapper. Untuk `/etc/fstab`, gunakan `UUID=` dan opsi `nofail` pada entri non-esensial agar kegagalan mount tidak membuat sistem darurat. Untuk NFS, periksa `firewall-cmd --list-services` dan pastikan hanya subnet yang diizinkan di `/etc/exports`; uji dengan `showmount -e` dan `mount -t nfs`.

Titik pemeriksaan: `cryptsetup luksDump` menunjukkan volume ada, `df -h` menampilkan mount yang benar, ekspor hanya terbaca dari klien yang diizinkan, dan `mount -a` bersih.

## Skenario 3: Pemulihan boot dan perbaikan layanan

VM gagal boot setelah seseorang mengubah parameter kernel. Dari layar GRUB, masuk ke sistem dan kembalikan konfigurasi.

Latihan: tambahkan `systemd.unit=rescue.target` atau `rd.break` pada baris `linux`, masuk ke sistem, lalu periksa log boot sebelumnya:

```bash
journalctl -b -1 -p err
systemctl --failed
grubby --info=ALL
```

Titik pemeriksaan: Anda bisa menjelaskan perbedaan rescue dan emergency, berhasil login tanpa mematikan SELinux, dan menemukan penyebab dari log. Petunjuk: jika memakai `rd.break`, jangan lupa `touch /.autorelabel`. Jika mengubah `/etc/default/grub`, regenerasi konfigurasi ke path UEFI atau BIOS yang benar.

## Skenario 4: Firewall dan akses SSH yang aman

Server menjalankan web di port 8443 dan SSH. Hanya subnet `192.168.50.0/24` yang boleh SSH; semua host boleh mengakses 8443.

Rencanakan aturan permanen, terapkan, lalu uji dari dua klien berbeda:

```bash
sudo firewall-cmd --get-active-zones
sudo firewall-cmd --permanent --zone=public --add-port=8443/tcp
sudo firewall-cmd --permanent --zone=public --add-rich-rule='rule family="ipv4" source address="192.168.50.0/24" service name="ssh" accept'
sudo firewall-cmd --reload
sudo firewall-cmd --list-all
sudo ss -tulpn
```

Titik pemeriksaan: klien di subnet bisa SSH, klien di luar subnet tidak bisa, dan port 8443 bisa diakses. Petunjuk: jika menghapus service `ssh` sebelum menambah rich rule, siapkan akses konsol. Jangan mencampur aturan manual nftables dengan firewalld.

## Checklist review

- [ ] Volume LVM terpasang lewat UUID dan bertahan setelah reboot.
- [ ] Konteks SELinux diterapkan dengan `semanage` dan `restorecon`.
- [ ] LUKS dan NFS berfungsi sesuai batasan akses.
- [ ] Rescue, emergency, dan `rd.break` dipahami beserta dampaknya pada SELinux.
- [ ] Rich rule firewall teruji dari klien yang berbeda.
