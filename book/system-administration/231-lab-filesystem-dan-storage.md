# Lab: Filesystem dan Storage

## Skenario

Anda diminta menyiapkan direktori `/srv/data` sebesar 2 GiB sebagai logical volume LVM, memformatnya dengan XFS, memasangnya permanen lewat UUID, dan mengatur konteks SELinux agar proses web dapat menulis ke sana. Semua konfigurasi harus bertahan setelah reboot.

## Tujuan

- Logical volume 2 GiB berada di volume group baru dan terpasang di `/srv/data`.
- `/etc/fstab` memakai `UUID=` dan `mount -a` tanpa error.
- `ls -Zd /srv/data` menunjukkan tipe konteks `httpd_sys_rw_content_t`.
- `getenforce` bernilai `Enforcing` dan tidak ada AVC baru.
- Konfigurasi bertahan setelah reboot.

## Persiapan

Siapkan VM RHEL 9 dengan `sudo`, konsol VM, snapshot, dan satu disk kosong `/dev/vdb` minimal 3 GiB. Dasar LVM ada di [Membuat dan Memperluas Logical Volume](/system-administration/185-membuat-dan-memperluas-logical-volume), dan pengaturan konteks ada di [Mengontrol Context File SELinux](/system-administration/171-mengontrol-context-file-selinux).

> [!CAUTION]
> `pvcreate` dan `mkfs.xfs` menghapus isi `/dev/vdb` tanpa konfirmasi. Pastikan lewat `lsblk` bahwa perangkat itu adalah disk tambahan VM, bukan disk sistem. Langkah rollback juga memakai `lvremove`, `vgremove`, dan `pvremove` yang bersifat permanen.

## Langkah 1: Periksa disk dan buat LVM

```bash
lsblk
sudo pvcreate /dev/vdb
sudo vgcreate vgdata /dev/vdb
sudo lvcreate -n lvdata -L 2G vgdata
sudo mkfs.xfs /dev/vgdata/lvdata
sudo mkdir -p /srv/data
sudo blkid /dev/vgdata/lvdata
```

## Langkah 2: Pasang permanen lewat UUID

Tambahkan baris berikut ke `/etc/fstab`, ganti `<uuid-lv>` dengan nilai dari `blkid`:

```bash
echo 'UUID=<uuid-lv> /srv/data xfs defaults 0 0' | sudo tee -a /etc/fstab
sudo mount -a
sudo findmnt /srv/data
df -h /srv/data
```

Contoh output (nilai dapat berbeda):

```text
$ sudo findmnt /srv/data
TARGET     SOURCE                      FSTYPE OPTIONS
/srv/data  /dev/mapper/vgdata-lvdata   xfs    rw,relatime
```

## Langkah 3: Atur konteks SELinux

```bash
sudo dnf install policycoreutils-python-utils
sudo semanage fcontext -a -t httpd_sys_rw_content_t "/srv/data(/.*)?"
sudo restorecon -Rv /srv/data
ls -Zd /srv/data
```

Contoh output (nilai dapat berbeda):

```text
$ ls -Zd /srv/data
unconfined_u:object_r:httpd_sys_rw_content_t:s0 /srv/data
```

`semanage fcontext` hanya mendaftarkan aturan; `restorecon` yang menerapkannya pada file yang sudah ada. Jangan memakai `chcon` karena label bisa hilang saat relabel berikutnya.

## Langkah 4: Uji tulis dan reboot

```bash
echo 'uji tulis' | sudo tee /srv/data/coba.txt
sudo ausearch -m avc -ts recent
sudo reboot
```

Setelah login kembali:

```bash
findmnt /srv/data
ls -Zd /srv/data
cat /srv/data/coba.txt
sudo vgs
sudo lvs
getenforce
```

## Kriteria verifikasi

- `findmnt /srv/data` menunjukkan sumber `/dev/mapper/vgdata-lvdata` bertipe `xfs` setelah reboot.
- `mount -a` selesai tanpa error dan `/etc/fstab` memakai `UUID=`.
- `ls -Zd /srv/data` menunjukkan `httpd_sys_rw_content_t`.
- File `coba.txt` bertahan setelah reboot.
- `getenforce` bernilai `Enforcing` dan `ausearch` tidak menunjukkan penolakan baru.

## Pembersihan dan pemulihan

```bash
sudo umount /srv/data
sudo sed -i '\|/srv/data|d' /etc/fstab
sudo semanage fcontext -d "/srv/data(/.*)?"
sudo lvremove vgdata/lvdata
sudo vgremove vgdata
sudo pvremove /dev/vdb
sudo rmdir /srv/data
```

> [!WARNING]
> Sebelum rollback, pastikan tidak ada layanan atau klien yang memakai `/srv/data`. `lvremove` dan `pvremove` menghapus data secara permanen. Setelah rollback, jalankan `sudo mount -a` untuk memastikan `/etc/fstab` tetap bersih.

Pelajaran terkait: [Membuat dan Memperluas Logical Volume](/system-administration/185-membuat-dan-memperluas-logical-volume), [Mengontrol Context File SELinux](/system-administration/171-mengontrol-context-file-selinux), dan [Review Komprehensif](/system-administration/229-review-komprehensif).
