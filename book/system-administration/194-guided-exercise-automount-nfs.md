# Guided Exercise: Automount NFS

Latihan ini memasang dua ekspor NFS secara otomatis di VM klien. Ekspor pertama memakai direct map di `/external`, ekspor kedua memakai indirect map di `/mnt/nfs`. Anda akan melihat bahwa direct map langsung menampilkan isi ekspor setelah path diakses, sementara indirect map membuat tiap subdirektori hanya ketika path itu sendiri disentuh.

## Tujuan dan persiapan

Pada akhir latihan Anda mampu:

- memasang paket yang dibutuhkan automounter;
- membuat direct map dan indirect map untuk ekspor NFSv4;
- menjelaskan perbedaan keduanya lewat hasil pengujian;
- membuktikan mount dilepas setelah idle dan dibuat lagi saat diakses.

Siapkan server NFS yang mengekspor `/srv/share` beserta subdirektorinya ke subnet `192.0.2.0/24` dengan `root_squash`. Bila ekspor belum ada, ikuti Langkah 1 pada [Guided Exercise: NFS](/system-administration/192-guided-exercise-nfs). Di klien, pasang paketnya:

```bash
sudo dnf install -y autofs nfs-utils
sudo systemctl enable --now autofs
systemctl is-active autofs
```

> [!TIP]
> Uji ekspor dengan mount manual sebelum menulis map. Bila mount manual gagal, masalahnya ada di server, ekspor, atau firewall, bukan di konfigurasi autofs.

## Langkah 1: Uji ekspor lebih dulu

Pasang sementara ke `/mnt`, lihat isinya, lalu lepas. Ini memastikan server menyajikan direktori yang akan dipetakan.

```bash
sudo mount -t nfs server.lab.example.com:/srv/share /mnt
ls -l /mnt
sudo umount /mnt
```

## Langkah 2: Direct map untuk `/external`

Direct map memakai `/-` sebagai direktori dasar dan key berupa path absolut. Opsi `fstype=nfs4` menetapkan jenis filesystem supaya autofs tidak perlu menebak.

```bash
sudo tee /etc/auto.master.d/direct.autofs > /dev/null <<'EOF'
/-  /etc/auto.direct
EOF
sudo tee /etc/auto.direct > /dev/null <<'EOF'
/external  -rw,sync,fstype=nfs4  server.lab.example.com:/srv/share/public
EOF
```

## Langkah 3: Indirect map dengan wildcard

Indirect map memakai direktori dasar `/mnt/nfs`. Wildcard `*` menjadi key, dan tanda `&` pada sumber diganti dengan nama direktori yang diakses, sehingga satu baris mencakup semua subdirektori di bawah `/srv/share/team`.

```bash
sudo mkdir -p /mnt/nfs
sudo tee /etc/auto.master.d/indirect.autofs > /dev/null <<'EOF'
/mnt/nfs  /etc/auto.indirect  --timeout=60
EOF
sudo tee /etc/auto.indirect > /dev/null <<'EOF'
*  -rw,sync,fstype=nfs4  server.lab.example.com:/srv/share/team/&
EOF
sudo systemctl reload autofs
```

Bila file master baru dibuat dan `reload` tidak mengenalinya, jalankan `sudo systemctl restart autofs`.

## Langkah 4: Uji direct map

Akses `/external` lalu periksa mount. Setelah path disentuh, seluruh isi ekspor langsung terlihat.

```bash
ls -l /external
findmnt /external
```

Contoh keluaran (nilai dapat berbeda):

```text
$ findmnt /external
TARGET    SOURCE                                     FSTYPE OPTIONS
/external server.lab.example.com:/srv/share/public   nfs4   rw,relatime,vers=4.2
```

Baca dan tulis berkas dari akun pengguna yang termasuk grup dengan izin pada ekspor:

```bash
cat /external/README.txt
echo "uji direct" > /external/testing-direct.txt
cat /external/testing-direct.txt
```

Pengguna yang tidak termasuk grup akan mendapat `Permission denied` walaupun mount berhasil, karena autofs hanya mengatur pemasangan, bukan hak akses.

