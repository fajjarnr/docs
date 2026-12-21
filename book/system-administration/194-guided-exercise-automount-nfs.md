# Guided Exercise: Automount NFS

Anda akan memasang share NFS secara otomatis di `workstation.lab.example.com` dengan autofs. Share `/srv/share` dari `servera.lab.example.com` harus terpasang saat `/mnt/nfs/share` diakses dan terlepas setelah idle.

## Tujuan dan persiapan

Siapkan server NFS yang sudah mengekspor `/srv/share` ke subnet `192.0.2.0/24` dengan `root_squash`. Jika ekspor belum ada, ikuti Langkah 1 pada [Guided Exercise: NFS](/system-administration/192-guided-exercise-nfs). Di klien, pasang paket autofs dan pastikan firewall server membuka `nfs`:

```bash
sudo dnf install -y autofs
sudo systemctl enable --now autofs
```

## Langkah 1: Siapkan master map dan map share

Buat direktori pemicu, drop-in master map, dan file map. Ganti hostname server jika berbeda:

```bash
sudo mkdir -p /mnt/nfs
sudo tee /etc/auto.master.d/nfs.autofs > /dev/null <<'EOF'
/mnt/nfs  /etc/auto.nfs  --timeout=60
EOF
sudo tee /etc/auto.nfs > /dev/null <<'EOF'
share  -rw,sync  servera.lab.example.com:/srv/share
EOF
sudo systemctl reload autofs
```

## Langkah 2: Picu dan verifikasi mount

Periksa dulu bahwa belum ada mount, lalu akses path share:

```bash
findmnt /mnt/nfs/share
ls /mnt/nfs/share
findmnt /mnt/nfs/share
```

Contoh output (nilai dapat berbeda):

```text
$ findmnt /mnt/nfs/share
TARGET          SOURCE                                  FSTYPE OPTIONS
/mnt/nfs/share  servera.lab.example.com:/srv/share      nfs4   rw,relatime,vers=4.2
```

## Langkah 3: Uji idle unmount dan akses ulang

Tunggu lebih dari 60 detik tanpa menyentuh path, lalu periksa:

```bash
sleep 70
findmnt /mnt/nfs/share || echo "mount sudah dilepas"
ls /mnt/nfs/share
findmnt /mnt/nfs/share
```

Setelah akses kedua, mount harus muncul kembali. Jika tetap terpasang setelah idle, periksa apakah ada shell atau proses yang sedang berada di dalam `/mnt/nfs/share`.

## Langkah 4: Uji tulis

Tulis file sebagai root klien, lalu periksa hasilnya di server:

```bash
echo "uji autofs" | sudo tee /mnt/nfs/share/dari-autofs.txt
ls -ln /srv/share
```

File harus muncul di server dengan UID 65534 karena `root_squash`.

## Kriteria verifikasi

- `systemctl is-active autofs` menampilkan `active`.
- `ls /mnt/nfs/share` berhasil dan `findmnt` menampilkan mount `nfs4` dari server.
- Setelah idle lebih dari 60 detik, mount terlepas; akses berikutnya memasangnya kembali.
- File `dari-autofs.txt` terbaca di server dengan pemilik `nobody`.
- `sudo journalctl -u autofs --since "10 minutes ago"` tidak memuat kesalahan map.

## Pembersihan dan pemulihan

Hapus file uji, lepaskan mount, nonaktifkan map, lalu reload autofs:

```bash
sudo rm -f /mnt/nfs/share/dari-autofs.txt
sudo umount /mnt/nfs/share 2>/dev/null || true
sudo rm -f /etc/auto.master.d/nfs.autofs /etc/auto.nfs
sudo systemctl reload autofs
```

Hapus `/mnt/nfs` hanya jika sudah tidak dipakai. Jika autofs masih memegang mount, hentikan sementara dengan `sudo systemctl stop autofs` sebelum menghapus direktori pemicu.

> [!WARNING]
> Jangan menjalankan `sudo rm -rf` pada `/mnt/nfs` saat share masih terpasang. Lepaskan mount lebih dulu agar penghapusan tidak mengenai data di server NFS atau gagal dengan pesan sibuk.

Pelajaran terkait: [Automount Network-Attached Storage](/system-administration/193-automount-network-attached-storage), [Mengelola Network-Attached Storage dengan NFS](/system-administration/191-mengelola-network-attached-storage-dengan-nfs), dan [Lab: Mengakses Network-Attached Storage](/system-administration/195-lab-mengakses-network-attached-storage).
