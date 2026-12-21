# Mengelola Network-Attached Storage dengan NFS

Network File System (NFS) adalah protokol standar internet yang dipakai Linux, UNIX, dan sistem serupa sebagai filesystem jaringan asli. NFS adalah standar terbuka yang mendukung izin dan atribut filesystem Linux apa adanya. Server NFS mengekspor direktori, klien memasangnya ke mount point lokal, dan banyak host bisa memakai data yang sama seolah-olah data itu disimpan di disk sendiri. RHEL 9 memakai NFS versi 4.2 secara default dan menyediakan paket `nfs-utils` untuk server maupun klien.

## Versi, transport, dan cara mounting

RHEL mendukung penuh NFSv3 dan NFSv4. NFSv3 bisa memakai TCP maupun UDP, sedangkan NFSv4 hanya TCP. Perbedaan ini penting karena cara bertanya kepada server tentang ekspornya juga berubah.

Ada tiga cara klien memasang ekspor NFS:

- manual dengan perintah `mount`;
- permanen saat boot lewat entri `/etc/fstab`;
- sesuai permintaan memakai automounter, baik layanan `autofs` maupun fasilitas `systemd.automount`.

Paket `nfs-utils` harus terpasang untuk ketiga cara itu. RHEL juga bisa memasang direktori bersama dari sistem Microsoft Windows lewat SMB atau CIFS dengan cara yang serupa; opsi mount-nya bergantung pada konfigurasi Windows Server atau Samba Server.

```bash
sudo dnf install -y nfs-utils
```

## Menemukan ekspor di server

Untuk NFSv3, server harus menjalankan `rpcbind`. Klien menghubungi layanan itu di port 111, meminta layanan NFS, lalu server menjawab dengan port yang sedang dipakai. Perintah `showmount` dipakai untuk melihat ekspor pada server model ini.

```bash
showmount --exports server.lab.example.com
```

Contoh keluaran (nilai dapat berbeda):

```text
Export list for server.lab.example.com:
/shares/test1
/shares/test2
```

NFSv4 tidak memakai RPC lama untuk transaksinya. Pada server yang hanya mendukung NFSv4, `showmount` akan menunggu sampai timeout karena `rpcbind` tidak berjalan. Cara bertanya yang benar adalah memasang akar dari pohon ekspor:

```bash
sudo mkdir /mountpoint
sudo mount server.lab.example.com:/ /mountpoint
ls /mountpoint
```

Tindakan ini membuat semua jalur ekspor bisa dijelajahi sebagai turunan direktori akar, tetapi belum memasang salah pun ekspor. Untuk benar-benar memasangnya, masuk ke direktori ekspor yang diinginkan atau gunakan `mount` dengan jalur lengkapnya. Ekspor dengan keamanan Kerberos tidak bisa dipasang atau diakses hanya dengan menjelajah pohon ini; perlu konfigurasi server tambahan dan kredensial Kerberos, yang dibahas dalam kursus RH362.

## Menyiapkan server NFS

Di server, data disimpan dan direktori yang dibagikan didaftarkan di `/etc/exports`. Layanan `nfs-server` melayani permintaan klien.

```bash
sudo dnf install -y nfs-utils
sudo systemctl enable --now nfs-server
sudo mkdir -p /srv/share
sudo chown nobody:nobody /srv/share
sudo chmod 0755 /srv/share
```

Tambahkan entri ekspor. Contoh ini membatasi akses ke subnet lab, mengizinkan baca tulis, dan mempertahankan `root_squash`:

```text
/srv/share  192.0.2.0/24(rw,sync,root_squash)
```

Terapkan ekspor tanpa me-restart layanan:

```bash
sudo exportfs -rv
sudo exportfs -v
```

Contoh keluaran (nilai dapat berbeda):

```text
$ sudo exportfs -v
/srv/share      192.0.2.0/24(sync,wdelay,hide,no_subtree_check,sec=sys,rw,secure,root_squash,no_all_squash)
```

`exportfs -rv` membaca ulang `/etc/exports` dan menarik kembali ekspor yang sudah tidak ada. Opsi `sync` menahan respons sampai data ditulis ke penyimpanan; untuk mount produksi, sinkronisasi sangat dianjurkan agar transaksi yang gagal benar-benar dilaporkan gagal. Opsi `ro` membatasi ekspor menjadi baca saja, sedangkan `all_squash` memetakan semua user klien ke user anonim.

## Mengatur firewalld untuk NFS

Di server, buka hanya layanan yang dibutuhkan di zona aktif:

```bash
sudo firewall-cmd --permanent --add-service=nfs
sudo firewall-cmd --reload
sudo firewall-cmd --list-services
```

Untuk NFSv4 murni, `nfs` sudah cukup. Jika klien memakai NFSv3 atau ingin menjalankan `showmount -e`, tambahkan pula `rpc-bind` dan `mountd`:

```bash
sudo firewall-cmd --permanent --add-service=rpc-bind --add-service=mountd
sudo firewall-cmd --reload
sudo firewall-cmd --list-services
```

Contoh keluaran (nilai dapat berbeda):

```text
$ sudo firewall-cmd --list-services
cockpit dhcpv6-client mountd nfs rpc-bind ssh
```

NFSv3 dengan penguncian berkas juga memakai port dinamis untuk `lockd`. Bila fitur itu harus melewati firewall, tetapkan port di `/etc/nfs.conf` lalu buka port tersebut secara eksplisit. Jangan membuka seluruh rentang port RPC.

> [!WARNING]
> Membuka layanan NFS di zona `public` membuat ekspor dapat dijangkau semua antarmuka pada zona itu. Batasi ekspor ke subnet yang benar di `/etc/exports`, dan pertimbangkan zona `internal` atau source tertentu untuk jaringan tepercaya.

