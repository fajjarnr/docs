# Mengelola File dengan Alat Command Line

Administrator menghabiskan banyak waktu untuk membuat direktori, menyalin konfigurasi, memindahkan log, dan menghapus file lama. Semua pekerjaan itu tersedia di command line, lebih cepat diulang, dan mudah dicatat dalam skrip. Pelajaran ini membahas perintah dasar beserta opsi yang aman dipakai di RHEL 9.

## Membuat direktori dan file

`mkdir` membuat direktori. Opsi `-p` membuat direktori induk yang belum ada sekaligus dan tidak gagal bila direktori tujuan sudah ada. `touch` membuat file kosong atau memperbarui waktu modifikasi file yang sudah ada.

```bash
mkdir -p ~/latihan/konfigurasi/backup
touch ~/latihan/catatan.txt
ls -la ~/latihan
```

Contoh output (nilai dapat berbeda):

```text
total 0
drwxr-xr-x. 3 andi andi 17 Dec 21 09:05 .
drwx------. 5 andi andi 74 Dec 21 09:00 ..
-rw-r--r--. 1 andi andi  0 Dec 21 09:05 catatan.txt
drwxr-xr-x. 3 andi andi 17 Dec 21 09:05 konfigurasi
```

Perhatikan titik di akhir kolom izin, misalnya `drwxr-xr-x.`. Titik itu menandakan ada konteks SELinux pada file atau direktori.

## Menyalin file dan direktori

`cp` menyalin file dengan sintaks `cp sumber tujuan`. Untuk direktori, gunakan `-r` agar isinya ikut tersalin. Opsi `-a` menyalin secara rekursif sambil mempertahankan izin, timestamp, dan atribut lain, serta mempertahankan kepemilikan bila dijalankan sebagai root. Opsi `-i` meminta konfirmasi sebelum menimpa file yang sudah ada.

```bash
cp /etc/hosts ~/latihan/hosts.salinan
cp -a ~/latihan/konfigurasi ~/latihan/konfigurasi-backup
cp -i /etc/hosts ~/latihan/hosts.salinan
```

Perilaku tujuan yang sudah ada perlu diperhatikan. Jika direktori tujuan belum ada, `cp -a sumber tujuan` membuat direktori tujuan dengan isi yang sama. Jika direktori tujuan sudah ada, `cp -a sumber tujuan` menyalin direktori `sumber` ke dalam `tujuan`. Periksa hasil dengan `ls` sebelum melanjutkan.

## Memindahkan dan mengganti nama

`mv` memindahkan file atau direktori sekaligus mengganti namanya. Pada filesystem yang sama, operasi ini hanya mengubah nama di direktori dan data tidak disalin ulang. Opsi `-i` meminta konfirmasi sebelum menimpa.

```bash
mv ~/latihan/catatan.txt ~/latihan/catatan-lama.txt
mv ~/latihan/hosts.salinan /tmp/
```

Jika tujuan berupa direktori yang sudah ada, file dipindahkan ke dalam direktori tersebut dengan nama yang sama.

## Menghapus file dan direktori

`rm` menghapus file, `rmdir` menghapus direktori kosong, dan `rm -r` menghapus direktori beserta seluruh isinya. Linux tidak memiliki tempat sampah di command line, jadi file yang dihapus langsung hilang dari filesystem.

```bash
rm ~/latihan/catatan-lama.txt
rmdir ~/latihan/kosong
rm -r ~/latihan/tmp
```

> [!CAUTION]
> `rm -r` dan `rm -rf` tidak dapat dibatalkan. Jangan pernah menjalankan `rm -rf /`, `rm -rf ~/`, atau glob yang belum diperiksa. Tampilkan dulu daftar target dengan `echo rm -r ~/latihan/*` sebelum menghapus.

Biasakan memeriksa isi direktori dengan `ls -la` sebelum menghapus secara rekursif. Jika ragu, pindahkan direktori ke lokasi sementara dengan `mv` agar masih ada kesempatan memulihkannya.

## Memeriksa hasil operasi

Setelah operasi, verifikasi dengan `ls -l`. Untuk direktori itu sendiri, tambahkan `-d` agar isinya tidak ditampilkan. Perintah `file` membantu memastikan tipe isi file, bukan hanya ekstensinya.

```bash
ls -l ~/latihan
ls -ld ~/latihan/konfigurasi
file ~/latihan/hosts.salinan
```

## Checklist

- [ ] Menggunakan `mkdir -p` untuk struktur direktori bertingkat.
- [ ] Memilih `cp -a` untuk backup yang mempertahankan atribut dan `cp -i` saat menimpa file.
- [ ] Memahami perbedaan hasil `cp` saat direktori tujuan sudah ada dan belum ada.
- [ ] Memeriksa target dengan `ls` sebelum menjalankan `rm -r`.
- [ ] Memverifikasi hasil operasi dengan `ls -l`.

Pelajaran terkait: [Menentukan File Berdasarkan Nama](/system-administration/016-menentukan-file-berdasarkan-nama), [Membuat Link Antar File](/system-administration/020-membuat-link-antar-file), dan [Guided Exercise: Mengelola File dengan Command Line](/system-administration/019-guided-exercise-mengelola-file-dengan-command-line).
