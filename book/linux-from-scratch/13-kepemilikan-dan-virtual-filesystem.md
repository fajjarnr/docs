# Kepemilikan file dan virtual filesystem

Memasuki bab 7 berarti kembali bekerja sebagai root di host untuk sementara. Ada dua tugas awal: mengubah kepemilikan seluruh isi partisi target agar tidak bergantung pada UID host, lalu me-mount virtual filesystem kernel ke dalam `$LFS` agar chroot bisa berfungsi.

## Mengapa kepemilikan harus diubah

Selama bab 5 dan 6, file di `$LFS` dimiliki user `lfs` yang hanya ada di host. UID `lfs` di host belum tentu sama dengan akun mana pun di sistem LFS nanti. Jika dibiarkan, file bisa dimiliki UID tanpa nama, dan akun baru di LFS yang kebetulan mendapat UID sama akan memiliki seluruh file tersebut. Itu risiko keamanan.

Sebagai root, pastikan `$LFS` sudah diset:

```bash
export LFS=/mnt/lfs
echo "$LFS"
```

Lalu ubah kepemilikan file yang tadi dimiliki `lfs` menjadi root:

```bash
chown --from lfs -R root:root "$LFS"/{usr,var,etc,tools}
case $(uname -m) in
  x86_64) chown --from lfs -R root:root "$LFS/lib64" ;;
esac
```

Opsi `--from lfs` hanya mengubah file yang saat ini dimiliki user `lfs`. File lain tidak tersentuh. Perintah ini dijalankan sebagai root di host, bukan di dalam chroot.

## Menyiapkan virtual filesystem

Aplikasi userspace membutuhkan komunikasi dengan kernel melalui virtual filesystem. Virtual filesystem tidak memakai ruang disk; isinya ada di memori dan disediakan kernel. Sebelum chroot, mount semua yang dibutuhkan ke dalam `$LFS`.

Buat direktori mount point:

```bash
mkdir -pv "$LFS"/{dev,proc,sys,run}
```

## Mount `/dev`

Kernel modern mendukung `devtmpfs`. Cara yang kompatibel dengan host adalah bind mount `/dev` host ke `$LFS/dev`:

```bash
mount -v --bind /dev "$LFS/dev"
```

Bind mount membuat isi `/dev` host terlihat di `$LFS/dev`. Ini aman untuk build karena chroot nanti membatasi root filesystem proses ke `$LFS`.

## Mount virtual filesystem lainnya

```bash
mount -vt devpts devpts -o gid=5,mode=0620 "$LFS/dev/pts"
mount -vt proc proc "$LFS/proc"
mount -vt sysfs sysfs "$LFS/sys"
mount -vt tmpfs tmpfs "$LFS/run"
```

Arti opsi `devpts`:

- `gid=5` memberi grup GID 5 pada node pseudo terminal. GID 5 nanti dipakai grup `tty`.
- `mode=0620` membuat node terminal dapat dibaca dan ditulis pemilik serta grup. Dengan opsi ini, `grantpt()` bekerja tanpa helper `pt_chown`.

Untuk `/dev/shm`, host bisa memakai symlink atau mount tmpfs. Buku menangani keduanya:

```bash
if [ -h "$LFS/dev/shm" ]; then
  install -v -d -m 1777 "$LFS$(realpath /dev/shm)"
else
  mount -vt tmpfs -o nosuid,nodev tmpfs "$LFS/dev/shm"
fi
```

## Verifikasi mount

Gunakan `findmnt` untuk memastikan semua virtual filesystem terlihat di bawah `$LFS`:

```bash
findmnt -R "$LFS"
```

Atau periksa satu per satu:

```bash
findmnt "$LFS/dev"
findmnt "$LFS/dev/pts"
findmnt "$LFS/proc"
findmnt "$LFS/sys"
findmnt "$LFS/run"
```

Virtual filesystem ini harus di-mount ulang setiap kali host reboot sebelum masuk chroot lagi. Jangan lupa melepasnya dengan `umount` sebelum reboot atau saat menghentikan build.

## Ringkasan

Bab 7 dimulai dengan mengubah kepemilikan file dari `lfs` menjadi root agar tidak bergantung pada UID host. Lalu virtual filesystem `/dev`, `/dev/pts`, `/proc`, `/sys`, `/run`, dan `/dev/shm` di-mount ke dalam `$LFS`. Tanpa mount ini, alat build di dalam chroot tidak bisa membaca informasi perangkat, proses, atau kernel.

Daftar periksa singkat:

- [ ] `$LFS` sudah diset untuk user root.
- [ ] File di `$LFS/{usr,var,etc,tools}` (dan `lib64` bila ada) sudah dimiliki root.
- [ ] Virtual filesystem ter-mount di bawah `$LFS`.
- [ ] `findmnt -R "$LFS"` menampilkan mount yang diharapkan.
- [ ] Saya ingat harus mount ulang virtual filesystem setelah reboot.
