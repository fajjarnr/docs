# Mengerjakan Latihan Lab

Di lab, yang dinilai bukan seberapa cepat Anda mengetik, melainkan apakah konfigurasi yang berhasil bisa diulang dan perubahan yang gagal bisa dibatalkan. Pelajaran ini menyatukan dua hal: mengenal bentuk aktivitas lab dan membangun kebiasaan pencatatan yang membuat eksperimen tetap aman.

## Bentuk aktivitas di kursus

Anda akan menemui empat jenis aktivitas:

- Guided exercise adalah latihan praktik yang mengikuti bagian penjelasan. Langkahnya dipandu satu per satu, sehingga cocok untuk pertama kali mencoba suatu prosedur.
- Quiz dipakai untuk menguji pemahaman konsep, atau ketika aktivitas langsung tidak memungkinkan.
- Lab akhir bab adalah aktivitas praktik yang dinilai. Anda mendapat daftar tujuan tingkat tinggi yang didasarkan pada guided exercise di bab itu, tanpa perintah lengkap di setiap langkah. Solusi langkah demi langkah tetap disediakan.
- Lab tinjauan menyeluruh dipakai di akhir kursus. Sifatnya juga dinilai dan bisa mencakup seluruh materi. Anda hanya menerima spesifikasi hasil yang harus dicapai, lalu solusi lengkap diberikan setelahnya.

Setiap aktivitas punya nama unik di dalam kursus. Siapkan lingkungan dengan `lab start <nama>` di awal dan bersihkan dengan `lab finish <nama>` di akhir:

```text
[student@workstation ~]$ lab action exercise
```

`action` bisa berupa `start`, `grade`, atau `finish`. Semua latihan menerima `start` dan `finish`, tetapi hanya lab akhir bab dan lab tinjauan menyeluruh yang menerima `grade`. Perintah `lab` mendukung tab completion: ketik `lab start`, tekan Tab dua kali, dan Anda akan melihat daftar aktivitas yang bisa dimulai.

## Catatan yang dapat diulang

Buat direktori kerja dan satu catatan untuk setiap sesi. Catatan yang baik menjawab lima hal: tujuan, kondisi awal, perintah yang dijalankan, hasil yang terlihat, dan cara membatalkan perubahan. Gunakan teks biasa agar mudah dicari dengan `grep`.

```bash
mkdir -p ~/lab
```

Kerangka yang bisa dipakai:

```text
Tanggal:
Host:
Tujuan:
Kondisi awal:
Perintah dan hasil:
Perubahan:
Verifikasi:
Cara kembali:
```

Simpan nama snapshot, nama host, dan nama repositori di catatan. Jangan pernah menulis password, token, atau activation key ke catatan maupun log terminal. Bila perintah gagal, catat pesan kesalahannya apa adanya sebelum mencoba perbaikan.

## Snapshot dan batas percobaan

Kerjakan latihan di mesin virtual. Buat snapshot di hypervisor sebelum mengubah partisi, repositori, firewall, bootloader, atau konfigurasi SSH. Beri nama yang menjelaskan kondisi, misalnya `sebelum-ubah-repo`. Kembali ke snapshot jauh lebih cepat daripada memperbaiki sistem yang gagal boot.

Snapshot bukan backup data. File di dalam guest tetap bisa hilang bila disk virtual dihapus. Untuk perubahan kecil pada file konfigurasi, salin file aslinya dengan akhiran `.bak` dan catat path lengkapnya:

```bash
sudo cp -a /etc/ssh/sshd_config /etc/ssh/sshd_config.bak
```

Jangan mematikan layanan jaringan atau mengubah aturan firewall dari sesi SSH tanpa akses konsol. Bila perubahan menyangkut SSH, uji konfigurasi dengan `sudo sshd -t` sebelum restart dan siapkan jalur pemulihan lewat konsol hypervisor.

## Baseline sebelum perubahan

Ambil gambaran singkat kondisi sistem sebelum mulai. Data ini menjadi pembanding setelah perubahan:

```bash
hostnamectl status
cat /etc/os-release
sudo dnf repolist
systemctl --failed
sudo systemctl is-active sshd
```

Contoh keluaran (nilai dapat berbeda):

```text
Static hostname: lab01.lab.example.com
Operating System: Red Hat Enterprise Linux 9.5 (Plow)
Kernel: Linux 5.14.0-503.el9.x86_64
Architecture: x86-64
 0 loaded units listed.
active
```

Setelah perubahan, jalankan pemeriksaan yang sama dan bandingkan hasilnya. Untuk layanan, gunakan `systemctl status <layanan>` dan baca log dengan `journalctl -u <layanan>` bila perlu. Simpan ringkasan perbedaan di catatan, bukan seluruh output yang panjang.

## Rekaman sesi terminal

Untuk percobaan yang sulit diulang, `script` menyimpan teks yang tampil di terminal ke sebuah file:

```bash
script -a ~/lab/sesi-$(date +%F_%H%M).log
```

Ketik `exit` untuk menghentikan perekaman dan kembali ke shell sebelumnya. Hindari merekam perintah yang meminta rahasia, dan ketahui bahwa aplikasi layar penuh seperti editor dapat menghasilkan log yang sulit dibaca.

Riwayat shell juga berguna, tetapi tidak boleh dijadikan catatan utama:

```bash
history | tail -20
```

Riwayat hanya menyimpan perintah, bukan output, dan dapat terpotong atau hilang. Periksa perintah dari riwayat sebelum menjalankannya ulang, terutama perintah yang menghapus file.

> [!WARNING]
> Jangan pernah menulis password, token, atau activation key ke catatan, log `script`, atau riwayat shell. Rekaman sesi menyimpan apa pun yang tampil di terminal, termasuk rahasia yang Anda ketik.

Tuliskan cara kembali sebelum menyimpan perubahan: nama snapshot, isi file asli, atau perintah pembalik. Dengan begitu percobaan berani di lab tetap aman dan hasilnya bisa dibagikan ke sistem lain.

## Checklist

- [ ] Saya membedakan guided exercise, quiz, lab akhir bab, dan lab tinjauan menyeluruh.
- [ ] Saya memakai `lab start`, `lab grade` bila tersedia, dan `lab finish` dengan nama aktivitas yang benar.
- [ ] Catatan lab memuat tanggal, tujuan, perintah, output ringkas, dan hasil.
- [ ] Kondisi awal direkam dengan `hostnamectl`, `cat /etc/os-release`, `dnf repolist`, dan `systemctl --failed`.
- [ ] Rencana rollback berupa snapshot atau salinan `.bak` ditulis sebelum mengubah konfigurasi.
- [ ] Tidak ada password, token, atau activation key di catatan maupun rekaman `script`.

Pelajaran terkait: [Orientasi Lingkungan Kelas](/system-administration/001-orientasi-lingkungan-kelas), [Mengakses Command Line](/system-administration/006-mengakses-command-line), dan [Lab: Mengakses Command Line](/system-administration/012-lab-mengakses-command-line).
