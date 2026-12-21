# Guided Exercise: Reset Password Root

Latihan ini mensimulasikan password root yang terlupa pada VM lab. Anda akan masuk melalui `rd.break`, mengganti password root, menandai sistem untuk relabel SELinux, lalu memverifikasi login dengan password baru.

## Tujuan dan persiapan

Siapkan VM RHEL 9 dengan snapshot bernama `sebelum-reset-root`, akses konsol, dan password root baru yang akan dipakai, misalnya password khusus lab. Jangan mengerjakan latihan ini melalui SSH. Pastikan SELinux dalam mode enforcing:

```bash
getenforce
```

Jika `getenforce` menampilkan `Enforcing`, relabel setelah prosedur akan diuji.

> [!CAUTION]
> Prosedur ini mengubah password root dan memicu relabel SELinux. Hanya lakukan di VM lab yang memiliki snapshot. Jika salah memilih baris kernel atau lupa `touch /.autorelabel`, sistem dapat gagal login setelah reboot.

## Langkah 1: Boot dengan rd.break

Reboot VM:

```bash
sudo systemctl reboot
```

Pada menu GRUB, tekan `e`. Cari baris yang diawali `linux`, pindahkan kursor ke akhir baris, lalu tambahkan `rd.break`. Tekan `Ctrl+x`. Tunggu hingga muncul prompt `switch_root:/#`.

## Langkah 2: Ganti password root

Jalankan perintah berikut di shell initramfs. `passwd root` akan meminta password baru dua kali:

```bash
mount -o remount,rw /sysroot
chroot /sysroot
passwd root
touch /.autorelabel
exit
exit
```

Setelah `exit` kedua, sistem melanjutkan boot dan menjalankan relabel SELinux. Proses ini dapat berlangsung beberapa menit. Jangan mematikan VM. Sistem akan reboot otomatis setelah relabel selesai.

## Langkah 3: Verifikasi login dan SELinux

Setelah layar login muncul, masuk sebagai root dengan password baru. Periksa:

```bash
whoami
getenforce
ls -Z /etc/shadow
test -e /.autorelabel && echo "relabel belum selesai" || echo "relabel selesai"
```

Contoh output (nilai dapat berbeda):

```text
$ whoami
root
$ getenforce
Enforcing
$ ls -Z /etc/shadow
----------. 1 root root system_u:object_r:shadow_t:s0 1132 Dec 21 09:20 /etc/shadow
$ test -e /.autorelabel && echo "relabel belum selesai" || echo "relabel selesai"
relabel selesai
```

## Kriteria verifikasi

- Login root dengan password baru berhasil.
- `getenforce` menampilkan `Enforcing`.
- `ls -Z /etc/shadow` menampilkan konteks `system_u:object_r:shadow_t:s0`, bukan `unlabeled_t`.
- File `/.autorelabel` sudah tidak ada setelah relabel selesai.
- `sudo ausearch -m avc -ts recent` tidak menunjukkan penolakan SELinux baru akibat prosedur.

## Pembersihan dan pemulihan

Kembalikan password root ke password standar lab dengan `sudo passwd root`, lalu reboot sekali untuk memastikan sistem masuk normal tanpa intervensi GRUB. Sebagai alternatif, kembalikan snapshot `sebelum-reset-root` untuk memulihkan state awal.

> [!WARNING]
> Saat mengembalikan password, jalankan `sudo passwd root` dari sistem yang sudah boot normal, bukan dari initramfs. Jika VM akan diserahkan ke pengguna lain, pastikan password yang dipakai sesuai kebijakan lab dan catat perubahan pada tiket.

Pelajaran terkait: [Mereset Password Root](/system-administration/199-mereset-password-root), [Memilih Target Boot](/system-administration/197-memilih-target-boot), dan [Lab: Mengontrol Proses Boot](/system-administration/203-lab-mengontrol-proses-boot).
