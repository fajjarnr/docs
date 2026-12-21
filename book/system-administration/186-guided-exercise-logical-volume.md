# Guided Exercise: Logical Volume

Latihan ini membuat logical volume LVM dari disk kosong, memformatnya XFS, menyimpan data uji, lalu memperluas volume dan filesystem saat mount tetap aktif. Kerjakan di VM lab RHEL 9 dengan snapshot dan disk kosong `/dev/vdb`.

## Tujuan dan persiapan

Anda akan memakai `pvcreate`, `vgcreate`, `lvcreate`, `mkfs.xfs`, `lvextend -r`, `blkid`, dan `/etc/fstab`. Pastikan `/dev/vdb` kosong dan bukan disk sistem:

```bash
lsblk -f /dev/vdb
sudo blkid /dev/vdb
sudo vgs vgdata 2>/dev/null || true
```

Jika `/dev/vdb` berisi data atau VG `vgdata` sudah ada, pilih perangkat serta nama lain. Disk lab sebaiknya minimal 5 GiB.

> [!CAUTION]
> `pvcreate`, `vgcreate`, dan `mkfs.xfs` menulis ke `/dev/vdb` dan menghapus data lama. Jangan lanjutkan bila perangkat salah.

## Langkah 1: Buat PV, VG, dan LV

```bash
sudo pvcreate /dev/vdb
sudo vgcreate vgdata /dev/vdb
sudo lvcreate -L 2G -n lvdata vgdata
sudo lvs vgdata
sudo vgs vgdata
```

## Langkah 2: Format, mount, dan simpan data uji

```bash
sudo mkfs.xfs /dev/vgdata/lvdata
sudo mkdir -p /data
sudo mount /dev/vgdata/lvdata /data
echo "data awal" | sudo tee /data/uji.txt > /dev/null
sudo dd if=/dev/urandom of=/data/acak.bin bs=1M count=16 status=progress
sha256sum /data/acak.bin | tee ~/acak.sha256
df -hT /data
```

Checksum di `~/acak.sha256` dipakai untuk membuktikan data tetap utuh.

## Langkah 3: Perluas LV dan filesystem

```bash
sudo lvextend -r -L +1G /dev/vgdata/lvdata
df -hT /data
sudo lvs vgdata
sha256sum -c ~/acak.sha256
cat /data/uji.txt
```

`df` harus menunjukkan kapasitas bertambah sekitar 1 GiB, checksum `OK`, dan isi `uji.txt` tetap `data awal`.

## Langkah 4: Daftarkan mount permanen

```bash
sudo cp /etc/fstab /etc/fstab.bak
uuid=$(sudo blkid -s UUID -o value /dev/vgdata/lvdata)
echo "UUID=$uuid /data xfs defaults 0 0" | sudo tee -a /etc/fstab
sudo findmnt --verify
sudo systemctl daemon-reload
sudo umount /data
sudo mount -a
findmnt -o TARGET,SOURCE,FSTYPE /data
```

Hasil yang diharapkan: sumber `/dev/mapper/vgdata-lvdata`, tipe `xfs`, dan mount point `/data`.

## Kriteria verifikasi

- `sudo pvs`, `sudo vgs vgdata`, dan `sudo lvs vgdata` menunjukkan `vgdata` serta `lvdata` sehat.
- `df -hT /data` menunjukkan kapasitas bertambah sekitar 1 GiB, `sha256sum -c ~/acak.sha256` menghasilkan `OK`, dan isi `uji.txt` tidak berubah.
- `sudo findmnt --verify` tidak melaporkan error dan `mount -a` berhasil.

## Pembersihan dan pemulihan

```bash
sudo umount /data
sudo cp /etc/fstab.bak /etc/fstab
sudo systemctl daemon-reload
sudo rm -f /etc/fstab.bak ~/acak.sha256
sudo rm -rf /data
sudo lvremove -y /dev/vgdata/lvdata
sudo vgremove -y vgdata
sudo pvremove -y /dev/vdb
sudo findmnt --verify
lsblk -f /dev/vdb
```

> [!WARNING]
> `lvremove`, `vgremove`, dan `pvremove` menghapus logical volume beserta datanya secara permanen. Pastikan hanya mengarah ke `/dev/vdb` milik latihan dan `/data` sudah dilepas. Jika ragu, kembalikan VM dari snapshot.

Pelajaran terkait: [Membuat dan Memperluas Logical Volume](/system-administration/185-membuat-dan-memperluas-logical-volume), [Mengelola Storage Berlapis](/system-administration/187-mengelola-storage-berlapis), dan [Lab: Mengelola Storage Stack](/system-administration/189-lab-mengelola-storage-stack).
