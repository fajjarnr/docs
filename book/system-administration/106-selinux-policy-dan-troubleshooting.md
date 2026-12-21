# Policy, Boolean, dan Troubleshooting SELinux

Saat layanan ditolak di mode enforcing, perubahan kecil pada kebijakan sering cukup: label yang benar, satu boolean, atau aturan port. Pelajaran ini membahas `semanage`, boolean, dan cara menelusuri penolakan lewat audit log sebelum mengambil keputusan besar.

## Mendaftarkan label file dengan semanage

Direktori nonstandar seperti `/webapp` secara default tidak memiliki tipe `httpd_sys_content_t`. `restorecon` hanya mengembalikan file ke aturan yang terdaftar, jadi aturannya harus dibuat lebih dulu.

```bash
sudo semanage fcontext -a -t httpd_sys_content_t "/webapp(/.*)?"
sudo restorecon -Rv /webapp
sudo semanage fcontext -l | grep webapp
```

Contoh output (nilai dapat berbeda):

```text
$ sudo semanage fcontext -l | grep webapp
/webapp(/.*)?          all files          system_u:object_r:httpd_sys_content_t:s0
```

Ekspresi `(/.*)?` mencakup direktori dan seluruh isinya. Jika aturan sudah ada, gunakan `-m` untuk mengubahnya, bukan `-a`. Hindari `chcon`: perubahan itu tidak tercatat dalam kebijakan dan hilang saat relabel. Bandingkan dengan [Mode dan Context SELinux](/system-administration/105-selinux-mode-dan-context) yang membahas perbedaan DAC, MAC, dan domain transition.

Untuk melihat aturan yang berlaku pada sebuah path:

```bash
sudo matchpathcon /webapp
```

## Melabeli port dan boolean

Layanan hanya boleh mengikat port yang tipenya sesuai. Jika `httpd` diminta mendengarkan port 8080, tambahkan label port:

```bash
sudo semanage port -l | grep -w 8080
sudo semanage port -a -t http_port_t -p tcp 8080
sudo semanage port -l | grep http_port_t
```

Jika label sudah ada pada port lain, periksa dulu agar tidak bentrok. Hapus label yang tidak lagi dipakai dengan `semanage port -d -t http_port_t -p tcp 8080`. Perubahan port berlaku segera setelah layanan dijalankan ulang.

Boolean adalah saklar kebijakan untuk mengizinkan perilaku opsional tanpa menulis kebijakan baru. Cari boolean yang relevan:

```bash
getsebool -a | grep httpd
```

Contoh mengizinkan web server menghubungi layanan jaringan lain:

```bash
sudo setsebool -P httpd_can_network_connect on
getsebool httpd_can_network_connect
```

Contoh output (nilai dapat berbeda):

```text
$ getsebool httpd_can_network_connect
httpd_can_network_connect --> off
$ getsebool httpd_can_network_connect
httpd_can_network_connect --> on
```

Opsi `-P` membuat perubahan permanen. Tanpa `-P`, nilai kembali ke default setelah reboot. Aktifkan boolean hanya jika fitur itu memang dibutuhkan, bukan sebagai jalan pintas mengatasi masalah lain. Perencanaan boolean per layanan dibahas di [Merancang Kebijakan SELinux untuk Layanan](/system-administration/107-kebijakan-selinux-layanan).

## Menelusuri penolakan AVC

Saat akses ditolak, pesan AVC masuk ke audit log. Cari kejadian terbaru:

```bash
sudo ausearch -m avc -ts recent
sudo ausearch -m avc -ts today | aureport -f -i
```

Contoh output (nilai dapat berbeda):

```text
$ sudo ausearch -m avc -ts recent
----
time->Mon Dec 21 10:42:17 2026
type=AVC msg=audit(1792560137.412:253): avc:  denied  { read } for  pid=1123 comm="httpd" name="index.html" dev="vdb1" ino=131073 scontext=system_u:system_r:httpd_t:s0 tcontext=unconfined_u:object_r:user_tmp_t:s0 tclass=file permissive=0
$ sudo ausearch -m avc -ts today | aureport -f -i
File Report
===============================================
# date time file syscall success exe event
12/21/2026 10:42:17 /var/www/html/index.html open no /usr/sbin/httpd 253
```

Baca `denied`, `scontext` (type proses), `tcontext` (type target), dan `tclass`. Pada contoh, `httpd_t` mencoba membaca file `user_tmp_t`, jadi perbaikannya `restorecon`, bukan aturan baru.

