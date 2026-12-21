# Lab 25: Berbagi Direktori dengan NFS dan Samba

Sebuah tim keuangan membutuhkan direktori bersama: klien Linux mengaksesnya lewat NFS, sedangkan klien Windows lewat Samba. Kerjakan di dua VM lab, atau di satu VM dengan klien localhost. Buat snapshot sebelum mengubah layanan.

## Skenario dan tujuan

Siapkan berbagi di `/srv/departemen/keuangan` dengan grup `keuangan`. Anggota grup boleh membaca dan menulis; user di luar grup ditolak. Anda diminta membuat export NFS yang dibatasi subnet lab, share Samba tanpa akses tamu, menguji akses dari klien, serta mencatat keputusan keamanannya.

## Prasyarat

- Dua VM RHEL 9 (server dan klien) atau satu VM dengan localhost; snapshot tersedia.
- Akses `sudo`, paket `nfs-utils`, `samba`, `samba-client`, dan opsional `autofs`.
- IP server dan subnet klien diketahui. Jika memakai dua VM, selaraskan UID/GID user lab di klien dan server karena NFS memetakan angka, bukan nama.

## Tugas

1. Di server, buat grup dan user uji, lalu siapkan direktori:

```bash
sudo groupadd keuangan
sudo useradd -m -G keuangan budi
sudo mkdir -p /srv/departemen/keuangan
sudo chgrp keuangan /srv/departemen/keuangan
sudo chmod 2770 /srv/departemen/keuangan
```

Buat juga user uji yang tidak masuk grup `keuangan` untuk membuktikan pembatasan.

2. Ekspor direktori hanya ke subnet lab dengan `rw,sync,root_squash`. Terapkan dengan `exportfs -rv`, lalu buka layanan `nfs` di firewalld. Periksa label SELinux direktori dan log AVC setelah pengujian. Jika label yang sama bentrok dengan Samba, pisahkan jalur share per layanan atau gunakan label dan boolean paling sempit, lalu catat alasannya.

> [!CAUTION]
> Jangan mengekspor direktori dengan `*` atau `no_root_squash`. Batasi ekspor ke subnet lab, dan pastikan direktori yang dibagikan adalah `/srv/departemen/keuangan` di VM lab, bukan direktori sistem.

3. Konfigurasikan Samba dengan share `[keuangan]` yang menunjuk direktori tersebut, `valid users = @keuangan`, dan tanpa tamu. Tambahkan user Samba dengan `smbpasswd -a budi`, aktifkan `smb`, dan buka layanan `samba` di firewalld. Pastikan label SELinux direktori mengizinkan SMB bila layanan menolak akses.

4. Opsional, siapkan autofs di klien agar share NFS terpasang saat diakses. Contoh isi `/etc/auto.master.d/keuangan.autofs` dan `/etc/auto.keuangan`:

```text
/mnt/keuangan  /etc/auto.keuangan
```

```text
keuangan  -rw,sync  192.0.2.10:/srv/departemen/keuangan
```

Muat ulang `autofs`, lalu akses `/mnt/keuangan/keuangan`.

5. Uji dari klien: mount NFS atau akses lewat autofs, buat file sebagai `budi`, dan pastikan user di luar grup tidak bisa menulis. Uji Samba dengan `smbclient //server/keuangan -U budi` untuk mengunggah dan mengambil file.

## Verifikasi

- `showmount -e server` hanya menampilkan subnet lab, bukan `*`.
- `findmnt` menunjukkan mount NFS dan `exportfs -v` menampilkan `root_squash`.
- `budi` dapat menulis, user di luar `keuangan` ditolak; `chown` dari root klien gagal.
- `smbclient` berhasil untuk `budi`, dan tamu ditolak.
- `firewall-cmd --list-all` hanya membuka layanan yang dipakai.
- Tidak ada AVC baru di `ausearch -m avc -ts recent`.
- Catat keputusan keamanan, label, boolean, dan alasan membuka layanan di catatan lab `/root/lab25-catatan.txt`.

Contoh output (nilai dapat berbeda):

```text
$ sudo exportfs -v
/srv/departemen/keuangan 192.0.2.0/24(rw,sync,wdelay,hide,no_subtree_check,sec=sys,root_squash,no_all_squash)
$ showmount -e 192.0.2.10
Export list for 192.0.2.10:
/srv/departemen/keuangan 192.0.2.0/24
$ sudo firewall-cmd --list-all
public (active)
  services: cockpit dhcpv6-client nfs samba ssh
```

## Pembersihan dan tantangan

Lepas mount klien, hapus entri export dan autofs, lalu jalankan `sudo exportfs -ra`. Hentikan layanan jika tidak dipakai, atau kembalikan snapshot. Tantangan: buat share NFS read-only untuk user di luar grup dan buktikan penulisan tetap ditolak.

> [!WARNING]
> Saat membersihkan, pastikan mount klien sudah dilepas sebelum menghapus direktori share. Menghapus direktori yang masih di-mount dapat menyebabkan error atau menghapus data server lewat mount tersebut.

Pelajaran terkait: [NFS Server dan Client](/system-administration/120-nfs-server-dan-client), [Samba dan Troubleshooting NAS](/system-administration/121-samba-dan-troubleshooting-nas), dan [Mengamankan dan Menyetel NFS serta Samba](/system-administration/122-keamanan-dan-performa-nas).
