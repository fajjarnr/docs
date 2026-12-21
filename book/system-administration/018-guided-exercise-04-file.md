# Guided Exercise 04: Mengelola File

Pada latihan ini Anda membangun, menautkan, mencari, dan membersihkan file di direktori kerja pribadi. Semua perintah aman dijalankan sebagai user biasa.

## Tujuan

- Membuat direktori dan file, menyalin, memindahkan, serta mengganti nama.
- Membedakan hard link dan symbolic link lewat perilaku dan inode.
- Mencari file berdasarkan nama, tipe, dan waktu.
- Memeriksa metadata dengan `ls` dan `stat`, lalu menghapus dengan aman.

## Persiapan

Login sebagai user biasa. Buat direktori latihan baru:

```bash
mkdir -p ~/latihan-04
cd ~/latihan-04
```

Jika direktori itu sudah ada dari percobaan sebelumnya, periksa isinya dengan `ls -la ~/latihan-04` sebelum menghapus apa pun.

## Langkah

### Langkah 1: Buat, salin, dan pindahkan

```bash
mkdir -p proyek/konfigurasi proyek/catatan
echo "server=lab01" > proyek/konfigurasi/app.conf
cp proyek/konfigurasi/app.conf proyek/catatan/app.conf.salinan
mv proyek/catatan/app.conf.salinan proyek/catatan/app.conf.backup
touch -d '2026-12-01 10:00' proyek/catatan/app.conf.backup
ls -l proyek/konfigurasi proyek/catatan
```

Salinan berada di direktori catatan dengan nama backup dan timestamp lampau.

### Langkah 2: Hard link dan symbolic link

```bash
ln proyek/konfigurasi/app.conf proyek/konfigurasi/app.conf.hard
ln -s ../konfigurasi/app.conf proyek/catatan/app.conf.link
ls -li proyek/konfigurasi proyek/catatan
```

Nomor inode `app.conf` dan `app.conf.hard` harus sama. Symlink memiliki inode sendiri dan tampil dengan tanda `->`. Uji perilakunya:

```bash
rm proyek/konfigurasi/app.conf.hard
rm proyek/konfigurasi/app.conf
cat proyek/catatan/app.conf.link
ls -l proyek/catatan
```

Perintah `cat` sekarang gagal dengan pesan `No such file or directory` karena target symlink sudah dihapus. Ini perilaku yang diharapkan.

### Langkah 3: Cari dan periksa metadata

```bash
find ~/latihan-04 -type f
find ~/latihan-04 -type l
find ~/latihan-04 -type f -newermt '2026-12-01'
stat proyek/catatan/app.conf.backup
file proyek/catatan/app.conf.link
```

`find -type l` menemukan symlink rusak, `-newermt` menemukan file yang lebih baru dari tanggal yang diberikan, dan `stat` menampilkan ukuran, izin, serta waktu.

### Langkah 4: Bersihkan

```bash
rm -i proyek/catatan/app.conf.backup
rm proyek/catatan/app.conf.link
rmdir proyek/konfigurasi
find ~/latihan-04
```

Jawab `y` pada `rm -i`. `rmdir` hanya berhasil bila direktori kosong, sehingga berfungsi sebagai pengaman.

## Verifikasi

Jalankan `find ~/latihan-04 -ls`. Hasil yang diharapkan: `proyek/konfigurasi` sudah tidak ada, `app.conf.backup` dan symlink sudah terhapus, sehingga yang tersisa hanya direktori `proyek/catatan` yang kosong. Jika symlink masih ada, berarti langkah penghapusan terlewat.

## Troubleshooting

Jika `ln` melaporkan file sudah ada, periksa dengan `ls -l` dan hapus nama yang bentrok. Untuk symlink, hapus dengan `rm`, bukan `rm -r`. Jika `find -newermt` tidak menemukan apa pun, berarti timestamp file lebih tua dari tanggal yang dipakai.
