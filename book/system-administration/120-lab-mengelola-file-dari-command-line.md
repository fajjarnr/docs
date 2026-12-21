# Lab: Mengelola File dari Command Line

Lab ini mensimulasikan penyiapan direktori konfigurasi untuk audit internal: menyalin berkas, mengambil dan menggabungkan potongan teks, menyunting salinan dengan `vim`, membuat hard link dan symlink, memindahkan serta menghapus berkas, lalu menulis laporan. Semua perubahan berada di `/srv/lab120`.

## Tujuan

- Membuat berkas dengan ekspansi brace dan menyalin isi direktori.
- Mengarahkan potongan baris dengan `>` dan `>>`, lalu menyunting teks di `vim`.
- Membedakan hard link dan symlink.
- Memindahkan dan menghapus berkas dengan aman, lalu menyaring teks dengan `grep`.
- Menyusun laporan berisi bukti dari beberapa perintah.

## Persiapan

Kerjakan di VM RHEL 9 dengan akses `sudo`. Ambil snapshot sebelum mulai karena lab membuat direktori baru di `/srv`. Pastikan `/srv/lab120` belum ada:

```bash
ls -ld /srv/lab120 2>/dev/null && echo "PERHATIAN: sudah ada" || echo "bersih"
```

Jika direktori sudah ada, periksa isinya dan jangan hapus sebelum yakin itu milik lab lama.

## Langkah 1: Menyalin berkas konfigurasi

Buat direktori kerja dan salin berkas `.conf` tingkat pertama dari `/etc`:

```bash
sudo mkdir -p /srv/lab120/config
sudo find /etc -maxdepth 1 -type f -name '*.conf' -exec cp -p {} /srv/lab120/config/ \;
ls /srv/lab120/config | wc -l
sudo chown "$USER": /srv/lab120
```

Kedua angka harus sama. Opsi `-maxdepth 1` membatasi pencarian ke `/etc` saja dan `-type f` memastikan direktori tidak ikut tersalin.

## Langkah 2: Membuat berkas kosong dengan ekspansi brace

Satu perintah `touch` dapat membuat beberapa berkas sekaligus:

```bash
sudo touch /srv/lab120/grade{1,2,3}
ls -l /srv/lab120/grade*
```

Shell mengembangkan `grade{1,2,3}` menjadi tiga argumen sebelum `touch` dijalankan. Cara ini lebih ringkas daripada menulis tiga perintah terpisah.

## Langkah 3: Mengambil dan menambahkan potongan teks

Buat berkas sumber berisi delapan baris uji, lalu ambil lima baris pertama dan tiga baris terakhir:

```bash
printf '%s\n' 'Test AA' 'Test BB' 'Test CC' 'Test DD' 'Test EE' \
  'Test FF' 'Test HH' 'Test II' 'Test JJ' | sudo tee /srv/lab120/sumber.txt > /dev/null
head -5 /srv/lab120/sumber.txt > /srv/lab120/review.txt
tail -3 /srv/lab120/sumber.txt >> /srv/lab120/review.txt
cat /srv/lab120/review.txt
```

Tanda `>` menimpa isi berkas, sedangkan `>>` menambah di akhir. Hasil akhir berisi `Test AA` sampai `Test EE`, lalu `Test HH`, `Test II`, dan `Test JJ`.

## Langkah 4: Menyunting salinan dengan vim

```bash
sudo cp /srv/lab120/review.txt /srv/lab120/review-copy.txt
sudo vim /srv/lab120/review-copy.txt
```

Lakukan tiga penyuntingan dari mode perintah:

1. Arahkan kursor ke baris `Test JJ`, tekan `yy` untuk menyalinnya, lalu `p` untuk menempel salinan di bawahnya. Sekarang ada dua baris `Test JJ` berurutan.
2. Arahkan kursor ke baris `Test HH`, tekan `dd` untuk menghapusnya.
3. Arahkan kursor ke baris `Test CC`, tekan `i` untuk masuk mode insert, tekan Enter agar baris kosong muncul di atasnya, pindah ke baris kosong itu, tulis `Level 1 Training`, tekan Esc, lalu simpan dengan `:wq`.

Periksa hasilnya dengan `cat /srv/lab120/review-copy.txt`. Urutan yang diharapkan:

```text
Test AA
Test BB
Level 1 Training
Test CC
Test DD
Test EE
Test II
Test JJ
Test JJ
```

## Langkah 5: Hard link dan symlink

