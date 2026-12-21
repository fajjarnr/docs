# Lab: Filesystem dan Storage

## Skenario

Anda diminta menyiapkan satu VM lab agar siap dipakai tim: logical volume 2 GiB berformat XFS yang terpasang permanen di `/srv/data`, direktori `/srv/data` yang boleh ditulis proses web, ekspor NFS dari server lain yang terpasang di `/local-share`, partisi swap 512 MiB yang aktif saat boot, empat akun dalam grup `production`, serta direktori `/run/volatile` yang membersihkan berkasnya sendiri setelah 30 detik tidak diakses. Semua pengaturan harus bertahan setelah reboot.

Saat berlatih untuk ujian RHCSA, tutup petunjuk dan materi kursus sampai lab selesai dikerjakan. Penilaiannya dilakukan belakangan dengan mencocokkan hasil terhadap Kriteria verifikasi.

## Tujuan

- Logical volume 2 GiB berada di volume group baru dan terpasang di `/srv/data` lewat `UUID=`.
- Ekspor `servera.lab.example.com:/share` terpasang permanen di `/local-share`.
- Partisi swap 512 MiB aktif dan tercantam di `/etc/fstab`.
- Grup `production` beserta akun `production1` sampai `production4` terbentuk dengan grup itu sebagai grup tambahan.
- `/run/volatile` memiliki izin `0700` dan aturan hapus otomatis setelah 30 detik.
- `ls -Zd /srv/data` menunjukkan `httpd_sys_rw_content_t`, `getenforce` bernilai `Enforcing`, dan tidak ada AVC baru.
- Konfigurasi bertahan setelah reboot dan semua pemeriksaan di Kriteria verifikasi terpenuhi.

## Persiapan

Siapkan VM RHEL 9 dengan `sudo`, konsol VM, snapshot, satu disk kosong `/dev/vdb` minimal 3 GiB, dan satu disk lagi `/dev/vdc` untuk swap. Dasar LVM ada di [Membuat dan Memperluas Logical Volume](/system-administration/185-membuat-dan-memperluas-logical-volume), dan pengaturan konteks ada di [Mengontrol Context File SELinux](/system-administration/171-mengontrol-context-file-selinux).

Bila belum ada server NFS, siapkan pada VM kedua dan pakai alamatnya sebagai pengganti `servera.lab.example.com` di langkah berikutnya:

```bash
sudo dnf install -y nfs-utils
sudo mkdir -p /share
sudo chmod 777 /share
echo '/share 192.0.2.0/24(rw,sync)' | sudo tee -a /etc/exports
sudo systemctl enable --now nfs-server
sudo firewall-cmd --permanent --add-service=nfs
sudo firewall-cmd --reload
```

> [!CAUTION]
> `parted`, `pvcreate`, dan `mkfs.xfs` menghapus isi disk tanpa konfirmasi. Pastikan lewat `lsblk` bahwa `/dev/vdb` dan `/dev/vdc` adalah disk tambahan VM, bukan disk sistem. Langkah rollback memakai `lvremove`, `vgremove`, dan `pvremove` yang juga bersifat permanen.

## Langkah 1: Partisi dan logical volume

Buat label dan partisi LVM pada `/dev/vdb`, lalu jadikan partisi itu physical volume:

```bash
lsblk
sudo parted /dev/vdb mklabel msdos
sudo parted /dev/vdb mkpart primary 1MiB 2GiB
sudo parted /dev/vdb set 1 lvm on
sudo pvcreate /dev/vdb1
sudo vgcreate vgdata /dev/vdb1
sudo lvcreate -n lvdata -L 2G vgdata
sudo mkfs.xfs /dev/vgdata/lvdata
sudo mkdir -p /srv/data
sudo blkid /dev/vgdata/lvdata
```

Flag `lvm on` menandai partisi sebagai LVM agar pvcreate menjadikannya physical volume. volume group bernama `vgdata` di sini setara dengan `extra_storage` di contoh kelas, dan `lvdata` setara dengan `vol_home`. Titik mount `/srv/data` menggantikan `/user-homes` pada contoh kelas; keduanya sama-sama diisi dengan filesystem XFS.

Laboratorium referensi menetapkan target lain untuk langkah ini: logical volume `vol_home` berukuran 1 GiB di dalam volume group baru `extra_storage` 2 GiB, diformat XFS, lalu dipasang permanen di `/user-homes`. Skenario buku memakai `lvdata` 2 GiB di `vgdata` dengan mount `/srv/data`; kedua bentuk mengikuti prosedur partisi, PV, VG, LV, format, dan fstab yang sama.

## Langkah 2: Pasang permanen lewat UUID

Tambahkan baris berikut ke `/etc/fstab`, ganti `<uuid-lv>` dengan nilai dari `blkid`:

```bash
echo 'UUID=<uuid-lv> /srv/data xfs defaults 0 0' | sudo tee -a /etc/fstab
sudo mount -a
sudo findmnt /srv/data
df -h /srv/data
```

```text
$ sudo findmnt /srv/data
TARGET     SOURCE                      FSTYPE OPTIONS
/srv/data  /dev/mapper/vgdata-lvdata   xfs    rw,relatime
```

Memakai `UUID=` lebih aman daripada `/dev/vdb1`, karena nama perangkat bisa berubah antar-boot sedangkan UUID melekat pada filesystem.

## Langkah 3: Pasang ekspor NFS

Buat titik mount dan tambahkan entri jaringan ke `/etc/fstab`:

