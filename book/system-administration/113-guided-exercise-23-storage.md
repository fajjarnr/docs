# Guided Exercise 23: LVM dan XFS

Latihan ini membuat storage dari nol di atas disk kosong, lalu memperluasnya saat volume sudah ter-mount. Gunakan VM lab dengan snapshot dan disk tambahan yang kosong, misalnya `/dev/vdb`. Jangan jalankan perintah ini pada disk yang berisi data atau disk sistem.

## Tujuan

- Membuat PV, VG, dan LV.
- Memformat XFS, me-mount, dan mendaftarkannya di `/etc/fstab` dengan UUID.
- Memperluas LV dan filesystem XFS secara online tanpa kehilangan data.

## Persiapan

Pastikan `/dev/vdb` benar-benar kosong dan tidak ter-mount:

```bash
lsblk -f /dev/vdb
sudo blkid /dev/vdb
```

Jika masih ada filesystem atau partisi, hentikan dan pilih perangkat lain. Di lab ini seluruh disk `/dev/vdb` dipakai sebagai PV. Jika disk Anda sudah berpartisi, ganti nama perangkat dengan partisinya, misalnya `/dev/vdb1`.

## Langkah

1. Buat PV, VG, dan LV:

   ```bash
   sudo pvcreate /dev/vdb
   sudo vgcreate vgdata /dev/vdb
   sudo lvcreate -L 2G -n lvdata vgdata
   sudo lvs /dev/vgdata
   ```

2. Format XFS, mount, dan tulis data uji:

   ```bash
   sudo mkfs.xfs /dev/vgdata/lvdata
   sudo mkdir -p /data
   sudo mount /dev/vgdata/lvdata /data
   echo "data uji sebelum perluasan" | sudo tee /data/sample.txt
   sudo dd if=/dev/urandom of=/data/sample.bin bs=1M count=32 status=progress
   sha256sum /data/sample.bin
   df -h /data
   ```

   Catat nilai checksum. Angka itu dipakai untuk membuktikan data tidak berubah setelah diperluas.

3. Perluas LV sebesar 1 GiB dan tumbuhkan XFS dalam satu langkah:

   ```bash
   sudo lvextend -r -L +1G /dev/vgdata/lvdata
   df -h /data
   sudo lvs /dev/vgdata
   ```

   `lsblk` seharusnya menunjukkan LV berukuran 3G dan mount point `/data` memakai kapasitas bertambah.

4. Pastikan data lama masih utuh:

   ```bash
   sha256sum /data/sample.bin
   cat /data/sample.txt
   ```

5. Daftarkan mount permanen di `/etc/fstab` memakai UUID:

   ```bash
   sudo blkid -s UUID -o value /dev/vgdata/lvdata
   sudo cp /etc/fstab /etc/fstab.backup
   ```

   Tambahkan baris berikut dengan editor, ganti UUID dengan hasil perintah di atas:

   ```text
   UUID=<uuid-lvdata>  /data  xfs  defaults  0 0
   ```

6. Uji entri fstab sebelum reboot:

   ```bash
   sudo umount /data
   sudo mount -a
   findmnt /data
   df -h /data
   ```

## Verifikasi

- `lsblk` menunjukkan `/dev/vgdata/lvdata` berukuran 3G dan ter-mount di `/data`.
- `sha256sum /data/sample.bin` sama dengan catatan sebelum perluasan.
- `sudo mount -a` selesai tanpa error dan `findmnt /data` menampilkan opsi mount.
- `sudo pvs` dan `sudo vgs` menunjukkan VG `vgdata` sehat.

Jika `mount -a` gagal, periksa UUID dan spasi di `/etc/fstab`. Jangan reboot sebelum entri benar. Untuk membersihkan lab: `sudo umount /data`, hapus baris fstab, lalu `sudo lvremove /dev/vgdata/lvdata`, `sudo vgremove vgdata`, dan `sudo pvremove /dev/vdb`.
