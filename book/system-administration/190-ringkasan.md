# Ringkasan

LVM menyusun storage dari physical volume, volume group, dan logical volume. `pvcreate`, `vgcreate`, dan `lvcreate` membangun lapisan tersebut; XFS diformat di atas LV dan mount permanen didaftarkan dengan UUID di `/etc/fstab`. Perluasan dilakukan dengan `lvextend -r` atau `lvextend` lalu `xfs_growfs` pada mount point. XFS tidak dapat diperkecil, dan operasi seperti `lvreduce` atau `lvremove` berisiko menghapus data.

LUKS mengenkripsi blok perangkat melalui `cryptsetup luksFormat` dan `luksOpen`; mapper hasil dekripsi didaftarkan di `/etc/crypttab` dan mount-nya di `/etc/fstab`. Stratis menyediakan pool tipis, filesystem, dan snapshot melalui `stratis pool`, `stratis filesystem`, serta `stratis filesystem snapshot`. VDO di RHEL 9 dikelola sebagai LV bertipe `vdo` dengan `lvcreate --type vdo`, diformat memakai `mkfs.xfs -K`, dan dipantau dengan `lvs` serta `vdostats`.

Pilih lapisan sesuai kebutuhan, catat urutannya, uji sebelum reboot, dan ingat bahwa snapshot bukan backup.

## Checklist

- [ ] Perangkat target diverifikasi sebelum operasi destruktif.
- [ ] PV, VG, LV, dan perluasan filesystem diverifikasi dengan `pvs`, `vgs`, `lvs`, dan `df`.
- [ ] Passphrase dan header LUKS diamankan; crypttab serta fstab diuji.
- [ ] Snapshot Stratis dihapus setelah selesai dan data penting tetap dibackup.
- [ ] Kapasitas pool tipis dan VDO dipantau.

Pelajaran terkait: [Membuat dan Memperluas Logical Volume](/system-administration/185-membuat-dan-memperluas-logical-volume), [Mengelola Storage Berlapis](/system-administration/187-mengelola-storage-berlapis), dan [Lab: Mengelola Storage Stack](/system-administration/189-lab-mengelola-storage-stack).
