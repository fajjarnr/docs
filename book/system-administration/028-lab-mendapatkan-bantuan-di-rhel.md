# Lab: Mendapatkan Bantuan di RHEL

Anda menerima daftar perintah yang gagal dijalankan rekan kerja di lab. Tugas Anda menentukan penyebab setiap kegagalan memakai `--help`, `man`, pemeriksaan sistem, dan exit code, lalu menuliskan perbaikan yang benar. Jangan menebak: catat bukti dari output dan sebutkan sumber dokumentasi yang Anda gunakan.

## Tujuan

- Mengenali jenis kegagalan dari pesan error dan `echo $?`.
- Menelusuri dokumentasi untuk memastikan opsi, sintaks, dan path yang benar.
- Menuliskan diagnosis dan perbaikan secara ringkas dalam satu file.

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

## Langkah 3: Menjalankan perintah perbaikan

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

## Langkah 4: Menulis laporan diagnosis

Buat file `~/lab-help/diagnosis.txt` berisi delapan entri, satu untuk setiap perintah di Langkah 1. Setiap entri memuat:

1. Perintah dan pesan error atau kode keluar.
2. Penyebab yang didukung bukti dari `--help`, `man`, `ls -l`, atau `rpm -q`.
3. Perintah perbaikan yang berhasil.
4. Sumber dokumentasi spesifik, misalnya `man chmod` atau `systemctl --help`.

## Kriteria verifikasi

- `wc -l ~/lab-help/diagnosis.txt` menunjukkan laporan terisi, dan `grep -c "Sumber" ~/lab-help/diagnosis.txt` minimal 8.
- Laporan memuat delapan entri berurutan untuk semua perintah di Langkah 1.
- Minimal satu entri menyebut sumber dokumentasi spesifik.
- Perintah perbaikan di Langkah 3 berhasil dijalankan ulang.
- Tidak ada perubahan pada file sistem selain yang dibuat di `~/lab-help` dan `/root/catatan-lab.txt`.

## Pembersihan dan pemulihan

Hapus direktori latihan dan file yang dibuat di `/root`:

```bash
cd ~
ls -la ~/lab-help
rm -r ~/lab-help
sudo rm -f /root/catatan-lab.txt
```

> [!CAUTION]
> Jalankan latihan ini hanya di lab VM. Perintah seperti `rm -r`, `chmod`, dan `sudo` tidak boleh diuji di server produksi. Pulihkan snapshot `sebelum-lab-help` bila ada perubahan yang tidak diinginkan.

Pelajaran terkait: [Membaca Halaman Manual](/system-administration/026-membaca-halaman-manual), [Guided Exercise: Membaca Halaman Manual](/system-administration/027-guided-exercise-membaca-halaman-manual), dan [Mengelola File dengan Alat Command Line](/system-administration/018-mengelola-file-dengan-alat-command-line).
