# Lab: Mengakses Network-Attached Storage

Tim operasi membutuhkan direktori bersama di server lab. Anggota tim mengakses `/srv/team` dari klien tanpa memasang mount permanen di fstab; share harus terpasang otomatis saat path disentuh. Anda diminta menyiapkan ekspor, membuka firewall, mengonfigurasi indirect map dengan wildcard, lalu membuktikan izin grup, `root_squash`, kegagalan mount sibuk, dan pelepasan mount otomatis setelah reboot.

## Tujuan

- mengekspor direktori dengan opsi aman yang dibatasi subnet lab;
- membuka layanan NFS yang diperlukan dan menjelaskan kapan `rpc-bind` serta `mountd` dibutuhkan;
- memasang share secara manual untuk verifikasi, lalu mengonfigurasi autofs;
- menjelaskan perbedaan indirect map dengan wildcard dan direct map;
- membuktikan tulis, kepemilikan, izin grup, dan pelepasan mount otomatis.

## Persiapan

Siapkan dua VM RHEL 9 pada subnet `192.0.2.0/24` dengan snapshot sebelum perubahan. Jika hanya ada satu VM, gunakan `127.0.0.1` sebagai klien dan sesuaikan alamat di ekspor. Pastikan akses `sudo` dan konsol tersedia. Pasang paket yang dibutuhkan:

```bash
sudo dnf install -y nfs-utils
sudo systemctl enable --now nfs-server
```

Di klien, pasang juga `autofs`:

```bash
sudo dnf install -y nfs-utils autofs
```

> [!WARNING]
> Pastikan alamat di `/etc/exports` hanya subnet lab. Jangan memakai `*` atau `no_root_squash`; keduanya membuka data ke jaringan luas dan memberi root klien kendali penuh atas berkas di server.

## Langkah 1: Siapkan ekspor di server

Buat direktori utama beserta tiga subdirektori, atur kepemilikan grupnya, lalu daftarkan ekspor:

