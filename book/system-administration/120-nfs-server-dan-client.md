# NFS Server dan Client

Network File System memungkinkan direktori dibagikan lewat jaringan sehingga banyak server memakai data yang sama. Di RHEL 9, NFS merupakan bagian standar untuk berbagi file antar sistem Linux. Pelajaran ini membahas konfigurasi server, firewalld, mount di klien, dan pengaturan izin yang aman.

## Menyiapkan server NFS

Pasang paket dan aktifkan layanan:

```bash
sudo dnf install nfs-utils
sudo systemctl enable --now nfs-server
```

Direktori yang dibagikan tetap memakai filesystem lokal. Siapkan direktori dan izinnya:

```bash
sudo mkdir -p /srv/share
sudo chown nobody:nobody /srv/share
```

Daftarkan di `/etc/exports`:

```text
/srv/share  192.0.2.0/24(rw,sync,root_squash)
```

Entri itu membagikan `/srv/share` ke jaringan `192.0.2.0/24` dengan akses baca tulis, penulisan sinkron, dan `root_squash`. Hindari `*` tanpa batas jaringan pada server yang terhubung ke jaringan tidak tepercaya. Terapkan ekspor:

```bash
sudo exportfs -rv
sudo exportfs -v
```

`exportfs -rv` membaca ulang `/etc/exports`. Setelah mengubah direktori atau opsi, jalankan perintah ini tanpa perlu restart layanan.

Contoh output (nilai dapat berbeda):

```text
$ sudo exportfs -v
/srv/share      192.0.2.0/24(rw,sync,wdelay,hide,no_subtree_check,sec=sys,root_squash,no_all_squash)
```

> [!CAUTION]
> Jangan memakai `*` tanpa batas jaringan atau `no_root_squash` pada jaringan yang tidak tepercaya. Ekspor terbuka membagikan data ke semua host, sedangkan `no_root_squash` memberi root klien kendali penuh atas kepemilikan file di server.

## Firewalld untuk NFS

NFSv4 cukup memakai port 2049. Untuk NFSv3 ada layanan tambahan seperti `mountd` dan `rpc-bind`. Buka layanan yang sesuai di zona aktif:

```bash
sudo firewall-cmd --permanent --add-service=nfs
sudo firewall-cmd --reload
sudo firewall-cmd --list-services
```

Jika klien masih memakai NFSv3, tambahkan layanan `mountd` dan `rpc-bind` atau gunakan service `nfs3`. Verifikasi koneksi dari klien, bukan hanya dari server.

Contoh output (nilai dapat berbeda):

```text
$ sudo firewall-cmd --list-services
cockpit dhcpv6-client nfs ssh
$ sudo firewall-cmd --get-active-zones
public
  interfaces: eth0
```

> [!WARNING]
> Perubahan firewall bisa memutus akses klien atau sesi SSH Anda. Pastikan Anda punya akses konsol sebelum menghapus service, dan uji mount dari klien setelah setiap perubahan.

## Klien NFS

Di klien, lihat ekspor yang tersedia:

```bash
showmount -e 192.0.2.10
```

Contoh output (nilai dapat berbeda):

```text
Export list for 192.0.2.10:
/srv/share 192.0.2.0/24
```

Lalu mount:

```bash
sudo mkdir -p /mnt/share
sudo mount -t nfs 192.0.2.10:/srv/share /mnt/share
findmnt /mnt/share
```

Untuk mount permanen, tambahkan ke `/etc/fstab`:

```text
192.0.2.10:/srv/share  /mnt/share  nfs  defaults,_netdev  0 0
```

Opsi `_netdev` menunda mount sampai jaringan siap. Uji dengan `sudo mount -a` sebelum reboot. Jika server NFS tidak tersedia saat boot, sistem bisa menunggu lama; opsi `soft` atau `x-systemd.automount` dapat dipertimbangkan, tetapi `soft` berisiko memutus operasi saat jaringan lambat.

## Izin, root_squash, dan autofs

NFS memetakan UID dan GID klien langsung ke server. User dengan UID 1000 di klien diperlakukan sebagai UID 1000 di server, walaupun namanya berbeda. Karena itu selaraskan kepemilikan direktori di server dengan UID dan GID aplikasi di klien.

`root_squash` memetakan root klien menjadi `nobody`, sehingga klien tidak bisa mengubah kepemilikan file sebagai root di server. Jangan mengganti menjadi `no_root_squash` tanpa alasan kuat. Opsi lain yang perlu dipahami: `rw`/`ro`, `sync`, `all_squash`, serta `anonuid` dan `anongid`. Jangan mengandalkan `chmod 777` untuk menutupi ketidakcocokan UID.

`autofs` memasang share saat direktori diakses dan melepasnya saat tidak dipakai:

```bash
sudo dnf install autofs
sudo systemctl enable --now autofs
```

Konfigurasi dasar memakai `/etc/auto.master` dan file pendukung seperti `/etc/auto.nfs`. Setelah `systemctl reload autofs`, akses ke path akan memicu mount. Untuk perubahan direktori baru di server, jalankan `restorecon` agar konteks [SELinux](/system-administration/105-selinux-mode-dan-context) sesuai.

## Ringkasan

- Server butuh `nfs-utils`, entri `/etc/exports`, dan port yang terbuka di firewalld.
- Klien memeriksa ekspor dengan `showmount`, lalu mount manual atau lewat `/etc/fstab`.
- Jaga `root_squash` dan selaraskan UID/GID.
- Uji `mount -a` dan verifikasi koneksi dari klien.

Pelajaran terkait: [Samba dan Troubleshooting NAS](/system-administration/121-samba-dan-troubleshooting-nas), [Mengamankan dan Menyetel NFS serta Samba](/system-administration/122-keamanan-dan-performa-nas), dan [Firewalld: Zone dan Service](/system-administration/130-firewalld-zone-dan-service).
