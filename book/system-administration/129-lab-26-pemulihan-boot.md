# Lab 26: Simulasi Pemulihan Boot

Dalam lab ini Anda berperan sebagai admin yang dihubungi karena password root tidak diketahui. Anda akan memulihkan akses lewat `rd.break`, memastikan SELinux melabel ulang sistem, lalu berlatih masuk ke `rescue.target`. Semua langkah hanya boleh dilakukan di VM lab yang memiliki snapshot dan akses konsol.

## Skenario dan Tujuan

VM lab memiliki password root yang akan diubah. Anda harus bisa masuk ke menu GRUB, menambahkan parameter kernel sementara, me-remount root filesystem, mengganti password root, dan menandai sistem untuk relabel SELinux. Setelah berhasil, Anda juga menguji boot ke `rescue.target` dan kembali ke target normal.

## Prasyarat dan Peringatan

- VM dengan snapshot `sebelum-lab26` dan akses konsol (misalnya `virsh console` atau konsol hypervisor).
- Password root baru yang diketahui, misalnya password khusus lab.
- Jangan mengerjakan prosedur ini pada server produksi atau lewat SSH. Jika salah, kembalikan snapshot.
- Proses relabel SELinux bisa memakan waktu. Jangan mematikan VM saat relabel berjalan.
- Jangan menonaktifkan SELinux sebagai jalan pintas.

## Tugas

### A. Reset password root dengan rd.break

1. Reboot VM dan saksikan menu GRUB di konsol. Tekan `e` pada entri boot default.
2. Cari baris yang diawali `linux` dan tambahkan `rd.break` di akhir baris, lalu tekan `Ctrl+x`.
3. Setelah muncul prompt `switch_root:/#`, remount `/sysroot` read-write, masuk chroot, dan ganti password root:

```bash
mount -o remount,rw /sysroot
chroot /sysroot
passwd root
touch /.autorelabel
exit
exit
```

4. Biarkan sistem melanjutkan boot dan menunggu relabel SELinux selesai. Setelah selesai, login sebagai root dengan password baru.

### B. Boot ke rescue target

1. Reboot lagi, tekan `e` di menu GRUB, lalu tambahkan `systemd.unit=rescue.target` di akhir baris `linux`. Tekan `Ctrl+x`.
2. Login sebagai root saat diminta. Periksa bahwa root filesystem terpasang read-write dengan `findmnt /`.
3. Kembali ke mode normal dengan `systemctl isolate multi-user.target`, lalu login ulang sebagai user biasa.

## Verifikasi

- Login root dengan password baru berhasil.
- `getenforce` menampilkan `Enforcing`.
- `ls -Z /etc/shadow` menampilkan konteks `shadow_t`, bukan `unlabeled_t`.
- File `/.autorelabel` sudah hilang setelah relabel selesai; jika masih ada, tunggu hingga proses selesai.
- Pada boot rescue, `cat /proc/cmdline` memuat `systemd.unit=rescue.target`; setelah kembali normal, target aktif adalah `multi-user.target`.
- `sudo ausearch -m avc -ts recent` tidak menunjukkan penolakan baru akibat prosedur.
- Catat urutan langkah dan lama relabel di catatan lab `/root/lab26-catatan.txt`.

## Pembersihan dan Tantangan

Kembalikan password root ke standar lab atau kembali ke snapshot. Reboot sekali lagi untuk memastikan sistem masuk normal tanpa intervensi GRUB. Sebagai tantangan, tuliskan urutan rollback bila relabel gagal, dan jelaskan mengapa `touch /.autorelabel` wajib setelah mengubah password dari initramfs.
