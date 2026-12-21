# Manipulasi File Dasar

Administrator menghabiskan banyak waktu dengan file dan direktori: menyalin konfigurasi, memindahkan log, membuat struktur direktori, dan membersihkan file lama. Pelajaran ini membahas perintah dasar beserta opsi yang aman dipakai di RHEL 9.

## Membuat File dan Direktori

`mkdir` membuat direktori. Opsi `-p` membuat induk yang belum ada sekaligus, dan tidak gagal bila direktori sudah ada:

```bash
mkdir -p ~/latihan/konfigurasi/backup
touch ~/latihan/catatan.txt
```

`touch` membuat file kosong atau memperbarui waktu modifikasi file yang sudah ada. Untuk menulis isi, Anda memakai redirection atau editor teks. Sebelum memindahkan atau menghapus sesuatu, pastikan posisi kerja dan nama target:

```bash
pwd
ls -la ~/latihan
```

## Menyalin dan Memindahkan

`cp` menyalin file, sedangkan `mv` memindahkan atau mengganti nama:

```bash
cp /etc/hosts ~/latihan/hosts.salinan
cp -a /etc/ssh ~/latihan/ssh-backup
mv ~/latihan/catatan.txt ~/latihan/catatan-lama.txt
mv ~/latihan/hosts.salinan /tmp/
```

Opsi `-a` pada `cp` mempertahankan izin, kepemilikan, timestamp, dan menyalin secara rekursif. Di RHEL, `cp -a` berguna untuk backup konfigurasi karena metadata ikut terjaga. Opsi `-i` meminta konfirmasi sebelum menimpa file yang sudah ada.

Perhatikan perbedaan menyalin direktori dengan dan tanpa garis miring di akhir path. Untuk menghindari kebingungan, gunakan pola `cp -a sumber/ tujuan/` secara konsisten dan periksa hasilnya dengan `ls`. Jika tujuan sudah ada, `cp` bisa menyalin direktori ke dalam direktori tersebut, bukan menggantinya.

## Menghapus dengan Aman

`rm` menghapus file, `rmdir` menghapus direktori kosong, dan `rm -r` menghapus direktori beserta isinya. Di RHEL tidak ada tempat sampah: file yang dihapus langsung hilang dari filesystem.

```bash
rm ~/latihan/catatan-lama.txt
rm -i ~/latihan/hosts.salinan
rmdir ~/latihan/kosong
rm -r ~/latihan/tmp
```

Gunakan `-i` untuk konfirmasi interaktif. Hindari `rm -rf` kecuali benar-benar yakin. Perintah seperti `rm -rf /` atau `rm -rf ~/` tidak bisa dibatalkan. Sebelum menghapus direktori rekursif, periksa isinya:

```bash
ls -la ~/latihan/tmp
find ~/latihan/tmp -maxdepth 2
```

Jika ragu, pindahkan dulu ke lokasi sementara dengan `mv`. Ini memberi waktu berpikir tanpa risiko kehilangan data.

## Operasi Rekursif dan Wildcard

Operasi rekursif seperti `cp -r`, `rm -r`, `chown -R`, dan `chmod -R` menyentuh banyak file sekaligus. Biasakan memeriksa target sebelum menjalankannya, terutama saat memakai wildcard:

```bash
echo rm -r ~/latihan/*
ls -la ~/latihan
```

Menjalankan `echo` dengan perintah yang sama menunjukkan apa yang akan dieksekusi shell setelah globbing. Untuk pekerjaan sebagai root, ketik path lengkap dan hindari direktori yang tidak Anda kenali. Periksa juga apakah direktori merupakan mount point atau berisi data milik layanan lain.

## Checklist

- Pastikan posisi kerja dan target dengan `pwd` serta `ls` sebelum menyalin atau menghapus.
- Gunakan `cp -a` untuk backup konfigurasi dan `cp -i` saat menimpa file manual.
- Uji wildcard dengan `echo` sebelum menjalankan `rm` rekursif.
- Jangan pernah menjalankan `rm -rf` pada path yang belum Anda periksa isinya.