```bash
sudo mkdir -p /srv/team/{management,production,operation}
sudo chgrp -R managers /srv/team/management
sudo chgrp -R production /srv/team/production
sudo chgrp -R operators /srv/team/operation
sudo chmod 2770 /srv/team/{management,production,operation}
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

Perlu diingat: NFSv4 murni hanya butuh `nfs` pada port 2049. `rpc-bind` dan `mountd` diperlukan untuk NFSv3 dan untuk `showmount`, karena perintah itu masih memakai mekanisme RPC lama.

## Langkah 2: Uji mount manual dari klien

Periksa ekspor, pasang sementara, lalu lepas. Mount manual membuktikan server dan firewall sudah benar sebelum autofs dikonfigurasi.

```bash
showmount -e server.lab.example.com
sudo mkdir -p /mnt/share
sudo mount -t nfs server.lab.example.com:/srv/team /mnt/share
findmnt /mnt/share
ls -l /mnt/share
echo "uji manual" | sudo tee /mnt/share/manual.txt
sudo umount /mnt/share
```

Bila `umount` melaporkan perangkat sibuk, cari proses pemegang berkas dengan `sudo lsof /mnt/share`, keluar dari direktori itu, lalu ulangi. Jangan langsung memakai `umount -f` karena data yang belum tertulis bisa hilang.

## Langkah 3: Konfigurasi indirect map di klien

Aktifkan autofs, buat master map, lalu tulis indirect map dengan wildcard. Tanda `*` mewakili nama subdirektori, dan `&` pada sumber diganti dengan nama itu, sehingga `management`, `production`, dan `operation` tercakup oleh satu baris.

```bash
sudo systemctl enable --now autofs
sudo mkdir -p /mnt/nfs
sudo tee /etc/auto.master.d/team.autofs > /dev/null <<'EOF'
/mnt/nfs  /etc/auto.team  --timeout=60
EOF
sudo tee /etc/auto.team > /dev/null <<'EOF'
*  -rw,sync,fstype=nfs4  server.lab.example.com:/srv/team/&
EOF
sudo systemctl reload autofs
```

Reboot klien untuk memastikan layanan autofs benar-benar aktif sendiri setelah boot, lalu periksa:

```bash
sudo systemctl reboot
systemctl is-active autofs
findmnt /mnt/nfs
```

`findmnt` sebelum ada akses harus kosong untuk path di bawah `/mnt/nfs`. Itu menandakan map tidak dipasang saat boot, melainkan sesuai permintaan.

## Langkah 4: Uji akses menurut grup

Akses tiap subdirektori dari akun yang berhak. Pengguna di luar grup harus mendapat `Permission denied` walaupun wildcard tetap memetakan path-nya. Autofs hanya memasang; izin ditentukan oleh hak akses Linux di server.

```bash
ls -l /mnt/nfs/management
findmnt /mnt/nfs/management
echo "catatan manajemen" | sudo tee /mnt/nfs/management/catatan.txt
ls -ln /srv/team/management
```

Berkas muncul dengan UID 65534 (`nobody`) karena `root_squash`. Coba ubah kepemilikan dari klien:

```bash
sudo chown root:root /mnt/nfs/management/catatan.txt
```

Perintah itu harus gagal dengan `Operation not permitted`. Kegagalan ini membuktikan `root_squash` bekerja.

Periksa juga opsi mount yang dipakai:

```bash
mount | grep nfs
```

Keluaran menampilkan `nfs4`, `vers=4.2`, `sync`, dan `proto=tcp` untuk ekspor yang sedang aktif.

## Langkah 5: Verifikasi pelepasan otomatis

Tunggu lebih dari 60 detik tanpa mengakses path, lalu periksa mount:

```bash
sleep 70
findmnt /mnt/nfs/management || echo "mount sudah dilepas"
ls /mnt/nfs/management
findmnt /mnt/nfs/management
```

Akses `ls` memicu pemasangan kembali, dan `findmnt` menampilkan mount `nfs4`. Bila mount tidak kunjung lepas, periksa apakah ada shell atau proses yang direktori kerjanya masih berada di dalamnya.

## Kriteria verifikasi

- `sudo exportfs -v` di server menampilkan `/srv/team` hanya untuk subnet lab dengan `root_squash`.
- `showmount -e server.lab.example.com` menampilkan `/srv/team`.
- `systemctl is-active autofs` tetap `active` setelah reboot, dan `findmnt /mnt/nfs` kosong sebelum path diakses.
- `ls /mnt/nfs/management` berhasil, `findmnt` menampilkan mount `nfs4`, dan mount terlepas setelah idle.
- Berkas `catatan.txt` ada di server dengan UID 65534, `chown` dari klien gagal, dan akun di luar grup mendapat `Permission denied`.
- `sudo firewall-cmd --list-services` menampilkan `nfs`, `rpc-bind`, dan `mountd`.
- `sudo ausearch -m avc -ts recent` tidak menunjukkan penolakan SELinux baru.

## Pembersihan dan pemulihan

Di klien, hapus berkas uji, lepaskan mount, hapus konfigurasi autofs, lalu reload:

```bash
sudo rm -f /mnt/nfs/management/catatan.txt
sudo umount /mnt/nfs/management 2>/dev/null || true
sudo rm -f /etc/auto.master.d/team.autofs /etc/auto.team
sudo systemctl reload autofs
```

Di server, hapus baris ekspor, terapkan ulang, cabut layanan firewall yang ditambahkan, lalu hapus berkas uji dan direktori:

```bash
sudo rm -f /srv/team/manual.txt /srv/team/management/catatan.txt
sudo sed -i '\|^/srv/team 192.0.2.0/24(rw,sync,root_squash)$|d' /etc/exports
sudo exportfs -ra
sudo firewall-cmd --permanent --remove-service=mountd --remove-service=rpc-bind
sudo firewall-cmd --reload
sudo rmdir /srv/team/management /srv/team/production /srv/team/operation /srv/team /mnt/nfs /mnt/share
```

Jika ragu saat membersihkan, kembalikan snapshot. Pastikan tidak ada mount klien yang masih menunjuk ke direktori sebelum menghapusnya.

> [!WARNING]
> Jangan menghapus direktori share di server selama masih ada mount aktif dari klien. Lepaskan mount lebih dulu; `rmdir` yang gagal karena direktori sibuk adalah tanda masih ada akses.

Pelajaran terkait: [Mengelola Network-Attached Storage dengan NFS](/system-administration/191-mengelola-network-attached-storage-dengan-nfs), [Automount Network-Attached Storage](/system-administration/193-automount-network-attached-storage), dan [Mengelola Firewall Server](/system-administration/205-mengelola-firewall-server).
