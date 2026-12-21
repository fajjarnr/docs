# Lab 05: Mendiagnosis Perintah yang Gagal

Anda diberi daftar perintah yang gagal dijalankan rekan kerja. Tugas Anda menentukan penyebab tiap kegagalan memakai `--help`, `man`, pemeriksaan sistem, dan exit code, lalu menuliskan perbaikan yang benar. Jangan menebak; catat bukti dari output. Pola error dan cara membaca exit code dibahas di [Membaca Pesan Error dan Mencari Solusi](/system-administration/022-membaca-error-dan-mencari-solusi), sedangkan dasar halaman manual ada di [Menggunakan man dan Dokumentasi Lokal](/system-administration/020-man-dan-dokumentasi).

## Tujuan

- Mengenali jenis kegagalan dari pesan error dan exit code.
- Menelusuri dokumentasi untuk memastikan opsi, sintaks, dan path yang benar.
- Menuliskan diagnosis dan perbaikan secara ringkas.

### Prasyarat

- Lab VM RHEL 9 dengan akses user biasa dan sudo.
- Buat snapshot VM bernama `sebelum-lab-05` sebelum mulai.
- Direktori kerja `~/lab-05` dan paket dasar seperti `coreutils`, `openssh-server`, `tar`.

## Tugas

Jalankan tiap perintah berikut sebagai user biasa di `~/lab-05`, catat pesan error dan `echo $?`, lalu perbaiki. Beberapa perintah memang dirancang gagal.

```bash
cd ~ && mkdir -p lab-05 && cd lab-05
echo "isi" > contoh.txt
cp --salin contoh.txt salinan.txt
systemctl statuss sshd
chmod 999 contoh.txt
cat /etc/shadow
touch /root/catatan-lab.txt
tar --buat -xf arsip-uji.tar.gz
find ~/lab-05 -name
```

Contoh output (nilai dapat berbeda):

```text
$ cp --salin contoh.txt salinan.txt
cp: unrecognized option '--salin'
Try 'cp --help' for more information.
$ echo $?
1
```

Untuk setiap nomor, tentukan:

1. Pesan error atau kode keluar yang terlihat.
2. Penyebabnya, dibuktikan dengan `perintah --help`, `man`, `ls -l`, atau `rpm -q`.
3. Perintah perbaikan yang berhasil.
4. Apakah kegagalan disebabkan salah ketik, opsi tidak ada, izin, atau path yang belum dibuat.

Contoh cara memeriksa: untuk `systemctl statuss sshd`, jalankan `systemctl --help` untuk melihat subperintah yang sah, lalu `systemctl status sshd`. Untuk `chmod 999`, baca `man chmod` dan `chmod --help`, lalu gunakan mode oktal yang valid seperti `644`. Untuk `cat /etc/shadow`, periksa `ls -l /etc/shadow` lalu gunakan `sudo cat` di lab. Untuk `tar`, periksa `tar --help` dan buat arsip uji dengan `tar -czf arsip-uji.tar.gz contoh.txt` sebelum mencoba mengekstraknya.

## Kriteria verifikasi

- File `~/lab-05/diagnosis.txt` memuat delapan entri berurutan dengan pesan error, penyebab, dan perbaikan.
- Minimal satu entri menyebut sumber dokumentasi spesifik, misalnya `man chmod` atau `systemctl --help`.
- Perintah perbaikan dijalankan ulang dan berhasil di lab.
- Tidak ada perubahan pada file sistem selain yang dibuat di `~/lab-05`.

## Pembersihan

Hapus direktori latihan dengan `rm -r ~/lab-05` setelah catatan dinilai. Jika Anda bereksperimen dengan `sudo` pada `/root/catatan-lab.txt`, hapus file itu dengan `sudo rm /root/catatan-lab.txt` hanya di lab VM.

## Tugas tambahan

Jalankan blok perintah dalam skrip dengan `set -e` dan bandingkan perilakunya saat satu perintah gagal. Jelaskan singkat kapan `set -e` membantu dan kapan justru menyulitkan diagnosis. Jangan jalankan skrip yang berisi perintah destruktif di luar lab VM.

> [!CAUTION]
> Jalankan latihan ini hanya di lab VM. Perintah seperti `rm -r` dan perubahan izin tidak boleh diuji di server produksi.

Pelajaran terkait: [Menggunakan man dan Dokumentasi Lokal](/system-administration/020-man-dan-dokumentasi), [Membaca Pesan Error dan Mencari Solusi](/system-administration/022-membaca-error-dan-mencari-solusi), dan [Guided Exercise 05: Menelusuri Man Page](/system-administration/023-guided-exercise-05-man).
