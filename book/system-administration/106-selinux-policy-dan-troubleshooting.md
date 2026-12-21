# Policy, Boolean, dan Troubleshooting SELinux

Saat layanan ditolak di mode enforcing, perubahan kecil pada kebijakan sering cukup: label yang benar, satu boolean, atau aturan port. Lesson ini membahas `semanage`, boolean, dan cara menelusuri penolakan lewat audit log sebelum mengambil keputusan besar.

## Mendaftarkan label file dengan semanage

Direktori nonstandar seperti `/webapp` secara default tidak memiliki tipe `httpd_sys_content_t`. `restorecon` hanya mengembalikan file ke aturan yang terdaftar, jadi aturannya harus dibuat lebih dulu.

```bash
sudo semanage fcontext -a -t httpd_sys_content_t "/webapp(/.*)?"
sudo restorecon -Rv /webapp
sudo semanage fcontext -l | grep webapp
```

Ekspresi `(/.*)?` mencakup direktori dan seluruh isinya. Jika aturan sudah ada, gunakan `-m` untuk mengubahnya, bukan `-a`. Hindari `chcon`: perubahan itu tidak tercatat dalam kebijakan dan hilang saat relabel.

Untuk melihat aturan yang berlaku pada sebuah path:

```bash
sudo matchpathcon /webapp
```

## Melabeli port dan boolean

Layanan hanya boleh mengikat port yang tipenya sesuai. Jika `httpd` diminta mendengarkan port 8080, tambahkan label port:

```bash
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

Opsi `-P` membuat perubahan permanen. Tanpa `-P`, nilai kembali ke default setelah reboot. Aktifkan boolean hanya jika fitur itu memang dibutuhkan, bukan sebagai jalan pintas mengatasi masalah lain.

## Menelusuri penolakan AVC

Saat akses ditolak, pesan AVC masuk ke audit log. Cari kejadian terbaru:

```bash
sudo ausearch -m avc -ts recent
sudo ausearch -m avc -ts today | aureport -f -i
```

Jika paket `setroubleshoot-server` terpasang, `sealert` menerjemahkan pesan menjadi saran:

```bash
sudo sealert -a /var/log/audit/audit.log
```

Alur diagnosis yang aman: baca `sealert`, pahami tipe sumber dan target, lalu pilih perbaikan paling sempit. Masalah context file? Gunakan `restorecon`. Masalah port? Gunakan `semanage port`. Perilaku jaringan opsional? Periksa boolean. Hindari `setenforce 0` di produksi tanpa batas waktu.

## Relabel dan peringatan

Kadang seluruh filesystem perlu dilabeli ulang, misalnya setelah migrasi image atau perubahan kebijakan besar. Tandai dengan file penanda:

```bash
sudo touch /.autorelabel
sudo reboot
```

Relabel berjalan saat boot dan bisa memakan waktu pada disk besar. Jangan berharap server langsung kembali. Jika sebelumnya `SELINUX=disabled` dan sekarang `enforcing`, relabel biasanya diperlukan agar label konsisten.

Peringatan penting:

- Jangan menonaktifkan SELinux permanen hanya untuk satu layanan.
- Jangan memakai `chcon` sebagai solusi tetap.
- Jangan mengedit file di `/etc/selinux` tanpa memahami skema kebijakan.
- Uji perubahan context dan port di lingkungan nonproduksi lebih dulu.
- Simpan catatan setiap boolean dan aturan yang ditambahkan.

## Ringkasan

Gunakan `semanage fcontext` untuk label file, `semanage port` untuk port, dan `setsebool -P` untuk boolean. Saat ada penolakan, telusuri dengan `ausearch` dan `sealert` sebelum mengubah apa pun. Pilih perbaikan paling sempit yang menyelesaikan masalah.
