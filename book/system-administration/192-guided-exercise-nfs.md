# Guided Exercise: NFS

Latihan ini mengekspor direktori dari `servera.lab.example.com` dan memasangnya di `workstation.lab.example.com`. Anda juga membuka layanan RPC agar `showmount` berfungsi dari klien, lalu membuktikan `root_squash` bekerja.

## Tujuan dan persiapan

Siapkan dua VM RHEL 9 dengan snapshot, akses `sudo`, dan IP pada subnet `192.0.2.0/24`. Jika hanya ada satu VM, gunakan `127.0.0.1` sebagai klien dan alamat server. Pastikan paket NFS tersedia di kedua sistem:

```bash
sudo dnf install -y nfs-utils
sudo systemctl enable --now nfs-server
```

Di server, buka layanan NFS, `rpc-bind`, dan `mountd` agar `showmount` dari klien dapat diuji:

```bash
sudo firewall-cmd --permanent --add-service=nfs --add-service=rpc-bind --add-service=mountd
sudo firewall-cmd --reload
```

## Langkah 1: Siapkan direktori dan ekspor

Di server, buat direktori, atur kepemilikannya, lalu tambahkan ekspor ke `/etc/exports`:

```bash
sudo mkdir -p /srv/share
sudo chown nobody:nobody /srv/share
sudo chmod 0755 /srv/share
echo '/srv/share 192.0.2.0/24(rw,sync,root_squash)' | sudo tee -a /etc/exports
sudo exportfs -rv
sudo exportfs -v
```

## Langkah 2: Verifikasi ekspor dari klien

Di `workstation`, periksa daftar ekspor dan pasang share:

```bash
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
TARGET     SOURCE                              FSTYPE OPTIONS
/mnt/share servera.lab.example.com:/srv/share nfs4   rw,relatime,vers=4.2
```

## Langkah 3: Uji tulis dan root_squash

Buat file dari klien, lalu periksa kepemilikannya di server:

```bash
echo "uji nfs" | sudo tee /mnt/share/dari-klien.txt
ls -ln /srv/share
```

Di server, file akan muncul dengan pemilik UID 65534 (`nobody`) karena root klien dipetakan oleh `root_squash`. Coba ubah kepemilikan dari klien:

```bash
sudo chown root:root /mnt/share/dari-klien.txt
```

Perintah ini harus gagal dengan pesan `Operation not permitted`. Kegagalan tersebut adalah hasil yang diharapkan. Jangan mengubah ekspor menjadi `no_root_squash` atau memberi mode `777` agar perintah itu berhasil.

## Kriteria verifikasi

- `sudo exportfs -v` di server menampilkan `/srv/share` untuk `192.0.2.0/24` dengan `root_squash`.
- `showmount -e servera.lab.example.com` menampilkan `/srv/share`.
- `findmnt /mnt/share` menunjukkan filesystem `nfs4` dari server.
- File `dari-klien.txt` ada di server dengan UID 65534, dan `sudo chown` dari klien gagal.
- `sudo ausearch -m avc -ts recent` tidak menunjukkan penolakan SELinux baru.

## Pembersihan dan pemulihan

Di klien, lepaskan mount. Jika sibuk, periksa pemakai dengan `sudo fuser -vm /mnt/share`. Di server, hapus baris ekspor yang ditambahkan, terapkan ulang, lalu kembalikan firewall ke kondisi semula:

```bash
sudo umount /mnt/share
sudo sed -i '\|^/srv/share 192.0.2.0/24(rw,sync,root_squash)$|d' /etc/exports
sudo exportfs -ra
sudo firewall-cmd --permanent --remove-service=mountd --remove-service=rpc-bind
sudo firewall-cmd --reload
```

Anda dapat mengembalikan snapshot untuk memulihkan state awal. Hapus `/srv/share` hanya setelah tidak ada mount klien yang menunjuk ke sana.

> [!WARNING]
> `sudo sed -i` mengubah `/etc/exports` secara permanen. Pastikan pola yang dicari cocok dengan baris yang Anda tambahkan, dan siapkan salinan file jika ragu.

Pelajaran terkait: [Mengelola Network-Attached Storage dengan NFS](/system-administration/191-mengelola-network-attached-storage-dengan-nfs), [Guided Exercise: Automount NFS](/system-administration/194-guided-exercise-automount-nfs), dan [Lab: Mengakses Network-Attached Storage](/system-administration/195-lab-mengakses-network-attached-storage).
