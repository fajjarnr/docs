# Guided Exercise: NFS

Latihan ini membagikan direktori dari satu VM server kepada VM klien, lalu menguji dua hal: ekspor bisa dipasang sementara dengan `mount`, dan tetap terpasang setelah reboot lewat `/etc/fstab`. Di akhir, Anda membuktikan `root_squash` bekerja dan pengguna biasa bisa memakai share.

## Tujuan dan persiapan

Pada akhir latihan Anda mampu:

- menguji server NFS dengan perintah `mount`;
- mendaftarkan ekspor di `/etc/fstab` supaya mount bertahan setelah reboot;
- membaca dan menulis dari akun pengguna yang bukan root;
- memeriksa opsi mount dan melepas share dengan aman.

Siapkan dua VM RHEL 9 bersnapshot, akses `sudo`, dan alamat IP pada subnet `192.0.2.0/24`. Bila hanya ada satu VM, pakai `127.0.0.1` sebagai alamat server sekaligus klien. Pastikan `nfs-utils` tersedia di kedua sistem:

```bash
sudo dnf install -y nfs-utils
sudo systemctl enable --now nfs-server
```

Di server, buka layanan NFS, `rpc-bind`, dan `mountd` agar `showmount` bisa diuji dari klien:

```bash
sudo firewall-cmd --permanent --add-service=nfs --add-service=rpc-bind --add-service=mountd
sudo firewall-cmd --reload
```

> [!CAUTION]
> `cryptsetup` tidak terlibat di sini, tetapi mengubah `/etc/exports` dan aturan firewall berdampak pada layanan yang masih dipakai host lain. Pastikan subnet pada ekspor benar sebelum menjalankan `exportfs -rv`.

## Langkah 1: Siapkan direktori dan ekspor di server

Buat direktori, atur kepemilikannya, lalu daftarkan ekspor:

```bash
sudo mkdir -p /srv/share
sudo chown nobody:nobody /srv/share
sudo chmod 0755 /srv/share
echo '/srv/share 192.0.2.0/24(rw,sync,root_squash)' | sudo tee -a /etc/exports
sudo exportfs -rv
sudo exportfs -v
```

Contoh keluaran (nilai dapat berbeda):

```text
/srv/share      192.0.2.0/24(sync,wdelay,hide,no_subtree_check,sec=sys,rw,secure,root_squash,no_all_squash)
```

## Langkah 2: Uji mount manual dari klien

Buat mount point, lihat daftar ekspor, lalu pasang share. Perintah `mount` sudah mengenali sintaks `server:/export`, tetapi `-t nfs` ditulis eksplisit supaya jelas.

```bash
showmount -e server.lab.example.com
sudo mkdir -p /mnt/share
sudo mount -t nfs -o rw,sync server.lab.example.com:/srv/share /mnt/share
findmnt /mnt/share
mount | grep share
```

Contoh keluaran (nilai dapat berbeda):

```text
$ showmount -e server.lab.example.com
Export list for server.lab.example.com:
/srv/share 192.0.2.0/24
$ mount | grep share
server.lab.example.com:/srv/share on /mnt/share type nfs4 (rw,relatime,vers=4.2,rsize=262144,wsize=262144,sync,proto=tcp,sec=sys)
```

Periksa isi direktori, lalu lepas mount sebelum beralih ke konfigurasi permanen. Melepas mount tidak menghapus entri fstab kelak.

```bash
ls -l /mnt/share
sudo umount /mnt/share
```

## Langkah 3: Daftarkan mount permanen

Cadangkan fstab, tambahkan entri dengan opsi `rw,sync` dan `_netdev`, lalu uji. Opsi `_netdev` menunda mount sampai jaringan tersedia, sementara `sync` membuat transaksi yang gagal benar-benar dilaporkan gagal.

```bash
sudo cp /etc/fstab /etc/fstab.bak
echo 'server.lab.example.com:/srv/share /mnt/share nfs defaults,rw,sync,_netdev 0 0' | sudo tee -a /etc/fstab
sudo systemctl daemon-reload
sudo mount -a
findmnt /mnt/share
```

