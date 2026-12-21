# Lab 23: Ekspansi Storage Server

Sebuah server lab memiliki logical volume `vgdata/lvdata` yang ter-mount di `/data`. Volume hampir penuh, dan Anda mendapat satu disk tambahan. Tugas Anda memperluas ruang tanpa memindahkan atau menghapus data yang sudah ada.

## Tujuan dan prasyarat

- Memperluas filesystem XFS yang sedang ter-mount tanpa kehilangan data.
- Menambahkan disk baru ke volume group yang sudah berjalan.
- Memastikan mount permanen dan dokumentasi rollback tersedia.

Gunakan VM lab dengan snapshot dan disk data yang berisi file uji. Siapkan disk tambahan kosong, misalnya `/dev/vdc`, atau perluas disk virtual lalu buat partisi baru. Jangan mengerjakan langkah ini di disk sistem. Pastikan Anda punya akses konsol VM jika reboot diperlukan.

## Tugas

1. Petakan kondisi awal: tampilkan PV, VG, LV, mount point, ruang bebas, dan checksum file data di `/data`. Simpan hasilnya sebagai pembanding.

2. Siapkan disk tambahan:
   - Periksa nama perangkat dan pastikan tidak ter-mount.
   - Jika disk baru masih kosong, siapkan partisi GPT dan satu partisi yang akan dipakai LVM, atau gunakan seluruh disk bila kebijakan lab mengizinkan. Bila memakai seluruh disk, jangan mencampur dengan partisi lama.
   - Buat PV baru di perangkat tersebut dan tambahkan ke `vgdata`. Tampilkan kapasitas VG setelah perluasan.

3. Perluas `lvdata` memakai ruang baru dan tumbuhkan XFS. Anda dapat memakai `lvextend -r` atau menjalankan `lvextend` lalu `xfs_growfs` secara terpisah. Perhatikan bahwa XFS hanya bisa diperbesar, bukan diperkecil.

4. Bandingkan ukuran filesystem sebelum dan sesudah, lalu verifikasi checksum semua file data. Pastikan tidak ada error di output perintah.

5. Periksa entri `/etc/fstab` untuk `/data`. Jika belum ada, tambahkan memakai UUID atau path `/dev/vgdata/lvdata`, lalu uji `mount -a` setelah unmount terkontrol. Jika sudah ada, pastikan entri tetap valid setelah perubahan.

6. Reboot VM lab dan buktikan `/data` ter-mount otomatis dengan isi yang utuh. Jika mount gagal setelah reboot, siapkan langkah perbaikan dari konsol.

## Kriteria keberhasilan

Tunjukkan bukti berikut:

```bash
lsblk -f
sudo pvs && sudo vgs && sudo lvs
df -h /data
findmnt /data
sha256sum /data/*.bin 2>/dev/null
sudo findmnt --verify
```

Contoh output (nilai dapat berbeda):

```text
$ sudo vgs
  VG     #PV #LV #SN Attr   VSize   VFree
  vgdata   2   1   0 wz--n- <40.00g <20.00g
$ df -h /data
Filesystem                Size  Used Avail Use% Mounted on
/dev/mapper/vgdata-lvdata  15G  1.2G   14G   8% /data
$ sudo findmnt --verify
Success, no errors or warnings detected.
```

Ukuran `/data` harus bertambah sesuai kapasitas yang ditambahkan, semua checksum harus cocok, dan `findmnt --verify` tidak melaporkan kesalahan fstab. VG harus mencantumkan PV baru dan tidak ada PV berstatus hilang. Dasar perluasan online dan risiko XFS dijelaskan di [LVM dan XFS](/system-administration/111-lvm-dan-xfs), sedangkan pemindahan extents sebelum melepas PV dibahas di [Snapshot LVM dan Migrasi Volume](/system-administration/112-snapshot-lvm-dan-migrasi).

## Rencana rollback dan pembersihan

Tuliskan rencana rollback singkat sebelum mengubah apa pun. Ingat bahwa XFS dan LVM tidak menyediakan pengecilan filesystem yang aman untuk data produksi. Rollback berarti:

- Mengembalikan snapshot VM bila lab menyediakannya.
- Melepas PV baru hanya jika belum ada extents LV di dalamnya, atau memindahkan extents terlebih dulu dengan `pvmove`.
- Memulihkan data dari backup bila perubahan merusak filesystem.

> [!CAUTION]
> Jangan menjalankan `vgreduce` pada PV yang masih berisi extents aktif, dan jangan memakai `pvremove` sebelum PV benar-benar terlepas dari VG. Periksa `pvs -o pv_name,pv_free` dan pindahkan data bila perlu. Kembalikan VM ke snapshot bila ragu.

> [!WARNING]
> Uji entri `/etc/fstab` dengan `mount -a` sebelum reboot. Kesalahan UUID atau opsi mount dapat membuat sistem tertahan saat boot.

Setelah dinilai, lepaskan PV tambahan dengan `vgreduce` dan `pvremove` hanya setelah yakin tidak ada data di atasnya, atau kembalikan VM ke snapshot. Catat urutan perintah, ukuran sebelum dan sesudah, serta masalah yang muncul.

Pelajaran terkait: [LVM dan XFS](/system-administration/111-lvm-dan-xfs), [Snapshot LVM dan Migrasi Volume](/system-administration/112-snapshot-lvm-dan-migrasi), dan [Guided Exercise 23: LVM dan XFS](/system-administration/113-guided-exercise-23-storage).
