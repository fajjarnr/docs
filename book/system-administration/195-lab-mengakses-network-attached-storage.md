# Lab: Mengakses Network-Attached Storage

Tim operasi membutuhkan direktori bersama di `servera.lab.example.com`. Anggota tim mengakses `/srv/team` dari `workstation.lab.example.com` tanpa memasang mount permanen di fstab; share harus terpasang otomatis saat diakses. Anda diminta menyiapkan ekspor, membuka firewall, mengonfigurasi autofs, lalu membuktikan izin dan `root_squash` bekerja.

## Tujuan

- Mengekspor direktori dengan opsi aman yang dibatasi subnet lab.
- Membuka layanan NFS yang diperlukan dan menjelaskan kapan `rpc-bind` serta `mountd` dibutuhkan.
- Memasang share secara manual untuk verifikasi, lalu mengonfigurasi autofs.
- Membuktikan tulis, kepemilikan, dan pelepasan mount otomatis.

## Persiapan

Siapkan dua VM RHEL 9 pada subnet `192.0.2.0/24` dengan snapshot sebelum perubahan. Jika hanya satu VM, gunakan `127.0.0.1` sebagai klien dan sesuaikan alamat di ekspor. Pastikan akses `sudo` dan akses konsol tersedia. Instal paket yang dibutuhkan:

```bash
sudo dnf install -y nfs-utils
```

Di klien, pasang juga `autofs`:

```bash
sudo dnf install -y nfs-utils autofs
```

## Langkah 1: Siapkan ekspor di server

Buat direktori, atur kepemilikan, dan tambahkan ekspor ke `/etc/exports`:

```bash
sudo mkdir -p /srv/team
sudo chown nobody:nobody /srv/team
sudo chmod 0755 /srv/team
echo '/srv/team 192.0.2.0/24(rw,sync,root_squash)' | sudo tee -a /etc/exports
sudo exportfs -rv
sudo exportfs -v
```

Buka layanan `nfs`, ditambah `rpc-bind` dan `mountd` agar `showmount` dari klien berfungsi:

```bash
sudo firewall-cmd --permanent --add-service=nfs --add-service=rpc-bind --add-service=mountd
sudo firewall-cmd --reload
sudo firewall-cmd --list-services
```

> [!WARNING]
> Pastikan alamat di `/etc/exports` hanya subnet lab. Jangan memakai `*` atau `no_root_squash`; keduanya membuka data ke jaringan luas dan memberi root klien kendali penuh atas file di server.

## Langkah 2: Uji mount manual dari klien

Di `workstation`, periksa ekspor lalu pasang secara manual:

```bash
showmount -e servera.lab.example.com
sudo mkdir -p /mnt/share
sudo mount -t nfs servera.lab.example.com:/srv/team /mnt/share
findmnt /mnt/share
echo "uji manual" | sudo tee /mnt/share/manual.txt
sudo umount /mnt/share
```

Setelah verifikasi manual berhasil, lepaskan mount agar autofs dapat memakai path lain tanpa konflik.

## Langkah 3: Konfigurasi autofs di klien

Aktifkan autofs, buat master map dan map share, lalu reload:

```bash
sudo systemctl enable --now autofs
sudo mkdir -p /mnt/nfs
sudo tee /etc/auto.master.d/team.autofs > /dev/null <<'EOF'
/mnt/nfs  /etc/auto.team  --timeout=60
EOF
sudo tee /etc/auto.team > /dev/null <<'EOF'
team  -rw,sync  servera.lab.example.com:/srv/team
EOF
sudo systemctl reload autofs
```

Akses path untuk memicu mount dan tulis file:

```bash
ls /mnt/nfs/team
findmnt /mnt/nfs/team
echo "uji autofs lab" | sudo tee /mnt/nfs/team/lab.txt
ls -ln /srv/team
```

File di server harus muncul dengan UID 65534 (`nobody`). Uji juga bahwa `sudo chown root:root /mnt/nfs/team/lab.txt` dari klien gagal dengan `Operation not permitted`. Kegagalan ini membuktikan `root_squash` bekerja.

## Langkah 4: Verifikasi pelepasan otomatis

Tunggu lebih dari 60 detik tanpa mengakses path, lalu periksa mount:

```bash
sleep 70
findmnt /mnt/nfs/team || echo "mount sudah dilepas"
ls /mnt/nfs/team
findmnt /mnt/nfs/team
```

Akses `ls` memicu pemasangan kembali, dan `findmnt` menampilkan mount `nfs4`.

## Kriteria verifikasi

- `sudo exportfs -v` di server menampilkan `/srv/team` hanya untuk `192.0.2.0/24` dengan `root_squash`.
- `showmount -e servera.lab.example.com` menampilkan `/srv/team`.
- `ls /mnt/nfs/team` berhasil, `findmnt` menampilkan mount `nfs4`, dan mount terlepas setelah idle.
- File `lab.txt` ada di `/srv/team` server dengan UID 65534, dan `chown` dari klien gagal.
- `sudo firewall-cmd --list-services` menampilkan `nfs`, `rpc-bind`, dan `mountd`.
- `sudo ausearch -m avc -ts recent` tidak menunjukkan penolakan SELinux baru.

## Pembersihan dan pemulihan

Di klien, hapus file uji, lepaskan mount, hapus konfigurasi autofs, lalu reload:

```bash
sudo rm -f /mnt/nfs/team/lab.txt
sudo umount /mnt/nfs/team 2>/dev/null || true
sudo rm -f /etc/auto.master.d/team.autofs /etc/auto.team
sudo systemctl reload autofs
```

Di server, hapus baris ekspor `/srv/team`, terapkan ulang, cabut layanan firewall yang ditambahkan, lalu hapus file uji dan direktori:

```bash
sudo rm -f /srv/team/manual.txt /srv/team/lab.txt
sudo sed -i '\|^/srv/team 192.0.2.0/24(rw,sync,root_squash)$|d' /etc/exports
sudo exportfs -ra
sudo firewall-cmd --permanent --remove-service=mountd --remove-service=rpc-bind
sudo firewall-cmd --reload
sudo rmdir /srv/team /mnt/nfs /mnt/share
```

Jika ragu saat membersihkan, kembalikan snapshot. Pastikan tidak ada mount klien yang masih menunjuk ke direktori sebelum menghapusnya.

> [!WARNING]
> Jangan menghapus direktori share di server selama masih ada mount aktif dari klien. Lepaskan mount lebih dulu; `rmdir` yang gagal karena direktori sibuk adalah tanda masih ada akses.

Pelajaran terkait: [Mengelola Network-Attached Storage dengan NFS](/system-administration/191-mengelola-network-attached-storage-dengan-nfs), [Automount Network-Attached Storage](/system-administration/193-automount-network-attached-storage), dan [Mengelola Firewall Server](/system-administration/205-mengelola-firewall-server).