## Memasang ekspor dari klien

Buat mount point lokal, lalu pasang ekspor. Direktori `/mnt` memang tersedia untuk mount sementara, tetapi bukan tempat yang disarankan untuk mount jangka panjang.

```bash
sudo dnf install -y nfs-utils
showmount -e server.lab.example.com
sudo mkdir -p /srv/nfs-data
sudo mount -t nfs server.lab.example.com:/srv/share /srv/nfs-data
findmnt /srv/nfs-data
```

Contoh keluaran (nilai dapat berbeda):

```text
$ showmount -e server.lab.example.com
Export list for server.lab.example.com:
/srv/share 192.0.2.0/24
$ findmnt /srv/nfs-data
TARGET        SOURCE                       FSTYPE OPTIONS
/srv/nfs-data server.lab.example.com:/srv/share nfs4 rw,relatime,vers=4.2,rsize=1048576,wsize=1048576
```

Opsi `-t nfs` menentukan jenis filesystem, tetapi perintah `mount` sudah menebak NFS dari sintaks `server:/export`. Opsi `-o` menerima daftar yang dipisahkan koma, misalnya `rw,sync`. Hanya pengguna istimewa yang boleh memasang maupun melepas share NFS.

Mount manual tidak bertahan setelah reboot, sehingga cocok untuk akses sementara atau untuk mencoba ekspor sebelum mendaftarkannya secara permanen. Untuk mount permanen, tambahkan baris ke `/etc/fstab`:

```text
server.lab.example.com:/srv/share  /srv/nfs-data  nfs  defaults,_netdev  0 0
```

Opsi `_netdev` menunda mount sampai jaringan siap. Setelah itu mount cukup memakai mount point saja, karena `mount` mengambil server dan opsi dari fstab:

```bash
sudo mount /srv/nfs-data
sudo mount -a
```

Uji seluruh entri fstab dengan `mount -a` sebelum reboot. Bila server tidak tersedia saat boot, mount tanpa `nofail` bisa memperlambat proses boot. Opsi `soft` berisiko memutus operasi saat jaringan lambat, jadi pakai dengan hati-hati. Untuk mount sesuai permintaan, gunakan autofs seperti dibahas di pelajaran berikutnya.

## Melepas mount yang sedang dipakai

Perintah `umount` melepas ekspor tetapi tidak menghapus entri di fstab, sehingga entri itu dipasang lagi saat boot berikutnya.

```bash
sudo umount /srv/nfs-data
```

Bila mount menolak dengan pesan perangkat sibuk, penyebabnya biasanya aplikasi yang masih membuka berkas di dalamnya, atau shell pengguna yang direktori kerjanya berada di dalam mount. Tutup jendela shell tersebut atau pindah dengan `cd`, lalu coba lagi. Bila masih gagal, gunakan `lsof` untuk mencari proses pemegang berkas:

```bash
sudo lsof /srv/nfs-data
```

Contoh keluaran (nilai dapat berbeda):

```text
COMMAND  PID   USER  FD   TYPE  DEVICE  SIZE/OFF  NODE  NAME
program  5534  user  txt  REG   252.4   910704    128   /home/user/program
```

Hentikan proses dengan baik lalu ulangi `umount`. Menghentikan paksa atau `umount -f` hanya boleh dalam keadaan kritis karena data yang belum tertulis bisa hilang.

## Identitas dan keamanan ekspor

NFS memetakan UID dan GID klien langsung ke server. Pengguna dengan UID 1000 di klien diperlakukan sebagai UID 1000 di server, walaupun nama akunnya berbeda. Selaraskan kepemilikan direktori dengan UID dan GID aplikasi, bukan dengan memberi izin `chmod 777`.

`root_squash` memetakan root klien menjadi `nobody`, sehingga root klien tidak bisa mengubah kepemilikan berkas di server. Hindari `no_root_squash` dan wildcard `*` pada jaringan yang tidak tepercaya. Bila muncul penolakan akses, periksa `sudo ausearch -m avc -ts recent` sebelum menyimpulkan penyebabnya, dan jangan menonaktifkan SELinux.

> [!TIP]
> Verifikasi ekspor dari server dengan `sudo exportfs -v`, lalu uji mount dan tulis dari klien. Bila `showmount` gagal tetapi mount NFSv4 berhasil, kemungkinan besar `rpc-bind` dan `mountd` belum dibuka, bukan ekspor yang salah.

## Checklist

- [ ] Paket `nfs-utils` terpasang dan layanan `nfs-server` aktif serta enabled.
- [ ] Ekspor di `/etc/exports` dibatasi ke subnet yang tepat dan memakai `root_squash`.
- [ ] firewalld membuka `nfs`; `rpc-bind` dan `mountd` dibuka hanya bila NFSv3 atau `showmount` dipakai.
- [ ] Mount manual berhasil dan diverifikasi dengan `findmnt`; mount point tidak memakai `/mnt` untuk jangka panjang.
- [ ] Entri `/etc/fstab` memakai `_netdev` dan lolos `sudo mount -a`.
- [ ] Mount yang sibuk ditangani dengan `lsof` atau penutupan proses, bukan `umount -f` sembarangan.

## Referensi

Man page `mount`(8), `umount`(8), `showmount`(8), `fstab`(5), `mount.nfs`(8), `nfsconf`(8), dan `rpcbind`(8).

Pelajaran terkait: [Guided Exercise: NFS](/system-administration/192-guided-exercise-nfs), [Automount Network-Attached Storage](/system-administration/193-automount-network-attached-storage), dan [Mengelola Firewall Server](/system-administration/205-mengelola-firewall-server).