Jika paket `setroubleshoot-server` terpasang, `sealert` menerjemahkan pesan menjadi saran:

```bash
sudo sealert -a /var/log/audit/audit.log
```

Contoh output (nilai dapat berbeda):

```text
$ sudo sealert -a /var/log/audit/audit.log
found 1 alerts in /var/log/audit/audit.log
SELinux is preventing httpd from read access on the file index.html.
You can generate a local policy module to allow this access.
```

Saran `sealert` juga menawarkan modul lokal. Jangan langsung menjalankannya; pahami sumber dan target AVC, lalu pilih perbaikan paling sempit.

Alur diagnosis yang aman mengulang langkah yang sama sampai tidak ada AVC baru:

```mermaid
flowchart TD
    A[Reproduksi akses yang ditolak] --> B[ausearch atau sealert baca AVC]
    B --> C{Tentukan jenis masalah}
    C -- Context file --> D[semanage fcontext lalu restorecon]
    C -- Port --> E[semanage port tambah label]
    C -- Boolean --> F[setsebool -P]
    D --> G[Uji ulang akses]
    E --> G
    F --> G
    G --> H{Masih ada AVC baru}
    H -- Ya --> B
    H -- Tidak --> I[Catat perubahan dan pastikan enforcing]
```

Perbaiki context dengan `restorecon`, port dengan `semanage port`, dan perilaku jaringan opsional dengan boolean. Hindari `setenforce 0` di produksi tanpa batas waktu.

> [!WARNING]
> Gunakan `setenforce 0` hanya untuk diagnosis terbatas waktu. Selama permissive, akses terlarang tetap berjalan dan hanya dicatat. Catat waktu perubahan dan kembalikan ke enforcing setelah perbaikan diterapkan.

## Relabel, audit2allow, dan peringatan

Kadang seluruh filesystem perlu dilabeli ulang, misalnya setelah migrasi image atau perubahan kebijakan besar. Tandai dengan file penanda:

```bash
sudo touch /.autorelabel
sudo reboot
```

Relabel berjalan saat boot dan bisa memakan waktu pada disk besar. Jika sebelumnya `SELINUX=disabled` dan sekarang `enforcing`, relabel biasanya diperlukan agar label konsisten.

Alat `audit2allow` dan `audit2why` dapat membantu memahami penolakan atau menyusun draf kebijakan:

```bash
sudo ausearch -m avc -ts recent | audit2allow
sudo ausearch -m avc -ts recent | audit2allow -M myapp
less myapp.te
```

Output `audit2allow` adalah izin yang diusulkan berdasarkan AVC, bukan bukti bahwa izin itu aman. Jika terpaksa memasang kebijakan kustom, baca file `.te` dan tolak aturan yang terlalu luas, misalnya akses ke seluruh `user_home_t` atau `etc_t`.

> [!CAUTION]
> Jangan memasang aturan hasil `audit2allow` secara buta dengan `semodule -i`, dan jangan menggunakan `semodule -r` atau `semodule -B` tanpa pemahaman. Kebijakan kustom berlaku untuk seluruh sistem dan dapat melonggarkan proteksi untuk semua layanan. Uji di lab dan dokumentasikan alasannya.

Jangan menonaktifkan SELinux permanen untuk satu layanan atau memakai `chcon` sebagai solusi tetap.

> [!TIP]
> Sebelum mengubah apa pun, jalankan `sudo ausearch -m avc -ts recent -i` untuk melihat AVC dengan nama user dan grup yang mudah dibaca.

## Ringkasan

Gunakan `semanage fcontext` untuk label file, `semanage port` untuk port, dan `setsebool -P` untuk boolean. Saat ada penolakan, telusuri dengan `ausearch`, `aureport`, dan `sealert` sebelum mengubah apa pun. Pilih perbaikan paling sempit yang menyelesaikan masalah, dan simpan kebijakan kustom sebagai pilihan terakhir yang ditinjau.

Pelajaran terkait: [Mode dan Context SELinux](/system-administration/105-selinux-mode-dan-context), [Merancang Kebijakan SELinux untuk Layanan](/system-administration/107-kebijakan-selinux-layanan), dan [Lab 22: Menjalankan Layanan di Port Nonstandar](/system-administration/109-lab-22-layanan-selinux).