## Langkah 5: Uji indirect map

Bedakan dengan indirect map: melihat isi `/mnt/nfs` saja belum memasang subdirektori apa pun. Tiap subdirektori harus diakses satu per satu.

```bash
ls -la /mnt/nfs
ls -l /mnt/nfs/barat
findmnt /mnt/nfs/barat
ls -l /mnt/nfs/tengah
findmnt /mnt/nfs/tengah
```

Contoh keluaran (nilai dapat berbeda):

```text
$ findmnt /mnt/nfs/barat
TARGET         SOURCE                                      FSTYPE OPTIONS
/mnt/nfs/barat server.lab.example.com:/srv/share/team/barat nfs4 rw,relatime,vers=4.2
```

Setelah diakses, direktori `barat` dan `tengah` muncul di `/mnt/nfs` dan isinya bisa dibaca serta ditulis. Ini perbedaan utama dengan direct map, yang langsung memperlihatkan isi setelah satu mount point disentuh.

## Langkah 6: Uji idle unmount dan root_squash

Tunggu lebih dari 60 detik tanpa menyentuh path, lalu periksa bahwa mount hilang. Akses berikutnya harus memasangnya kembali.

```bash
sleep 70
findmnt /mnt/nfs/barat || echo "mount sudah dilepas"
ls /mnt/nfs/barat
findmnt /mnt/nfs/barat
```

Bila mount tetap terpasang, periksa apakah ada shell atau proses yang masih berada di dalam direktori tersebut.

Tulis berkas sebagai root klien, lalu periksa kepemilikannya di server:

```bash
echo "uji autofs" | sudo tee /mnt/nfs/barat/dari-autofs.txt
ls -ln /srv/share/team/barat
```

Berkas muncul dengan UID 65534 karena `root_squash`. Cobalah mengubah pemiliknya dari klien; perintah harus gagal dengan `Operation not permitted`.

## Kriteria verifikasi

- `systemctl is-active autofs` menampilkan `active`.
- `findmnt /external` menunjukkan mount `nfs4` dari server setelah `/external` diakses.
- `ls -la /mnt/nfs` belum menunjukkan subdirektori yang terpasang, lalu `findmnt /mnt/nfs/barat` muncul setelah path itu diakses.
- Setelah idle lebih dari 60 detik, mount terlepas; akses berikutnya memasangnya kembali.
- Berkas `dari-autofs.txt` terbaca di server dengan pemilik `nobody`.
- `sudo journalctl -u autofs --since "10 minutes ago"` tidak memuat kesalahan map.

## Pembersihan dan pemulihan

Hapus berkas uji, lepaskan mount, nonaktifkan map, lalu muat ulang autofs:

```bash
sudo rm -f /external/testing-direct.txt /mnt/nfs/barat/dari-autofs.txt
sudo umount /external 2>/dev/null || true
sudo umount /mnt/nfs/barat 2>/dev/null || true
sudo umount /mnt/nfs/tengah 2>/dev/null || true
sudo rm -f /etc/auto.master.d/direct.autofs /etc/auto.master.d/indirect.autofs
sudo rm -f /etc/auto.direct /etc/auto.indirect
sudo systemctl reload autofs
```

Hapus `/mnt/nfs` hanya jika sudah tidak dipakai. Bila autofs masih memegang mount, hentikan sementara dengan `sudo systemctl stop autofs` sebelum menghapus direktori pemicu.

> [!WARNING]
> Jangan menjalankan `sudo rm -rf` pada `/mnt/nfs` saat share masih terpasang. Lepaskan mount lebih dulu agar penghapusan tidak mengenai data di server NFS atau gagal dengan pesan sibuk.

Pelajaran terkait: [Automount Network-Attached Storage](/system-administration/193-automount-network-attached-storage), [Mengelola Network-Attached Storage dengan NFS](/system-administration/191-mengelola-network-attached-storage-dengan-nfs), dan [Lab: Mengakses Network-Attached Storage](/system-administration/195-lab-mengakses-network-attached-storage).
