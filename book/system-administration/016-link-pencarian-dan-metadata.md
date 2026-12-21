# Link, Pencarian, dan Metadata File

Setelah bisa membuat dan memindahkan file, Anda perlu menemukan file di sistem yang luas dan memahami informasi yang menempel padanya. Pelajaran ini membahas hard link, symbolic link, `find`, `locate`, `stat`, dan `file`.

## Hard link dan symbolic link

Linux mengenal dua jenis link. Hard link adalah nama tambahan untuk inode yang sama. Symbolic link adalah file khusus yang berisi path menuju target.

```bash
mkdir -p ~/latihan/link
cd ~/latihan/link
echo "data penting" > laporan.txt
ln laporan.txt laporan-hardlink.txt
ln -s laporan.txt laporan-symlink.txt
ls -li
```

Hard link hanya bisa dibuat dalam filesystem yang sama. Menghapus salah satu nama tidak menghapus data selama masih ada nama lain, karena keduanya menunjuk inode yang sama. Symbolic link bisa menunjuk ke direktori atau lokasi lain, tetapi akan rusak jika targetnya dihapus. Pada `ls -l`, symbolic link tampil dengan tanda `->`. Gunakan `ls -li` untuk melihat nomor inode dan membandingkan hard link.

Contoh output (nilai dapat berbeda):

```text
262146 -rw-r--r--. 2 andi andi 13 Dec 21 09:10 laporan-hardlink.txt
262146 -rw-r--r--. 2 andi andi 13 Dec 21 09:10 laporan.txt
262147 lrwxrwxrwx. 1 andi andi 11 Dec 21 09:10 laporan-symlink.txt -> laporan.txt
```

Inode `262146` sama untuk `laporan.txt` dan `laporan-hardlink.txt`, sedangkan symlink punya inode sendiri. Operasi dasar sebelum tahap ini dibahas di [Manipulasi File Dasar](/system-administration/015-manipulasi-file-dasar), dan cara menghindari salah path dibahas di [Manajemen Path dan Operasi File yang Aman](/system-administration/017-manajemen-path-dan-file-aman).

Pilihan praktisnya: hard link untuk file arsip dalam satu filesystem, symbolic link untuk menunjuk konfigurasi atau versi aplikasi yang lokasinya bisa berubah.

## Mencari dengan find

`find` menelusuri direktori dan menyaring hasil berdasarkan nama, tipe, ukuran, atau waktu:

```bash
find /etc -name "*.conf"
find /var/log -type f -name "*.log" -mtime -7
find /home -type f -size +100M
find /etc -name "sshd_config" 2>/dev/null
```

Opsi `-name` peka huruf besar kecil; gunakan `-iname` agar tidak peka. `-type f` membatasi ke file biasa, sedangkan `-mtime -7` berarti diubah dalam tujuh hari terakhir. `2>/dev/null` menyembunyikan pesan izin yang tidak diperlukan.

Untuk menjalankan perintah pada hasil pencarian, gunakan `-exec`:

```bash
find ~/latihan -type f -name "*.txt" -exec wc -l {} \;
```

Pencarian sebagai user biasa akan melewati direktori yang tidak boleh dibaca. Jalankan dengan `sudo` hanya bila memang perlu menjangkau seluruh sistem, dan batasi path awalnya agar tidak memindai seluruh disk tanpa alasan.

## locate

`locate` mencari dari database yang diperbarui berkala, sehingga cepat tetapi bisa melewatkan file yang baru dibuat:

```bash
sudo updatedb
locate sshd_config
```

Perbarui database dengan `updatedb` bila perlu. Di RHEL, paket `mlocate` atau `plocate` menyediakan perintah ini. Karena database tidak selalu mutakhir, gunakan `locate` untuk mempercepat pencarian awal, lalu verifikasi dengan `find` atau `ls` jika hasilnya mencurigakan.

## Metadata dengan stat dan file

`stat` memberi metadata lengkap, sedangkan `file` menebak tipe berdasarkan isi, bukan ekstensi:

```bash
stat /etc/hosts
file /bin/ls
file /etc/hosts
ls -l /etc/passwd
```

Di keluaran `stat`, perhatikan ukuran, inode, izin, waktu akses, dan waktu modifikasi. `file` berguna ketika nama file tidak mencerminkan isinya, misalnya skrip tanpa ekstensi atau arsip yang salah nama. Untuk memeriksa isi singkat tanpa membuka editor:

```bash
head -n 5 ~/latihan/link/laporan.txt
```

## Checklist

> [!TIP]
> Gunakan `locate` untuk pencarian awal yang cepat, lalu verifikasi hasilnya dengan `find` atau `ls`. Database `locate` bisa belum memuat file yang baru dibuat.

- [ ] Pahami apakah Anda butuh nama tambahan untuk inode yang sama atau penunjuk ke path lain.
- [ ] Gunakan `-iname` dan `-mtime` untuk mempersempit pencarian `find`.
- [ ] Perbarui database `locate` sebelum mengandalkan hasilnya untuk file baru.
- [ ] Periksa `stat` dan `file` sebelum mengubah izin atau menjalankan file yang tidak dikenal.

Pelajaran terkait: [Manipulasi File Dasar](/system-administration/015-manipulasi-file-dasar), [Manajemen Path dan Operasi File yang Aman](/system-administration/017-manajemen-path-dan-file-aman), dan [Guided Exercise 04: Mengelola File](/system-administration/018-guided-exercise-04-file).
