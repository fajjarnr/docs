# Mengelola Akun Grup Lokal

Grup menyederhanakan pemberian akses ke banyak user sekaligus. Alih-alih memberi permission ke setiap akun, administrator memberi permission ke grup lalu memasukkan user yang berhak ke grup tersebut. Pelajaran ini membahas pembuatan, perubahan, penambahan anggota, dan penghapusan grup lokal di RHEL 9.

## Database grup

Grup lokal tercatat di `/etc/group` dengan format `nama:x:GID:anggota`. Kolom anggota hanya memuat anggota tambahan; user yang memakai grup tersebut sebagai grup primer tidak dicantumkan di sana. `/etc/gshadow` menyimpan password grup dan administrator grup, meskipun fitur ini jarang dipakai.

```bash
getent group developers
getent group wheel
id rani
groups rani
```

Contoh output (nilai dapat berbeda):

```text
developers:x:1002:rani,budi
wheel:x:10:rani
```

## Membuat dan mengubah grup

`groupadd` membuat grup baru dengan GID berikutnya yang tersedia. Opsi `-g` menentukan GID secara eksplisit, sedangkan `-r` membuat grup sistem dengan GID rendah. `groupmod` mengubah nama atau GID grup yang sudah ada.

```bash
sudo groupadd developers
sudo groupadd -g 2000 qa
sudo groupmod -n devs developers
sudo groupmod -g 2001 devs
getent group devs
```

Mengubah GID tidak otomatis mengubah kepemilikan file lama. File yang sebelumnya dimiliki grup dengan GID lama akan menampilkan GID numerik tanpa nama sampai kepemilikannya diperbarui dengan `chgrp`. Periksa file terkait sebelum mengubah GID.

## Menambah dan menghapus anggota

`usermod -aG` menambahkan user ke grup tambahan tanpa menghapus keanggotaan lain. `gpasswd -a` melakukan hal serupa untuk satu grup, sedangkan `gpasswd -d` mengeluarkan user dari grup. Opsi `gpasswd -M` mengganti seluruh daftar anggota, jadi gunakan dengan hati-hati.

```bash
sudo usermod -aG developers rani
sudo gpasswd -a budi developers
sudo gpasswd -d budi developers
id -nG rani
getent group developers
```

Keanggotaan grup dibaca saat login. Agar perubahan berlaku di sesi yang sedang terbuka, logout lalu login kembali, atau jalankan `newgrp developers` untuk memulai shell dengan grup tersebut sebagai grup primer sementara. Keluar dari shell tersebut dengan `exit` untuk kembali ke grup sebelumnya.

```bash
newgrp developers
id -nG
exit
```

## Menghapus grup

`groupdel` menghapus grup dari database. Grup tidak dapat dihapus selama masih menjadi grup primer salah satu user; `groupdel` akan menolak dengan pesan bahwa grup tersebut adalah grup primer user. Jika grup hanya dipakai sebagai grup tambahan, penghapusan tetap berhasil dan keanggotaan tambahan ikut hilang.

File milik grup yang dihapus tetap menyimpan GID numerik dan tidak memiliki nama grup. Cari file tersebut sebelum menghapus grup bila kepemilikannya masih penting.

```bash
getent group developers
find / -xdev -gid 1002 -ls 2>/dev/null
sudo groupdel developers
```

> [!WARNING]
> `groupdel` langsung menghapus grup tanpa konfirmasi. Pastikan grup bukan grup primer user dan tidak ada file penting yang bergantung pada GID tersebut.

## Memeriksa keanggotaan

Gunakan `getent group`, `id`, dan `groups` untuk memverifikasi perubahan. Daftar grup manusia dapat disaring dengan GID 1000 ke atas.

```bash
getent group | awk -F: '$3 >= 1000 {print $1, $3, $4}'
id rani
```

> [!TIP]
> Untuk menambah beberapa user ke grup yang sama, `gpasswd -M user1,user2,user3 developers` lebih ringkas, tetapi ingat bahwa opsi ini mengganti seluruh daftar anggota yang ada.

## Checklist

- [ ] Membuat grup dengan `groupadd` dan memeriksa hasilnya dengan `getent group`.
- [ ] Menambah anggota dengan `usermod -aG` atau `gpasswd -a`.
- [ ] Memahami bahwa perubahan keanggotaan berlaku setelah login ulang atau `newgrp`.
- [ ] Memeriksa file dengan GID terkait sebelum mengubah GID atau menghapus grup.
- [ ] Menghapus grup hanya setelah memastikan bukan grup primer user.

Pelajaran terkait: [Menjelaskan Konsep User dan Grup](/system-administration/038-menjelaskan-konsep-user-dan-grup), [Guided Exercise: Mengelola Grup Lokal](/system-administration/045-guided-exercise-mengelola-grup-lokal), dan [Mengelola Akun User Lokal](/system-administration/042-mengelola-akun-user-lokal).
