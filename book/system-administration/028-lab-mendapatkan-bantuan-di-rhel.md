# Lab: Mendapatkan Bantuan di RHEL

Anda menerima daftar perintah yang gagal dijalankan rekan kerja di lab. Tugas Anda menentukan penyebab setiap kegagalan memakai `--help`, `man`, pemeriksaan sistem, dan exit code, lalu menuliskan perbaikan yang benar. Jangan menebak: catat bukti dari output dan sebutkan sumber dokumentasi yang Anda gunakan.

## Tujuan

- Mengenali jenis kegagalan dari pesan error dan `echo $?`.
- Menelusuri dokumentasi untuk memastikan opsi, sintaks, dan path yang benar.
- Menuliskan diagnosis dan perbaikan secara ringkas dalam satu berkas.
- Menyiapkan dokumentasi untuk dicetak dan memeriksa berkas yang bukan teks biasa.

## Persiapan

- Lab VM RHEL 9 dengan user biasa dan akses sudo.
- Buat snapshot VM bernama `sebelum-lab-help` sebelum mulai.
- Direktori kerja `~/lab-help` dan paket dasar seperti `coreutils`, `openssh-server`, `tar`.

```bash
mkdir -p ~/lab-help
cd ~/lab-help
echo "isi" > contoh.txt
```

## Langkah 1: Menjalankan perintah yang gagal dan mencatat error

Jalankan setiap perintah berikut satu per satu, lalu catat pesan error dan nilai `echo $?`:

```bash
cp --salin contoh.txt salinan.txt
systemctl statuss sshd
chmod 999 contoh.txt
cat /etc/shadow
touch /root/catatan-lab.txt
tar --buat -xf arsip-uji.tar.gz
find ~/lab-help -name
```

Contoh output (nilai dapat berbeda):

```text
$ cp --salin contoh.txt salinan.txt
cp: unrecognized option '--salin'
Try 'cp --help' for more information.
$ echo $?
1
```

Jangan lanjut ke perintah berikutnya sebelum mencatat error dan exit code perintah sebelumnya.

## Langkah 2: Menelusuri dokumentasi untuk setiap kegagalan

Gunakan sumber yang tepat untuk memeriksa penyebabnya:

```bash
cp --help | head -n 10
systemctl --help
man chmod
ls -l /etc/shadow
ls -ld /root
tar --help | head -n 20
man find
```

Perhatikan apakah kesalahan disebabkan salah ketik, opsi yang tidak ada, mode yang tidak valid, izin, atau argumen yang belum lengkap. Untuk `chmod 999`, baca bagian mode pada `man chmod` dan bandingkan dengan mode oktal yang sah. Untuk `tar`, pelajari opsi `-c` dan `-x` sebelum mencoba ekstraksi.

Ingat pula bahwa pencarian kata kunci di man memakai regular expression. Karakter seperti `$`, `*`, `.`, dan `^` punya arti khusus, jadi kata kunci yang mengandungnya bisa memberi hasil tak terduga. Indeks kata kunci dibuat oleh `mandb`; gunakan `sudo mandb` bila hasilnya kosong.

Perbaiki setiap perintah dan pastikan berhasil:

```bash
cp contoh.txt salinan.txt
systemctl status sshd
chmod 644 contoh.txt
sudo cat /etc/shadow
sudo touch /root/catatan-lab.txt
tar -czf arsip-uji.tar.gz contoh.txt
tar -xzf arsip-uji.tar.gz -C ~/lab-help
find ~/lab-help -name "*.txt"
```

Perintah `sudo cat /etc/shadow` sengaja dijalankan di lab untuk membandingkan pesan izin. Jika akun Anda tidak memiliki hak sudo, lewati baris tersebut dan catat penyebabnya.

## Langkah 4: Membaca dan mencetak dokumentasi

Halaman manual juga bisa disiapkan untuk dicetak. Baca `man man` dan cari contoh yang memakai opsi `-t`:

```bash
man man
man -t bash | lpr -Pps
```

Opsi `-t` menyiapkan halaman manual dalam format troff atau groff untuk dicetak. Keluaran bawaan groff biasanya PostScript. Simpan hasilnya ke berkas memakai redirection `>`:

