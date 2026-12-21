# Menyesuaikan Kebijakan SELinux dengan Boolean

Tidak semua kebutuhan layanan memerlukan kebijakan kustom. Boolean SELinux adalah saklar `on` atau `off` dalam kebijakan yang sudah terkompilasi dan memungkinkan perilaku opsional tanpa menulis modul baru. Pelajaran ini membahas cara menemukan, mengubah, dan memverifikasi boolean dengan aman.

## Melihat boolean yang tersedia

Gunakan `getsebool` untuk membaca nilai dan `semanage boolean -l` untuk melihat pasangan nilai saat ini serta default:

```bash
getsebool -a | grep httpd
getsebool httpd_enable_homedirs
sudo semanage boolean -l | grep httpd_enable_homedirs
```

Contoh output (nilai dapat berbeda):

```text
$ getsebool -a | grep homedirs
httpd_enable_homedirs --> off
$ sudo semanage boolean -l | grep httpd_enable_homedirs
httpd_enable_homedirs          (off  ,  off)  Allow httpd to read home directories
```

Nama boolean menggambarkan izin yang dibuka. Deskripsi `semanage boolean -l` lebih lengkap bila paket `selinux-policy-devel` terpasang. Beberapa boolean httpd yang sering dibahas adalah `httpd_enable_homedirs` untuk konten di direktori home, `httpd_can_network_connect` untuk koneksi keluar dari httpd, dan `httpd_use_nfs` untuk membaca konten di NFS.

## Mengubah boolean sementara dan permanen

Aktifkan boolean dengan `setsebool`. Tanpa opsi `-P`, perubahan hanya berlaku sampai reboot:

```bash
sudo setsebool httpd_enable_homedirs on
getsebool httpd_enable_homedirs
```

Contoh output:

```text
httpd_enable_homedirs --> on
```

Agar perubahan bertahan setelah reboot, gunakan `-P`:

```bash
sudo setsebool -P httpd_enable_homedirs on
getsebool httpd_enable_homedirs
```

Opsi `-P` menulis perubahan ke kebijakan tersimpan dan dapat memicu proses yang cukup lama. Nilai `on`/`off` dapat diganti `1`/`0`. Untuk mematikan kembali:

```bash
sudo setsebool -P httpd_enable_homedirs off
```

Perubahan boolean berlaku langsung tanpa restart httpd. Jangan membiasakan diri memakai `-P` untuk membuka izin tanpa catatan alasan dan rencana rollback.

## Memilih boolean yang sempit

Aktifkan hanya boolean yang sesuai dengan fitur yang benar-benar dipakai. Misalnya, jangan menyalakan `httpd_can_network_connect` hanya karena halaman web tidak bisa diakses; periksa akses file, port, dan firewall terlebih dahulu. Boolean dapat melonggarkan izin untuk semua proses dalam domain httpd, bukan hanya satu situs.

Boolean tidak memperbaiki label file yang salah atau port yang belum dilabeli. Jika AVC menunjukkan target seperti `default_t` atau `user_home_t`, periksa label dengan `ls -Z` dan aturan `semanage fcontext`. Jika masalah ada pada port, gunakan `semanage port`. Jika tidak ada boolean yang cocok, kebijakan kustom adalah pilihan terakhir setelah analisis AVC.

> [!WARNING]
> Mengaktifkan boolean secara permanen memperluas izin layanan di seluruh sistem. Catat boolean yang diubah, alasan, dan cara mematikannya; tinjau kembali setelah perubahan aplikasi selesai.

## Checklist

- [ ] Boolean yang relevan ditemukan dengan `getsebool -a` atau `semanage boolean -l`.
- [ ] Nilai sebelum perubahan dicatat.
- [ ] `setsebool` tanpa `-P` dipakai untuk uji singkat.
- [ ] `setsebool -P` dipakai hanya untuk perubahan yang disetujui dan didokumentasikan.
- [ ] Label file dan port sudah diperiksa sebelum mengandalkan boolean.

Pelajaran terkait: [Guided Exercise: Boolean SELinux](/system-administration/174-guided-exercise-boolean-selinux), [Mengontrol Context File SELinux](/system-administration/171-mengontrol-context-file-selinux), dan [Menyelidiki dan Menyelesaikan Masalah SELinux](/system-administration/175-menyelidiki-dan-menyelesaikan-masalah-selinux).
