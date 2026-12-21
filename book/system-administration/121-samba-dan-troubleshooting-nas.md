# Samba dan Troubleshooting NAS

Network-Attached Storage sering harus melayani klien Linux dan Windows sekaligus. NFS cocok untuk klien Linux, sedangkan Samba menyediakan protokol SMB untuk Windows dan klien lain. Lesson ini membahas dasar Samba serta daftar periksa troubleshooting untuk masalah NFS dan Samba.

## Samba untuk klien SMB

Instal paket Samba di server:

```bash
sudo dnf install -y samba
```

Definisikan share di `/etc/samba/smb.conf`:

```ini
[shared]
   path = /srv/samba/shared
   browseable = yes
   read only = no
   valid users = @smbusers
```

Siapkan direktori dan user Samba:

```bash
sudo mkdir -p /srv/samba/shared
sudo groupadd smbusers
sudo chgrp smbusers /srv/samba/shared
sudo chmod 2770 /srv/samba/shared
sudo smbpasswd -a budi
sudo usermod -aG smbusers budi
```

User Samba harus sudah ada sebagai user sistem. `smbpasswd -a` menambahkan password Samba yang terpisah dari password login. Validasi konfigurasi sebelum menjalankan layanan:

```bash
testparm
sudo systemctl enable --now smb nmb
```

## Firewall dan SELinux untuk Samba

Buka layanan Samba di firewalld:

```bash
sudo firewall-cmd --permanent --add-service=samba
sudo firewall-cmd --reload
sudo firewall-cmd --list-services
```

Jika berbagi direktori nonstandar, atur label dan boolean yang dibutuhkan:

```bash
sudo semanage fcontext -a -t samba_share_t "/srv/samba/shared(/.*)?"
sudo restorecon -Rv /srv/samba/shared
getsebool -a | grep samba
```

Boolean seperti `samba_export_all_rw` sebaiknya tidak diaktifkan tanpa alasan. Lebih baik gunakan label `samba_share_t` yang lebih sempit.

## Troubleshooting NAS: NFS

Saat klien gagal mount, periksa kedua sisi secara bergantian:

```bash
sudo exportfs -v
sudo systemctl status nfs-server
sudo firewall-cmd --list-all
showmount -e 192.168.1.10
sudo journalctl -u nfs-server --since "10 minutes ago"
```

Periksa hal berikut:

- Rute dan konektivitas ke server NFS.
- Tidak ada masalah DNS atau NTP yang menggantung mount.
- Direktori diekspor dengan subnet klien yang benar.
- Firewalld membuka `nfs` dan bila perlu `mountd` serta `rpc-bind`.
- SELinux tidak menolak ekspor; cek `ausearch -m avc -ts recent`.
- Klien memakai versi NFS yang didukung server.

Jika `showmount` gagal tetapi port terbuka, curigai versi NFS atau layanan `rpcbind` untuk NFSv3.

## Troubleshooting NAS: Samba

Untuk Samba, periksa layanan, konfigurasi, dan port:

```bash
testparm -s
sudo systemctl status smb
sudo ss -tlnp | grep -E '445|139'
sudo smbclient -L //server -U budi
```

Penyebab umum:

- User belum terdaftar di Samba atau belum masuk grup share.
- Izin Unix menolak akses walaupun SMB menerima login.
- SELinux memblokir akses ke direktori dengan label salah.
- Firewalld menutup `samba`.
- Mount klien gagal karena kredensial atau share tidak terlihat.

Pengujian klien dapat memakai `smbclient` atau mount CIFS:

```bash
sudo mount -t cifs //server/shared /mnt/share -o username=budi
```

Pastikan paket `cifs-utils` terpasang dan kredensial tidak ditulis langsung di command line produksi.

## Ringkasan

Samba memerlukan share di `smb.conf`, user Samba, izin direktori, firewall, dan konteks SELinux yang sesuai. Saat NAS bermasalah, periksa berurutan: jaringan, layanan, firewall, izin, dan SELinux. Pencatatan perubahan konfigurasi memudahkan menemukan penyebab.