```bash
sudo mkdir -p /local-share
echo 'servera.lab.example.com:/share /local-share nfs rw,sync 0 0' | sudo tee -a /etc/fstab
sudo mount /local-share
sudo findmnt /local-share
```

Opsi `rw` mengizinkan tulis dan `sync` memaksa penulisan segera ke server. Bila mounting gagal, periksa konektivitas ke `servera.lab.example.com` dan daftar ekspor yang tersedia sebelum menyalahkan `/etc/fstab`.

## Langkah 4: Siapkan swap

Buat partisi 512 MiB pada `/dev/vdc`, bentuk swap space, lalu daftarkan dengan UUID:

```bash
sudo parted /dev/vdc mklabel msdos
sudo parted /dev/vdc mkpart primary linux-swap 1MiB 513MiB
sudo mkswap /dev/vdc1
sudo lsblk -o UUID /dev/vdc1
echo 'UUID=<uuid-swap> swap swap defaults 0 0' | sudo tee -a /etc/fstab
sudo swapon -a
sudo swapon --show
```

Baris dengan tipe `swap` di `/etc/fstab` membuat swap aktif otomatis saat boot. `swapon -a` mengaktifkan semua entri swap tanpa perlu reboot.

## Langkah 5: Grup dan akun production

```bash
sudo groupadd production
for i in 1 2 3 4; do sudo useradd -G production "production$i"; done
sudo getent group production
```

Opsi `-G` menjadikan `production` sebagai grup tambahan, bukan grup utama. Perintah `for` menghemat empat baris yang isinya hampir sama.

## Langkah 6: Direktori berkas sementara

Tulis aturan tmpfiles, lalu minta systemd membuat direktorinya:

```bash
echo 'd /run/volatile 0700 root root 30s' | sudo tee /etc/tmpfiles.d/volatile.conf
sudo systemd-tmpfiles --create /etc/tmpfiles.d/volatile.conf
sudo ls -ld /run/volatile
```

Izin `0700` memberi hak masuk hanya kepada root. Dengan `30s`, sistem menghapus otomatis berkas yang tidak diakses lebih dari tiga puluh detik. Setiap perubahan pada berkas konfigurasi harus diikuti `systemd-tmpfiles --create` lagi.

## Langkah 7: Atur konteks SELinux

```bash
sudo dnf install policycoreutils-python-utils
sudo semanage fcontext -a -t httpd_sys_rw_content_t "/srv/data(/.*)?"
sudo restorecon -Rv /srv/data
ls -Zd /srv/data
```

```text
$ ls -Zd /srv/data
unconfined_u:object_r:httpd_sys_rw_content_t:s0 /srv/data
```

`semanage fcontext` hanya mendaftarkan aturan. `restorecon` yang menerapkannya ke berkas yang sudah ada. Jangan memakai `chcon` karena label buatan itu bisa hilang saat relabel berikutnya.

## Langkah 8: Uji tulis dan reboot

```bash
echo 'uji tulis' | sudo tee /srv/data/coba.txt
sudo ausearch -m avc -ts recent
sudo reboot
```

Setelah login kembali:

```bash
findmnt /srv/data
findmnt /local-share
ls -Zd /srv/data
cat /srv/data/coba.txt
swapon --show
sudo vgs
sudo lvs
sudo getent group production
sudo ls -ld /run/volatile
getenforce
```

## Kriteria verifikasi

- `findmnt /srv/data` menunjukkan sumber `/dev/mapper/vgdata-lvdata` bertipe `xfs` setelah reboot.
- `findmnt /local-share` menunjukkan ekspor NFS dari `servera.lab.example.com`.
- `mount -a` selesai tanpa error dan `/etc/fstab` memakai `UUID=` untuk storage lokal maupun swap.
- `swapon --show` menampilkan partisi swap 512 MiB.
- `ls -Zd /srv/data` menunjukkan `httpd_sys_rw_content_t` dan `coba.txt` bertahan setelah reboot.
- Grup `production` memiliki empat anggota, dan `/run/volatile` berizin `0700`.
- `getenforce` bernilai `Enforcing` serta `ausearch` tidak menunjukkan penolakan baru.

## Pembersihan dan pemulihan

```bash
sudo umount /srv/data
sudo umount /local-share
sudo swapoff /dev/vdc1
sudo sed -i '\|/srv/data|d;\|/local-share|d;|swap|d' /etc/fstab
sudo semanage fcontext -d "/srv/data(/.*)?"
sudo rm -f /etc/tmpfiles.d/volatile.conf
sudo rmdir /srv/data /local-share
sudo lvremove vgdata/lvdata
sudo vgremove vgdata
sudo pvremove /dev/vdb1
sudo userdel production1 production2 production3 production4
sudo groupdel production
sudo mount -a
```

Gunakan daftar Kriteria verifikasi di atas untuk menilai hasil sendiri. Blok rollback di atas sudah memulihkan sistem; tidak ada pembersihan lain yang diperlukan.

> [!WARNING]
> Sebelum rollback, pastikan tidak ada layanan atau klien yang memakai `/srv/data` dan `/local-share`. `lvremove` dan `pvremove` menghapus data secara permanen. Setelah rollback, jalankan `sudo mount -a` untuk memastikan `/etc/fstab` tetap bersih.

Pelajaran terkait: [Membuat dan Memperluas Logical Volume](/system-administration/185-membuat-dan-memperluas-logical-volume), [Mengontrol Context File SELinux](/system-administration/171-mengontrol-context-file-selinux), dan [Review Komprehensif](/system-administration/229-review-komprehensif).
