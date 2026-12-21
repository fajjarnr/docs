# Mengelola Akun Grup Lokal

Grup menyederhanakan pemberian akses kepada banyak user sekaligus. Alih-alih memberi izin satu per satu, administrator memberi izin pada grup lalu memasukkan user yang berhak. RHEL 9 menyediakan alat baris perintah untuk membuat, mengubah, menghapus, dan mengelola anggota grup; antarmuka grafis Users juga ada, tetapi Red Hat menyarankan perintah agar hasilnya konsisten dan mudah diautomasi.

## Database grup dan dua jenis keanggotaan

Grup lokal tercatat di `/etc/group` dengan format `nama:x:GID:anggota`. Kolom anggota hanya berisi anggota tambahan. User yang memakai grup itu sebagai grup primer tidak ditulis di sana. `/etc/gshadow` menyimpan password grup dan administrator grup, meskipun fasilitas ini jarang dipakai.

```bash
getent group pengembang
getent group wheel
id wulan
groups wulan
```

```text
pengembang:x:1002:wulan,pandu
wheel:x:10:wulan
```

Setiap user memiliki satu grup primer, yang tercantum di `/etc/passwd`, dan boleh memiliki banyak grup tambahan, yang tercantum di `/etc/group`. Untuk akses file, tidak ada perbedaan antara keduanya: bila user termasuk salah satu grup yang diberi izin, ia mendapat izin itu. Perbedaan muncul hanya saat user membuat file. Pemilik grup untuk file baru diambil dari grup primer, kecuali ada opsi yang menimpanya. Karena itu grup primerlah yang menentukan kepemilikan awal, sedangkan grup tambahan menentukan akses.

## Membuat grup dengan groupadd

Tanpa opsi, `groupadd` mengambil GID kosong berikutnya dari rentang `GID_MIN` sampai `GID_MAX` di `/etc/login.defs`. Nilainya biasanya lebih besar daripada semua GID yang sudah ada, walaupun ada GID rendah yang kosong. Opsi `-g` menentukan GID secara eksplisit, sedangkan `-r` membuat grup sistem dari rentang `SYS_GID_MIN` sampai `SYS_GID_MAX`.

```bash
sudo groupadd pengembang
sudo groupadd -g 2000 qa
sudo groupadd -r layanan
tail -n 3 /etc/group
```

```text
pengembang:x:1003:
qa:x:2000:
layanan:x:988:
```

Karena user private group mendapat GID 1000 ke atas, sebagian administrator menyisihkan rentang tersendiri untuk grup tambahan. Pemisahan itu sebenarnya tidak perlu: UID user dan GID primer tidak harus sama.

## Mengubah nama dan GID

`groupmod -n` mengganti nama grup, sedangkan `groupmod -g` mengganti GID. Keduanya tidak menyentuh file yang sudah ada.

```bash
sudo groupmod -n devs pengembang
sudo groupmod -g 2001 devs
getent group devs
```

```text
devs:x:2001:
```

Mengubah GID tidak otomatis mengubah kepemilikan file lama. File yang masih menyimpan GID lama akan menampilkan angka tanpa nama sampai diperbarui dengan `chgrp`. Periksa file terkait sebelum mengubah GID.

## Mengelola anggota grup

Perubahan keanggotaan dilakukan lewat perintah user. `usermod -g` mengganti grup primer, sementara `usermod -aG` menambahkan grup tambahan. Tanpa `-a`, daftar grup tambahan lama dihapus dan diganti seluruhnya.

```console
[root@host ~]# id pandu
uid=1006(pandu) gid=1008(pandu) groups=1008(pandu)
[root@host ~]# usermod -g devs pandu
[root@host ~]# id pandu
uid=1006(pandu) gid=2001(devs) groups=2001(devs)
[root@host ~]# usermod -aG qa wulan
[root@host ~]# id wulan
uid=1007(wulan) gid=1009(wulan) groups=1009(wulan),2000(qa)
```

`gpasswd` menawarkan cara lain untuk satu grup. Opsi `-a` menambahkan satu user, `-d` mengeluarkannya, dan `-M` mengganti seluruh daftar anggota, jadi opsi terakhir perlu kehati-hatian.

```bash
sudo gpasswd -a pandu devs
sudo gpasswd -d pandu devs
id -nG wulan
getent group devs
```

Keanggotaan dibaca saat login. Agar perubahan berlaku di sesi yang sedang terbuka, logout lalu login kembali, atau pakai `newgrp` untuk membuka shell dengan grup tertentu sebagai grup primer sementara.

```bash
newgrp devs
id -nG
exit
```

Bila keluar dan login lagi, grup primer kembali ke nilai semula. `newgrp` berguna saat Anda hendak membuat sejumlah file dan ingin semuanya langsung dimiliki oleh grup bersama.

## Menghapus grup

`groupdel` mencabut grup dari database. Grup tidak bisa dihapus selama masih menjadi grup primer seorang user; perintah akan menolak. Bila grup hanya dipakai sebagai grup tambahan, penghapusan berhasil dan keanggotaan tambahan ikut hilang. Sama seperti `userdel`, carilah dulu file yang dimiliki grup sebelum menghapusnya.

```bash
getent group devs
find / -xdev -gid 2001 -ls 2>/dev/null
sudo groupdel devs
```

File milik grup yang dihapus tetap menyimpan GID numerik tanpa nama.

> [!WARNING]
> `groupdel` langsung menghapus grup tanpa konfirmasi. Pastikan grup bukan grup primer user dan tidak ada file penting yang bergantung pada GID tersebut.

## Memeriksa keanggotaan

Gunakan `getent group`, `id`, dan `groups` untuk memverifikasi hasil.

```bash
getent group | awk -F: '$3 >= 1000 {print $1, $3, $4}'
id wulan
```

> [!TIP]
> Untuk menambah beberapa user ke grup yang sama sekaligus, `gpasswd -M wulan,pandu,eka devs` lebih ringkas, tetapi ingat bahwa opsi ini mengganti seluruh daftar anggota yang ada.

## Referensi

Man page `group`(5), `groupadd`(8), `groupdel`(8), dan `usermod`(8).

## Checklist

- [ ] Membuat grup dengan `groupadd` dan memeriksa hasilnya dengan `getent group`.
- [ ] Menambah anggota dengan `usermod -aG` atau `gpasswd -a`.
- [ ] Memahami bahwa perubahan keanggotaan berlaku setelah login ulang atau `newgrp`.
- [ ] Memeriksa file dengan GID terkait sebelum mengubah GID atau menghapus grup.
- [ ] Menghapus grup hanya setelah memastikan bukan grup primer user.

Pelajaran terkait: [Menjelaskan Konsep User dan Grup](/system-administration/038-menjelaskan-konsep-user-dan-grup), [Guided Exercise: Mengelola Grup Lokal](/system-administration/045-guided-exercise-mengelola-grup-lokal), dan [Mengelola Akun User Lokal](/system-administration/042-mengelola-akun-user-lokal).
