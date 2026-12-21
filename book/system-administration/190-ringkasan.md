# Ringkasan

LVM membangun storage yang lentur dari ruang yang tersebar di beberapa perangkat. `pvcreate`, `vgcreate`, dan `vgreduce` mengelola physical volume serta volume group; `lvcreate` dan `lvextend` mengelola logical volume. Sebuah LV boleh diformat dengan filesystem atau swap, lalu di-mount secara permanen lewat `/etc/fstab`. Ruang tambahan bisa dimasukkan ke VG kapan saja, dan LV bisa diperbesar tanpa menghentikan layanan.

Perluasan XFS dilakukan dengan `lvextend -r`, atau dua langkah terpisah: `lvextend` lalu `xfs_growfs` pada mount point. Untuk ext4, `resize2fs` menerima nama perangkat. XFS tidak dapat diperkecil, dan operasi seperti `lvreduce` atau `lvremove` berisiko menghapus data bila diarahkan ke perangkat yang salah.

Storage stack tersusun dari lapisan perangkat blok, multipath, partisi, RAID, LVM, lalu filesystem atau ruang mentah. Lapisan ini mengatur storage secara efisien, tetapi konfigurasinya juga berpengaruh pada boot dan performa aplikasi.

Luks mengenkripsi perangkat blok melalui `cryptsetup luksFormat` dan `luksOpen`; mapper hasil dekripsi didaftarkan di `/etc/crypttab` dan mount-nya di `/etc/fstab`. VDO di RHEL 9 dikelola sebagai LV bertipe `vdo` dengan `lvcreate --type vdo`, diformat memakai `mkfs.xfs -K`, dan dipantau dengan `lvs` serta `vdostats`. Keduanya bisa dipakai bersama dengan enkripsi di bawah VDO. VDO memakai LVM untuk kompresi dan deduplikasi data.

Stratis menyiapkan storage awal sekaligus mengaktifkan fitur lanjutan. Ia menyusun pool tipis, filesystem, dan snapshot melalui `stratis pool`, `stratis filesystem`, serta `stratis filesystem snapshot`. Kapasitas pool dipantau dengan `stratis pool list`, bukan `df`, dan filesystemnya hanya boleh diubah dengan alat Stratis.

Pilih lapisan sesuai kebutuhan, catat urutannya, uji sebelum reboot, dan ingat bahwa snapshot bukan backup.

## Checklist

- [ ] Perangkat target diverifikasi sebelum operasi destruktif.
- [ ] PV, VG, LV, dan perluasan filesystem diverifikasi dengan `pvs`, `vgs`, `lvs`, dan `df`.
- [ ] Passphrase dan header LUKS diamankan; crypttab serta fstab diuji.
- [ ] Snapshot Stratis dihapus setelah selesai dan data penting tetap dibackup.
- [ ] Kapasitas pool tipis dan VDO dipantau dengan `stratis pool list` dan `vdostats`.

Pelajaran terkait: [Membuat dan Memperluas Logical Volume](/system-administration/185-membuat-dan-memperluas-logical-volume), [Mengelola Storage Berlapis](/system-administration/187-mengelola-storage-berlapis), dan [Lab: Mengelola Storage Stack](/system-administration/189-lab-mengelola-storage-stack).
