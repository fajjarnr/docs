# Menyesuaikan Kebijakan SELinux dengan Boolean

Kadang layanan memang perlu melakukan sesuatu yang tidak diizinkan kebijakan bawaan, misalnya membaca konten dari direktori home. Menulis modul kebijakan baru bukan satu-satunya jalan. Kebijakan targeted sering menyediakan saklar opsional yang disebut Boolean, sehingga perilaku bisa dinyalakan tanpa mengubah aturan inti.

## Boolean sebagai saklar opsional

Pengembang aplikasi menulis kebijakan targeted yang mendefinisikan perilaku yang diizinkan. Dalam kebijakan itu ia juga bisa memasukkan perilaku opsional yang hanya dinyalakan pada sistem tertentu bila memang diperbolehkan. Boolean SELinux menyalakan atau mematikan perilaku opsional tersebut, sehingga Anda dapat menyesuaikan kebijakan secara selektif.

Perilaku opsional bersifat khusus per aplikasi dan harus dicari serta dipilih untuk setiap layanan. Nyalakan Boolean yang paling sempit yang mendukung fitur yang benar-benar dipakai. Boolean tidak memperbaiki label file yang salah atau port yang belum dilabeli. Bila AVC menunjuk target seperti `default_t` atau `user_home_t`, periksa `ls -Z` dan `semanage fcontext` terlebih dahulu; bila masalah ada pada port, gunakan `semanage port`. Kebijakan kustom baru menjadi pilihan terakhir setelah analisis AVC.

## Dokumentasi Boolean per layanan

Setiap layanan mencatat Boolean-nya di halaman manual SELinux miliknya. Untuk Apache ada `httpd(8)` untuk layanan dan `httpd_selinux(8)` untuk kebijakannya. Halaman seperti itu menjelaskan jenis proses yang didukung, context file, dan perilaku apa saja yang bisa dinyalakan lewat Boolean. Halaman manual SELinux disediakan paket `selinux-policy-doc`.

Beberapa Boolean httpd yang sering dibahas:

| Boolean | Kegunaan |
| --- | --- |
| `httpd_enable_homedirs` | Konten dari direktori home pengguna |
| `httpd_can_network_connect` | Koneksi keluar dari httpd |
| `httpd_use_nfs` | Membaca konten di NFS |

`httpd_enable_homedirs` secara khusus mengatur pembagian direktori home melalui httpd. Direktori home pengguna biasanya hanya diakses saat ia login di sistem lokal, atau dibagikan lewat protokol seperti NFS. Secara bawaan direktori itu tidak dibagikan lewat https. Setelah Boolean dinyalakan, httpd boleh menyajikan direktori home yang berlabel `user_home_dir_t`, dan pengguna dapat mengelola filenya lewat browser.

## Membaca nilai dan nilai default

Gunakan `getsebool` untuk melihat Boolean yang tersedia beserta statusnya saat ini:

```bash
getsebool -a
getsebool -a | grep httpd
getsebool httpd_enable_homedirs
```

```text
abrt_anon_write --> off
abrt_handle_event --> off
abrt_upload_watch_anon_write --> on
...output omitted...
httpd_enable_homedirs --> off
```

Untuk melihat nilai persistent dan nilai default bersama deskripsinya, gunakan `semanage boolean -l`:

```bash
sudo semanage boolean -l | grep httpd_enable_homedirs
sudo semanage boolean -l -C
```

```text
httpd_enable_homedirs          (off   ,  off)  Allow httpd to enable homedirs
SELinux boolean                State  Default Description

httpd_enable_homedirs          (on   ,  off)  Allow httpd to enable homedirs
```

Pasangan di dalam tanda kurung adalah nilai saat ini dan nilai default. Opsi `-C` hanya menampilkan Boolean yang nilai sekarangnya berbeda dari nilai boot terakhir. Deskripsi menjadi lebih lengkap bila paket `selinux-policy-devel` terpasang.

## Mengubah nilai Boolean

`setsebool` mengubah keadaan runtime. Tanpa `-P`, nilai kembali ke nilai persistent setelah reboot:

```bash
sudo setsebool httpd_enable_homedirs on
getsebool httpd_enable_homedirs
sudo semanage boolean -l | grep httpd_enable_homedirs
```

```text
httpd_enable_homedirs --> on
httpd_enable_homedirs          (on   ,  off)  Allow httpd to enable homedirs
```

Tambahkan `-P` agar nilai ditulis ke berkas kebijakan dan bertahan setelah boot:

```bash
sudo setsebool -P httpd_enable_homedirs on
sudo semanage boolean -l | grep httpd_enable_homedirs
```

```text
httpd_enable_homedirs          (on   ,  on)  Allow httpd to enable homedirs
```

Setelah `-P`, perintah `semanage boolean -l -C` tetap menampilkan Boolean itu karena membandingkan nilai sekarang dengan nilai boot terakhir, bukan dengan nilai yang baru disimpan. Nilai `on` dan `off` boleh ditulis sebagai `1` dan `0`. Hanya pengguna istimewa yang boleh mengubah Boolean. Untuk mematikan kembali:

```bash
sudo setsebool -P httpd_enable_homedirs off
```

Perubahan Boolean berlaku langsung, sehingga httpd tidak perlu di-restart. Proses penulisan dengan `-P` dapat memakan waktu beberapa detik.

> [!WARNING]
> `setsebool -P` memperluas izin layanan di seluruh sistem dan efeknya permanen. Catat Boolean yang diubah, alasannya, dan cara mematikannya; tinjau ulang setelah perubahan aplikasi selesai.

Rujukan lanjutan: `booleans(8)`, `getsebool(8)`, `setsebool(8)`, `semanage(8)`, dan `semanage-boolean(8)`.

## Checklist

- [ ] Boolean yang relevan ditemukan dengan `getsebool -a`, `semanage boolean -l`, atau halaman manual `_selinux`.
- [ ] Nilai sebelum perubahan dicatat.
- [ ] `setsebool` tanpa `-P` dipakai untuk uji singkat.
- [ ] `setsebool -P` dipakai hanya untuk perubahan yang disetujui dan didokumentasikan.
- [ ] Label file dan port sudah diperiksa sebelum mengandalkan Boolean.

Pelajaran terkait: [Guided Exercise: Boolean SELinux](/system-administration/174-guided-exercise-boolean-selinux), [Mengontrol Context File SELinux](/system-administration/171-mengontrol-context-file-selinux), dan [Menyelidiki dan Menyelesaikan Masalah SELinux](/system-administration/175-menyelidiki-dan-menyelesaikan-masalah-selinux).
