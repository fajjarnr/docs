# Special Bits dan ACL

Model izin dasar hanya mengenal satu pemilik dan satu grup. Di beberapa situasi, RHEL 9 menyediakan special bit untuk perilaku khusus dan Access Control List (ACL) untuk izin yang lebih rinci. Pelajaran ini membahas setuid, setgid, sticky bit, serta cara memakai `getfacl` dan `setfacl` pada direktori bersama.

## Special bit: setuid, setgid, sticky

Setuid (`s` pada owner) membuat program berjalan dengan identitas pemilik file, bukan user yang menjalankannya. Contohnya `passwd` yang dimiliki root agar user biasa bisa mengubah password. Setuid adalah risiko keamanan serius bila dipasang pada program yang bisa dieksploitasi, jadi jangan memasangnya sembarangan.

Setgid (`s` pada group) punya dua arti. Pada file executable, program berjalan dengan grup pemilik file. Pada direktori, file baru di dalamnya mewarisi grup direktori tersebut, bukan grup primer pembuatnya. Ini berguna untuk direktori kerja bersama.

```bash
chgrp developers /srv/shared
chmod 2775 /srv/shared
chmod g+s /srv/shared
```

Sticky bit (`t`) pada direktori membuat file hanya bisa dihapus oleh pemiliknya, pemilik direktori, atau root. Ini dipakai di `/tmp`.

```bash
chmod 1777 /srv/temp
ls -ld /tmp
drwxrwxrwt. 12 root root 4096 Jan 10 09:00 /tmp
```

## ACL dengan getfacl dan setfacl

Izin klasik hanya mengenal satu owner dan satu group. Jika satu user dari grup lain perlu akses khusus tanpa mengubah grup file, gunakan ACL. Filesystem RHEL 9 umumnya sudah mendukung ACL secara default.

```bash
getfacl /srv/shared/laporan.txt
setfacl -m u:citra:rw /srv/shared/laporan.txt
setfacl -m g:auditors:r /srv/shared/laporan.txt
setfacl -x u:citra /srv/shared/laporan.txt
setfacl -b /srv/shared/laporan.txt
```

Opsi `-m` menambah atau mengubah entri, `-x` menghapus entri tertentu, dan `-b` menghapus semua ACL. Setelah ACL dipasang, `ls -l` menampilkan tanda `+` setelah permission. `getfacl` menunjukkan entri lengkap termasuk mask. Mask membatasi izin efektif entri grup dan named user, jadi periksa hasil `getfacl` setelah mengubahnya.

## Direktori bersama tim

Untuk direktori bersama, kombinasi setgid dan default ACL biasanya paling rapi. Setgid menjaga agar file baru mewarisi grup direktori, sedangkan default ACL memberi izin yang tepat untuk grup atau user tambahan. Opsi `-d` pada `setfacl` menetapkan default ACL yang diwarisi file baru di dalam direktori.

```bash
chgrp developers /srv/shared
chmod 2770 /srv/shared
setfacl -d -m g:developers:rwx /srv/shared
setfacl -d -m u:citra:rx /srv/shared
getfacl /srv/shared
```

Perhatikan bahwa default ACL hanya berlaku untuk file baru, bukan file lama. Jika direktori sudah berisi file, periksa dan sesuaikan ACL file lama secara terpisah.

## Memverifikasi perubahan

Sebelum mengubah izin di server produksi, catat kondisi awal dengan `ls -l` dan `getfacl`, lalu uji dari user yang bersangkutan dengan `su -` atau `sudo -u`. Izin yang terlihat benar di layar belum tentu sesuai harapan ketika diuji dari identitas yang sebenarnya.

```bash
sudo -u citra cat /srv/shared/laporan.txt
sudo -u auditors ls -l /srv/shared
```

## Ringkasan

- Setuid dan setgid mengubah identitas proses; setgid pada direktori menjaga grup file baru.
- Sticky bit melindungi file di direktori bersama seperti `/tmp`.
- Gunakan ACL untuk memberi akses user atau grup tambahan tanpa mengubah struktur grup.
- Selalu periksa `getfacl` dan uji dari identitas sebenarnya sebelum dan sesudah perubahan.
