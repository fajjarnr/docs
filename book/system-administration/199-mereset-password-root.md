# Mereset Password Root

Password root yang terlupa dapat dipulihkan dari konsol sistem tanpa membongkar disk. Prosedur resmi RHEL 9 memanfaatkan parameter kernel `rd.break`, yang menghentikan boot di initramfs sebelum systemd berjalan, sehingga Anda dapat mengubah `/etc/shadow` sebelum login normal dimulai. Prosedur ini membutuhkan akses konsol fisik atau virtual, bukan SSH.

## Menyiapkan akses konsol

Saat boot, tahan atau tekan tombol untuk masuk ke menu GRUB. Pilih entri kernel yang akan dipakai, tekan `e` untuk mengedit parameter boot sementara. Cari baris yang diawali `linux` dan tambahkan `rd.break` di akhir baris:

```text
linux ($root)/vmlinuz-5.14.0-427.13.1.el9_4.x86_64 root=/dev/mapper/rhel-root ro ... quiet rd.break
```

Tekan `Ctrl+x` untuk memulai boot dengan parameter tersebut. Boot berhenti di initramfs dan menampilkan prompt `switch_root:/#`. Pada tahap ini filesystem root belum di-remount read-write dan systemd belum berjalan.

## Remount, chroot, dan mengganti password

Dari shell initramfs, jalankan langkah berikut secara berurutan:

```bash
mount -o remount,rw /sysroot
chroot /sysroot
passwd root
touch /.autorelabel
exit
exit
```

Penjelasannya:

- `mount -o remount,rw /sysroot` membuat filesystem root dapat ditulis. Tanpa ini, `passwd` gagal menyimpan perubahan.
- `chroot /sysroot` memindahkan root shell ke sistem sebenarnya, sehingga `/etc/shadow` yang diubah adalah file yang benar.
- `passwd root` meminta password baru dua kali. Saat mengetik, karakter tidak ditampilkan di layar.
- `touch /.autorelabel` membuat penanda agar SELinux melabel ulang seluruh filesystem pada boot berikutnya.
- `exit` pertama keluar dari chroot, `exit` kedua melanjutkan boot. Sistem akan menjalankan relabel lalu reboot otomatis.

## Mengapa /.autorelabel wajib

File `/etc/shadow` yang diubah dari initramfs dapat memiliki label SELinux yang salah. Pada sistem dengan SELinux enforcing, login dapat ditolak karena systemd dan layanan membaca file dengan konteks yang tidak sesuai. Penanda `/.autorelabel` memerintahkan proses relabel pada boot berikutnya.

Relabel dapat memakan waktu beberapa menit tergantung ukuran disk. Biarkan proses selesai dan jangan mematikan sistem secara paksa. Setelah selesai, `/.autorelabel` hilang dan sistem reboot kembali.

> [!WARNING]
> `rd.break` memberi shell root tanpa meminta password. Siapa pun yang memiliki akses konsol dapat memakai prosedur ini, sehingga akses konsol server harus dibatasi secara fisik maupun melalui manajemen akses. Jangan menjalankan prosedur ini di server produksi tanpa otorisasi dan tanpa cadangan atau snapshot.

## Verifikasi setelah boot

Login sebagai root dengan password baru, lalu periksa mode SELinux dan konteks file password:

```bash
whoami
getenforce
ls -Z /etc/shadow
test -e /.autorelabel && echo "relabel belum selesai" || echo "relabel selesai"
```

Contoh output (nilai dapat berbeda):

```text
$ getenforce
Enforcing
$ ls -Z /etc/shadow
----------. 1 root root system_u:object_r:shadow_t:s0 1132 Dec 21 09:20 /etc/shadow
```

Jika relabel belum selesai, tunggu hingga proses selesai. Jangan mengganti SELinux menjadi permissive atau disabled sebagai jalan pintas.

## Alternatif rescue.target

Jika password root masih diketahui dan Anda hanya perlu memperbaiki konfigurasi, boot ke `rescue.target` dengan menambahkan `systemd.unit=rescue.target` di baris `linux`. Rescue target meminta password root dan menyediakan filesystem root read-write tanpa mengaktifkan jaringan. Target ini tidak membantu jika password root terlupa, tetapi berguna untuk perbaikan konfigurasi sistem.

## Checklist

- [ ] Akses konsol dan cadangan atau snapshot tersedia sebelum memulai.
- [ ] Parameter `rd.break` ditambahkan pada baris `linux`, lalu boot dengan `Ctrl+x`.
- [ ] `mount -o remount,rw /sysroot` dan `chroot /sysroot` dijalankan sebelum `passwd root`.
- [ ] `touch /.autorelabel` dibuat dan relabel dibiarkan selesai.
- [ ] Login dengan password baru berhasil dan `getenforce` menunjukkan `Enforcing`.

Pelajaran terkait: [Guided Exercise: Reset Password Root](/system-administration/200-guided-exercise-reset-password-root), [Memilih Target Boot](/system-administration/197-memilih-target-boot), dan [Memperbaiki Masalah Filesystem saat Boot](/system-administration/201-memperbaiki-masalah-filesystem-saat-boot).
