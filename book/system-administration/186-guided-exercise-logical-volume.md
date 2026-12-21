# Guided Exercise: Logical Volume

Latihan ini membangun tumpukan LVM dari awal: partisi disk, physical volume, volume group, lalu logical volume yang diformat XFS. Setelah data dimasukkan, volume diperbesar selagi filesystem tetap ter-mount dan dipakai. Kerjakan di VM lab RHEL 9 dengan snapshot dan disk kosong `/dev/vdb`.

## Tujuan dan persiapan

Pada akhir latihan Anda mampu:

- membuat PV, VG, dan LV memakai perintah LVM;
- membuat filesystem di LV dan mem-mountnya secara permanen;
- menambahkan PV baru ke VG yang sudah ada;
- memperbesar LV dan filesystemnya tanpa melepas mount.

Siapkan snapshot VM, lalu pastikan `/dev/vdb` kosong dan bukan disk sistem:

```bash
lsblk -f /dev/vdb
sudo blkid /dev/vdb
sudo vgs vgdata 2>/dev/null || true
```

Bila `/dev/vdb` berisi data atau VG `vgdata` sudah ada, ambil perangkat dan nama lain. Disk lab sebaiknya minimal 5 GiB agar tiga partisi kecil muat.

> [!CAUTION]
> `pvcreate`, `vgcreate`, `mkfs.xfs`, dan `parted mklabel` menulis ke `/dev/vdb` serta menghapus data lama. Jangan lanjutkan bila perangkat yang dituju salah.

## Langkah 1: Menyiapkan partisi bertipe LVM

Disk kosong dibagi menjadi dua partisi kecil. `mklabel gpt` menulis tabel partisi baru, `mkpart` membuat partisi, dan `set ... lvm on` menandai tipenya sebagai Linux LVM.

```bash
sudo parted /dev/vdb mklabel gpt
sudo parted /dev/vdb mkpart primary 1MiB 258MiB
sudo parted /dev/vdb set 1 lvm on
sudo parted /dev/vdb mkpart primary 258MiB 514MiB
sudo parted /dev/vdb set 2 lvm on
sudo udevadm settle
sudo parted /dev/vdb print
```

Contoh keluaran (nilai dapat berbeda):

```text
Model: Virtio Block Device (virtblk)
Disk /dev/vdb: 5369MB
Partition Table: gpt
Number  Start   End    Size   File system  Name     Flags
 1      1049kB  271MB  269MB               primary  lvm
 2      271MB   539MB  268MB               primary  lvm
```

Kolom `Number` menunjukkan nomor partisi, sehingga `1` dan `2` menjadi `/dev/vdb1` dan `/dev/vdb2`. Kolom `Flags` berisi `lvm` bila tipe sudah benar. `udevadm settle` memastikan kernel mendaftarkan partisi sebelum langkah berikutnya.

## Langkah 2: Membuat PV, VG, dan LV

Kedua partisi diberi label sebagai PV sekaligus, lalu digabung ke dalam satu VG. Dari VG itu diambil 400 MiB untuk LV bernama `lvdata`.

```bash
sudo pvcreate /dev/vdb1 /dev/vdb2
sudo vgcreate vgdata /dev/vdb1 /dev/vdb2
sudo lvcreate -n lvdata -L 400M vgdata
sudo pvs
sudo vgs vgdata
sudo lvs vgdata
```

`lvcreate` membuat perangkat `/dev/vgdata/lvdata` tanpa filesystem. Ukuran dibulatkan ke atas ke kelipatan PE bila tidak pas, dan perintah gagal bila VG tidak punya cukup extent bebas.

## Langkah 3: Format, mount permanen, dan data uji

Format LV dengan XFS, daftarkan mount point, lalu isi dengan berkas percobaan. Selain menyalin berkas konfigurasi, latihan ini menyimpan berkas acak dan checksum supaya integritas data bisa diuji setelah perluasan.

```bash
sudo mkfs.xfs /dev/vgdata/lvdata
sudo mkdir -p /data
sudo cp /etc/fstab /etc/fstab.bak
uuid=$(sudo blkid -s UUID -o value /dev/vgdata/lvdata)
echo "UUID=$uuid /data xfs defaults 0 0" | sudo tee -a /etc/fstab
sudo findmnt --verify
sudo systemctl daemon-reload
sudo mount -a
```

Mount juga bisa ditulis dengan nama `/dev/vgdata/lvdata`, karena LVM mengenali PV lewat UUID yang tertanam di dalamnya.

```bash
sudo cp -a /etc/*.conf /data
echo "data awal" | sudo tee /data/uji.txt > /dev/null
sudo dd if=/dev/urandom of=/data/acak.bin bs=1M count=16 status=progress
sha256sum /data/acak.bin | tee ~/acak.sha256
df -hT /data
ls /data | wc -l
```

