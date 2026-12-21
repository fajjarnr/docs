# Membandingkan dan Merapikan File Teks

Konfigurasi yang berubah sering hanya berbeda spasi, urutan baris, atau akhir baris. Tanpa pembanding dan perapian, diff yang harusnya satu baris bisa terlihat seperti seluruh file berubah. Pelajaran ini membahas `diff`, `wc`, `sort`, `uniq`, `cut`, dan cara menemukan masalah format. Jika belum terbiasa melihat atau mengedit file teks, lihat [Melihat dan Membuat File Teks](/system-administration/025-melihat-dan-membuat-file-teks) dan [Mengedit File dengan Vim](/system-administration/026-edit-file-dengan-vim).

## Membandingkan file dengan diff

`diff` menampilkan perbedaan baris demi baris antara dua file. Opsi `-u` memberi format unified yang menandai baris lama dengan `-` dan baris baru dengan `+`.

```bash
cp /etc/hosts ~/hosts.lama
cp ~/hosts.lama ~/hosts.baru
echo "192.0.2.21 lab02 lab02.lab.example.com" >> ~/hosts.baru
diff -u ~/hosts.lama ~/hosts.baru
diff -y ~/hosts.lama ~/hosts.baru
```

Contoh output (nilai dapat berbeda):

```text
$ diff -u ~/hosts.lama ~/hosts.baru
--- /home/budi/hosts.lama  2026-12-21 09:00:00.000000000 +0700
+++ /home/budi/hosts.baru  2026-12-21 09:01:00.000000000 +0700
@@ -1,2 +1,3 @@
 127.0.0.1   localhost localhost.localdomain localhost4 localhost4.localdomain4
 ::1         localhost localhost.localdomain localhost6 localhost6.localdomain6
+192.0.2.21 lab02 lab02.lab.example.com
```

`diff -y` menampilkan dua kolom berdampingan. Kode keluar `diff` adalah 0 bila sama, 1 bila berbeda, dan 2 bila ada error; jangan salah membaca 1 sebagai kegagalan. Untuk file biner atau pemeriksaan cepat, `cmp` menunjukkan byte pertama yang berbeda.

## Menghitung dan merapikan baris

```bash
wc -l -w -c ~/hosts.baru
sort ~/hosts.baru
sort -u ~/daftar.txt > ~/daftar.rapi.txt
uniq -d ~/daftar.txt
cut -d: -f1,7 /etc/passwd | head
```

`uniq` hanya mendeteksi duplikat yang berdekatan, jadi urutkan dulu dengan `sort`. Gunakan `sort -n` bila data berupa angka agar urutan tidak alfabetis. `cut -d:` memecah baris berdasarkan pemisah titik dua dan mengambil kolom tertentu. Saat menulis hasil ke file, jangan memakai nama output yang sama dengan input melalui redirection karena `>` mengosongkan file sebelum `sort` selesai membaca.

## Spasi berlebih dan akhir baris

```bash
grep -n '[[:blank:]]$' ~/hosts.baru
cat -A ~/hosts.baru | head
file ~/hosts.baru
```

`grep` dengan `[[:blank:]]$` menemukan spasi atau tab di akhir baris. `cat -A` menampilkan akhir baris sebagai `$` dan karakter tab sebagai `^I`, sehingga spasi tersembunyi dan baris CRLF (`^M$`) terlihat. Jika `file` melaporkan `CRLF line terminators`, konversi dengan `dos2unix` atau `sed`:

```bash
sed -i.bak 's/[[:blank:]]*$//' ~/contoh.conf
sed -i.bak 's/\r$//' ~/contoh-crlf.conf
```

> [!CAUTION]
> `sed -i` menulis langsung ke file asli. Tanpa backup atau uji pada salinan, perubahan format yang salah bisa sulit dikembalikan.

> [!TIP]
> Selalu uji `sed` pada salinan sementara atau gunakan `-i.bak`, lalu bandingkan hasilnya dengan `diff -u`.

Opsi `-i.bak` menyimpan salinan asli dengan akhiran `.bak` sebelum menulis perubahan. Untuk konfigurasi penting, buat backup bertanggal dengan `cp -a` dan bandingkan hasil akhir memakai `diff -u` terhadap salinan tersebut.

Jika ragu apakah perubahan format menyentuh isi, salin file ke nama sementara, terapkan `sed` pada salinan itu, lalu bandingkan dengan `diff -u file-asli file-sementara`. Setelah terbukti hanya spasi atau akhir baris yang berubah, ganti file asli dan simpan versi sebelumnya. Untuk file milik paket, `rpm -V <paket>` membantu melihat apakah file juga berbeda dari versi vendor.

## Checklist

- [ ] Bandingkan perubahan konfigurasi dengan `diff -u` terhadap salinan lama.
- [ ] Urutkan data sebelum memakai `uniq`, dan jangan menulis output ke input yang sama.
- [ ] Periksa spasi akhir dan CRLF dengan `grep`, `cat -A`, atau `file` sebelum menyimpulkan isi berubah.
- [ ] Selalu simpan backup sebelum merapikan file dengan `sed -i`.

Pelajaran terkait: [Melihat dan Membuat File Teks](/system-administration/025-melihat-dan-membuat-file-teks), [Mengedit File dengan Vim](/system-administration/026-edit-file-dengan-vim), dan [Lab 06: Membuat dan Membandingkan File Konfigurasi](/system-administration/029-lab-06-konfigurasi-teks).
