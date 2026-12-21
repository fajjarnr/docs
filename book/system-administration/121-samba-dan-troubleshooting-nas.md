# Samba dan Troubleshooting NAS

Network-Attached Storage sering harus melayani klien Linux dan Windows sekaligus. NFS cocok untuk klien Linux, sedangkan Samba menyediakan protokol SMB untuk Windows dan klien lain. Pelajaran ini membahas dasar Samba serta daftar periksa troubleshooting untuk masalah NFS dan Samba.

## Samba untuk klien SMB

Instal paket Samba di server:

```bash
sudo dnf install samba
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

Boolean seperti `samba_export_all_rw` sebaiknya tidak diaktifkan tanpa alasan. Lebih baik gunakan label `samba_share_t` yang lebih sempit. Detail konteks dan boolean ada di [SELinux: Policy dan Troubleshooting](/system-administration/106-selinux-policy-dan-troubleshooting).

> [!CAUTION]
> Jangan mengaktifkan `samba_export_all_rw` atau mematikan SELinux untuk mengatasi akses ditolak. Keduanya membuka lebih banyak path daripada yang dibutuhkan; perbaiki label direktori dan uji ulang.

## Troubleshooting NAS: NFS

Saat klien gagal mount, periksa kedua sisi secara bergantian:

```bash
sudo exportfs -v
sudo systemctl status nfs-server
sudo firewall-cmd --list-all
showmount -e 192.0.2.10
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

Contoh output (nilai dapat berbeda):

```text
$ sudo systemctl status smb
● smb.service - Samba SMB Daemon
   Loaded: loaded (/usr/lib/systemd/system/smb.service; enabled; preset: disabled)
   Active: active (running) since Mon 2026-12-21 09:15:02 WIB
$ ss -tlnp | grep -E '445|139'
LISTEN 0 50 0.0.0.0:445 0.0.0.0:* users:(("smbd",pid=1842,fd=38))
```

```text
$ smbclient -L //server -U budi
Enter SAMBA\budi's password:
	Sharename       Type      Comment
	---------       ----      -------
	shared          Disk
	IPC$            IPC       IPC Service (Samba 4.19.4)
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

> [!WARNING]
> Opsi `-o username=budi,password=...` meninggalkan password di riwayat shell dan daftar proses. Gunakan file kredensial dengan izin `600` (`-o credentials=/root/.smbcred`) dan batasi aksesnya ke root.

## Ringkasan

Samba memerlukan share di `smb.conf`, user Samba, izin direktori, firewall, dan konteks SELinux yang sesuai. Saat NAS bermasalah, periksa berurutan: jaringan, layanan, firewall, izin, dan SELinux. Pencatatan perubahan konfigurasi memudahkan menemukan penyebab.

Pelajaran terkait: [NFS Server dan Client](/system-administration/120-nfs-server-dan-client), [Mengamankan dan Menyetel NFS serta Samba](/system-administration/122-keamanan-dan-performa-nas), dan [SELinux: Mode dan Context](/system-administration/105-selinux-mode-dan-context).
