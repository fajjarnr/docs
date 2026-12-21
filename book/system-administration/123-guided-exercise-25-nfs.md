# Guided Exercise 25: NFS Server dan Client

Latihan ini menguji satu direktori NFS dari server sampai klien, termasuk izin tulis, `root_squash`, SELinux, dan pelepasan mount yang bersih. Gunakan VM lab dengan snapshot.

## Tujuan

- Membuat dan mengekspor direktori dengan opsi aman.
- Membuka layanan NFS di firewalld dan memeriksa konteks SELinux.
- Mount dari klien atau localhost, menguji tulis, lalu unmount dengan bersih.

## Persiapan

Siapkan satu VM RHEL 9 dengan akses `sudo`. Jika punya VM klien kedua, gunakan itu; jika tidak, klien boleh localhost. Pastikan paket dasar tersedia:

```bash
sudo dnf install nfs-utils
sudo systemctl enable --now nfs-server
```

Jika `semanage` belum ada, pasang `policycoreutils-python-utils`. Buka layanan NFS di firewalld dan verifikasi:

```bash
sudo firewall-cmd --permanent --add-service=nfs
sudo firewall-cmd --reload
sudo firewall-cmd --list-services
```

## Langkah

1. Siapkan direktori uji dan kepemilikannya. Root klien akan dipetakan ke `nobody` oleh `root_squash`.

```bash
sudo mkdir -p /srv/latihan-nfs
sudo chown nobody:nobody /srv/latihan-nfs
sudo chmod 755 /srv/latihan-nfs
```

2. Atur label SELinux direktori, lalu terapkan (lihat [SELinux: Mode dan Context](/system-administration/105-selinux-mode-dan-context)):

```bash
sudo semanage fcontext -a -t public_content_t "/srv/latihan-nfs(/.*)?"
sudo restorecon -Rv /srv/latihan-nfs
ls -Z /srv/latihan-nfs
```

3. Tambahkan export ke `/etc/exports`. Untuk localhost:

```text
/srv/latihan-nfs  127.0.0.1(rw,sync,root_squash)
```

Jika memakai VM klien, ganti `127.0.0.1` dengan subnet lab Anda.

> [!WARNING]
> Batasi export ke `127.0.0.1` atau subnet lab dan pertahankan `root_squash`. Jangan memakai `*` atau `no_root_squash`; setelah mengubah `/etc/exports`, terapkan ulang dan uji dari klien sebelum lanjut.

Terapkan dan periksa:

```bash
sudo exportfs -rv
sudo exportfs -v
showmount -e 127.0.0.1
```

Contoh output (nilai dapat berbeda):

```text
$ sudo exportfs -v
/srv/latihan-nfs 127.0.0.1(rw,sync,wdelay,hide,no_subtree_check,sec=sys,root_squash,no_all_squash)
$ showmount -e 127.0.0.1
Export list for 127.0.0.1:
/srv/latihan-nfs 127.0.0.1
```

4. Di klien atau localhost, mount dan uji tulis:

```bash
sudo mkdir -p /mnt/latihan-nfs
sudo mount -t nfs 127.0.0.1:/srv/latihan-nfs /mnt/latihan-nfs
findmnt /mnt/latihan-nfs
echo "uji nfs" | sudo tee /mnt/latihan-nfs/dari-klien.txt
ls -ln /srv/latihan-nfs
```

Contoh output (nilai dapat berbeda):

```text
$ findmnt /mnt/latihan-nfs
TARGET            SOURCE                          FSTYPE OPTIONS
/mnt/latihan-nfs  127.0.0.1:/srv/latihan-nfs      nfs4   rw,relatime,vers=4.2,rsize=1048576
$ ls -ln /srv/latihan-nfs
-rw-r--r--. 1 65534 65534 8 Dec 21 10:12 dari-klien.txt
```

5. Pastikan `root_squash` bekerja. Coba ubah kepemilikan dari klien; ini harus gagal:

```bash
sudo chown root:root /mnt/latihan-nfs/dari-klien.txt
```

> [!TIP]
> Kegagalan `chown` di langkah ini adalah hasil yang diharapkan: root klien dipetakan ke `nobody` (UID 65534). Jangan melonggarkan izin menjadi `777` atau mengganti ke `no_root_squash` hanya agar uji ini lolos.

6. Lepas mount dengan bersih:

```bash
sudo umount /mnt/latihan-nfs
findmnt /mnt/latihan-nfs
```

Jika `umount` gagal karena sibuk, cari pemakai dengan `sudo fuser -vm /mnt/latihan-nfs` atau `sudo lsof +D /mnt/latihan-nfs`, lalu tutup prosesnya. Hindari `umount -l` kecuali terpaksa.

> [!WARNING]
> `umount -l` hanya melepas tampilan mount sementara proses yang masih terbuka tetap memegang file. Tutup proses pemakai lebih dulu; gunakan lazy unmount hanya sebagai upaya terakhir.

## Verifikasi

- `mount` dan `findmnt` menampilkan mount NFS.
- File berhasil dibuat dan muncul di server dengan pemilik `nobody` atau UID 65534.
- `chown` dari klien gagal dengan pesan izin ditolak.
- Setelah `umount`, `findmnt /mnt/latihan-nfs` kosong.
- `sudo ausearch -m avc -ts recent` tidak menunjukkan penolakan SELinux untuk NFS.

## Hint

Jika mount menggantung, periksa `showmount -e`, `systemctl status nfs-server`, dan firewall. Jika tulis ditolak dengan AVC, jangan matikan SELinux; periksa label direktori atau kebutuhan boolean yang lebih sempit. Hapus baris export dan jalankan `sudo exportfs -ra` bila latihan selesai.

Pelajaran terkait: [NFS Server dan Client](/system-administration/120-nfs-server-dan-client), [Lab 25: Berbagi Direktori dengan NFS dan Samba](/system-administration/124-lab-25-berbagi-nas), dan [SELinux: Mode dan Context](/system-administration/105-selinux-mode-dan-context).
