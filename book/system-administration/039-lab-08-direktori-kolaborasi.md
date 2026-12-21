# Lab 08: Direktori Kolaborasi Tim

Lab ini meminta Anda merancang direktori kolaborasi untuk satu departemen dari kebutuhan bisnis, bukan dari daftar perintah. Lab ini menggabungkan konsep [Permission Dasar dan Umask](/system-administration/035-permission-dasar), [Special Bits dan ACL](/system-administration/036-special-bits-dan-acl), dan [Merancang Permission Direktori Bersama](/system-administration/037-permission-direktori-bersama). Selesaikan di mesin virtual RHEL 9 dengan akses sudo dan snapshot terbaru sebelum mengubah kepemilikan atau mode direktori.

## Tujuan dan prasyarat

Anda akan membuat direktori `/srv/kolaborasi` untuk tim `tim_produk` yang beranggotakan `nadiau` dan `prasetyou`. Ada satu user di luar tim, `tamuu`, yang tidak boleh mengakses direktori. Semua akun dibuat sementara untuk lab. Tujuan lab: memenuhi kebutuhan akses, menguji dari beberapa identitas, dan mendokumentasikan cara menambah serta mengeluarkan anggota.

## Skenario dan kebutuhan

Aturan akses yang harus dipenuhi:

- Hanya anggota `tim_produk` yang bisa masuk, melihat isi, dan membuat file di `/srv/kolaborasi`.
- File dan subdirektori baru harus otomatis dimiliki grup `tim_produk`.
- Anggota boleh membaca dan menulis file anggota lain.
- Anggota tidak boleh menghapus atau mengganti nama file milik anggota lain, tetapi pemilik file boleh menghapus file sendiri.
- User di luar grup tidak boleh membaca daftar isi, membuka file, atau membuat file, meskipun mengetahui nama file.
- User anggota yang memakai shell bash mendapat umask yang membuat file baru dapat ditulis grup tetapi tidak terbaca other.

Anda bebas memilih kombinasi bit dan ACL. Ingat bahwa default ACL tidak mengubah file lama, dan sticky bit hanya membatasi penghapusan atau penggantian nama.

## Tugas

1. Buat grup, dua user anggota dengan home directory dan shell bash, serta satu user luar. Atur password sementara untuk masing-masing.
2. Siapkan `/srv/kolaborasi` dengan kepemilikan, mode, setgid, dan sticky bit yang memenuhi aturan. Jika memakai default ACL, pastikan entri default untuk other tertutup.
3. Terapkan umask yang sesuai untuk anggota tim. Anda bisa menaruhnya di `/etc/profile.d/` dengan syarat keanggotaan grup, atau membatasi pada profil shell masing-masing anggota. Jelaskan pilihan Anda di catatan lab.
4. Uji skenario berikut dari identitas yang berbeda: `nadiau` membuat file dan menulis isi; `prasetyou` membaca dan menambahkan isi file tersebut; `prasetyou` mencoba menghapus file milik `nadiau`; `nadiau` menghapus file miliknya sendiri; `tamuu` mencoba melihat, membaca, dan membuat file.
5. Catat langkah offboarding: apa yang terjadi pada file milik anggota yang dikeluarkan dari grup, dan bagaimana Anda menjaga aksesnya tetap sesuai aturan.

## Kriteria verifikasi dan bukti

Kumpulkan keluaran perintah dan catatan hasil setiap pengujian. Pemeriksaan yang disarankan:

```bash
getent group tim_produk
id nadiau prasetyou tamuu
ls -ld /srv/kolaborasi
getfacl -p /srv/kolaborasi
ls -l /srv/kolaborasi
sudo -u tamuu ls /srv/kolaborasi
sudo -u tamuu cat /srv/kolaborasi/<nama-file>
```

Contoh output (nilai dapat berbeda):

```text
$ getent group tim_produk
tim_produk:x:1001:nadiau,prasetyou
$ ls -ld /srv/kolaborasi
drwxrws--T. 2 root tim_produk 6 Dec 21 09:00 /srv/kolaborasi
$ sudo -u tamuu ls /srv/kolaborasi
ls: cannot open directory '/srv/kolaborasi': Permission denied
```

> [!TIP]
> Simpan bukti `ls -l`, `getfacl`, dan hasil uji `sudo -u` sebelum membersihkan lab agar keputusan izin dapat diaudit.

Kriteria lulus: semua pemeriksaan akses sesuai aturan, file baru bergrup `tim_produk`, mode file baru tidak memberi izin kepada other, deletion oleh bukan pemilik gagal, dan tidak ada pesan kesalahan yang tidak Anda jelaskan. Sertakan bukti bahwa anggota yang dikeluarkan dari grup kehilangan akses setelah login baru, sementara file miliknya tetap ada untuk dipindahkan kepemilikannya.

## Tantangan dan pembersihan

Sebagai tantangan, tambahkan grup `auditor` dengan akses baca saja ke isi direktori tanpa hak tulis atau hapus, lalu buktikan `auditor` tidak bisa membuat atau menghapus file. Anda perlu menggabungkan ACL dengan sticky bit dan memastikan named user atau grup tidak melewati aturan tersebut.

Setelah selesai, simpan catatan keputusan izin, lalu bersihkan objek lab:

> [!CAUTION]
> Pembersihan memakai `sudo rm -rf /srv/kolaborasi` dan `sudo userdel -r`. Pastikan tidak ada data atau akun nyata di dalam path dan nama tersebut sebelum menjalankannya.

```bash
sudo rm -rf /srv/kolaborasi
sudo rm -f /etc/profile.d/<nama-file-umask>.sh
sudo userdel -r nadiau
sudo userdel -r prasetyou
sudo userdel -r tamuu
sudo groupdel tim_produk
```

Jika kelompok `auditor` dibuat, pastikan tidak ada file tersisa yang masih merujuk grup tersebut sebelum `groupdel`.

Pelajaran terkait: [Permission Dasar dan Umask](/system-administration/035-permission-dasar), [Special Bits dan ACL](/system-administration/036-special-bits-dan-acl), dan [Merancang Permission Direktori Bersama](/system-administration/037-permission-direktori-bersama).