```bash
man -t passwd > passwd.ps
file ~/lab-help/passwd.ps
less ~/lab-help/passwd.ps
```

Perintah `file` memberi tahu format berkas, misalnya `PostScript document text conforming DSC level 3.0`. Isi berkas diawali baris seperti `%!PS-Adobe-3.0`, yang menegaskan formatnya. Gunakan `less` untuk melihat berkas yang bukan teks biasa dan tekan `q` untuk keluar.

Cari perintah yang bisa menampilkan atau mencetak berkas PostScript:

```bash
man -k postscript viewer
```

Dengan beberapa kata kunci, `man -k` mencari halaman yang cocok dengan salah satu kata, sehingga kata "postscript" atau "viewer" sama-sama memberi hasil. Perhatikan `evince (1)`, penampil dokumen GNOME. Baca halamannya untuk menemukan opsi `-w` atau `--preview` yang menjalankan previewer, berguna untuk peninjauan cepat dan pencetakan, serta `-i` atau `--page-index` untuk membuka dokumen pada nomor halaman tertentu.

```bash
man evince
evince passwd.ps
evince -w passwd.ps
evince -i 3 passwd.ps
```

Terakhir, pelajari `lp (1)` untuk mencetak sebagian halaman. Opsi `-P` menerima daftar nomor dan rentang yang dipisahkan koma, misalnya `1,3-5, 16`. Perlu diingat bahwa nomor yang dimaksud adalah nomor halaman keluaran, bukan nomor asli dokumen, karena opsi seperti number-up dapat mengubah penomoran.

```bash
man lp
lp passwd.ps -P 2-3
```

## Langkah 5: Menjelajah direktori dokumentasi

Direktori `/usr/share/doc` menyimpan dokumentasi yang dikirim bersama paket. Buka dengan penjelajah berkas atau perintah `firefox /usr/share/doc`, lalu masuk ke subdirektori `man-db` untuk melihat manual yang disediakan. Subdirektori `kexec-tools` berisi `kexec-kdump-howto.txt` yang menjelaskan konfigurasi penting yang tersimpan di `/etc/sysconfig`.

Bila sebuah direktori sering dibuka, Anda boleh membuat bookmark agar tidak perlu mengetik pathnya berulang kali.

## Langkah 6: Menulis laporan diagnosis

Buat berkas `~/lab-help/diagnosis.txt` berisi delapan entri, satu untuk setiap perintah di Langkah 1. Setiap entri memuat:

1. Perintah dan pesan error atau kode keluar.
2. Penyebab yang didukung bukti dari `--help`, `man`, `ls -l`, atau `rpm -q`.
3. Perintah perbaikan yang berhasil.
4. Sumber dokumentasi spesifik, misalnya `man chmod` atau `systemctl --help`.

## Kriteria verifikasi

- `wc -l ~/lab-help/diagnosis.txt` menunjukkan laporan terisi, dan `grep -c "Sumber" ~/lab-help/diagnosis.txt` minimal 8.
- Laporan memuat delapan entri berurutan untuk semua perintah di Langkah 1.
- Minimal satu entri menyebut sumber dokumentasi spesifik.
- Perintah perbaikan di Langkah 3 berhasil dijalankan ulang.
- `file passwd.ps` melaporkan format PostScript.
- Tidak ada perubahan pada berkas sistem selain yang dibuat di `~/lab-help` dan `/root/catatan-lab.txt`.

## Pembersihan dan pemulihan

Hapus direktori latihan dan berkas yang dibuat di `/root`:

```bash
cd ~
ls -la ~/lab-help
rm -r ~/lab-help
sudo rm -f /root/catatan-lab.txt
```

> [!CAUTION]
> Jalankan latihan ini hanya di lab VM. Perintah seperti `rm -r`, `chmod`, dan `sudo` tidak boleh diuji di server produksi. Pulihkan snapshot `sebelum-lab-help` bila ada perubahan yang tidak diinginkan.

Pelajaran terkait: [Membaca Halaman Manual](/system-administration/026-membaca-halaman-manual), [Guided Exercise: Membaca Halaman Manual](/system-administration/027-guided-exercise-membaca-halaman-manual), dan [Mengelola File dengan Alat Command Line](/system-administration/018-mengelola-file-dengan-alat-command-line).