Jumlah berkas yang tersalin bergantung pada isi `/etc` di mesin Anda, sehingga angkanya boleh berbeda.

## Langkah 4: Membaca status komponen

Perintah `pvdisplay`, `vgdisplay`, dan `lvdisplay` memberi rincian, sedangkan `pvs`, `vgs`, dan `lvs` merangkum satu baris per entitas.

```bash
sudo pvdisplay /dev/vdb2
sudo vgdisplay vgdata
sudo lvdisplay /dev/vgdata/lvdata
df -h /data
```

Contoh keluaran yang relevan (nilai dapat berbeda):

```text
PV Size               256.00 MiB / not usable 4.00 MiB
PE Size               4.00 MiB
Total PE              63
Free PE               27
Allocated PE          36
```

Dengan PE 4 MiB, perhitungannya menjadi: total `63 x 4 = 252 MiB`, bebas `27 x 4 = 108 MiB`, terpakai `36 x 4 = 144 MiB`.

```text
VG Size               508.00 MiB
PE Size               4.00 MiB
Total PE              127
Alloc PE / Size       100 / 400.00 MiB
Free  PE / Size       27 / 108.00 MiB
```

```text
LV Size                400.00 MiB
Current LE             100
Segments               2
```

`Current LE 100` berarti seratus logical extent dipakai LV, yang dengan PE 4 MiB sama dengan 400 MiB. Perintah `df -h /data` menunjukkan ruang yang benar-benar bisa dipakai filesystem, lebih kecil sedikit dari ukuran LV karena adanya metadata.

## Langkah 5: Menambah PV dan memperbesar LV

Buat partisi ketiga berukuran 512 MiB, jadikan PV, lalu masukkan ke VG. Setelah VG punya ruang tambahan, LV diperbesar sampai ukuran akhir 700 MiB, lalu filesystem XFS disesuaikan.

```bash
sudo parted /dev/vdb mkpart primary 514MiB 1026MiB
sudo parted /dev/vdb set 3 lvm on
sudo udevadm settle
sudo pvcreate /dev/vdb3
sudo vgextend vgdata /dev/vdb3
sudo lvextend -L 700M /dev/vgdata/lvdata
sudo xfs_growfs /data
```

Angka `700M` tanpa tanda `+` adalah ukuran akhir, bukan tambahan. Bila ditulis `+300M`, nilainya ditambahkan ke ukuran lama. `xfs_growfs` memakai mount point dan boleh dijalankan selagi filesystem dipakai; urutannya harus setelah `lvextend`. Cara ringkasnya adalah `lvextend -r -L 700M /dev/vgdata/lvdata`, yang menjalankan kedua langkah sekaligus lewat `fsadm`.

Contoh keluaran (nilai dapat berbeda):

```text
  Size of logical volume vgdata/lvdata changed from 400.00 MiB (100 extents) to 700.00 MiB (175 extents).
  Logical volume vgdata/lvdata successfully resized.
data blocks changed from 102400 to 179200
```

## Langkah 6: Memeriksa hasil

```bash
sudo lvdisplay /dev/vgdata/lvdata
df -hT /data
sha256sum -c ~/acak.sha256
cat /data/uji.txt
ls /data | wc -l
```

`LV Size` harus 700 MiB dengan `Current LE 175`, kapasitas di `df` bertambah, checksum menghasilkan `OK`, isi `uji.txt` tetap `data awal`, dan jumlah berkas tidak berubah.

## Kriteria verifikasi

- `sudo pvs`, `sudo vgs vgdata`, dan `sudo lvs vgdata` menunjukkan PV, VG, serta LV yang sehat.
- `sudo pvdisplay`, `sudo vgdisplay`, dan `sudo lvdisplay` mencocokkan angka PE dengan ukuran yang diharapkan.
- `df -hT /data` menunjukkan kapasitas naik menjadi sekitar 700 MiB, `sha256sum -c ~/acak.sha256` menghasilkan `OK`, dan isi `uji.txt` tidak berubah.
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
sudo pvremove -y /dev/vdb1 /dev/vdb2 /dev/vdb3
sudo findmnt --verify
lsblk -f /dev/vdb
```

> [!WARNING]
> `lvremove`, `vgremove`, dan `pvremove` menghapus logical volume beserta datanya secara permanen. Pastikan hanya mengarah ke partisi `/dev/vdb` milik latihan dan `/data` sudah dilepas. Jika ragu, kembalikan VM dari snapshot.

Pelajaran terkait: [Membuat dan Memperluas Logical Volume](/system-administration/185-membuat-dan-memperluas-logical-volume), [Mengelola Storage Berlapis](/system-administration/187-mengelola-storage-berlapis), dan [Lab: Mengelola Storage Stack](/system-administration/189-lab-mengelola-storage-stack).