Buat hard link dan symlink dari berkas yang sudah ada:

```bash
printf '%s\n' "Catatan review bab 4" "Baris kedua" | sudo tee /srv/lab120/catatan.txt > /dev/null
sudo ln /srv/lab120/catatan.txt /srv/lab120/catatan-hard.txt
sudo ln -s /srv/lab120/catatan.txt /srv/lab120/catatan-soft.txt
ls -li /srv/lab120/catatan*.txt
```

Contoh keluaran (nilai dapat berbeda):

```text
$ ls -li /srv/lab120/catatan*.txt
273410 -rw-r--r--. 2 root root 31 Dec 21 10:02 /srv/lab120/catatan-hard.txt
273410 -rw-r--r--. 2 root root 31 Dec 21 10:02 /srv/lab120/catatan.txt
273412 lrwxrwxrwx. 1 root root 24 Dec 21 10:02 /srv/lab120/catatan-soft.txt -> /srv/lab120/catatan.txt
```

Hard link berbagi inode yang sama dan jumlah tautan menjadi 2. Symlink memiliki inode sendiri serta menyimpan path tujuan.

## Langkah 6: Daftar panjang tanpa berkas tersembunyi

```bash
ls -l /boot > /srv/lab120/longlisting.txt
head /srv/lab120/longlisting.txt
```

Keluaran mencakup izin, pemilik, grup, ukuran, dan tanggal ubah tiap berkas. Karena pola `/boot` bukan `/boot/*`, berkas tersembunyi tidak ikut tercantum.

## Langkah 7: Memindahkan, menghapus, dan mencari teks

```bash
sudo touch /srv/lab120/data-{a,b,c}.tmp
sudo mv /srv/lab120/data-a.tmp /srv/lab120/arsip-1.tmp
sudo rm /srv/lab120/data-b.tmp
printf '%s\n' \
  'root:x:0:0:root:/root:/bin/bash' \
  'admin:x:1000:1000::/home/admin:/bin/bash' \
  'svc:x:999:999::/srv/svc:/sbin/nologin' | sudo tee /srv/lab120/users.txt > /dev/null
grep -c '/bin/bash$' /srv/lab120/users.txt
grep -v 'nologin' /srv/lab120/users.txt
```

Checkpoint: `grep -c` menghasilkan `2`, dan `grep -v` hanya menampilkan baris `root` serta `admin`.

> [!WARNING]
> `rm` menghapus berkas tanpa tempat sampah. Periksa path yang ditulis dan jangan memakai wildcard lebar seperti `rm -f /srv/lab120/*` saat masih ada berkas yang ingin dipertahankan.

## Langkah 8: Menulis laporan

```bash
{
  echo "Jumlah file .conf: $(ls /srv/lab120/config | wc -l)"
  echo "File dengan baris terbanyak:"
  wc -l /srv/lab120/config/*.conf | sort -nr | head -n 4
  echo "Akun dengan shell Bash: $(grep -c '/bin/bash$' /srv/lab120/users.txt)"
  echo "Jumlah baris daftar /boot: $(wc -l < /srv/lab120/longlisting.txt)"
} | sudo tee /srv/lab120/laporan.txt
```

## Kriteria verifikasi

```bash
ls -l /srv/lab120
stat -c '%h %n' /srv/lab120/catatan.txt /srv/lab120/catatan-hard.txt
readlink /srv/lab120/catatan-soft.txt
cat /srv/lab120/review-copy.txt
cat /srv/lab120/laporan.txt
```

Hasil yang diharapkan: `config` berisi berkas `.conf`, jumlah tautan kedua berkas catatan sama-sama 2, `readlink` menampilkan `catatan.txt`, `data-b.tmp` tidak ada, `arsip-1.tmp` ada, salinan hasil sunting memuat `Level 1 Training`, dan laporan memuat empat bagian.

## Pembersihan dan pemulihan

```bash
sudo rm -rf /srv/lab120
```

> [!CAUTION]
> Periksa ulang bahwa path adalah `/srv/lab120` sebelum menjalankan `rm -rf`. Salah ketik direktori dapat menghapus data lain di `/srv`.

Pelajaran terkait: [Mengelola File dengan Alat Command Line](/system-administration/018-mengelola-file-dengan-alat-command-line), [Membuat Link Antar File](/system-administration/020-membuat-link-antar-file), dan [Mencocokkan Nama File dengan Ekspansi Shell](/system-administration/022-mencocokkan-nama-file-dengan-ekspansi-shell).