Setelah entri ada, mount cukup memanggil mount point saja:

```bash
sudo umount /mnt/share
sudo mount /mnt/share
findmnt /mnt/share
```

## Langkah 4: Uji setelah reboot dan akses pengguna biasa

Reboot klien, lalu pastikan share kembali terpasang tanpa perintah manual:

```bash
sudo systemctl reboot
```

Setelah mesin hidup, jalankan `findmnt /mnt/share`. Masuk sebagai pengguna biasa yang bukan root, lalu coba membaca dan menulis:

```bash
ls -l /mnt/share
echo "tulisan pengguna" > /mnt/share/catatan-pengguna.txt
cat /mnt/share/catatan-pengguna.txt
```

Kepemilikan berkas mengikuti UID pengguna di klien, yang dipetakan langsung ke server. Bila akun dengan UID berbeda dipakai di server, nama pemilik yang tampil bisa berbeda meski nomor UID-nya sama.

## Langkah 5: Buktikan root_squash

Tulis berkas sebagai root dari klien, lalu periksa kepemilikannya di server:

```bash
echo "uji nfs" | sudo tee /mnt/share/dari-klien.txt
ls -ln /srv/share
sudo chown root:root /mnt/share/dari-klien.txt
```

Di server, berkas muncul dengan UID 65534 (`nobody`) karena root klien dipetakan oleh `root_squash`. Perintah `chown` dari klien harus gagal dengan pesan `Operation not permitted`. Kegagalan itu adalah hasil yang diharapkan. Jangan mengubah ekspor menjadi `no_root_squash` atau memberi mode `777` supaya perintah itu berhasil.

## Kriteria verifikasi

- `sudo exportfs -v` di server menampilkan `/srv/share` untuk `192.0.2.0/24` dengan `root_squash`.
- `showmount -e server.lab.example.com` menampilkan `/srv/share`.
- `findmnt /mnt/share` menunjukkan filesystem `nfs4` dari server, sebelum maupun sesudah reboot.
- Pengguna biasa bisa menulis `catatan-pengguna.txt` dan membacanya kembali.
- Berkas `dari-klien.txt` ada di server dengan UID 65534, dan `sudo chown` dari klien gagal.
- `sudo ausearch -m avc -ts recent` tidak menunjukkan penolakan SELinux baru.

## Pembersihan dan pemulihan

Di klien, lepas mount dan kembalikan fstab. Bila mount sibuk, cari pemakai dengan `sudo fuser -vm /mnt/share` atau `sudo lsof /mnt/share`, tutup prosesnya, lalu ulangi. Di server, hapus baris ekspor dan kembalikan firewall:

```bash
sudo umount /mnt/share
sudo cp /etc/fstab.bak /etc/fstab
sudo systemctl daemon-reload
sudo rm -f /etc/fstab.bak
sudo sed -i '\|^/srv/share 192.0.2.0/24(rw,sync,root_squash)$|d' /etc/exports
sudo exportfs -ra
sudo firewall-cmd --permanent --remove-service=mountd --remove-service=rpc-bind
sudo firewall-cmd --reload
```

Anda dapat mengembalikan snapshot untuk memulihkan keadaan awal. Hapus `/srv/share` hanya setelah tidak ada mount klien yang menunjuk ke sana.

> [!WARNING]
> `sudo sed -i` mengubah `/etc/exports` secara permanen. Pastikan pola yang dicari cocok dengan baris yang Anda tambahkan, dan siapkan salinan berkas bila ragu. Jangan memakai `umount -f` kecuali tidak ada cara lain, karena data yang belum tertulis bisa hilang.

Pelajaran terkait: [Mengelola Network-Attached Storage dengan NFS](/system-administration/191-mengelola-network-attached-storage-dengan-nfs), [Guided Exercise: Automount NFS](/system-administration/194-guided-exercise-automount-nfs), dan [Lab: Mengakses Network-Attached Storage](/system-administration/195-lab-mengakses-network-attached-storage).
