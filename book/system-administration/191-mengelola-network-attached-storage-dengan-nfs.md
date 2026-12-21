# Mengelola Network-Attached Storage dengan NFS

Network File System (NFS) membagikan direktori dari server kepada klien melalui jaringan. Klien memasang ekspor NFS seperti filesystem lokal, sehingga banyak host dapat membaca dan menulis data yang sama. RHEL 9 memakai NFSv4 secara default dan menyediakan paket `nfs-utils` untuk server maupun klien.

## Peran server dan klien

Server NFS menyimpan data dan mendaftarkan direktori yang diekspor di `/etc/exports`. Layanan `nfs-server` melayani permintaan klien. Di sisi klien, paket `nfs-utils` menyediakan perintah `mount.nfs` dan `showmount`.

NFSv4 hanya membutuhkan TCP port 2049. NFSv3 memakai layanan tambahan seperti `rpcbind` dan `mountd`, dan `showmount` selalu menghubungi kedua layanan RPC itu walaupun klien akan memasang ekspor dengan NFSv4. Pahami perbedaan ini sebelum membuka firewall.

## Menyiapkan server NFS

Pasang paket, aktifkan layanan, dan siapkan direktori yang akan dibagikan:

```bash
sudo dnf install -y nfs-utils
sudo systemctl enable --now nfs-server
sudo mkdir -p /srv/share
sudo chown nobody:nobody /srv/share
sudo chmod 0755 /srv/share
```

Tambahkan entri ekspor ke `/etc/exports`. Contoh ini membatasi akses ke subnet lab, mengizinkan baca tulis, dan mempertahankan `root_squash`:

```text
/srv/share  192.0.2.0/24(rw,sync,root_squash)
```

Terapkan ekspor tanpa me-restart layanan:

```bash
sudo exportfs -rv
sudo exportfs -v
```

Contoh output (nilai dapat berbeda):

```text
$ sudo exportfs -v
/srv/share      192.0.2.0/24(sync,wdelay,hide,no_subtree_check,sec=sys,rw,secure,root_squash,no_all_squash)
```

`exportfs -rv` membaca ulang `/etc/exports` dan menarik kembali ekspor yang sudah tidak ada. Opsi `sync` menahan respons sampai data ditulis ke penyimpanan. Opsi `ro` membatasi ekspor menjadi baca saja, sedangkan `all_squash` memetakan semua user klien ke user anonim.

## Mengatur firewalld untuk NFS

Di server, buka hanya layanan yang dibutuhkan di zona aktif:

```bash
sudo firewall-cmd --permanent --add-service=nfs
sudo firewall-cmd --reload
sudo firewall-cmd --list-services
```

Untuk NFSv4 murni, `nfs` sudah cukup. Jika klien memakai NFSv3 atau Anda ingin menjalankan `showmount -e` dari klien, tambahkan pula `rpc-bind` dan `mountd`:

```bash
sudo firewall-cmd --permanent --add-service=rpc-bind --add-service=mountd
sudo firewall-cmd --reload
sudo firewall-cmd --list-services
```

Contoh output (nilai dapat berbeda):

```text
$ sudo firewall-cmd --list-services
cockpit dhcpv6-client mountd nfs rpc-bind ssh
```

NFSv3 dengan penguncian file juga memakai port dinamis untuk `lockd`. Bila fitur itu dibutuhkan melewati firewall, tetapkan port di `/etc/nfs.conf` lalu buka port tersebut secara eksplisit. Jangan membuka seluruh rentang port RPC.

> [!WARNING]
> Membuka layanan NFS di zona `public` membuat ekspor dapat dijangkau semua antarmuka pada zona itu. Batasi ekspor ke subnet yang benar di `/etc/exports`, dan pertimbangkan zona `internal` atau source tertentu untuk jaringan tepercaya.

## Mount share dari klien

Di klien, pasang `nfs-utils`, lihat ekspor yang tersedia, lalu mount:

```bash
sudo dnf install -y nfs-utils
showmount -e servera.lab.example.com
sudo mkdir -p /mnt/share
sudo mount -t nfs servera.lab.example.com:/srv/share /mnt/share
findmnt /mnt/share
```

Contoh output (nilai dapat berbeda):

```text
$ showmount -e servera.lab.example.com
Export list for servera.lab.example.com:
/srv/share 192.0.2.0/24
$ findmnt /mnt/share
TARGET     SOURCE                                  FSTYPE OPTIONS
/mnt/share servera.lab.example.com:/srv/share     nfs4   rw,relatime,vers=4.2,rsize=1048576,wsize=1048576
```

Untuk mount permanen, tambahkan baris berikut ke `/etc/fstab`:

```text
servera.lab.example.com:/srv/share  /mnt/share  nfs  defaults,_netdev  0 0
```

Opsi `_netdev` menunda mount sampai jaringan siap. Uji seluruh entri fstab dengan `sudo mount -a` sebelum reboot. Jika server tidak tersedia saat boot, mount tanpa `nofail` dapat memperlambat boot; opsi `soft` berisiko memutus operasi saat jaringan lambat, jadi gunakan dengan hati-hati. Untuk mount sesuai permintaan, gunakan autofs seperti dibahas di pelajaran berikutnya.

## Identitas dan keamanan export

NFS memetakan UID dan GID klien langsung ke server. User dengan UID 1000 di klien diperlakukan sebagai UID 1000 di server, walaupun namanya berbeda. Selaraskan kepemilikan direktori dengan UID dan GID aplikasi, bukan dengan `chmod 777`.

`root_squash` memetakan root klien menjadi `nobody`, sehingga root klien tidak dapat mengubah kepemilikan file di server. Hindari `no_root_squash` dan wildcard `*` pada jaringan tidak tepercaya. Jika muncul penolakan akses, periksa `sudo ausearch -m avc -ts recent` sebelum menyimpulkan penyebabnya dan jangan menonaktifkan SELinux.

> [!TIP]
> Verifikasi ekspor dari server dengan `sudo exportfs -v`, lalu uji mount dan tulis dari klien. Jika `showmount` gagal tetapi mount NFSv4 berhasil, kemungkinan besar `rpc-bind` dan `mountd` belum dibuka, bukan ekspor yang salah.

## Checklist

- [ ] Paket `nfs-utils` terpasang dan layanan `nfs-server` aktif serta enabled.
- [ ] Ekspor di `/etc/exports` dibatasi ke subnet yang tepat dan memakai `root_squash`.
- [ ] firewalld membuka `nfs`; `rpc-bind` dan `mountd` dibuka hanya bila NFSv3 atau `showmount` dipakai.
- [ ] Mount manual berhasil dan diverifikasi dengan `findmnt`.
- [ ] Entri `/etc/fstab` memakai `_netdev` dan lolos `sudo mount -a`.

Pelajaran terkait: [Guided Exercise: NFS](/system-administration/192-guided-exercise-nfs), [Automount Network-Attached Storage](/system-administration/193-automount-network-attached-storage), dan [Mengelola Firewall Server](/system-administration/205-mengelola-firewall-server).
